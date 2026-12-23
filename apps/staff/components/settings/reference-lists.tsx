"use client";

import { Button } from "@sacco/ui/components/button";
import { Alert } from "@sacco/ui/sacco/alert";
import { DataTable, type DataTableColumn, type TableState } from "@sacco/ui/sacco/data-table";
import { EmptyState } from "@sacco/ui/sacco/empty-state";
import { PageHeader } from "@sacco/ui/sacco/page-header";
import { ProblemAlert } from "@sacco/ui/sacco/problem-alert";
import { StatusBadge } from "@sacco/ui/sacco/status-badge";
import { cn } from "@sacco/ui/lib/utils";
import { rateToPercent } from "@sacco/lib/money";
import { useQueryClient } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { QueryBoundary } from "@/components/query-boundary";
import { Link, useRouter } from "@/i18n/navigation";
import { usePermissions } from "@/lib/permissions";
import { ApiProblem, readEtag, unwrap } from "@/lib/query/api-problem";
import { useTableUrlState } from "@/lib/query/table-url-state";
import { useStaffApi } from "@/lib/query/use-staff-api";
import { CodeSelect } from "./code-select";
import { ReferenceItemDialog } from "./reference-item-dialog";
import { listSlug, REFERENCE_LISTS, referenceKeys, useReferenceItems, type ReferenceItem, type ReferenceListCode } from "./reference-queries";
import { StatusAction } from "./status-action";

const DEFAULTS: TableState = { page: 1, pageSize: 50, filters: {} };
const NO_FILTERS: readonly string[] = [];
type Notice = { kind: "sent" } | { kind: "problem"; problem: ApiProblem } | null;

