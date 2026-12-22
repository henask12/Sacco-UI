import { NoPermission } from "@sacco/ui/sacco/empty-state";
import { PageHeader } from "@sacco/ui/sacco/page-header";
import { hasLocale } from "next-intl";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { routing } from "@/i18n/routing";
import { hasAnyModulePermission, visibleNav } from "@/lib/nav";
import { getSession } from "@/lib/session";

/**
 * Home: the modules this user can open. No figures until the modules behind them exist
 * (the dashboard is added with requirement-backed figures only, spec §7.5).
 */
export default async function HomePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  if (!hasLocale(routing.locales, locale)) notFound();
  setRequestLocale(locale);
  const t = await getTranslations();
  const session = await getSession();
  const modules = visibleNav(session.permissions);
  const tenantName = locale === "am" ? session.tenant.nameAm : session.tenant.nameEn;

  return (
    <>
      <PageHeader title={t("home.title")} description={tenantName} />
      {modules.length > 0 ? (
        <section aria-labelledby="modules-heading" className="flex flex-col gap-3">
          <h2 id="modules-heading" className="text-base font-semibold">
            {t("home.modules")}
          </h2>
          <ul className="flex flex-col divide-y divide-border rounded-lg border border-border bg-card">
            {modules.map((m) => (
              <li key={m.id}>
                <Link href={m.href} className="flex h-11 items-center px-4 text-sm font-semibold hover:bg-muted">
                  {t(m.labelKey)}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ) : hasAnyModulePermission(session.permissions) ? (
        <p className="max-w-prose text-sm text-muted-foreground">{t("home.comingSoon")}</p>
      ) : (
        // Shown in the page, not the sidebar, so it is seen on phones and tablets too.
        <NoPermission title={t("shell.noModulesTitle")} description={t("shell.noModules")} />
      )}
    </>
  );
}
