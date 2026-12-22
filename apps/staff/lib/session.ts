import { getLocale } from "next-intl/server";
import { redirect } from "next/navigation";
import { cache } from "react";
import { staffApi } from "./api";
import type { SessionContext } from "./permissions";

/**
 * Loads the signed-in user's context; an unauthenticated or expired session goes to sign-in.
 * Cached per request, so the layout and the page share one API call.
 */
export const getSession = cache(async (): Promise<SessionContext> => {
  const api = await staffApi();
  const { data, error, response } = await api.GET("/api/v1/session");

  // 401 never gets here: staffApi() sends the user to sign-in on any 401 (lib/api.ts).
  // 403: signed in, but not a staff user of an active SACCO (AUTH_FORBIDDEN, TEN_SUSPENDED).
  if (response.status === 403) redirect(`/${await getLocale()}/no-access`);
  if (!data) throw new Error(`Loading the session failed: ${response.status} ${error?.code ?? ""}`.trim());
  return data;
});
