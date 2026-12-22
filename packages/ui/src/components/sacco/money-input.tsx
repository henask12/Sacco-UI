"use client";

import { formatEtb, parseUserAmount, toAmountString, type DisplayLocale } from "@sacco/lib/money";
import { useState, type InputHTMLAttributes } from "react";
import { cn } from "../../lib/utils";
import { INPUT_CLASSES, InputShell } from "./input-shell";

export interface MoneyInputProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "value" | "onChange" | "type" | "prefix"> {
  /** Canonical amount string ("1250.00"), or "" when empty. Never a number. */
  value: string;
  /** Called with a canonical amount string whenever the text is a valid amount, and "" when it is empty or invalid. */
  onChange(value: string): void;
  locale?: DisplayLocale;
  /** Negative amounts are refused unless allowed (adjustments only). */
  allowNegative?: boolean;
  /** Error from outside (for example a business rule from the API). */
  invalid?: boolean;
}

const display = (value: string, locale: DisplayLocale) => (value ? formatEtb(value, locale, false) : "");

/** ETB amount field: accepts "1,250.5", keeps 2 decimals at most, emits "1250.50". */
export function MoneyInput({ value, onChange, locale = "en", allowNegative = false, invalid, className, onBlur, disabled, ...rest }: MoneyInputProps) {
  const [draft, setDraft] = useState({ text: display(value, locale), value, bad: false });
  if (value !== draft.value) setDraft({ text: display(value, locale), value, bad: false });

  return (
    <InputShell prefix={locale === "am" ? "ብር" : "ETB"} invalid={draft.bad || invalid} disabled={disabled} className={className}>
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
            onChange("");
            return;
          }
          const parsed = parseUserAmount(text, 2);
          if (!parsed || (parsed.isNegative() && !allowNegative)) {
            // Invalid text clears the held value, so the form can never submit a different amount than shown.
            setDraft({ text, value: "", bad: true });
            onChange("");
            return;
          }
          const canonical = toAmountString(parsed);
          setDraft({ text, value: canonical, bad: false });
          onChange(canonical);
        }}
        onBlur={(event) => {
          if (!draft.bad) setDraft({ ...draft, text: display(draft.value, locale) });
          onBlur?.(event);
        }}
      />
    </InputShell>
  );
}
