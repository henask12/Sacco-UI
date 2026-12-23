"use client";

import { formatEthiopian, toEthiopian } from "@sacco/lib/calendar";
import { formatGregorian } from "@sacco/ui/sacco/date-text";
import { useLocale } from "next-intl";
import { useCalendar } from "@/lib/calendar-context";

type Locale = "en" | "am";

/** Business time zone (docs/03 §6): times are shown in East Africa Time. */
const EAT = "Africa/Addis_Ababa";

export function eatDate(iso: string): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone: EAT, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(iso));
}

export function eatTime(iso: string): string {
  return new Intl.DateTimeFormat("en-GB", { timeZone: EAT, hour: "2-digit", minute: "2-digit", hour12: false }).format(new Date(iso));
}

export function useDateFormat() {
  const locale = useLocale() as Locale;
  const calendar = useCalendar();
  const both = (iso: string) => {
    // A timestamp is shown on its East Africa Time date; a plain date as it is.
    const isoDate = iso.includes("T") ? eatDate(iso) : iso;
    const et = formatEthiopian(toEthiopian(isoDate), locale);
    const gc = formatGregorian(isoDate, locale);
    return calendar === "ethiopian" ? { primary: et, secondary: gc } : { primary: gc, secondary: et };
  };
  return {
    /** Date (or a timestamp's EAT date) in the chosen calendar, with the other calendar as secondary text (design rule). */
    date: both,
    /** Date and EAT time of a timestamp, e.g. "Tahsas 12, 2019, 10:42". */
    dateTime: (isoTimestamp: string) => {
      const d = both(isoTimestamp);
      return { primary: `${d.primary}, ${eatTime(isoTimestamp)}`, secondary: d.secondary };
    },
  };
}

/** Primary date above, secondary calendar below in muted text. */
export function DualDate({ iso, withTime = false }: { iso: string; withTime?: boolean }) {
  const f = useDateFormat();
  const d = withTime ? f.dateTime(iso) : f.date(iso);
  return (
    <span className="flex flex-col">
      <time dateTime={iso} className="whitespace-nowrap">
        {d.primary}
      </time>
      <span className="whitespace-nowrap text-xs text-muted-foreground">{d.secondary}</span>
    </span>
  );
}
