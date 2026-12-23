import { CircleAlert } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "../../lib/utils";
import type { Tone } from "./status-codes";

const ALERT_TONES: Record<Tone, { box: string; icon: string }> = {
  neutral: { box: "border-border bg-card", icon: "text-muted-foreground" },
  success: { box: "border-success/40 bg-success/10", icon: "text-success" },
  warning: { box: "border-warning/60 bg-warning/15", icon: "text-warning-foreground" },
  danger: { box: "border-destructive/40 bg-destructive/10", icon: "text-destructive" },
  info: { box: "border-primary/30 bg-primary/5", icon: "text-primary" },
};

export interface AlertProps {
  tone?: Tone;
  title?: ReactNode;
  children?: ReactNode;
  /** "alert" interrupts screen readers; use it for errors only. */
  role?: "alert" | "status";
  className?: string;
}

export function Alert({ tone = "neutral", title, children, role = "status", className }: AlertProps) {
  return (
    <div data-slot="alert" data-tone={tone} role={role} className={cn("flex w-full items-start gap-3 rounded-lg border px-4 py-3", ALERT_TONES[tone].box, className)}>
      <CircleAlert aria-hidden className={cn("mt-0.5 size-4 shrink-0", ALERT_TONES[tone].icon)} />
      <div className="flex min-w-0 flex-1 flex-col gap-1 text-sm text-foreground">
        {title ? <p className="font-semibold">{title}</p> : null}
        {children}
      </div>
    </div>
  );
}
