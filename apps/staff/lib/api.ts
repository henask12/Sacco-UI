import { DEV_EXPIRED_HEADER, DEV_ROLE_HEADER, DEV_SANDBOX_HEADER, DEV_SUSPENDED_HEADER, MOCK_API_ORIGIN } from "@sacco/mocks";
import { getLocale } from "next-intl/server";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { resolveApiMode } from "./api-mode";
import { DEV_EXPIRED_COOKIE, DEV_ROLE_COOKIE, DEV_SANDBOX_COOKIE, DEV_SUSPENDED_COOKIE } from "./dev-cookies";
import { createServerStaffApi } from "./server-api";

/** Where the staff server sends API calls, and the identity it adds. Server-side only. */
export async function apiConnection(): Promise<{ baseUrl: string; headers: Record<string, string> }> {
  const mode = resolveApiMode({ NEXT_PUBLIC_API_MODE: process.env.NEXT_PUBLIC_API_MODE, NODE_ENV: process.env.NODE_ENV });

  if (mode === "mock") {
    const jar = await cookies();
    const headers: Record<string, string> = {};
    const role = jar.get(DEV_ROLE_COOKIE)?.value;
    if (role) headers[DEV_ROLE_HEADER] = role;
    if (jar.get(DEV_EXPIRED_COOKIE)?.value === "1") headers[DEV_EXPIRED_HEADER] = "1";
    if (jar.get(DEV_SUSPENDED_COOKIE)?.value === "1") headers[DEV_SUSPENDED_HEADER] = "1";
    const sandbox = jar.get(DEV_SANDBOX_COOKIE)?.value;
    if (sandbox) headers[DEV_SANDBOX_HEADER] = sandbox;
    return { baseUrl: MOCK_API_ORIGIN, headers };
  }

  const baseUrl = process.env.SACCO_API_URL;
  if (!baseUrl) throw new Error("SACCO_API_URL is not set (the staff API address)");
  // Phase 1A adds the DPoP-bound access token from the BFF session here (docs/15).
  return { baseUrl, headers: {} };
}

/** Where an expired or missing session goes: the development sign-in now, the IAM in Phase 1A. */
export async function redirectToSignIn(): Promise<never> {
  const mode = resolveApiMode({ NEXT_PUBLIC_API_MODE: process.env.NEXT_PUBLIC_API_MODE, NODE_ENV: process.env.NODE_ENV });
  const locale = await getLocale();
  if (mode === "mock") redirect(`/${locale}/dev/sign-in`);
  // Phase 1A: redirect to the IAM's sign-in (PAR + authorization code flow, docs/15).
  throw new Error("Sign-in through the IAM is not available yet (Phase 1A)");
}

/**
 * Typed client for the staff API surface, for server components and server actions.
 * Any 401 answer sends the user to sign-in, whichever page or call it comes from.
 */
export async function staffApi() {
  return createServerStaffApi(await apiConnection(), { onExpired: redirectToSignIn });
}
