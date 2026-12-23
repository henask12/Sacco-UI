import type { CalendarLocale } from "@sacco/lib/calendar";
import type { CalendarKind } from "@sacco/ui/sacco/date-text";
import { Building2 } from "lucide-react";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import type { SessionContext } from "@/lib/permissions";
import { LocaleSwitcher } from "../locale-switcher";
import { BusinessDate } from "./business-date";
import { CalendarSwitcher } from "./calendar-switcher";
import { MobileNav } from "./mobile-nav";
import { SidebarNav } from "./sidebar-nav";
import { UserMenu } from "./user-menu";
import { Link } from "@/i18n/navigation";

export interface AppShellProps {
  session: SessionContext;
  locale: CalendarLocale;
  calendar: CalendarKind;
  /** Shows the "Sample data" banner (development only). */
  sampleData: boolean;
  children: ReactNode;
}

/** Staff app frame from the approved Subframe "Staff shell": sidebar, top bar, banner, content. */
export function AppShell({ session, locale, calendar, sampleData, children }: AppShellProps) {
  const t = useTranslations();
  const am = locale === "am";
  const tenantName = am ? session.tenant.nameAm : session.tenant.nameEn;
  const branchName = am ? session.branch.nameAm : session.branch.nameEn;
  const userName = (am ? session.user.fullNameAm : undefined) ?? session.user.fullName;
  const role = session.user.roles[0];
  const roleLabel = role && t.has(`role.${role}`) ? t(`role.${role}`) : undefined;
  const canApprove = session.permissions.includes("approvals.view");
  const tenantInitials = session.tenant.nameEn.split(/\s+/).slice(0, 2).map((w) => w[0]).join("").toUpperCase();

  const tenantMark = (
    <span className="flex min-w-0 items-center gap-3">
      <span aria-hidden className="flex size-8 shrink-0 items-center justify-center rounded-md bg-primary text-xs font-semibold text-primary-foreground">
        {tenantInitials}
      </span>
      <span className="flex min-w-0 flex-col">
        <span title={tenantName} className="truncate text-sm font-semibold text-sidebar-foreground">{tenantName}</span>
        <span className="text-xs text-muted-foreground">{t("shell.staff")}</span>
      </span>
    </span>
  );
  const switches = (
    <>
      <LocaleSwitcher />
      <CalendarSwitcher value={calendar} />
    </>
  );

  return (
    <div className="flex min-h-dvh w-full">
      <a href="#content" className="sr-only z-50 rounded-md bg-card px-3 py-2 text-sm font-semibold focus:not-sr-only focus:fixed focus:left-2 focus:top-2">
        {t("shell.skipToContent")}
      </a>
      <aside className="sticky top-0 hidden h-dvh w-16 shrink-0 flex-col border-r border-sidebar-border bg-sidebar md:flex lg:w-60">
        <div className="flex h-14 shrink-0 items-center border-b border-sidebar-border px-4 max-lg:justify-center max-lg:px-0 [&_span.flex-col]:max-lg:hidden">{tenantMark}</div>
        <div className="flex-1 lg:overflow-y-auto">
          <SidebarNav permissions={session.permissions} collapsible />
        </div>
      </aside>
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-3 border-b border-border bg-card px-4 md:px-6">
          <div className="flex min-w-0 items-center gap-3 lg:gap-5">
            <MobileNav permissions={session.permissions} header={tenantMark} switches={switches} approvalsCount={canApprove ? session.pendingApprovalsCount : null} />
            <div className="flex min-w-0 items-center gap-2">
              <Building2 aria-hidden className="size-4 shrink-0 text-muted-foreground max-sm:hidden" />
              <span title={t("shell.branch", { name: branchName })} className="truncate text-sm font-semibold">{t("shell.branch", { name: branchName })}</span>
            </div>
            <span aria-hidden className="h-6 w-px shrink-0 bg-border max-sm:hidden" />
            <BusinessDate iso={session.businessDate} calendar={calendar} locale={locale} />
          </div>
          <div data-testid="top-bar-actions" className="flex shrink-0 items-center gap-3">
            {canApprove ? (
              <Link
                href="/approvals"
                className="flex h-8 items-center gap-2 rounded-md border border-border px-3 hover:bg-muted focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring max-md:hidden"
              >
                <span className="text-sm">{t("shell.approvals")}</span>{" "}
                <span aria-hidden data-testid="approvals-count" className="flex h-5 min-w-5 items-center justify-center rounded-sm bg-primary px-1.5 text-xs font-semibold text-primary-foreground">
                  {session.pendingApprovalsCount}
                </span>
                <span className="sr-only">{t("shell.approvalsWaiting", { count: session.pendingApprovalsCount })}</span>
              </Link>
            ) : null}
            <div className="flex items-center gap-3 max-xl:hidden">{switches}</div>
            <UserMenu name={userName} roleLabel={roleLabel} locale={locale} />
          </div>
        </header>
        {sampleData ? (
          <div role="note" className="flex items-center gap-2 border-b border-warning/50 bg-warning/15 px-4 py-1.5 text-xs text-warning-foreground md:px-6">
            <span className="font-semibold">{t("shell.sampleDataTitle")}</span>
            <span>{t("shell.sampleData")}</span>
          </div>
        ) : null}
        <main id="content" tabIndex={-1} className="flex min-w-0 flex-1 flex-col gap-5 px-4 py-4 outline-none md:px-6 md:py-6">
          {children}
        </main>
      </div>
    </div>
  );
}
