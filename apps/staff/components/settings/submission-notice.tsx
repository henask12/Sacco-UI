"use client";

import { Button } from "@sacco/ui/components/button";
import { Alert } from "@sacco/ui/sacco/alert";
import { ProblemAlert } from "@sacco/ui/sacco/problem-alert";
import { useTranslations } from "next-intl";
import type { ApiProblem } from "@/lib/query/api-problem";
import type { SubmissionState } from "@/lib/query/mutations";

/** What happened to the last "Submit for approval": sent, someone else changed the record (412), or a problem. */
export function SubmissionNotice({ state, problem, onReload }: { state: SubmissionState; problem: ApiProblem | null; onReload(): void }) {
  const t = useTranslations();
  if (state === "sent") return <Alert tone="success" title={t("change.sent")} />;
  if (state === "stale")
    return (
      <Alert tone="warning" title={t("change.stale")}>
        <Button variant="outline" size="sm" className="mt-2" onClick={onReload}>
          {t("change.reload")}
        </Button>
      </Alert>
    );
  if (state === "error" && problem && Object.keys(problem.fieldErrors).length === 0) {
    const key = `problems.${problem.code}`;
    const title = t.has(key as never) ? t(key as never) : problem.title;
    return <ProblemAlert problem={{ status: problem.status, code: problem.code, title, traceId: problem.traceId }} codeLabel={t("common.errorCode")} />;
  }
  return null;
}
