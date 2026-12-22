import { describe, expect, it, vi } from "vitest";
import { createBrowserStaffApi } from "./browser-api";
import { createServerStaffApi } from "./server-api";

const respond = (status: number) => async () =>
  new Response(JSON.stringify(status === 401 ? { title: "Expired", status, code: "AUTH_SESSION_EXPIRED" } : {}), {
    status,
    headers: { "content-type": "application/json" },
  });

describe("session expiry on any API call", () => {
  it("the server client calls onExpired when the API answers 401", async () => {
    const onExpired = vi.fn();
    const api = createServerStaffApi({ baseUrl: "http://api.test", headers: {} }, { onExpired, fetch: respond(401) });
    await api.GET("/api/v1/session");
    expect(onExpired).toHaveBeenCalledTimes(1);
  });

  it("the server client leaves other answers alone", async () => {
    const onExpired = vi.fn();
    const api = createServerStaffApi({ baseUrl: "http://api.test", headers: {} }, { onExpired, fetch: respond(403) });
    const { response } = await api.GET("/api/v1/session");
    expect(response.status).toBe(403);
    expect(onExpired).not.toHaveBeenCalled();
  });

  it("the browser client (through /api/proxy) calls onExpired on 401", async () => {
    const onExpired = vi.fn();
    const api = createBrowserStaffApi({ baseUrl: "http://staff.test/api/proxy", onExpired, fetch: respond(401) });
    await api.GET("/api/v1/session");
    expect(onExpired).toHaveBeenCalledTimes(1);
  });

  it("the browser client's default sends the user to the current language's start page", async () => {
    const assign = vi.fn();
    vi.stubGlobal("location", { ...window.location, assign });
    document.documentElement.lang = "am";
    const api = createBrowserStaffApi({ baseUrl: "http://staff.test/api/proxy", fetch: respond(401) });
    await api.GET("/api/v1/session");
    expect(assign).toHaveBeenCalledWith("/am");
    vi.unstubAllGlobals();
  });
});
