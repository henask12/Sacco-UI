"use client";

import { percentToRateString, rateToPercent } from "@sacco/lib/money";
import { useState, type InputHTMLAttributes } from "react";
import { cn } from "../../lib/utils";
import { INPUT_CLASSES, InputShell } from "./input-shell";

export interface RateInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "type"> {
  /** Rate as a fraction string with 6 decimals ("0.130000" = 13%), or "". */
  value: string;
  onChange(value: string): void;
  invalid?: boolean;
  /** Called with true while the text on screen can't be read as a rate, false once it can (or is empty). */
  onTextInvalid?(invalid: boolean): void;
}

const display = (value: string) => (value ? rateToPercent(value) : "");

/** Interest or fee rate typed as a percentage, stored as a fraction (docs/03 rounding rules). */
export function RateInput({ value, onChange, invalid, onTextInvalid, className, onBlur, disabled, ...rest }: RateInputProps) {
  const [draft, setDraft] = useState({ text: display(value), value, bad: false });
  if (value !== draft.value) setDraft({ text: display(value), value, bad: false });

  return (
    <InputShell suffix="%" invalid={draft.bad || invalid} disabled={disabled} className={className}>
      <input
        {...rest}
        type="text"
        inputMode="decimal"
        autoComplete="off"
        disabled={disabled}
        aria-invalid={draft.bad || Boolean(invalid)}
        className={cn(INPUT_CLASSES, "text-right tabular-nums")}
        value={draft.text}
        onChange={(event) => {
          const text = event.target.value;
          if (text.trim() === "") {
            setDraft({ text, value: "", bad: false });
            onTextInvalid?.(false);
            onChange("");
            return;
          }
          const fraction = percentToRateString(text);
          if (!fraction) {
            // Invalid text clears the held value, so the form can never submit a different amount than shown.
            setDraft({ text, value: "", bad: true });
            onTextInvalid?.(true);
            onChange("");
            return;
          }
          setDraft({ text, value: fraction, bad: false });
          onTextInvalid?.(false);
          onChange(fraction);
        }}
        onBlur={(event) => {
          if (!draft.bad) setDraft({ ...draft, text: display(draft.value) });
          onBlur?.(event);
        }}
      />
    </InputShell>
  );
}
