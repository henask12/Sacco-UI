"use client";

import { Input } from "@sacco/ui/components/input";
import { Label } from "@sacco/ui/components/label";
import { DataTable, type DataTableColumn, type TableState } from "@sacco/ui/sacco/data-table";
import { EmptyState } from "@sacco/ui/sacco/empty-state";
import { ListPage } from "@sacco/ui/sacco/page-layouts";
import { PageHeader } from "@sacco/ui/sacco/page-header";
import { StatusBadge } from "@sacco/ui/sacco/status-badge";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useId, useState } from "react";
import { QueryBoundary } from "@/components/query-boundary";
import { Link } from "@/i18n/navigation";
import { usePermissions } from "@/lib/permissions";
import { useTableUrlState } from "@/lib/query/table-url-state";
import { useBranches, type BranchRecord, type RecordStatus } from "./branch-queries";
import { CodeSelect } from "./code-select";

const STATUSES: RecordStatus[] = ["ACTIVE", "INACTIVE", "PENDING_APPROVAL"];
const FILTER_KEYS = ["search", "status"] as const;
const DEFAULTS: TableState = { page: 1, pageSize: 25, filters: {} };
const ALL = "ALL";

/** Branch offices (FR-TEN-006, docs/02 §3). */
export function BranchList() {
  const t = useTranslations();
  const locale = useLocale();
  const { can } = usePermissions();
  const [state, setState] = useTableUrlState(DEFAULTS, FILTER_KEYS);
  const status = STATUSES.find((s) => s === state.filters.status);
  const [search, setSearch] = useState(state.filters.search ?? "");
  const ids = { search: useId(), status: useId() };
  const query = useBranches({ search: state.filters.search || undefined, status, page: state.page ?? 1, pageSize: state.pageSize });

  // Search as you type, a moment after the last key.
  useEffect(() => {
    if ((state.filters.search ?? "") === search) return;
    const timer = setTimeout(() => setState({ ...state, page: 1, filters: { ...state.filters, search } }), 300);
    return () => clearTimeout(timer);
  }, [search, state, setState]);

  const columns: DataTableColumn<BranchRecord>[] = [
    { id: "code", header: t("changeFields.BRANCH.code"), cell: (b) => b.code },
    {
      id: "name",
      header: t("branches.name"),
      cell: (b) => (
        <Link href={`/settings/branches/${b.id}`} className="font-semibold text-foreground underline-offset-4 hover:underline">
          {locale === "am" ? b.nameAm : b.nameEn}
        </Link>
      ),
    },
    { id: "region", header: t("changeFields.BRANCH.regionId"), cell: (b) => b.regionLabel },
    { id: "manager", header: t("changeFields.BRANCH.managerId"), cell: (b) => b.manager?.name ?? <span className="text-muted-foreground">{t("change.none")}</span> },
    { id: "status", header: t("changeFields.BRANCH.status"), cell: (b) => <StatusBadge kind="record" code={b.status} label={t(`status.record.${b.status}`)} /> },
  ];
  const statusOptions = [{ value: ALL, label: t("common.all") }, ...STATUSES.map((s) => ({ value: s, label: t(`status.record.${s}`) }))];

  return (
    <ListPage
      header={
        <PageHeader
          title={t("settings.branches")}
          breadcrumbs={[{ label: t("settings.title"), href: "/settings" }, { label: t("settings.branches") }]}
          breadcrumbLabel={t("common.breadcrumb")}
          linkAs={Link}
          actions={
            can("settings.edit") ? (
              <Link href="/settings/branches/new" className="inline-flex h-9 items-center rounded-md bg-primary px-4 text-sm font-semibold whitespace-nowrap text-primary-foreground hover:bg-primary/90">
                {t("branches.new")}
              </Link>
            ) : null
          }
        />
      }
      filters={
        <>
          <div className="flex flex-col gap-1.5 sm:w-72">
            <Label htmlFor={ids.search}>{t("common.search")}</Label>
            <Input id={ids.search} type="search" value={search} placeholder={t("branches.search")} onChange={(e) => setSearch(e.target.value)} />
          </div>
          <div className="flex flex-col gap-1.5 sm:w-52">
            <Label htmlFor={ids.status}>{t("changeFields.BRANCH.status")}</Label>
            <CodeSelect id={ids.status} value={status ?? ALL} options={statusOptions} onChange={(v) => setState({ ...state, page: 1, filters: { ...state.filters, status: v === ALL ? "" : v } })} />
          </div>
        </>
      }
    >
      <QueryBoundary query={query}>
        {(data) => (
          <DataTable
            caption={t("settings.branches")}
            columns={columns}
            rows={data.items}
            getRowId={(b) => b.id}
            state={state}
            onStateChange={setState}
            paging={{ mode: "page", totalCount: data.totalCount }}
            loading={query.isFetching}
            summary={t("branches.count", { count: data.totalCount })}
            empty={<EmptyState title={t("branches.empty")} />}
            labels={{ previous: t("common.previous"), next: t("common.next"), pageOf: (page, pages) => t("common.pageOf", { page, pages }) }}
          />
        )}
      </QueryBoundary>
    </ListPage>
  );
}
