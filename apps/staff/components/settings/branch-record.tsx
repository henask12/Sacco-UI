"use client";

import { Button } from "@sacco/ui/components/button";
import { EmptyState } from "@sacco/ui/sacco/empty-state";
import { PageHeader } from "@sacco/ui/sacco/page-header";
import { StatusBadge } from "@sacco/ui/sacco/status-badge";
import { useQueryClient } from "@tanstack/react-query";
import { useLocale, useTranslations } from "next-intl";
import { useCallback, type ReactNode } from "react";
import { QueryBoundary } from "@/components/query-boundary";
import { Link } from "@/i18n/navigation";
import { usePermissions } from "@/lib/permissions";
import { ApiProblem, unwrap } from "@/lib/query/api-problem";
import { useChangeSubmission, type ChangeHeaders } from "@/lib/query/mutations";
import { useStaffApi } from "@/lib/query/use-staff-api";
import { branchKeys, useBranch, type BranchRecord } from "./branch-queries";
import { HistoryButton } from "./history-button";
import { PendingBanner } from "./pending-banner";
import { StatusAction } from "./status-action";
import { SubmissionNotice } from "./submission-notice";

function Fact({ label, hint, children }: { label: string; hint?: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-sm break-words">{children}</dd>
      {hint ? <dd className="text-xs text-muted-foreground">{hint}</dd> : null}
    </div>
  );
}

/** One branch: identity, details, pending change, history and the actions the user may take. */
export function BranchRecordView({ id }: { id: string }) {
  const t = useTranslations();
  const query = useBranch(id);
  if (query.error instanceof ApiProblem && query.error.status === 404) return <EmptyState title={t("common.notFound")} />;
  return <QueryBoundary query={query}>{({ branch, etag }) => <Loaded branch={branch} etag={etag} />}</QueryBoundary>;
}

function Loaded({ branch: b, etag }: { branch: BranchRecord; etag: string | null }) {
  const t = useTranslations();
  const locale = useLocale();
  const { can } = usePermissions();
  const api = useStaffApi();
  const client = useQueryClient();
  const name = locale === "am" ? b.nameAm : b.nameEn;
  const otherName = locale === "am" ? b.nameEn : b.nameAm;
  const pending = b.pendingChange !== null;
  const toStatus = b.status === "INACTIVE" ? "activate" : "deactivate";

  const send = useCallback(
    async (_: null, headers: ChangeHeaders) =>
      unwrap(await api.POST(`/api/v1/branches/{id}/${toStatus}` as "/api/v1/branches/{id}/activate", { params: { path: { id: b.id }, header: headers as { "If-Match": string; "Idempotency-Key": string } } })),
    [api, b.id, toStatus],
  );
  const submission = useChangeSubmission(send, { etag });
  const refresh = () => void client.invalidateQueries({ queryKey: branchKeys.all });

  const actions = (
    <div className="flex flex-wrap items-center gap-2">
      <HistoryButton entityType="BRANCH" entityId={b.id} subtitle={name} />
      {can("settings.edit") && b.status !== "PENDING_APPROVAL" ? (
        <StatusAction
          label={t(`branches.${toStatus}`)}
          title={t(toStatus === "activate" ? "branches.confirmActivate" : "branches.confirmDeactivate")}
          disabled={pending}
          onConfirm={async () => {
            await submission.submit(null);
            refresh();
          }}
        />
      ) : null}
      {can("settings.edit") ? (
        pending ? (
          <Button disabled>{t("common.edit")}</Button>
        ) : (
          <Link href={`/settings/branches/${b.id}/edit`} className="inline-flex h-9 items-center rounded-md bg-primary px-4 text-sm font-semibold whitespace-nowrap text-primary-foreground hover:bg-primary/90">
            {t("common.edit")}
          </Link>
        )
      ) : null}
    </div>
  );

  return (
    <div className="flex flex-col gap-5">
      <PageHeader
        title={name}
        description={`${b.code}, ${otherName}`}
        status={
          <span data-testid="record-status">
            <StatusBadge kind="record" code={b.status} label={t(`status.record.${b.status}`)} />
          </span>
        }
        breadcrumbs={[{ label: t("settings.title"), href: "/settings" }, { label: t("settings.branches"), href: "/settings/branches" }, { label: name }]}
        breadcrumbLabel={t("common.breadcrumb")}
        linkAs={Link}
        actions={actions}
      />
      {b.pendingChange ? <PendingBanner pending={b.pendingChange} /> : null}
      <SubmissionNotice state={submission.state} problem={submission.problem} onReload={() => (submission.reset(), refresh())} />
      <section aria-labelledby="branch-details" className="flex flex-col gap-4 rounded-lg border border-border bg-card p-4 md:p-5">
        <h2 id="branch-details" className="text-base font-semibold">
          {t("branches.details")}
        </h2>
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Fact label={t("changeFields.BRANCH.code")} hint={b.codeInUse ? t("branches.codeLocked") : undefined}>
            {b.code}
          </Fact>
          <Fact label={t("changeFields.BRANCH.nameEn")}>{b.nameEn}</Fact>
          <Fact label={t("changeFields.BRANCH.nameAm")}>{b.nameAm}</Fact>
          <Fact label={t("changeFields.BRANCH.regionId")}>{b.regionLabel}</Fact>
          <Fact label={t("changeFields.BRANCH.zoneId")}>{b.zoneLabel ?? t("change.none")}</Fact>
          <Fact label={t("changeFields.BRANCH.woredaId")}>{b.woredaLabel ?? t("change.none")}</Fact>
          <Fact label={t("changeFields.BRANCH.kebele")}>{b.kebele ?? t("change.none")}</Fact>
          <Fact label={t("changeFields.BRANCH.phone")}>{b.phone ?? t("change.none")}</Fact>
          <Fact label={t("changeFields.BRANCH.managerId")}>{b.manager?.name ?? t("change.none")}</Fact>
        </dl>
      </section>
    </div>
  );
}
