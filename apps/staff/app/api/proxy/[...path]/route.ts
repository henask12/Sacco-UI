import { NextResponse, type NextRequest } from "next/server";
import { apiConnection } from "@/lib/api";

/**
 * BFF proxy: client components use the typed staff client with baseUrl "/api/proxy", so a call to
 * /api/v1/<path> arrives here as /api/proxy/api/v1/<path> and is forwarded to the API unchanged,
 * with the staff server's own identity. Only the staff surface is reachable (not /api/v1/me or
 * /api/v1/platform), and only allow-listed client headers are passed on, so a browser can never
 * choose the tenant, member or role.
 */
const FORWARDED_REQUEST_HEADERS = ["accept", "accept-language", "content-type", "if-match", "if-none-match", "idempotency-key"];
const FORWARDED_RESPONSE_HEADERS = ["content-type", "etag", "location", "retry-after"];

function problem(status: number, code: string, title: string) {
  return NextResponse.json({ title, status, code }, { status, headers: { "content-type": "application/problem+json" } });
}

async function forward(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  if (path.length === 0 || path.some((segment) => segment === "" || segment === "." || segment === ".."))
    return problem(400, "BFF_INVALID_PATH", "Invalid path");
  const [prefix, version, surface] = path;
  if (prefix !== "api" || version !== "v1" || surface === undefined || surface === "me" || surface === "platform")
    return problem(404, "BFF_ROUTE_NOT_ALLOWED", "Not a staff API route");

  const { baseUrl, headers } = await apiConnection();
  const url = new URL(`/${path.map(encodeURIComponent).join("/")}${request.nextUrl.search}`, baseUrl);

  const outgoing = new Headers();
  for (const name of FORWARDED_REQUEST_HEADERS) {
    const value = request.headers.get(name);
    if (value) outgoing.set(name, value);
  }
  for (const [name, value] of Object.entries(headers)) outgoing.set(name, value);

  const hasBody = request.method !== "GET" && request.method !== "HEAD";
  const upstream = await fetch(url, {
    method: request.method,
    headers: outgoing,
    body: hasBody ? await request.arrayBuffer() : undefined,
    cache: "no-store",
  });

  const responseHeaders = new Headers();
  for (const name of FORWARDED_RESPONSE_HEADERS) {
    const value = upstream.headers.get(name);
    if (value) responseHeaders.set(name, value);
  }
  return new NextResponse(upstream.body, { status: upstream.status, headers: responseHeaders });
}

export { forward as DELETE, forward as GET, forward as PATCH, forward as POST, forward as PUT };
