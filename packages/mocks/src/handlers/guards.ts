import { http } from "msw";
import { DEV_EXPIRED_HEADER, MOCK_API_ORIGIN } from "../constants";
import { problem } from "../problem";

/** Runs first: an expired session fails every route, like the real API. Otherwise falls through. */
export const expiredSessionGuard = http.all(`${MOCK_API_ORIGIN}/*`, ({ request }) => {
  if (request.headers.get(DEV_EXPIRED_HEADER) === "1")
    return problem(401, "AUTH_SESSION_EXPIRED", "Your session has expired", "Sign in again to continue.");
  return undefined;
});

/** Runs last: a route the contract may have but the sample data does not implement yet. */
export const notImplementedFallback = http.all(`${MOCK_API_ORIGIN}/*`, ({ request }) =>
  problem(
    404,
    "MOCK_ROUTE_NOT_IMPLEMENTED",
    "No sample data for this route yet",
    `${request.method} ${new URL(request.url).pathname} has no sample-data handler.`,
  ),
);
