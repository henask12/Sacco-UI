import type { ProblemDetails } from "@sacco/api-client";
import { HttpResponse } from "msw";

/** An RFC 9457 error response with our stable code (docs/13 §6). */
export function problem(status: number, code: string, title: string, detail?: string) {
  const body: ProblemDetails = { type: `https://sacco.local/problems/${code}`, title, status, code, detail };
  return HttpResponse.json(body, { status, headers: { "content-type": "application/problem+json" } });
}
