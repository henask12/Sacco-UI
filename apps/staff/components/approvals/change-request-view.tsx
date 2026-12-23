"use client";

import { Alert } from "@sacco/ui/sacco/alert";
import { ChangeDiff } from "@sacco/ui/sacco/change-diff";
import { DecisionDialog, type Decision } from "@sacco/ui/sacco/decision-dialog";
import { EmptyState } from "@sacco/ui/sacco/empty-state";
import { PageHeader } from "@sacco/ui/sacco/page-header";
import { ProblemAlert } from "@sacco/ui/sacco/problem-alert";
import { StatusBadge } from "@sacco/ui/sacco/status-badge";
import { useLocale, useTranslations } from "next-intl";
import { useState, type ReactNode } from "react";
import { DualDate } from "@/components/dates";
import { QueryBoundary } from "@/components/query-boundary";
import { Link, useRouter } from "@/i18n/navigation";
import { useCalendar } from "@/lib/calendar-context";
import { formatChange } from "@/lib/format-change";
import { useSession } from "@/lib/permissions";
import { ApiProblem } from "@/lib/query/api-problem";
import { useChangeRequest, useDecision, type ChangeRequest, type DecisionPath } from "./queries";

type Notice = { tone: "success" | "warning"; text: string } | { problem: ApiProblem } | null;

const DECISIONS: { decision: Decision; path: DecisionPath; trigger: string; title: string }[] = [
  { decision: "REJECT", path: "reject", trigger: "approvals.reject", title: "approvals.confirmReject" },
  { decision: "RETURN", path: "return", trigger: "approvals.return", title: "approvals.confirmReturn" },
  { decision: "APPROVE", path: "approve", trigger: "approvals.approve", title: "approvals.confirmApprove" },
];

/** Where the record of a change lives, while it still exists (a refused create or an approved delete is gone). */
function recordHref(r: ChangeRequest): string | null {
  if (r.action === "CREATE" && (r.status === "REJECTED" || r.status === "RETURNED")) return null;
  if (r.action === "DELETE" && r.status === "APPROVED") return null;
  switch (r.entityType) {
    case "BRANCH":
      return `/settings/branches/${r.entityId}`;
    case "HOLIDAY":
      return "/settings/holidays";
    case "TENANT_SETTINGS":
      return "/settings/organisation";
    case "REFERENCE_ITEM":
      return "/settings/reference-lists";
  }
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-sm">{children}</dd>
    </div>
  );
}

/** One change request: what changes, who asked, and the decision (FR-MD-016, docs/01 §2 maker ≠ checker). */
export function ChangeRequestView({ id }: { id: string }) {
  const t = useTranslations();
  const query = useChangeRequest(id);
  if (query.error instanceof ApiProblem && query.error.status === 404)
    return <EmptyState title={t("common.notFound")} action={<Link href="/approvals" className="text-sm font-semibold text-primary underline-offset-4 hover:underline">{t("approvals.title")}</Link>} />;
  return <QueryBoundary query={query}>{({ request, etag }) => <Loaded request={request} etag={etag} refetch={() => void query.refetch()} />}</QueryBoundary>;
}

function Loaded({ request: r, etag, refetch }: { request: ChangeRequest; etag: string | null; refetch(): void }) {
  const t = useTranslations();
  const locale = useLocale() as "en" | "am";
  const calendar = useCalendar();
  const session = useSession();
  const router = useRouter();
  const decide = useDecision(r.id);
  const [notice, setNotice] = useState<Notice>(null);
  const isMaker = session.user.id === r.maker.id;
  const href = recordHref(r);

  const rows = r.changes.map((c) => ({ ...formatChange(r.entityType, c, { t, locale, calendar }), changed: c.before !== c.after }));

  async function onDecide(path: DecisionPath, comment?: string) {
    setNotice(null);
    try {
      await decide.mutateAsync({ decision: path, comment, etag });
      setNotice({ tone: "success", text: t("approvals.decided") });
    } catch (error) {
      if (error instanceof ApiProblem && error.code === "APR_ALREADY_DECIDED") setNotice({ tone: "warning", text: t("approvals.alreadyDecided") });
      else setNotice({ problem: error instanceof ApiProblem ? error : new ApiProblem({ status: 0, code: "NETWORK_ERROR", title: t("common.loadFailed") }) });
      refetch();
    }
    // The waiting count in the top bar comes from the session; refresh it.
    router.refresh();
  }

  const problemTitle = (p: ApiProblem) => (t.has(`problems.${p.code}` as never) ? t(`problems.${p.code}` as never) : p.title);

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        title={r.entityLabel}
        description={`${t(`change.entity.${r.entityType}`)} · ${t(`change.action.${r.action}`)}`}
        status={
          <span data-testid="request-status">
            <StatusBadge kind="approval" code={r.status} label={t(`status.approval.${r.status}`)} />
          </span>
        }
        breadcrumbs={[{ label: t("approvals.title"), href: "/approvals" }, { label: t("approvals.changeRequest") }]}
        breadcrumbLabel={t("common.breadcrumb")}
        linkAs={Link}
        actions={
          href ? (
            <Link href={href} className="inline-flex h-9 items-center rounded-md border border-border px-3 text-sm font-semibold whitespace-nowrap hover:bg-muted">
              {t("approvals.openRecord")}
            </Link>
          ) : null
        }
      />

      {notice ? (
        "problem" in notice ? (
          <ProblemAlert problem={{ status: notice.problem.status, code: notice.problem.code, title: problemTitle(notice.problem), traceId: notice.problem.traceId }} codeLabel={t("common.errorCode")} />
        ) : (
          <Alert tone={notice.tone} title={notice.text} />
        )
      ) : null}

      <dl className="grid grid-cols-1 gap-4 rounded-lg border border-border bg-card p-4 sm:grid-cols-2 lg:grid-cols-4">
        <Fact label={t("approvals.columns.submittedBy")}>{r.maker.name}</Fact>
        <Fact label={t("approvals.columns.submittedAt")}>
          <DualDate iso={r.submittedAt} withTime />
        </Fact>
        {r.checker ? <Fact label={t("approvals.decidedBy")}>{r.checker.name}</Fact> : null}
        {r.decidedAt ? (
          <Fact label={t("approvals.decidedAt")}>
            <DualDate iso={r.decidedAt} withTime />
          </Fact>
        ) : null}
        {r.makerComment ? (
          <div className="sm:col-span-2 lg:col-span-4">
            <Fact label={t("approvals.makerComment")}>{r.makerComment}</Fact>
          </div>
        ) : null}
        {r.decisionComment ? (
          <div className="sm:col-span-2 lg:col-span-4">
            <Fact label={t("approvals.decisionComment")}>{r.decisionComment}</Fact>
          </div>
        ) : null}
      </dl>

      <ChangeDiff rows={rows} labels={{ field: t("approvals.field"), current: t("approvals.current"), proposed: t("approvals.proposed") }} />

      {r.status === "PENDING" && isMaker ? <Alert tone="neutral" title={t("approvals.ownChange")} /> : null}

      {r.canDecide ? (
        <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-4">
          {DECISIONS.map((d) => (
            <DecisionDialog
              key={d.decision}
              decision={d.decision}
              disabled={decide.isPending}
              onConfirm={(comment) => onDecide(d.path, comment)}
              labels={{
                trigger: t(d.trigger as never),
                title: t(d.title as never),
                comment: t("approvals.comment"),
                reason: t("approvals.reason"),
                reasonRequired: t("problems.APR_COMMENT_REQUIRED"),
                cancel: t("common.cancel"),
                confirm: t(d.trigger as never),
              }}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}
