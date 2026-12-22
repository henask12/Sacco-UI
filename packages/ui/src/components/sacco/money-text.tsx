import { formatEtb, type AmountString, type DisplayLocale } from "@sacco/lib/money";
import { cn } from "../../lib/utils";

export interface MoneyTextProps {
  /** Amount string from the API, e.g. "1250.00". Never a JS number. */
  value: AmountString;
  locale?: DisplayLocale;
  withCurrency?: boolean;
  /** Colour negative amounts with the destructive token. Default true. */
  highlightNegative?: boolean;
  className?: string;
}

/** Displays an ETB amount with tabular figures. Right-align it in tables via className. */
export function MoneyText({
  value,
  locale = "en",
  withCurrency = true,
  highlightNegative = true,
  className,
}: MoneyTextProps) {
  const negative = value.trim().startsWith("-");
  return (
    <span
      data-slot="money-text"
      className={cn("whitespace-nowrap tabular-nums", highlightNegative && negative && "text-destructive", className)}
    >
      {formatEtb(value, locale, withCurrency)}
    </span>
  );
}
