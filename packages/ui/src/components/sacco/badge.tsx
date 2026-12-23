import type { ReactNode } from "react";
import { cn } from "../../lib/utils";
import type { Tone } from "./status-codes";

export const TONE_CLASSES: Record<Tone, string> = {
  neutral: "border-border bg-muted text-muted-foreground",
  // Text a step darker than the token so 12px labels reach 4.5:1 on the tinted fill (WCAG 1.4.3).
  success: "border-success/30 bg-success/10 text-[oklch(0.47_0.12_150)] dark:text-success",
  warning: "border-warning/50 bg-warning/20 text-warning-foreground",
  danger: "border-destructive/30 bg-destructive/10 text-[oklch(0.5_0.2_27)] dark:text-destructive",
  info: "border-accent-foreground/20 bg-accent text-accent-foreground",
};

/** Small status label. Colour always comes with a word; it is never the only signal. */
export function Badge({ tone = "neutral", children, className }: { tone?: Tone; children: ReactNode; className?: string }) {
  return (
    <span
      data-slot="badge"
      data-tone={tone}
      className={cn("inline-flex h-6 items-center whitespace-nowrap rounded-sm border px-2 text-xs font-semibold", TONE_CLASSES[tone], className)}
    >
      {children}
    </span>
  );
}
