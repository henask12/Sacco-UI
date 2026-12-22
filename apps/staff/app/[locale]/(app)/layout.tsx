import { connection } from "next/server";
import type { ReactNode } from "react";
import { SessionProvider } from "@/lib/permissions";
import { getSession } from "@/lib/session";

/** Every page in this group needs a signed-in staff user. */
export default async function SignedInLayout({ children, params }: { children: ReactNode; params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  await connection(); // the session belongs to this request: never prerender
  const session = await getSession(locale);
  return <SessionProvider session={session}>{children}</SessionProvider>;
}
