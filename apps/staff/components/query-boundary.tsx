"use client";

import { Button } from "@sacco/ui/components/button";
import { Skeleton } from "@sacco/ui/components/skeleton";
import { ProblemAlert } from "@sacco/ui/sacco/problem-alert";
import type { UseQueryResult } from "@tanstack/react-query";
import { useTranslations } from "next-intl";
import type { ReactNode } from "react";
import { ApiProblem } from "@/lib/query/api-problem";

/** Loading, error (with Retry) and empty states for one query, so every screen shows them the same way. */
export function QueryBoundary<T>({
  query,
  isEmpty,
  empty,
  skeleton,
  children,
}: {
  query: UseQueryResult<T>;
  isEmpty?(data: T): boolean;
  empty?: ReactNode;
  skeleton?: ReactNode;
  children(data: T): ReactNode;
}) {
  const t = useTranslations("common");
  if (query.isPending)
    return (
      skeleton ?? (
        <div data-testid="query-skeleton" aria-busy="true" className="flex w-full flex-col gap-2">
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-full" />
          <Skeleton className="h-10 w-2/3" />
        </div>
      )
    );
  if (query.isError && query.data === undefined) {
    const p = query.error instanceof ApiProblem ? query.error : new ApiProblem({ status: 0, code: "NETWORK_ERROR", title: t("loadFailed") });
    return (
      <ProblemAlert
        problem={{ status: p.status || 500, code: p.code, title: t("loadFailed"), traceId: p.traceId }}
        codeLabel={t("errorCode")}
        action={
          <Button variant="outline" size="sm" onClick={() => void query.refetch()}>
            {t("retry")}
          </Button>
        }
      />
    );
  }
  // A failed refetch keeps what is on screen (a form keeps its typed values) and shows the problem above it.
  // The alert slot is always present so the content below never changes position and never remounts.
  const data = query.data as T;
  const p = query.isError ? (query.error instanceof ApiProblem ? query.error : new ApiProblem({ status: 0, code: "NETWORK_ERROR", title: t("loadFailed") })) : null;
  return (
    <>
      {p ? (
        <ProblemAlert
          problem={{ status: p.status || 500, code: p.code, title: t("loadFailed"), traceId: p.traceId }}
          codeLabel={t("errorCode")}
          action={
            <Button variant="outline" size="sm" onClick={() => void query.refetch()}>
              {t("retry")}
            </Button>
          }
        />
      ) : null}
      {isEmpty?.(data) ? empty : children(data)}
    </>
  );
}
