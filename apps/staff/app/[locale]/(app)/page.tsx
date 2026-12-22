import { todayIsoEat } from "@sacco/lib/calendar";
import { DateText } from "@sacco/ui/sacco/date-text";
import { MoneyText } from "@sacco/ui/sacco/money-text";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { LocaleSwitcher } from "@/components/locale-switcher";
import { routing } from "@/i18n/routing";

const NAV = ["dashboard", "members", "savings", "loans", "teller", "accounting", "reports", "settings"] as const;

export default async function DashboardPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  await connection(); // dates depend on the current day: render per request
  const t = await getTranslations();
  const today = todayIsoEat();

  return (
    <div className="grid min-h-dvh grid-cols-1 md:grid-cols-[15rem_1fr]">
      <aside className="hidden border-r bg-sidebar text-sidebar-foreground md:flex md:flex-col">
        <div className="flex h-14 items-center border-b px-4 font-semibold">{t("app.name")}</div>
        <nav aria-label={t("nav.label")} className="flex flex-col gap-0.5 p-2">
          {NAV.map((item) => (
            <span
              key={item}
              aria-disabled={item !== "dashboard"}
              className={
                item === "dashboard"
                  ? "rounded-md bg-sidebar-accent px-3 py-2 text-sm font-medium"
                  : "rounded-md px-3 py-2 text-sm text-muted-foreground"
              }
            >
              {t(`nav.${item}`)}
            </span>
          ))}
        </nav>
      </aside>

      <div className="flex flex-col">
        <header className="flex h-14 items-center justify-between gap-4 border-b px-4">
          <h1 className="text-lg font-semibold">{t("home.title")}</h1>
          <LocaleSwitcher />
        </header>

        <main className="flex flex-col gap-6 p-4 md:p-6">
          <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="flex flex-col gap-1 rounded-lg border bg-card p-4">
              <span className="text-sm text-muted-foreground">{t("home.businessDate")}</span>
              <DateText value={today} calendar="ethiopian" locale={locale} className="text-xl font-semibold" />
              <DateText value={today} calendar="gregorian" locale={locale} className="text-sm text-muted-foreground" />
            </div>
            <div className="flex flex-col gap-1 rounded-lg border bg-card p-4">
              <span className="text-sm text-muted-foreground">{t("home.sampleAmount")}</span>
              <MoneyText value="1250000.50" locale={locale} className="text-xl font-semibold" />
            </div>
          </section>
          <p className="text-sm text-muted-foreground">{t("home.comingSoon")}</p>
        </main>
      </div>
    </div>
  );
}
