import { Lock } from "lucide-react";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { primaryActionClass, StatusScreen } from "@/components/errors/status-screen";
import { routing } from "@/i18n/routing";
import { signOut } from "@/lib/session-actions";

/** Signed in, but the API refused the session (403): not a staff user of an active SACCO. */
export default async function NoAccessPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations();

  return (
    <main className="flex min-h-dvh flex-col">
      <StatusScreen
        icon={<Lock className="size-6" />}
        title={t("errors.noAccessTitle")}
        action={
          <form action={signOut.bind(null, locale)}>
            <button type="submit" className={primaryActionClass}>
              {t("shell.signOut")}
            </button>
          </form>
        }
      >
        <p>{t("errors.noAccess")}</p>
      </StatusScreen>
    </main>
  );
}
