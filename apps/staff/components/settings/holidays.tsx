"use client";

import { daysInEthiopianMonth, toEthiopian, toGregorian, WEEKDAY_NAMES_LONG } from "@sacco/lib/calendar";
import { Button } from "@sacco/ui/components/button";
import { Alert } from "@sacco/ui/sacco/alert";
import { DataTable, type DataTableColumn, type TableState } from "@sacco/ui/sacco/data-table";
import { EmptyState } from "@sacco/ui/sacco/empty-state";
import { PageHeader } from "@sacco/ui/sacco/page-header";
import { ProblemAlert } from "@sacco/ui/sacco/problem-alert";
import { StatusBadge } from "@sacco/ui/sacco/status-badge";
import { useQueryClient } from "@tanstack/react-query";
import { useLocale, useTranslations } from "next-intl";
import { useSearchParams } from "next/navigation";
import { useState } from "react";
import { DualDate } from "@/components/dates";
import { QueryBoundary } from "@/components/query-boundary";
import { Link, usePathname, useRouter } from "@/i18n/navigation";
import { useCalendar } from "@/lib/calendar-context";
import { usePermissions, useSession } from "@/lib/permissions";
import { ApiProblem, readEtag, unwrap } from "@/lib/query/api-problem";
import { useStaffApi } from "@/lib/query/use-staff-api";
import { HolidayDialog } from "./holiday-dialog";
import { holidayKeys, useHolidays, type Holiday } from "./holiday-queries";
import { useTenantSettings } from "./queries";
import { StatusAction } from "./status-action";

const WEEKDAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"] as const;
type Notice = { kind: "sent" } | { kind: "problem"; problem: ApiProblem } | null;

/**
 * The year shown and its date range. An Ethiopian year runs from Meskerem 1 to the last day of Pagume;
 * a Gregorian year from 1 January to 31 December. The API works out which holidays fall in it.
 */
function yearRange(calendar: "ethiopian" | "gregorian", year: number) {
  if (calendar === "gregorian") return { from: `${year}-01-01`, to: `${year}-12-31` };
  return { from: toGregorian({ year, month: 1, day: 1 }), to: toGregorian({ year, month: 13, day: daysInEthiopianMonth(year, 13) }) };
}