/** Reference lists (FR-MD-011, docs/02 §4): the codes other screens choose from. */
export function ReferenceLists({ list }: { list: ReferenceListCode }) {
  const t = useTranslations();
  const router = useRouter();
  const api = useStaffApi();
  const client = useQueryClient();
  const { can } = usePermissions();
  const [state, setState] = useTableUrlState(DEFAULTS, NO_FILTERS);
  const query = useReferenceItems(list, state.page ?? 1, state.pageSize);
  const [dialog, setDialog] = useState<{ open: boolean; editId: string | null }>({ open: false, editId: null });
  const [notice, setNotice] = useState<Notice>(null);
  const canEdit = can("settings.edit");
  const title = t(`references.list.${list}`);
  const refresh = () => void client.invalidateQueries({ queryKey: referenceKeys.all });

  async function changeStatus(item: ReferenceItem, verb: "activate" | "deactivate") {
    setNotice(null);
    try {
      const read = await api.GET("/api/v1/reference-lists/{list}/items/{id}", { params: { path: { list, id: item.id } } });
      unwrap(read);
      const path = `/api/v1/reference-lists/{list}/items/{id}/${verb}` as "/api/v1/reference-lists/{list}/items/{id}/activate";
      unwrap(await api.POST(path, { params: { path: { list, id: item.id }, header: { "If-Match": readEtag(read.response) ?? "", "Idempotency-Key": crypto.randomUUID() } } }));
      setNotice({ kind: "sent" });
    } catch (error) {
      setNotice({ kind: "problem", problem: error instanceof ApiProblem ? error : new ApiProblem({ status: 0, code: "NETWORK_ERROR", title: t("common.loadFailed") }) });
    } finally {
      refresh();
    }
  }

  const yesNo = (v: boolean | undefined) => (v ? t("common.yes") : t("common.no"));
  const columns: DataTableColumn<ReferenceItem>[] = [
    { id: "code", header: t("changeFields.REFERENCE_ITEM.code"), cell: (i) => i.code },
    { id: "nameEn", header: t("changeFields.REFERENCE_ITEM.nameEn"), cell: (i) => i.nameEn },
    { id: "nameAm", header: t("changeFields.REFERENCE_ITEM.nameAm"), cell: (i) => i.nameAm },
    { id: "sortOrder", header: t("changeFields.REFERENCE_ITEM.sortOrder"), align: "right", cell: (i) => i.sortOrder },
    ...(list === "KYC_DOCUMENT_TYPE"
      ? [
          { id: "isMandatory", header: t("changeFields.REFERENCE_ITEM.isMandatory"), cell: (i: ReferenceItem) => yesNo(i.isMandatory) },
          { id: "hasExpiry", header: t("changeFields.REFERENCE_ITEM.hasExpiry"), cell: (i: ReferenceItem) => yesNo(i.hasExpiry) },
        ]
      : []),
    ...(list === "COLLATERAL_TYPE"
      ? [
          {
            id: "defaultHaircutRate",
            header: t("changeFields.REFERENCE_ITEM.defaultHaircutRate"),
            align: "right" as const,
            cell: (i: ReferenceItem) => (i.defaultHaircutRate ? `${rateToPercent(i.defaultHaircutRate)}%` : <span className="text-muted-foreground">{t("change.none")}</span>),
          },
        ]
      : []),
    {
      id: "status",
      header: t("changeFields.REFERENCE_ITEM.status"),
      cell: (i) => (
        <span className="flex flex-wrap gap-1.5">
          <StatusBadge kind="record" code={i.status} label={t(`status.record.${i.status}`)} />
          {i.pendingChange && i.status !== "PENDING_APPROVAL" ? <StatusBadge kind="approval" code="PENDING" label={t("status.approval.PENDING")} /> : null}
        </span>
      ),
    },
    ...(canEdit
      ? [
          {
            id: "actions",
            header: t("references.actions"),
            cell: (i: ReferenceItem) => {
              const verb = i.status === "INACTIVE" ? "activate" : "deactivate";
              const name = `${i.code}`;
              return (
                <span className="flex gap-2">
                  <Button variant="outline" size="sm" disabled={i.pendingChange !== null} onClick={() => setDialog({ open: true, editId: i.id })}>
                    {t("common.edit")}
                    <span className="sr-only"> {name}</span>
                  </Button>
                  {i.status === "PENDING_APPROVAL" ? null : (
                    <StatusAction
                      label={t(`branches.${verb}`)}
                      srSuffix={name}
                      title={t(verb === "activate" ? "references.confirmActivate" : "references.confirmDeactivate")}
                      disabled={i.pendingChange !== null}
                      size="sm"
                      onConfirm={() => changeStatus(i, verb)}
                    />
                  )}
                </span>
              );
            },
          },
        ]
      : []),
  ];

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title={t("settings.referenceLists")}
        breadcrumbs={[{ label: t("settings.title"), href: "/settings" }, { label: t("settings.referenceLists") }]}
        breadcrumbLabel={t("common.breadcrumb")}
        linkAs={Link}
      />
      <div className="grid grid-cols-1 gap-5 md:grid-cols-[14rem_minmax(0,1fr)]">
        <nav aria-label={t("settings.referenceLists")} className="max-md:hidden">
          <ul className="flex flex-col overflow-hidden rounded-lg border border-border bg-card">
            {REFERENCE_LISTS.map((code) => (
              <li key={code}>
                <Link
                  href={`/settings/reference-lists/${listSlug(code)}`}
                  aria-current={code === list ? "page" : undefined}
                  className={cn(
                    "flex min-h-10 items-center border-l-2 px-4 py-2 text-sm hover:bg-muted",
                    code === list ? "border-primary bg-muted font-semibold" : "border-transparent",
                  )}
                >
                  {t(`references.list.${code}`)}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="flex min-w-0 flex-col gap-4">
          <div className="md:hidden">
            <CodeSelect
              aria-label={t("settings.referenceLists")}
              data-testid="reference-list-select"
              value={list}
              options={REFERENCE_LISTS.map((code) => ({ value: code, label: t(`references.list.${code}`) }))}
              onChange={(code) => router.push(`/settings/reference-lists/${listSlug(code as ReferenceListCode)}`)}
            />
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h2 className="text-lg font-semibold">{title}</h2>
            {canEdit ? <Button onClick={() => (setNotice(null), setDialog({ open: true, editId: null }))}>{t("references.add")}</Button> : null}
          </div>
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
                caption={title}
                columns={columns}
                rows={data.items}
                getRowId={(i) => i.id}
                state={state}
                onStateChange={setState}
                paging={{ mode: "page", totalCount: data.totalCount }}
                loading={query.isFetching}
                empty={<EmptyState title={t("references.empty")} />}
                labels={{ previous: t("common.previous"), next: t("common.next"), pageOf: (page, pages) => t("common.pageOf", { page, pages }) }}
              />
            )}
          </QueryBoundary>
        </div>
      </div>
      <ReferenceItemDialog
        list={list}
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
