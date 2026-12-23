"use client";

import { Label } from "@sacco/ui/components/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@sacco/ui/components/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@sacco/ui/components/tabs";
import { DataTable, type DataTableColumn, type TableState } from "@sacco/ui/sacco/data-table";
import { EmptyState } from "@sacco/ui/sacco/empty-state";
import { StatusBadge } from "@sacco/ui/sacco/status-badge";
import { useTranslations } from "next-intl";
import { useId, useMemo } from "react";
import { DualDate } from "@/components/dates";
import { QueryBoundary } from "@/components/query-boundary";
import { Link } from "@/i18n/navigation";
import { usePermissions } from "@/lib/permissions";
import { useTableUrlState } from "@/lib/query/table-url-state";
import { useInbox, type ChangeEntityType, type ChangeRequestSummary, type ChangeStatus, type InboxView } from "./queries";

const ENTITY_TYPES: ChangeEntityType[] = ["TENANT_SETTINGS", "BRANCH", "REFERENCE_ITEM", "HOLIDAY"];
const STATUSES: ChangeStatus[] = ["PENDING", "APPROVED", "REJECTED", "RETURNED"];
const FILTER_KEYS = ["view", "entityType", "status"] as const;
const ALL = "ALL";

/** The approvals inbox (FR-MD-016): changes to decide, changes I submitted, and all changes. */
export function ApprovalsInbox() {
  const t = useTranslations();
  const { can } = usePermissions();
  const views = useMemo<InboxView[]>(() => [...(can("masterdata.approve") ? (["TO_DECIDE"] as const) : []), "MINE", "ALL"], [can]);
  const defaults = useMemo<TableState>(() => ({ page: 1, pageSize: 25, sort: "submittedAt", filters: { view: views[0]! } }), [views]);
  const [state, setState] = useTableUrlState(defaults, FILTER_KEYS);
  const view = views.includes(state.filters.view as InboxView) ? (state.filters.view as InboxView) : views[0]!;
  const entityType = ENTITY_TYPES.find((e) => e === state.filters.entityType);
  const status = view === "TO_DECIDE" ? undefined : STATUSES.find((s) => s === state.filters.status);
  const query = useInbox({ view, entityType, status, page: state.page ?? 1, pageSize: state.pageSize, sort: state.sort === "-submittedAt" ? "-submittedAt" : "submittedAt" });
  const ids = { entity: useId(), status: useId() };

  const setFilter = (key: string, value: string | null) =>
    setState({ ...state, page: 1, filters: { ...state.filters, [key]: value && value !== ALL ? value : "" } });

  const columns: DataTableColumn<ChangeRequestSummary>[] = [
    {
      id: "entity",
      header: t("approvals.columns.entity"),
      cell: (r) => (
        <span className="flex flex-col">
          <Link href={`/approvals/${r.id}`} className="font-semibold text-foreground underline-offset-4 hover:underline">
            {r.entityLabel}
          </Link>
          <span className="text-xs text-muted-foreground">{t(`change.entity.${r.entityType}`)}</span>
        </span>
      ),
    },
    { id: "action", header: t("approvals.columns.action"), cell: (r) => t(`change.action.${r.action}`) },
    { id: "submittedBy", header: t("approvals.columns.submittedBy"), cell: (r) => r.maker.name },
    { id: "submittedAt", header: t("approvals.columns.submittedAt"), sortable: true, cell: (r) => <DualDate iso={r.submittedAt} /> },
    { id: "status", header: t("approvals.columns.status"), cell: (r) => <StatusBadge kind="approval" code={r.status} label={t(`status.approval.${r.status}`)} /> },
  ];

  const empty = view === "TO_DECIDE" ? t("approvals.empty") : view === "MINE" && !entityType && !status ? t("approvals.emptyMine") : t("approvals.emptyAll");
  const entityItems = [{ value: ALL, label: t("common.all") }, ...ENTITY_TYPES.map((e) => ({ value: e, label: t(`change.entity.${e}`) }))];
  const statusItems = [{ value: ALL, label: t("common.all") }, ...STATUSES.map((s) => ({ value: s, label: t(`status.approval.${s}`) }))];

  return (
    <Tabs value={view} onValueChange={(v) => setState({ ...state, page: 1, filters: { ...state.filters, view: String(v), status: "" } })}>
      <div className="flex flex-col gap-4">
        <TabsList variant="line" className="max-w-full overflow-x-auto">
          {views.map((v) => (
            <TabsTrigger key={v} value={v}>
              {t(v === "TO_DECIDE" ? "approvals.tabs.toDecide" : v === "MINE" ? "approvals.tabs.mine" : "approvals.tabs.all")}
            </TabsTrigger>
          ))}
        </TabsList>
        <div className="flex flex-wrap items-end gap-3">
          <div className="flex flex-col gap-1.5">
            <Label htmlFor={ids.entity}>{t("approvals.filters.entityType")}</Label>
            <Select value={entityType ?? ALL} items={entityItems} onValueChange={(v) => setFilter("entityType", v as string | null)}>
              <SelectTrigger id={ids.entity} className="min-w-52">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {entityItems.map((i) => (
                  <SelectItem key={i.value} value={i.value}>
                    {i.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          {view === "TO_DECIDE" ? null : (
            <div className="flex flex-col gap-1.5">
              <Label htmlFor={ids.status}>{t("approvals.filters.status")}</Label>
              <Select value={status ?? ALL} items={statusItems} onValueChange={(v) => setFilter("status", v as string | null)}>
                <SelectTrigger id={ids.status} className="min-w-44">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {statusItems.map((i) => (
                    <SelectItem key={i.value} value={i.value}>
                      {i.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          )}
        </div>
        <TabsContent value={view}>
          <QueryBoundary query={query}>
            {(data) => (
              <DataTable
                caption={t("approvals.title")}
                columns={columns}
                rows={data.items}
                getRowId={(r) => r.id}
                state={{ ...state, filters: { ...state.filters, view } }}
                onStateChange={setState}
                paging={{ mode: "page", totalCount: data.totalCount }}
                loading={query.isFetching}
                summary={t("approvals.count", { count: data.totalCount })}
                empty={<EmptyState title={empty} />}
                labels={{ previous: t("common.previous"), next: t("common.next"), pageOf: (page, pages) => t("common.pageOf", { page, pages }) }}
              />
            )}
          </QueryBoundary>
        </TabsContent>
      </div>
    </Tabs>
  );
}
