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
});
