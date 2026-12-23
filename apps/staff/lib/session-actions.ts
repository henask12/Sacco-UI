"use server";

import { hasLocale } from "next-intl";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { routing } from "@/i18n/routing";
import { resolveApiMode } from "./api-mode";
import { DEV_EXPIRED_COOKIE, DEV_ROLE_COOKIE, DEV_SUSPENDED_COOKIE } from "./dev-cookies";

/** Signs the user out. Sample-data mode forgets the sample role; Phase 1A ends the IAM session. */
export async function signOut(locale: string) {
  if (!hasLocale(routing.locales, locale)) throw new Error(`Unknown language "${locale}"`);
  const mode = resolveApiMode({ NEXT_PUBLIC_API_MODE: process.env.NEXT_PUBLIC_API_MODE, NODE_ENV: process.env.NODE_ENV });
  if (mode !== "mock") throw new Error("Signing out through the IAM is not available yet (Phase 1A)");
  const jar = await cookies();
  jar.delete(DEV_ROLE_COOKIE);
  jar.delete(DEV_EXPIRED_COOKIE);
  jar.delete(DEV_SUSPENDED_COOKIE);
  redirect(`/${locale}/dev/sign-in`);
}
