import { formatEthiopian, toEthiopian, type CalendarLocale } from "@sacco/lib/calendar";
import { cn } from "../../lib/utils";

export type CalendarKind = "ethiopian" | "gregorian";

export interface DateTextProps {
  /** Gregorian ISO date from the API ("YYYY-MM-DD"). */
  value: string;
  calendar?: CalendarKind;
  locale?: CalendarLocale;
  className?: string;
}

export function formatGregorian(iso: string, locale: CalendarLocale): string {
  const [y, m, d] = iso.split("-").map(Number);
  const date = new Date(Date.UTC(y ?? 1970, (m ?? 1) - 1, d ?? 1));
  return new Intl.DateTimeFormat(locale === "am" ? "am-ET" : "en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(date);
}

/** Shows an API date in the user's calendar. The title attribute shows the other calendar. */
export function DateText({ value, calendar = "ethiopian", locale = "en", className }: DateTextProps) {
  const ethiopian = formatEthiopian(toEthiopian(value), locale);
  const gregorian = formatGregorian(value, locale);
  const [shown, other] = calendar === "ethiopian" ? [ethiopian, gregorian] : [gregorian, ethiopian];
  return (
    <time data-slot="date-text" dateTime={value} title={other} className={cn("whitespace-nowrap", className)}>
      {shown}
    </time>
  );
}
