import type { CalendarLocale } from "@sacco/lib/calendar";
import { DateText, type CalendarKind } from "@sacco/ui/sacco/date-text";
import { useTranslations } from "next-intl";

/** The tenant's business date: the chosen calendar first, the other one after it (muted). */
export function BusinessDate({ iso, calendar, locale }: { iso: string; calendar: CalendarKind; locale: CalendarLocale }) {
  const t = useTranslations("shell");
  const other: CalendarKind = calendar === "ethiopian" ? "gregorian" : "ethiopian";
  return (
    <div data-testid="business-date" className="flex min-w-0 items-center gap-2 text-sm">
      <span className="text-muted-foreground max-2xl:sr-only">{t("businessDate")}</span>
      <DateText value={iso} calendar={calendar} locale={locale} className="font-semibold" />
      <DateText value={iso} calendar={other} locale={locale} className="text-muted-foreground max-md:hidden" />
    </div>
  );
}
