import { createStaffApi } from "@sacco/api-client";
import { sessionExpiryMiddleware } from "./session-expiry";

/**
 * Typed staff client for client components. Calls go through the BFF proxy (/api/proxy), never
 * straight to the API. On 401 the default reloads the current language's start page, whose layout
 * sends the user to sign-in (development sign-in now, the IAM in Phase 1A).
 */
export function createBrowserStaffApi(options: { baseUrl?: string; onExpired?(): void; fetch?: (input: Request) => Promise<Response> } = {}) {
  const api = createStaffApi({ baseUrl: options.baseUrl ?? "/api/proxy", ...(options.fetch ? { fetch: options.fetch } : {}) });
  // A full reload on purpose: it drops client state from the expired session and re-runs the sign-in check.
  // eslint-disable-next-line @next/next/no-location-assign-relative-destination
  const reload = () => window.location.assign(`/${document.documentElement.lang || "en"}`);
  api.use(sessionExpiryMiddleware(options.onExpired ?? reload));
  return api;
}
