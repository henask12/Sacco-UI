import { createStaffApi } from "@sacco/api-client";
import { DEV_EXPIRED_HEADER, DEV_ROLE_HEADER, MOCK_API_ORIGIN } from "@sacco/mocks";
import { cookies } from "next/headers";
import { resolveApiMode } from "./api-mode";
import { DEV_EXPIRED_COOKIE, DEV_ROLE_COOKIE } from "./dev-cookies";

/** Where the staff server sends API calls, and the identity it adds. Server-side only. */
export async function apiConnection(): Promise<{ baseUrl: string; headers: Record<string, string> }> {
  const mode = resolveApiMode({ NEXT_PUBLIC_API_MODE: process.env.NEXT_PUBLIC_API_MODE, NODE_ENV: process.env.NODE_ENV });

  if (mode === "mock") {
    const jar = await cookies();
    const headers: Record<string, string> = {};
    const role = jar.get(DEV_ROLE_COOKIE)?.value;
    if (role) headers[DEV_ROLE_HEADER] = role;
    if (jar.get(DEV_EXPIRED_COOKIE)?.value === "1") headers[DEV_EXPIRED_HEADER] = "1";
    return { baseUrl: MOCK_API_ORIGIN, headers };
  }

  const baseUrl = process.env.SACCO_API_URL;
  if (!baseUrl) throw new Error("SACCO_API_URL is not set (the staff API address)");
  // Phase 1A adds the DPoP-bound access token from the BFF session here (docs/15).
  return { baseUrl, headers: {} };
}

/** Typed client for the staff API surface, for server components and route handlers. */
export async function staffApi() {
  return createStaffApi(await apiConnection());
}
