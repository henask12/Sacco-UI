import { HttpResponse } from "msw";
import { DEV_ROLE_HEADER, DEV_SANDBOX_HEADER } from "../constants";
import { DEV_ROLE_PERMISSIONS, isDevRole, type DevRole } from "../dev-roles";
import { problem } from "../problem";
import type { Seed } from "../seed";
import type { Actor } from "./change-requests";
import { getSandbox, type Lang, type Sandbox } from "./sandbox";
import { MockProblem } from "./types";

/** Weak ETag from a record version (docs/13 §8). */
export const etagOf = (version: number) => `W/"${version}"`;

export interface Ctx {
  sb: Sandbox;
  role: DevRole;
  actor: Actor;
  lang: Lang;
  request: Request;
}

const MAKER_IP = "10.20.4.31";
const CHECKER_IP = "10.20.4.17";

/** Resolves the dev identity and sandbox, runs the handler and turns MockProblem into ProblemDetails. */
export function route(seed: Seed, permission: string | null, run: (ctx: Ctx) => Response | Promise<Response>) {
  return async ({ request }: { request: Request }) => {
    const role = request.headers.get(DEV_ROLE_HEADER);
    if (!isDevRole(role)) return problem(401, "AUTH_SESSION_REQUIRED", "Sign in to continue");
    const permissions = DEV_ROLE_PERMISSIONS[role];
    if (permission && !permissions.includes(permission as never)) return problem(403, "AUTH_FORBIDDEN", "You do not have permission for this");
    const person = seed.staffFor(role);
    const ctx: Ctx = {
      sb: getSandbox(request.headers.get(DEV_SANDBOX_HEADER), seed),
      role,
      actor: { person: { id: person.id, name: person.fullName }, permissions, ip: permissions.includes("masterdata.approve") ? CHECKER_IP : MAKER_IP },
      lang: request.headers.get("accept-language")?.toLowerCase().startsWith("am") ? "am" : "en",
      request,
    };
    try {
      return await run(ctx);
    } catch (error) {
      if (error instanceof MockProblem) return problemWithErrors(error.status, error.code, error.message, error.errors);
      throw error;
    }
  };
}

export function problemWithErrors(status: number, code: string, title: string, errors?: Record<string, string[]>) {
  if (!errors) return problem(status, code, title);
  return HttpResponse.json({ type: `https://sacco.local/problems/${code}`, title, status, code, errors }, { status, headers: { "content-type": "application/problem+json" } });
}

/** 428 when If-Match is missing, 412 when it names an older version. */
export function requireIfMatch(request: Request, version: number) {
  const ifMatch = request.headers.get("if-match");
  if (!ifMatch) throw new MockProblem(428, "PRECONDITION_REQUIRED", "If-Match is required");
  if (ifMatch !== etagOf(version)) throw new MockProblem(412, "PRECONDITION_FAILED", "The record changed since it was read");
}

/** Same Idempotency-Key + method + path → the first answer again; nothing is created twice. */
export async function idempotent(ctx: Ctx, run: () => Response | Promise<Response>) {
  const key = ctx.request.headers.get("idempotency-key");
  if (!key) throw new MockProblem(400, "VALIDATION_FAILED", "Idempotency-Key is required", { "Idempotency-Key": ["Required"] });
  const id = `${ctx.request.method} ${new URL(ctx.request.url).pathname} ${key}`;
  const seen = ctx.sb.idempotency.get(id);
  if (seen) return HttpResponse.json(seen.body as never, { status: seen.status, headers: seen.status >= 400 ? { "content-type": "application/problem+json" } : undefined });
  let response: Response;
  try {
    response = await run();
  } catch (error) {
    // An error answer is stored under the key as well (docs/13 §8): a repeat returns the same 4xx.
    if (!(error instanceof MockProblem) || error.status >= 500) throw error;
    response = problemWithErrors(error.status, error.code, error.message, error.errors);
  }
  if (response.status < 500) ctx.sb.idempotency.set(id, { status: response.status, body: await response.clone().json() });
  return response;
}

export async function readJson<T>(request: Request): Promise<T> {
  try {
    return (await request.json()) as T;
  } catch {
    throw new MockProblem(400, "VALIDATION_FAILED", "The body is not valid JSON");
  }
}

/** Collects field errors; throws 400 VALIDATION_FAILED when any (docs/13 §7). */
export class Checks {
  private errors: Record<string, string[]> = {};
  require(field: string, value: unknown) {
    if (value === undefined || value === null || (typeof value === "string" && value.trim() === "")) this.add(field, "Required");
    return this;
  }
  pattern(field: string, value: unknown, re: RegExp) {
    if (typeof value === "string" && value !== "" && !re.test(value)) this.add(field, "Invalid format");
    return this;
  }
  maxLength(field: string, value: unknown, max: number) {
    if (typeof value === "string" && value.length > max) this.add(field, `At most ${max} characters`);
    return this;
  }
  add(field: string, message: string) {
    (this.errors[field] ??= []).push(message);
    return this;
  }
  done() {
    if (Object.keys(this.errors).length) throw new MockProblem(400, "VALIDATION_FAILED", "Check the highlighted fields", this.errors);
  }
}

export const RATE = /^(0(\.\d{1,6})?|1(\.0{1,6})?)$/;

export function pageOf<T>(items: T[], url: URL) {
  const page = Math.max(1, Number(url.searchParams.get("page") ?? 1) || 1);
  const pageSize = Math.min(200, Math.max(1, Number(url.searchParams.get("pageSize") ?? 25) || 25));
  return { items: items.slice((page - 1) * pageSize, page * pageSize), totalCount: items.length };
}

export function sortBy<T>(items: T[], sort: string | null, fields: Record<string, (item: T) => string | number>, fallback: string) {
  const key = sort ?? fallback;
  const desc = key.startsWith("-");
  const get = fields[desc ? key.slice(1) : key] ?? fields[fallback.replace(/^-/, "")]!;
  return [...items].sort((a, b) => {
    const x = get(a);
    const y = get(b);
    const order = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y));
    return desc ? -order : order;
  });
}
