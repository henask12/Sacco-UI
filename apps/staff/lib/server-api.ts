import { createStaffApi } from "@sacco/api-client";
import { sessionExpiryMiddleware } from "./session-expiry";

/** Typed staff client for server code; onExpired runs when the API answers 401. */
export function createServerStaffApi(
  connection: { baseUrl: string; headers: Record<string, string> },
  options: { onExpired(): void | Promise<void>; fetch?: (input: Request) => Promise<Response> },
) {
  const api = createStaffApi({ ...connection, ...(options.fetch ? { fetch: options.fetch } : {}) });
  api.use(sessionExpiryMiddleware(options.onExpired));
  return api;
}
