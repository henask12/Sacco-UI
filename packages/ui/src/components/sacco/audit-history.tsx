"use client";

import type { ReactNode } from "react";
import { Button } from "../ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "../ui/sheet";
import { Spinner } from "../ui/spinner";

export interface AuditHistoryEntry {
  id: string;
  when: ReactNode;
  who: string;
  action: string;
  ip: string;
  changes: ReactNode;
}

/** Who changed a record, when, from where and what changed (FR-SEC-004). Entries come newest first. */
export function AuditHistory({
  open,
  onOpenChange,
  entries,
  hasMore,
  onLoadMore,
  loading,
  subtitle,
  labels,
}: {
  open: boolean;
  onOpenChange(open: boolean): void;
  entries: AuditHistoryEntry[];
  hasMore: boolean;
  onLoadMore(): void;
  loading: boolean;
  subtitle?: string;
  labels: { title: string; loadMore: string; empty: string };
}) {
  return (
    <Sheet open={open} onOpenChange={onOpenChange}>
      <SheetContent side="right" className="w-full gap-0 sm:max-w-md">
        <SheetHeader className="border-b border-border">
          <SheetTitle>{labels.title}</SheetTitle>
          {subtitle ? <SheetDescription>{subtitle}</SheetDescription> : null}
        </SheetHeader>
        <div className="flex-1 overflow-y-auto">
          {entries.length === 0 && !loading ? <p className="px-4 py-6 text-sm text-muted-foreground">{labels.empty}</p> : null}
          <ol className="flex flex-col">
            {entries.map((e) => (
              <li key={e.id} className="flex flex-col gap-2 border-b border-border px-4 py-4">
                <div className="flex flex-wrap items-baseline justify-between gap-2">
                  <span className="text-sm font-semibold">{e.action}</span>
                  <span className="text-xs text-muted-foreground">{e.when}</span>
                </div>
                <span className="text-xs text-muted-foreground">
                  {e.who}, {e.ip}
                </span>
                {e.changes}
              </li>
            ))}
          </ol>
          {loading ? (
            <div className="flex justify-center py-4">
              <Spinner />
            </div>
          ) : null}
          {hasMore && !loading ? (
            <div className="flex justify-center py-3">
              <Button variant="ghost" size="sm" onClick={onLoadMore}>
                {labels.loadMore}
              </Button>
            </div>
          ) : null}
        </div>
      </SheetContent>
    </Sheet>
  );
}
