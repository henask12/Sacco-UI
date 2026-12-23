/* eslint-disable @typescript-eslint/no-explicit-any -- these tests walk the untyped OpenAPI JSON document */
import { readFile } from "node:fs/promises";
import { describe, expect, it } from "vitest";

const readSpec = async (surface: string) =>
  JSON.parse(await readFile(new URL(`../specs/${surface}-v1.json`, import.meta.url), "utf8"));

describe("staff contract", () => {
  it("defines the session endpoint with success and auth responses", async () => {
    const spec = await readSpec("staff");
    const get = spec.paths["/api/v1/session"].get;
    expect(Object.keys(get.responses)).toEqual(expect.arrayContaining(["200", "401"]));
    expect(get.responses["401"].content["application/problem+json"].schema.$ref).toBe(
      "#/components/schemas/ProblemDetails",
    );
  });

  it("session context carries everything the shell needs", async () => {
    const spec = await readSpec("staff");
    expect(spec.components.schemas.SessionContext.required).toEqual(
      expect.arrayContaining([
        "user",
        "tenant",
        "branch",
        "businessDate",
        "permissions",
        "amountLimits",
        "pendingApprovalsCount",
      ]),
    );
  });

  it("uses upper-case enum codes and string money (docs/13)", async () => {
    const { components } = await readSpec("staff");
    expect(components.schemas.Tenant.properties.displayCalendar.enum).toEqual(["ETHIOPIAN", "GREGORIAN"]);
    expect(components.schemas.AmountLimit.properties.maxAmount.type).toBe("string");
    expect(components.schemas.SessionContext.properties.businessDate.format).toBe("date");
  });

  it("never lets the client send tenant or member identity", async () => {
    const spec = await readSpec("staff");
    const params = spec.paths["/api/v1/session"].get.parameters ?? [];
    for (const p of params) expect(String(p.name).toLowerCase()).not.toMatch(/tenant|member/);
  });

  describe("Module 1a: approvals and organisation settings", () => {
    const SETTINGS_PATHS = /^\/api\/v1\/(tenant-settings|branches|reference-lists|holidays)/;
    const ops = async () => {
      const spec = await readSpec("staff");
      const list: { path: string; method: string; op: any; spec: any }[] = [];
      for (const [path, item] of Object.entries<any>(spec.paths))
        for (const [method, op] of Object.entries<any>(item)) if (method !== "parameters") list.push({ path, method, op, spec });
      return list;
    };
    const paramNames = (spec: any, op: any) =>
      (op.parameters ?? []).map((p: any) => (p.$ref ? spec.components.parameters[p.$ref.split("/").pop()].name : p.name));

    it("every write that needs If-Match has a read that returns the ETag to send", async () => {
      const all = await ops();
      const missing: string[] = [];
      for (const o of all) {
        if (!paramNames(o.spec, o.op).includes("If-Match")) continue;
        const recordPath = o.path.replace(/\/(activate|deactivate|approve|reject|return)$/, "");
        const read = all.find((r) => r.path === recordPath && r.method === "get");
        const headers = read?.op.responses?.["200"]?.headers ?? {};
        if (!Object.keys(headers).some((h) => h.toLowerCase() === "etag")) missing.push(`${o.method.toUpperCase()} ${o.path}`);
      }
      expect(missing).toEqual([]);
    });

    it("every settings write answers 202 with a ChangeRequestRef", async () => {
      const writes = (await ops()).filter((o) => SETTINGS_PATHS.test(o.path) && ["put", "post", "delete"].includes(o.method));
      expect(writes.length).toBeGreaterThanOrEqual(12);
      for (const { path, method, op } of writes)
        expect([path, method, op.responses["202"]?.content?.["application/json"]?.schema?.$ref]).toEqual([path, method, "#/components/schemas/ChangeRequestRef"]);
    });

    it("every PUT and DELETE declares If-Match and answers 412 and 428", async () => {
      const putsAndDeletes = (await ops()).filter((o) => ["put", "delete"].includes(o.method));
      expect(putsAndDeletes.length).toBeGreaterThanOrEqual(5);
      for (const { path, method, op, spec } of putsAndDeletes) {
        expect([path, method, paramNames(spec, op)]).toEqual([path, method, expect.arrayContaining(["If-Match"])]);
        expect([path, Object.keys(op.responses)]).toEqual([path, expect.arrayContaining(["412", "428"])]);
      }
    });

    it("every creating or moving POST declares Idempotency-Key", async () => {
      const posts = (await ops()).filter((o) => o.method === "post");
      expect(posts.length).toBeGreaterThanOrEqual(10);
      for (const { path, op, spec } of posts) expect([path, paramNames(spec, op)]).toEqual([path, expect.arrayContaining(["Idempotency-Key"])]);
    });

    it("change statuses match the UI's approval status codes", async () => {
      // Same list as STATUS_CODES.approval in @sacco/ui (sacco/status-codes.ts).
      const { components } = await readSpec("staff");
      expect(components.schemas.ChangeStatus.enum).toEqual(["PENDING", "APPROVED", "REJECTED", "RETURNED"]);
      expect(components.schemas.ChangeRequestRef.properties.status.enum).toEqual(["PENDING"]);
    });

    it("rates are strings with a pattern, never numbers", async () => {
      const { components } = await readSpec("staff");
      expect(components.schemas.Rate).toMatchObject({ type: "string", pattern: expect.any(String) });
      const input = components.schemas.TenantSettingsInput.properties;
      for (const field of ["statutoryReserveRate", "loanableFundsCapRate"]) expect(input[field].$ref).toBe("#/components/schemas/Rate");
      for (const field of ["withholdingTaxOnInterest", "withholdingTaxOnDividend"])
        expect(input[field].oneOf).toEqual([{ $ref: "#/components/schemas/Rate" }, { type: "null" }]);
      expect(JSON.stringify(components.schemas)).not.toMatch(/"type":"number"/);
    });

    it("admin lists page by number with totalCount; the audit feed uses a cursor", async () => {
      const { paths, components } = await readSpec("staff");
      for (const page of ["ChangeRequestSummaryPage", "BranchPage", "ReferenceItemPage"])
        expect(components.schemas[page].required).toEqual(["items", "totalCount"]);
      expect(components.schemas.AuditPage.required).toEqual(["items", "nextCursor"]);
      expect(paths["/api/v1/audit"].get.parameters.map((p: any) => p.name ?? p.$ref)).toEqual(expect.arrayContaining(["cursor", "limit"]));
    });
  });
});

