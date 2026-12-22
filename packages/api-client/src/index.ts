/**
 * Typed clients for the SACCO API surfaces (docs/13-api-design.md §2).
 * The staff app uses staff + platform; the portal uses member only.
 * In the browser, point baseUrl at the app's own BFF proxy ("/api/proxy"), never at the API directly:
 * the proxy forwards /api/proxy/api/v1/... to the staff API with the server's identity.
 */
import createClient, { type ClientOptions, type Middleware } from "openapi-fetch";
import type { paths as MemberPaths } from "./generated/member";
import type { paths as PlatformPaths } from "./generated/platform";
import type { components as StaffComponents, paths as StaffPaths } from "./generated/staff";

export type { Middleware, MemberPaths, PlatformPaths, StaffComponents, StaffPaths };

export interface SaccoClientOptions extends ClientOptions {
  baseUrl: string;
}

export function createStaffApi(options: SaccoClientOptions) {
  return createClient<StaffPaths>(options);
}

export function createMemberApi(options: SaccoClientOptions) {
  return createClient<MemberPaths>(options);
}

export function createPlatformApi(options: SaccoClientOptions) {
  return createClient<PlatformPaths>(options);
}

/** RFC 9457 ProblemDetails as returned by every surface, with our stable error code. */
export interface ProblemDetails {
  type?: string;
  title: string;
  status: number;
  detail?: string;
  code: string;
  traceId?: string;
  errors?: Record<string, string[]>;
}
