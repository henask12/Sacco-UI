import type { ReactNode } from "react";

/** List page: header, filter bar, then the data table (Subframe "Shell + list page"). */
export function ListPage({ header, filters, children }: { header: ReactNode; filters?: ReactNode; children: ReactNode }) {
  return (
    <div data-slot="list-page" className="flex w-full min-w-0 flex-col gap-5">
      {header}
      {filters ? <div className="flex w-full flex-col items-stretch gap-3 sm:flex-row sm:items-end">{filters}</div> : null}
      {children}
    </div>
  );
}

/** Record page: header, key figures, tabs, main column and a side panel for approvals and history. */
export function RecordPage({ header, figures, tabs, aside, children }: { header: ReactNode; figures?: ReactNode; tabs?: ReactNode; aside?: ReactNode; children: ReactNode }) {
  return (
    <div data-slot="record-page" className="flex w-full min-w-0 flex-col gap-5">
      {header}
      {figures}
      {tabs}
      <div className="flex w-full flex-col items-start gap-5 lg:flex-row">
        <div className="flex w-full min-w-0 flex-1 flex-col gap-3">{children}</div>
        {aside ? <aside className="flex w-full flex-col gap-4 lg:w-80 lg:shrink-0">{aside}</aside> : null}
      </div>
    </div>
  );
}

/** Form page: header, sections, and an action bar at the end. */
export function FormPage({ header, children, actions }: { header: ReactNode; children: ReactNode; actions: ReactNode }) {
  return (
    <div data-slot="form-page" className="flex w-full min-w-0 flex-col gap-5">
      {header}
      <div className="flex w-full max-w-3xl flex-col gap-6">{children}</div>
      <div className="sticky bottom-0 flex w-full max-w-3xl flex-col-reverse gap-2 border-t border-border bg-background py-3 sm:flex-row sm:justify-end">{actions}</div>
    </div>
  );
}

/** Report page: parameters, totals, the preview table, and how the figures were made. */
export function ReportPage({ header, parameters, summary, footnote, children }: { header: ReactNode; parameters: ReactNode; summary?: ReactNode; footnote?: ReactNode; children: ReactNode }) {
  return (
    <div data-slot="report-page" className="flex w-full min-w-0 flex-col gap-5">
      {header}
      <div className="flex w-full flex-col items-stretch gap-3 rounded-lg border border-border bg-card p-4 sm:flex-row sm:items-end">{parameters}</div>
      {summary}
      {children}
      {footnote ? <p className="text-xs text-muted-foreground">{footnote}</p> : null}
    </div>
  );
}
