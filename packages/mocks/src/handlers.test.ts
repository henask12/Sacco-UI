import { createStaffApi } from "@sacco/api-client";
import { setupServer } from "msw/node";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { DEV_ROLE_HEADER, DEV_SANDBOX_HEADER, MOCK_API_ORIGIN, createStaffHandlers } from "./index";

const server = setupServer(...createStaffHandlers());
beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
afterAll(() => server.close());

let sandboxCounter = 0;
/** A fresh sandbox per test, like a fresh browser in the e2e tests. */
const newSandbox = () => `test-sandbox-${++sandboxCounter}`;
const as = (role: string, sandbox: string) =>
  createStaffApi({ baseUrl: MOCK_API_ORIGIN, headers: { [DEV_ROLE_HEADER]: role, [DEV_SANDBOX_HEADER]: sandbox } });

const branchInput = { code: "KAZANCHIS", nameEn: "Kazanchis", nameAm: "ካዛንቺስ", regionId: "", zoneId: null, woredaId: null, kebele: null, phone: null, managerId: null };

async function withRegion(sandbox: string) {
  const { data } = await as("TENANT_ADMIN", sandbox).GET("/api/v1/lookups/regions");
  return { ...branchInput, regionId: data![0]!.id };
}

async function createBranch(sandbox: string, key = crypto.randomUUID()) {
  const body = await withRegion(sandbox);
  return as("TENANT_ADMIN", sandbox).POST("/api/v1/branches", { params: { header: { "Idempotency-Key": key } }, body });
}

async function etagOfRequest(sandbox: string, id: string, role = "MANAGER") {
  const { response } = await as(role, sandbox).GET("/api/v1/approvals/{id}", { params: { path: { id } } });
  return response.headers.get("etag")!;
}

async function decide(sandbox: string, role: string, id: string, decision: "approve" | "reject" | "return", comment?: string) {
  const ifMatch = await etagOfRequest(sandbox, id, role);
  const path = `/api/v1/approvals/{id}/${decision}` as "/api/v1/approvals/{id}/approve";
  return as(role, sandbox).POST(path, {
    params: { path: { id }, header: { "If-Match": ifMatch, "Idempotency-Key": crypto.randomUUID() } },
    body: comment === undefined ? {} : { comment },
  });
}

