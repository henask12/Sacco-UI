import { createStaffApi } from "@sacco/api-client";
import { SOD_PAIRS } from "@sacco/lib/permissions";
import { setupServer } from "msw/node";
import { afterAll, afterEach, beforeAll, describe, expect, it } from "vitest";
import {
  DEV_EXPIRED_HEADER,
  DEV_ROLE_HEADER,
  DEV_SUSPENDED_HEADER,
  DEV_ROLE_PERMISSIONS,
  MOCK_API_ORIGIN,
  createStaffHandlers,
} from "./index";

const server = setupServer(...createStaffHandlers());
beforeAll(() => server.listen({ onUnhandledFrame: "error" }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

const api = (headers: Record<string, string>) => createStaffApi({ baseUrl: MOCK_API_ORIGIN, headers });

describe("staff sample data", () => {
  it("session permissions match the dev role", async () => {
    const { data, response } = await api({ [DEV_ROLE_HEADER]: "TELLER" }).GET("/api/v1/session");
    expect(response.status).toBe(200);
    expect(data!.permissions).toEqual(DEV_ROLE_PERMISSIONS.TELLER);
    expect(data!.user.roles).toEqual(["TELLER"]);
    expect(data!.businessDate).toBe("2026-12-22");
    expect(data!.tenant.displayCalendar).toBe("ETHIOPIAN");
  });

  it("the same seed gives the same session", async () => {
    const first = await api({ [DEV_ROLE_HEADER]: "MANAGER" }).GET("/api/v1/session");
    const second = await api({ [DEV_ROLE_HEADER]: "MANAGER" }).GET("/api/v1/session");
    expect(second.data).toEqual(first.data);
  });

  it("amount limits are decimal strings, never numbers", async () => {
    const { data } = await api({ [DEV_ROLE_HEADER]: "TELLER" }).GET("/api/v1/session");
    expect(data!.amountLimits.length).toBeGreaterThan(0);
    for (const limit of data!.amountLimits) expect(limit.maxAmount).toMatch(/^\d+\.\d{2}$/);
  });

  it("no dev role means 401 AUTH_SESSION_REQUIRED", async () => {
    const { error, response } = await api({}).GET("/api/v1/session");
    expect(response.status).toBe(401);
    expect(response.headers.get("content-type")).toContain("application/problem+json");
    expect(error).toMatchObject({ status: 401, code: "AUTH_SESSION_REQUIRED" });
  });

  it("an expired session answers 401 AUTH_SESSION_EXPIRED on every route", async () => {
    const headers = { [DEV_ROLE_HEADER]: "TELLER", [DEV_EXPIRED_HEADER]: "1" };
    const session = await fetch(`${MOCK_API_ORIGIN}/api/v1/session`, { headers });
    const other = await fetch(`${MOCK_API_ORIGIN}/api/v1/members`, { headers });
    for (const res of [session, other]) {
      expect(res.status).toBe(401);
      expect((await res.json()).code).toBe("AUTH_SESSION_EXPIRED");
    }
  });

  it("a suspended SACCO answers 403 TEN_SUSPENDED for the session", async () => {
    const { error, response } = await api({ [DEV_ROLE_HEADER]: "TELLER", [DEV_SUSPENDED_HEADER]: "1" }).GET("/api/v1/session");
    expect(response.status).toBe(403);
    expect(error).toMatchObject({ status: 403, code: "TEN_SUSPENDED" });
  });

  it("routes not implemented yet answer 404 MOCK_ROUTE_NOT_IMPLEMENTED", async () => {
    const res = await fetch(`${MOCK_API_ORIGIN}/api/v1/members`, { headers: { [DEV_ROLE_HEADER]: "TELLER" } });
    expect(res.status).toBe(404);
    expect((await res.json()).code).toBe("MOCK_ROUTE_NOT_IMPLEMENTED");
  });

  it("tenant admin edits settings, manager approves them, and no role holds both", () => {
    expect(DEV_ROLE_PERMISSIONS.TENANT_ADMIN).toEqual(expect.arrayContaining(["settings.edit", "audit.view"]));
    expect(DEV_ROLE_PERMISSIONS.MANAGER).toContain("masterdata.approve");
    expect(DEV_ROLE_PERMISSIONS.AUDITOR).not.toContain("settings.edit");
    expect(SOD_PAIRS).toContainEqual(["settings.edit", "masterdata.approve"]);
  });

  it("no dev role holds both permissions of a segregation-of-duties pair", () => {
    for (const [role, perms] of Object.entries(DEV_ROLE_PERMISSIONS))
      for (const [a, b] of SOD_PAIRS)
        expect(perms.includes(a) && perms.includes(b), `${role} holds ${a} and ${b}`).toBe(false);
  });

  it("the auditor can only view", () => {
    for (const p of DEV_ROLE_PERMISSIONS.AUDITOR) expect(p).toMatch(/\.view$/);
    expect(DEV_ROLE_PERMISSIONS.NO_ACCESS).toEqual([]);
  });
});
