import { cn } from "../../lib/utils";
import { TONE_CLASSES } from "./badge";
import { statusTone, type StatusKind } from "./status-codes";

export interface StatusBadgeProps {
  kind: StatusKind;
  /** API status code, e.g. "IN_ARREARS". */
  code: string;
  /** Translated label (message key status.<kind>.<CODE>); the raw code is shown when missing. */
  label?: string;
  className?: string;
}

export function StatusBadge({ kind, code, label, className }: StatusBadgeProps) {
  const tone = statusTone(kind, code);
  return (
    <span
      data-slot="status-badge"
      data-tone={tone}
      className={cn("inline-flex h-6 items-center whitespace-nowrap rounded-sm border px-2 text-xs font-semibold", TONE_CLASSES[tone], className)}
    >
      {label ?? code}
    </span>
  );
}
