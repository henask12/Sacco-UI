"use client";

import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@sacco/ui/components/select";
import { cn } from "@sacco/ui/lib/utils";

export interface CodeOption {
  value: string;
  label: string;
}

/** A select over a fixed list of codes (enums, months, days), labelled from outside by id or aria-label. */
export function CodeSelect({
  id,
  value,
  onChange,
  options,
  disabled,
  className,
  "aria-label": ariaLabel,
  "aria-describedby": describedBy,
  "aria-invalid": invalid,
  "data-testid": testId,
}: {
  id?: string;
  value: string;
  onChange(value: string): void;
  options: CodeOption[];
  disabled?: boolean;
  className?: string;
  "aria-label"?: string;
  "aria-describedby"?: string;
  "aria-invalid"?: boolean;
  "data-testid"?: string;
}) {
  return (
    <Select value={value} items={options} disabled={disabled} onValueChange={(v) => v !== null && onChange(String(v))}>
      <SelectTrigger id={id} aria-label={ariaLabel} aria-describedby={describedBy} aria-invalid={invalid} data-testid={testId} className={cn("w-full", className)}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((o) => (
          <SelectItem key={o.value} value={o.value}>
            {o.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}
