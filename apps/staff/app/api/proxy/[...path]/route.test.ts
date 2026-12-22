// @vitest-environment node
import { NextRequest } from "next/server";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/api", () => ({
  apiConnection: async () => ({ baseUrl: "http://api.test", headers: { "x-sacco-dev-role": "TELLER" } }),
}));

const { GET, POST } = await import("./route");
const { createStaffApi } = await import("@sacco/api-client");

const fetchSpy = vi.fn(async () => new Response(JSON.stringify({ ok: true }), { status: 200, headers: { "content-type": "application/json" } }));
beforeEach(() => vi.stubGlobal("fetch", fetchSpy));
afterEach(() => {
  vi.unstubAllGlobals();
  fetchSpy.mockClear();
});

const ctx = (path: string[]) => ({ params: Promise.resolve({ path }) });

describe("BFF proxy", () => {
  it("forwards to /api/v1 with the server's identity, never the client's", async () => {
    const request = new NextRequest("http://staff.test/api/proxy/api/v1/session?x=1", {
      headers: { "x-tenant-id": "other-tenant", "x-member-id": "m-1", "x-sacco-dev-role": "MANAGER", accept: "application/json" },
    });
    const response = await GET(request, ctx(["api", "v1", "session"]));
    expect(response.status).toBe(200);
    const [url, init] = fetchSpy.mock.calls[0] as unknown as [URL, RequestInit];
    expect(String(url)).toBe("http://api.test/api/v1/session?x=1");
    const sent = new Headers(init.headers);
    expect(sent.get("x-tenant-id")).toBeNull();
    expect(sent.get("x-member-id")).toBeNull();
    expect(sent.get("x-sacco-dev-role")).toBe("TELLER");
    expect(sent.get("accept")).toBe("application/json");
  });

  it("forwards the body and idempotency key of a write", async () => {
    const request = new NextRequest("http://staff.test/api/proxy/api/v1/members", {
      method: "POST",
      body: JSON.stringify({ name: "Almaz" }),
      headers: { "content-type": "application/json", "idempotency-key": "k-1" },
    });
    await POST(request, ctx(["api", "v1", "members"]));
    const [, init] = fetchSpy.mock.calls[0] as unknown as [URL, RequestInit];
    expect(init.method).toBe("POST");
    expect(new Headers(init.headers).get("idempotency-key")).toBe("k-1");
    expect(new TextDecoder().decode(init.body as ArrayBuffer)).toBe('{"name":"Almaz"}');
  });

  it("refuses path segments that would leave /api/v1", async () => {
    const response = await GET(new NextRequest("http://staff.test/api/proxy/x"), ctx(["api", "v1", "..", "platform", "tenants"]));
    expect(response.status).toBe(400);
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("only reaches the staff API surface, never the member or platform surfaces", async () => {
    for (const path of [["session"], ["api", "v2", "session"], ["api", "v1", "me", "accounts"], ["api", "v1", "platform", "tenants"]]) {
      const response = await GET(new NextRequest(`http://staff.test/api/proxy/${path.join("/")}`), ctx(path));
      expect(response.status, path.join("/")).toBe(404);
    }
    expect(fetchSpy).not.toHaveBeenCalled();
  });

  it("works for the typed client pointed at /api/proxy", async () => {
    let seen: Request | undefined;
    const browserApi = createStaffApi({
      baseUrl: "http://staff.test/api/proxy",
      fetch: async (input: Request) => {
        seen = input;
        const path = new URL(input.url).pathname.replace(/^\/api\/proxy\//, "").split("/");
        return GET(new NextRequest(input), ctx(path));
      },
    });
    const { response } = await browserApi.GET("/api/v1/session");
    expect(response.status).toBe(200);
    expect(new URL(seen!.url).pathname).toBe("/api/proxy/api/v1/session");
    const [url] = fetchSpy.mock.calls[0] as unknown as [URL];
    expect(String(url)).toBe("http://api.test/api/v1/session");
  });
});