/** Holidays and non-working days (FR-MD-012, docs/02 §2, §4). */
export function Holidays() {
  const t = useTranslations();
  const locale = useLocale() as "en" | "am";
  const calendar = useCalendar();
  const session = useSession();
  const { can } = usePermissions();
  const api = useStaffApi();
  const client = useQueryClient();
  const router = useRouter();
  const pathname = usePathname();
  const params = useSearchParams();
  const canEdit = can("settings.edit");

  // ?year=e2019 or ?year=g2027: the prefix keeps the year meaningful when the user switches calendars.
  const prefix = calendar === "ethiopian" ? "e" : "g";
  const current = calendar === "ethiopian" ? toEthiopian(session.businessDate).year : Number(session.businessDate.slice(0, 4));
  const fromUrl = params?.get("year") ?? "";
  const year = fromUrl.startsWith(prefix) && /^\d{4}$/.test(fromUrl.slice(1)) ? Number(fromUrl.slice(1)) : current;
  const setYear = (y: number) => router.replace(`${pathname}?year=${prefix}${y}`);
  const { from, to } = yearRange(calendar, year);
  const query = useHolidays(from, to);
  const settings = useTenantSettings();
  const [dialog, setDialog] = useState<{ open: boolean; editId: string | null }>({ open: false, editId: null });
  const [notice, setNotice] = useState<Notice>(null);
  const refresh = () => void client.invalidateQueries({ queryKey: holidayKeys.all });

  async function remove(h: Holiday) {
    setNotice(null);
    try {
      const read = await api.GET("/api/v1/holidays/{id}", { params: { path: { id: h.id } } });
      unwrap(read);
      unwrap(await api.DELETE("/api/v1/holidays/{id}", { params: { path: { id: h.id }, header: { "If-Match": readEtag(read.response) ?? "" } } }));
      setNotice({ kind: "sent" });
    } catch (error) {
      setNotice({ kind: "problem", problem: error instanceof ApiProblem ? error : new ApiProblem({ status: 0, code: "NETWORK_ERROR", title: t("common.loadFailed") }) });
    } finally {
      refresh();
    }
  }

  const columns: DataTableColumn<Holiday>[] = [
    { id: "date", header: t("changeFields.HOLIDAY.date"), cell: (h) => <DualDate iso={h.date} /> },
    { id: "name", header: t("branches.name"), cell: (h) => <span className="font-semibold">{locale === "am" ? h.nameAm : h.nameEn}</span> },
    { id: "recurrence", header: t("changeFields.HOLIDAY.recurrence"), cell: (h) => t(`codes.recurrence.${h.recurrence}`) },
    {
      id: "status",
      header: t("changeFields.BRANCH.status"),
      cell: (h) => (
        <span className="flex flex-wrap gap-1.5">
          <StatusBadge kind="record" code={h.status} label={t(`status.record.${h.status}`)} />
          {h.pendingChange && h.status !== "PENDING_APPROVAL" ? <StatusBadge kind="approval" code="PENDING" label={t("status.approval.PENDING")} /> : null}
        </span>
      ),
    },
    ...(canEdit
      ? [
          {
            id: "actions",
            header: t("references.actions"),
            cell: (h: Holiday) => {
              const name = locale === "am" ? h.nameAm : h.nameEn;
              return (
                <span className="flex gap-2">
                  <Button variant="outline" size="sm" disabled={h.pendingChange !== null} onClick={() => (setNotice(null), setDialog({ open: true, editId: h.id }))}>
                    {t("common.edit")}
                    <span className="sr-only"> {name}</span>
                  </Button>
                  <StatusAction label={t("holidays.remove")} srSuffix={name} title={t("holidays.confirmRemove")} size="sm" disabled={h.pendingChange !== null} onConfirm={() => remove(h)} />
                </span>
              );
            },
          },
        ]
      : []),
  ];

  const s = settings.data?.settings;
  const days = s ? WEEKDAYS.map((d, i) => (s.workingDays.includes(d) ? WEEKDAY_NAMES_LONG[locale][i] : null)).filter(Boolean).join(locale === "am" ? "፣ " : ", ") : "";
  const state: TableState = { pageSize: 500, filters: {} };

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title={t("settings.holidays")}
        breadcrumbs={[{ label: t("settings.title"), href: "/settings" }, { label: t("settings.holidays") }]}
        breadcrumbLabel={t("common.breadcrumb")}
        linkAs={Link}
        actions={
          <div className="flex flex-wrap items-center gap-2">
            <Button variant="outline" onClick={() => setYear(year - 1)}>
              {t("holidays.previousYear")}
            </Button>
            <span className="min-w-12 text-center text-sm font-semibold" aria-live="polite">
              <span className="sr-only">{t("holidays.year")} </span>
              <span data-testid="holiday-year">{year}</span>
            </span>
            <Button variant="outline" onClick={() => setYear(year + 1)}>
              {t("holidays.nextYear")}
            </Button>
            {canEdit ? <Button onClick={() => (setNotice(null), setDialog({ open: true, editId: null }))}>{t("holidays.add")}</Button> : null}
          </div>
        }
      />
      {s ? (
        <div data-testid="holiday-rule" className="flex flex-col gap-2 rounded-lg border border-border bg-card px-4 py-3 text-sm sm:flex-row sm:items-center sm:justify-between">
          <p>{t("holidays.ruleNote", { rule: t(`codes.holidayShiftRule.${s.holidayShiftRule}`), days })}</p>
          <Link href="/settings/organisation" className="shrink-0 font-semibold text-primary underline-offset-4 hover:underline">
            {t("holidays.changeRule")}
          </Link>
        </div>
      ) : null}
      {notice?.kind === "sent" ? <Alert tone="success" title={t("change.sent")} /> : null}
      {notice?.kind === "problem" ? (
        <ProblemAlert
          problem={{
            status: notice.problem.status,
            code: notice.problem.code,
            title: t.has(`problems.${notice.problem.code}` as never) ? t(`problems.${notice.problem.code}` as never) : notice.problem.title,
            traceId: notice.problem.traceId,
          }}
          codeLabel={t("common.errorCode")}
        />
      ) : null}
      <QueryBoundary query={query}>
        {(data) => (
          <DataTable
            caption={`${t("settings.holidays")} ${year}`}
            columns={columns}
            rows={data.items}
            getRowId={(h) => `${h.id}-${h.date}`}
            state={state}
            onStateChange={() => undefined}
            paging={{ mode: "page", totalCount: data.items.length }}
            loading={query.isFetching}
            empty={<EmptyState title={t("holidays.empty")} />}
            labels={{ previous: t("common.previous"), next: t("common.next"), pageOf: (page, pages) => t("common.pageOf", { page, pages }) }}
          />
        )}
      </QueryBoundary>
      <HolidayDialog
        editId={dialog.editId}
        open={dialog.open}
        onOpenChange={(open) => setDialog((d) => ({ ...d, open }))}
        onSent={() => {
          setDialog((d) => ({ ...d, open: false }));
          setNotice({ kind: "sent" });
          refresh();
        }}
      />
    </div>
  );
}
