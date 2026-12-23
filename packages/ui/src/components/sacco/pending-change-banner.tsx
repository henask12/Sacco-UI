import type { ReactNode } from "react";

/** Shown on a record while a change to it waits for approval; edits are locked until it is decided. */
export function PendingChangeBanner({ title, text, action }: { title: string; text: ReactNode; action?: ReactNode }) {
  return (
    <div role="status" className="flex w-full flex-col gap-3 rounded-lg border border-warning bg-warning/10 px-4 py-3 sm:flex-row sm:items-start">
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <span className="text-sm font-semibold">{title}</span>
        <span className="text-sm">{text}</span>
      </div>
      {action ? <div className="shrink-0">{action}</div> : null}
    </div>
  );
}
