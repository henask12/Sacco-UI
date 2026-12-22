import { hasLocale } from "next-intl";
import { setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import type { ReactNode } from "react";
import { AppShell } from "@/components/shell/app-shell";
import { routing } from "@/i18n/routing";
import { resolveApiMode } from "@/lib/api-mode";
import { getCalendarPreference } from "@/lib/calendar-preference";
import { SessionProvider } from "@/lib/permissions";
import { getSession } from "@/lib/session";

/** Every page in this group needs a signed-in staff user and sits inside the staff shell. */
export default async function SignedInLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  await connection(); // the session belongs to this request: never prerender
  const session = await getSession(locale);
  const calendar = await getCalendarPreference(session);
  const sampleData = resolveApiMode({ NEXT_PUBLIC_API_MODE: process.env.NEXT_PUBLIC_API_MODE, NODE_ENV: process.env.NODE_ENV }) === "mock";

  return (
    <SessionProvider session={session}>
      <AppShell session={session} locale={locale} calendar={calendar} sampleData={sampleData}>
        {children}
      </AppShell>
    </SessionProvider>
  );
}