describe("Module 1a sample data", () => {
  it("a replayed Idempotency-Key returns the stored error answer too (docs/13 §8)", async () => {
    const sb = newSandbox();
    const key = crypto.randomUUID();
    const body = await withRegion(sb);
    const api = as("TENANT_ADMIN", sb);
    const first = await api.POST("/api/v1/branches", { params: { header: { "Idempotency-Key": key } }, body: { ...body, code: "BOLE" } });
    expect(first.response.status).toBe(409);
    const replay = await api.POST("/api/v1/branches", { params: { header: { "Idempotency-Key": key } }, body: { ...body, code: "BOLE-2" } });
    expect(replay.response.status).toBe(409);
    expect(replay.error).toMatchObject({ code: "BR_CODE_TAKEN" });
  });

  it("an update that changes nothing answers 422 MD_NO_CHANGES and locks nothing", async () => {
    const sb = newSandbox();
    const api = as("TENANT_ADMIN", sb);
    const read = await api.GET("/api/v1/tenant-settings");
    const s = read.data!;
    const input = {
      displayCalendar: s.displayCalendar, fiscalYearStart: s.fiscalYearStart, scheduleCalendar: s.scheduleCalendar, roundingMode: s.roundingMode,
      dayCountBasis: s.dayCountBasis, workingDays: s.workingDays, holidayShiftRule: s.holidayShiftRule, accountingBasis: s.accountingBasis,
      defaultLanguage: s.defaultLanguage, withholdingTaxOnInterest: s.withholdingTaxOnInterest, withholdingTaxOnDividend: s.withholdingTaxOnDividend,
      statutoryReserveRate: s.statutoryReserveRate, loanableFundsCapRate: s.loanableFundsCapRate,
    };
    const { response, error } = await api.PUT("/api/v1/tenant-settings", { params: { header: { "If-Match": read.response.headers.get("etag")! } }, body: input });
    expect(response.status).toBe(422);
    expect(error).toMatchObject({ code: "MD_NO_CHANGES" });
    expect((await api.GET("/api/v1/tenant-settings")).data!.pendingChange).toBeNull();
  });

  it("reads one holiday with an ETag, and a change sent with it is accepted", async () => {
    const sb = newSandbox();
    const api = as("TENANT_ADMIN", sb);
    const { data: list } = await api.GET("/api/v1/holidays", { params: { query: { from: "2026-09-11", to: "2027-09-10" } } });
    const genna = list!.items.find((h) => h.nameEn.startsWith("Genna"))!;
    const { data, response } = await api.GET("/api/v1/holidays/{id}", { params: { path: { id: genna.id } } });
    expect(data!.nameEn).toBe(genna.nameEn);
    const etag = response.headers.get("etag")!;
    expect(etag).toMatch(/^W\/"\d+"$/);
    const { response: removed } = await api.DELETE("/api/v1/holidays/{id}", { params: { path: { id: genna.id }, header: { "If-Match": etag } } });
    expect(removed.status).toBe(202);
  });

  it("names the record of a change request in the reader's language, whoever submitted it", async () => {
    const sb = newSandbox();
    const { data: ref } = await createBranch(sb);
    const read = (lang: string) =>
      createStaffApi({ baseUrl: MOCK_API_ORIGIN, headers: { [DEV_ROLE_HEADER]: "MANAGER", [DEV_SANDBOX_HEADER]: sb, "Accept-Language": lang } })
        .GET("/api/v1/approvals/{id}", { params: { path: { id: ref!.changeRequestId } } });
    expect((await read("am")).data!.entityLabel).toBe("ካዛንቺስ");
    expect((await read("en")).data!.entityLabel).toBe("Kazanchis");
    const { data: list } = await createStaffApi({ baseUrl: MOCK_API_ORIGIN, headers: { [DEV_ROLE_HEADER]: "MANAGER", [DEV_SANDBOX_HEADER]: sb, "Accept-Language": "am" } })
      .GET("/api/v1/approvals", { params: { query: { view: "TO_DECIDE" } } });
    expect(list!.items.map((i) => i.entityLabel)).toContain("ገርጂ");
    // Referenced values (region, manager…) are labelled in the reader's language too (docs/13).
    const { data: regionsAm } = await createStaffApi({ baseUrl: MOCK_API_ORIGIN, headers: { [DEV_ROLE_HEADER]: "MANAGER", [DEV_SANDBOX_HEADER]: sb, "Accept-Language": "am" } }).GET("/api/v1/lookups/regions");
    const region = (await read("am")).data!.changes.find((c) => c.field === "regionId")!;
    expect(region.afterLabel).toBe(regionsAm!.find((r) => r.id === region.after)!.label);
    expect(region.afterLabel).toMatch(/[\u1200-\u137F]/);
  });

  it("a submitted change stays invisible until a different user approves it", async () => {
    const sb = newSandbox();
    const { data: ref, response } = await createBranch(sb);
    expect(response.status).toBe(202);
    expect(ref!.status).toBe("PENDING");

    const pending = await as("TENANT_ADMIN", sb).GET("/api/v1/branches", { params: { query: { search: "Kazanchis" } } });
    expect(pending.data!.items).toHaveLength(1);
    expect(pending.data!.items[0]!.status).toBe("PENDING_APPROVAL");

    const { response: approved } = await decide(sb, "MANAGER", ref!.changeRequestId, "approve");
    expect(approved.status).toBe(200);
    const after = await as("TENANT_ADMIN", sb).GET("/api/v1/branches", { params: { query: { search: "Kazanchis" } } });
    expect(after.data!.items[0]!.status).toBe("ACTIVE");
  });

  it("the maker cannot approve their own change: 422 APR_SELF_APPROVAL", async () => {
    const sb = newSandbox();
    const { data: ref } = await createBranch(sb);
    const { error, response } = await decide(sb, "TENANT_ADMIN", ref!.changeRequestId, "approve");
    expect(response.status).toBe(422);
    expect(error).toMatchObject({ code: "APR_SELF_APPROVAL" });
    const list = await as("TENANT_ADMIN", sb).GET("/api/v1/approvals", { params: { query: { view: "MINE" } } });
    expect(list.data!.items.find((r) => r.id === ref!.changeRequestId)!.canDecide).toBe(false);
  });

  it("a decided request answers 409 APR_ALREADY_DECIDED", async () => {
    const sb = newSandbox();
    const { data: ref } = await createBranch(sb);
    const ifMatch = await etagOfRequest(sb, ref!.changeRequestId);
    await decide(sb, "MANAGER", ref!.changeRequestId, "approve");
    const { error, response } = await as("MANAGER", sb).POST("/api/v1/approvals/{id}/approve", {
      params: { path: { id: ref!.changeRequestId }, header: { "If-Match": ifMatch, "Idempotency-Key": crypto.randomUUID() } },
      body: {},
    });
    expect(response.status).toBe(409);
    expect(error).toMatchObject({ code: "APR_ALREADY_DECIDED" });
  });

  it("reject and return need a comment: 422 APR_COMMENT_REQUIRED", async () => {
    const sb = newSandbox();
    const { data: ref } = await createBranch(sb);
    for (const decision of ["reject", "return"] as const) {
      const { error, response } = await decide(sb, "MANAGER", ref!.changeRequestId, decision, "  ");
      expect(response.status).toBe(422);
      expect(error).toMatchObject({ code: "APR_COMMENT_REQUIRED" });
    }
    const { data } = await decide(sb, "MANAGER", ref!.changeRequestId, "return", "Add the manager.");
    expect(data!.status).toBe("RETURNED");
    expect(data!.decisionComment).toBe("Add the manager.");
  });

  it("an edit while a change is pending answers 409 MD_CHANGE_PENDING", async () => {
    const sb = newSandbox();
    const admin = as("TENANT_ADMIN", sb);
    const { data: list } = await admin.GET("/api/v1/branches", { params: { query: { search: "Bole" } } });
    const bole = list!.items[0]!;
    const { response: read } = await admin.GET("/api/v1/branches/{id}", { params: { path: { id: bole.id } } });
    const etag = read.headers.get("etag")!;
    const body = { code: bole.code, nameEn: bole.nameEn, nameAm: bole.nameAm, regionId: bole.regionId, zoneId: bole.zoneId ?? null, woredaId: bole.woredaId ?? null, kebele: bole.kebele ?? null, phone: "0116612241", managerId: bole.managerId ?? null };
    const first = await admin.PUT("/api/v1/branches/{id}", { params: { path: { id: bole.id }, header: { "If-Match": etag } }, body });
    expect(first.response.status).toBe(202);
    const second = await admin.PUT("/api/v1/branches/{id}", { params: { path: { id: bole.id }, header: { "If-Match": etag } }, body });
    expect(second.response.status).toBe(409);
    expect(second.error).toMatchObject({ code: "MD_CHANGE_PENDING" });
  });

  it("a stale If-Match answers 412 and a missing one 428", async () => {
    const sb = newSandbox();
    const admin = as("TENANT_ADMIN", sb);
    const { data: settings, response } = await admin.GET("/api/v1/tenant-settings");
    const { profile, baseCurrency, currencyDecimals, pagumeRule, businessDate, pendingChange, ...input } = settings!;
    void [profile, baseCurrency, currencyDecimals, pagumeRule, businessDate, pendingChange, response];
    const stale = await admin.PUT("/api/v1/tenant-settings", { params: { header: { "If-Match": 'W/"999"' } }, body: input });
    expect(stale.response.status).toBe(412);
    const missing = await fetch(`${MOCK_API_ORIGIN}/api/v1/tenant-settings`, {
      method: "PUT",
      headers: { [DEV_ROLE_HEADER]: "TENANT_ADMIN", [DEV_SANDBOX_HEADER]: sb, "content-type": "application/json" },
      body: JSON.stringify(input),
    });
    expect(missing.status).toBe(428);
  });

  it("the same Idempotency-Key creates one change request", async () => {
    const sb = newSandbox();
    const key = crypto.randomUUID();
    const first = await createBranch(sb, key);
    const second = await createBranch(sb, key);
    expect(second.data!.changeRequestId).toBe(first.data!.changeRequestId);
    const { data } = await as("TENANT_ADMIN", sb).GET("/api/v1/branches", { params: { query: { search: "Kazanchis" } } });
    expect(data!.items).toHaveLength(1);
  });

  it("a locked code cannot change: 422 MD_CODE_LOCKED", async () => {
    const sb = newSandbox();
    const admin = as("TENANT_ADMIN", sb);
    const { data: list } = await admin.GET("/api/v1/branches", { params: { query: { search: "Bole" } } });
    const bole = list!.items[0]!;
    expect(bole.codeInUse).toBe(true);
    const { response: read } = await admin.GET("/api/v1/branches/{id}", { params: { path: { id: bole.id } } });
    const { error, response } = await admin.PUT("/api/v1/branches/{id}", {
      params: { path: { id: bole.id }, header: { "If-Match": read.headers.get("etag")! } },
      body: { code: "BOLE2", nameEn: bole.nameEn, nameAm: bole.nameAm, regionId: bole.regionId },
    });
    expect(response.status).toBe(422);
    expect(error).toMatchObject({ code: "MD_CODE_LOCKED" });
  });

  it("two sandboxes never see each other's changes", async () => {
    const a = newSandbox();
    const b = newSandbox();
    await createBranch(a);
    const { data } = await as("TENANT_ADMIN", b).GET("/api/v1/branches", { params: { query: { search: "Kazanchis" } } });
    expect(data!.items).toHaveLength(0);
  });

  it("history lists submit and approve with before/after values", async () => {
    const sb = newSandbox();
    const { data: ref } = await createBranch(sb);
    await decide(sb, "MANAGER", ref!.changeRequestId, "approve");
    const { data: request } = await as("MANAGER", sb).GET("/api/v1/approvals/{id}", { params: { path: { id: ref!.changeRequestId } } });
    const { data } = await as("MANAGER", sb).GET("/api/v1/audit", { params: { query: { entityType: "BRANCH", entityId: request!.entityId } } });
    expect(data!.items.map((e) => e.action)).toEqual(["APPROVE", "SUBMIT"]);
    expect(data!.items[1]!.changes).toContainEqual(expect.objectContaining({ field: "code", before: null, after: "KAZANCHIS" }));
  });

  it("seeded 2019 E.C. holidays fall on the right Gregorian dates", async () => {
    const { data } = await as("TENANT_ADMIN", newSandbox()).GET("/api/v1/holidays", { params: { query: { from: "2026-09-11", to: "2027-09-10" } } });
    const byName = Object.fromEntries(data!.items.map((h) => [h.nameEn, h.date]));
    expect(byName).toMatchObject({
      Enkutatash: "2026-09-11",
      Meskel: "2026-09-27",
      Genna: "2027-01-07",
      Timket: "2027-01-19",
      "Victory of Adwa": "2027-03-02",
    });
  });

  it("the manager sees 3 approvals waiting, the credit committee 0", async () => {
    const sb = newSandbox();
    const manager = await as("MANAGER", sb).GET("/api/v1/session");
    const committee = await as("CREDIT_COMMITTEE", sb).GET("/api/v1/session");
    expect(manager.data!.pendingApprovalsCount).toBe(3);
    expect(committee.data!.pendingApprovalsCount).toBe(0);
  });

  it("no two dev roles are the same person, so maker and checker are always different people", async () => {
    const sb = newSandbox();
    const names = new Set<string>();
    for (const role of ["TENANT_ADMIN", "MANAGER", "MASTER_DATA_OFFICER", "LOAN_OFFICER", "CREDIT_COMMITTEE", "TELLER", "ACCOUNTANT", "AUDITOR", "EMPLOYER_LIAISON"]) {
      const { data } = await as(role, sb).GET("/api/v1/session");
      names.add(data!.user.fullName);
    }
    expect(names.size).toBe(9);
  });
});
