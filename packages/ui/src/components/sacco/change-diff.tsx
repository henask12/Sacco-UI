import type { ReactNode } from "react";
import { cn } from "../../lib/utils";

export interface ChangeDiffRow {
  label: string;
  before: ReactNode;
  after: ReactNode;
  changed: boolean;
}

/**
 * Current and proposed values of a change request (docs/14 MakerChecker diff). A table on wider screens;
 * on phones each field stacks with its two values side by side. Changed values are emphasised, others muted.
 */
export function ChangeDiff({ rows, labels }: { rows: ChangeDiffRow[]; labels: { field: string; current: string; proposed: string } }) {
  return (
    <>
      <div data-slot="change-diff-table" className="hidden w-full overflow-x-auto rounded-lg border border-border bg-card sm:block">
        <table className="w-full text-sm">
          <thead className="bg-muted text-left text-xs font-semibold text-muted-foreground">
            <tr>
              <th scope="col" className="px-4 py-2.5">{labels.field}</th>
              <th scope="col" className="px-4 py-2.5">{labels.current}</th>
              <th scope="col" className="px-4 py-2.5">{labels.proposed}</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.label} data-changed={row.changed} className="border-t border-border">
                <th scope="row" className="px-4 py-2.5 text-left font-normal">{row.label}</th>
                <td className="px-4 py-2.5 text-muted-foreground">{row.before}</td>
                <td className={cn("px-4 py-2.5", row.changed ? "bg-primary/5 font-semibold text-foreground" : "text-muted-foreground")}>{row.after}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ul data-testid="change-diff-stacked" className="flex w-full flex-col rounded-lg border border-border bg-card sm:hidden">
        {rows.map((row) => (
          <li key={row.label} data-changed={row.changed} className="flex flex-col gap-2 border-b border-border px-4 py-3 last:border-b-0">
            <span className={cn("text-sm", row.changed ? "font-semibold" : "text-muted-foreground")}>{row.label}</span>
            <div className="grid grid-cols-2 gap-3">
              <div className="flex flex-col gap-0.5">
                <span className="text-xs text-muted-foreground">{labels.current}</span>
                <span className="text-sm text-muted-foreground">{row.before}</span>
              </div>
              <div className={cn("flex flex-col gap-0.5 rounded-md px-2 py-1", row.changed && "bg-primary/5")}>
                <span className="text-xs text-muted-foreground">{labels.proposed}</span>
                <span className={cn("text-sm", row.changed ? "font-semibold" : "text-muted-foreground")}>{row.after}</span>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </>
  );
}
