import type { ReactNode } from "react";
import { cn } from "../../lib/utils";

/** A key figure: label, value and one line of context. Only for figures a requirement defines. */
export function Figure({ label, value, hint, className }: { label: string; value: ReactNode; hint?: ReactNode; className?: string }) {
  return (
    <div data-slot="figure" className={cn("flex min-w-0 flex-col gap-1 px-4 py-3", className)}>
      <span className="text-xs text-muted-foreground">{label}</span>
      <span className="text-2xl font-semibold tracking-tight tabular-nums">{value}</span>
      {hint ? <span className="text-xs text-muted-foreground">{hint}</span> : null}
    </div>
  );
}

/** Row of figures in one bordered strip; stacks on phones. */
export function FigureStrip({ children }: { children: ReactNode }) {
  return (
    <div data-slot="figure-strip" className="flex w-full flex-col divide-y divide-border overflow-hidden rounded-lg border border-border bg-card sm:flex-row sm:divide-x sm:divide-y-0 [&>*]:flex-1">
      {children}
    </div>
  );
}
