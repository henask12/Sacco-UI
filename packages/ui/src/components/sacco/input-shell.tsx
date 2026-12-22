import type { ReactNode } from "react";
import { cn } from "../../lib/utils";

/** The bordered box around an input, with optional text before and after it (ETB, %). */
export function InputShell({
  prefix,
  suffix,
  invalid,
  disabled,
  className,
  children,
}: {
  prefix?: ReactNode;
  suffix?: ReactNode;
  invalid?: boolean;
  disabled?: boolean;
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      data-slot="input-shell"
      className={cn(
        "flex h-9 w-full items-center gap-2 rounded-lg border border-input bg-card px-3 text-sm",
        "focus-within:border-ring focus-within:ring-2 focus-within:ring-ring/30",
        invalid && "border-destructive focus-within:border-destructive focus-within:ring-destructive/20",
        disabled && "bg-muted opacity-70",
        className,
      )}
    >
      {prefix ? <span className="shrink-0 text-muted-foreground">{prefix}</span> : null}
      {children}
      {suffix ? <span className="shrink-0 text-muted-foreground">{suffix}</span> : null}
    </div>
  );
}

export const INPUT_CLASSES =
  "h-full min-w-0 flex-1 bg-transparent text-foreground outline-none placeholder:text-muted-foreground disabled:cursor-not-allowed";
