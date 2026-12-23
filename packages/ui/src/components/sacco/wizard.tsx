import { Check } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "../../lib/utils";

export interface WizardProps {
  steps: string[];
  /** Zero-based index of the current step. */
  current: number;
  stepsLabel?: string;
  children: ReactNode;
  /** Sticky action bar: Back on the left, Cancel and the primary action on the right. */
  actions: ReactNode;
}

/** Numbered steps; money-moving flows end with a review step (Subframe "wizard review step"). */
export function Wizard({ steps, current, stepsLabel = "Steps", children, actions }: WizardProps) {
  return (
    <div data-slot="wizard" className="flex w-full flex-col gap-5">
      <ol aria-label={stepsLabel} className="flex flex-col gap-3 sm:flex-row sm:items-center">
        {steps.map((step, i) => {
          const state = i < current ? "complete" : i === current ? "current" : "upcoming";
          return (
            <li key={step} data-state={state} aria-current={state === "current" ? "step" : undefined} className="flex items-center gap-2">
              <span
                className={cn(
                  "flex size-6 shrink-0 items-center justify-center rounded-full text-xs font-semibold",
                  state === "complete" && "bg-primary/15 text-primary",
                  state === "current" && "bg-primary text-primary-foreground",
                  state === "upcoming" && "border border-border text-muted-foreground",
                )}
              >
                {state === "complete" ? <Check aria-hidden className="size-3.5" /> : i + 1}
              </span>
              <span className={cn("text-sm", state === "current" ? "font-semibold text-foreground" : "text-muted-foreground")}>{step}</span>
              {i < steps.length - 1 ? <span aria-hidden className="ml-1 hidden h-px w-10 bg-border sm:block" /> : null}
            </li>
          );
        })}
      </ol>
      <div className="flex w-full max-w-3xl flex-col overflow-hidden rounded-lg border border-border bg-card">
        <div className="flex flex-col gap-4 px-5 py-4">{children}</div>
        <div className="sticky bottom-0 flex flex-col-reverse gap-2 border-t border-border bg-muted px-5 py-3 sm:flex-row sm:items-center sm:justify-between">
          {actions}
        </div>
      </div>
    </div>
  );
}
