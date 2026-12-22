import { NextResponse, type NextRequest } from "next/server";
import { apiConnection } from "@/lib/api";

/**
 * BFF proxy: client components call /api/proxy/<path>; the staff server forwards to the API's
 * /api/v1/<path> with its own identity. Only allow-listed client headers are passed on, so a
 * browser can never choose the tenant, member or role.
 */
const FORWARDED_REQUEST_HEADERS = ["accept", "accept-language", "content-type", "if-match", "if-none-match", "idempotency-key"];
const FORWARDED_RESPONSE_HEADERS = ["content-type", "etag", "location", "retry-after"];

async function forward(request: NextRequest, { params }: { params: Promise<{ path: string[] }> }) {
  const { path } = await params;
  if (path.length === 0 || path.some((segment) => segment === "" || segment === "." || segment === ".."))
    return NextResponse.json(
      { title: "Invalid path", status: 400, code: "BFF_INVALID_PATH" },
      { status: 400, headers: { "content-type": "application/problem+json" } },
    );

  const { baseUrl, headers } = await apiConnection();
  const url = new URL(`/api/v1/${path.map(encodeURIComponent).join("/")}${request.nextUrl.search}`, baseUrl);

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
