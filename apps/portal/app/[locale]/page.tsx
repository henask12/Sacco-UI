import { todayIsoEat } from "@sacco/lib/calendar";
import { DateText } from "@sacco/ui/sacco/date-text";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { routing } from "@/i18n/routing";

export default async function MemberHomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  await connection(); // dates depend on the current day: render per request
  const t = await getTranslations();
  const today = todayIsoEat();

  return (
    <div className="mx-auto flex min-h-dvh w-full max-w-md flex-col">
      <header className="flex items-center justify-between gap-3 border-b px-4 py-3">
        <span className="font-semibold">{t("app.name")}</span>
        <LocaleSwitcher />
      </header>
      <main className="flex flex-col gap-4 p-4">
        <div className="flex flex-col gap-1">
          <h1 className="text-2xl font-semibold">{t("home.welcome")}</h1>
          <p className="text-sm text-muted-foreground">
            {t("home.today")}: <DateText value={today} calendar="ethiopian" locale={locale} />
          </p>
        </div>
        {(["savings", "loans", "guarantees"] as const).map((card) => (
          <section key={card} className="flex min-h-11 flex-col gap-1 rounded-lg border bg-card p-4">
            <h2 className="font-medium">{t(`home.${card}`)}</h2>
            <p className="text-sm text-muted-foreground">{t("home.comingSoon")}</p>
          </section>
        ))}
      </main>
    </div>
  );
}
