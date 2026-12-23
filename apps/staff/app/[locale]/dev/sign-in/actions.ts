"use server";

import { isDevRole } from "@sacco/mocks";
import { hasLocale } from "next-intl";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { routing } from "@/i18n/routing";
import { resolveApiMode } from "@/lib/api-mode";
import { DEV_EXPIRED_COOKIE, DEV_ROLE_COOKIE, DEV_SANDBOX_COOKIE, DEV_SUSPENDED_COOKIE } from "@/lib/dev-cookies";

/** Development sign-in: remembers the chosen sample role. Refused outside sample-data mode. */
export async function signInAs(formData: FormData) {
  const mode = resolveApiMode({ NEXT_PUBLIC_API_MODE: process.env.NEXT_PUBLIC_API_MODE, NODE_ENV: process.env.NODE_ENV });
  if (mode !== "mock") throw new Error("The development sign-in exists only in sample-data mode");

  const role = String(formData.get("role") ?? "");
  const locale = String(formData.get("locale") ?? "");
  if (!isDevRole(role)) throw new Error(`Unknown sample role "${role}"`);
  if (!hasLocale(routing.locales, locale)) throw new Error(`Unknown language "${locale}"`);

  const jar = await cookies();
  jar.set(DEV_ROLE_COOKIE, role, { httpOnly: true, sameSite: "lax", path: "/" });
  if (!jar.get(DEV_SANDBOX_COOKIE)) jar.set(DEV_SANDBOX_COOKIE, crypto.randomUUID(), { httpOnly: true, sameSite: "lax", path: "/" });
  jar.delete(DEV_EXPIRED_COOKIE);
  jar.delete(DEV_SUSPENDED_COOKIE);
  redirect(`/${locale}`);
}
