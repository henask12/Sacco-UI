import { redirect } from "next/navigation";
import { cache } from "react";
import { staffApi } from "./api";
import { resolveApiMode } from "./api-mode";
import type { SessionContext } from "./permissions";

/**
 * Loads the signed-in user's context; an unauthenticated or expired session goes to sign-in.
 * Cached per request, so the layout and the page share one API call.
 */
export const getSession = cache(async (locale: string): Promise<SessionContext> => {
  const api = await staffApi();
  const { data, error, response } = await api.GET("/api/v1/session");

  if (response.status === 401) {
    const mode = resolveApiMode({ NEXT_PUBLIC_API_MODE: process.env.NEXT_PUBLIC_API_MODE, NODE_ENV: process.env.NODE_ENV });
    if (mode === "mock") redirect(`/${locale}/dev/sign-in`);
    // Phase 1A: redirect to the IAM's sign-in (PAR + authorization code flow, docs/15).
    throw new Error("Sign-in through the IAM is not available yet (Phase 1A)");
  }
  if (!data) throw new Error(`Loading the session failed: ${response.status} ${error?.code ?? ""}`.trim());
  return data;
});
