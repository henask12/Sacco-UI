import type { StaffComponents } from "@sacco/api-client";
import { ETHIOPIAN_MONTHS, formatEthiopian, toEthiopian, WEEKDAY_NAMES_LONG } from "@sacco/lib/calendar";
import { rateToPercent } from "@sacco/lib/money";
import { formatGregorian, type CalendarKind } from "@sacco/ui/sacco/date-text";

type FieldChange = StaffComponents["schemas"]["FieldChange"];
type EntityType = StaffComponents["schemas"]["ChangeEntityType"];
/** next-intl's translator. Keys here are built from API codes at run time, so they are checked with t.has. */
type AnyTranslator = { (key: never, ...rest: never[]): string; has(key: never): boolean };
type LooseTranslator = { (key: string): string; has(key: string): boolean };

const WEEKDAY_INDEX: Record<string, number> = { SUN: 0, MON: 1, TUE: 2, WED: 3, THU: 4, FRI: 5, SAT: 6 };

/**
 * Turns one changed field from the API into display text: its label and both values in the user's
 * language and calendar. Formatting only; no business calculation (spec §7.4).
 */
export function formatChange(
  entityType: EntityType,
  change: FieldChange,
  ctx: { t: AnyTranslator; locale: "en" | "am"; calendar: CalendarKind },
): { label: string; before: string; after: string } {
  const { locale, calendar } = ctx;
  const t = ctx.t as unknown as LooseTranslator;
  const labelKey = `changeFields.${entityType}.${change.field}`;
  const none = t("change.none");

  const show = (value: string | null, label: string | null | undefined): string => {
    if (value === null || value === "") return none;
    switch (change.type) {
      case "RATE":
        return `${rateToPercent(value)}%`;
      case "BOOLEAN":
        return value === "true" ? t("common.yes") : t("common.no");
      case "DATE":
        return calendar === "ethiopian" ? formatEthiopian(toEthiopian(value), locale) : formatGregorian(value, locale);
      case "MONTH_DAY": {
        const [month, day] = value.split("-").map(Number);
        return `${ETHIOPIAN_MONTHS[locale][(month ?? 1) - 1] ?? value} ${day}`;
      }
      case "WEEKDAYS":
        return value
          .split(",")
          .map((d) => WEEKDAY_INDEX[d])
          .filter((i): i is number => i !== undefined)
          .sort((a, b) => a - b)
          .map((i) => WEEKDAY_NAMES_LONG[locale][i])
          .join(locale === "am" ? "፣ " : ", ");
      case "CODE": {
        const codeKey = `codes.${change.field}.${value}`;
        if (t.has(codeKey)) return t(codeKey);
        if (t.has(`status.record.${value}`)) return t(`status.record.${value}`);
        return value;
      }
      case "REFERENCE":
        return label ?? value;
      default:
        return value;
    }
  };

  return {
    label: t.has(labelKey) ? t(labelKey) : change.field,
    before: show(change.before, change.beforeLabel),
    after: show(change.after, change.afterLabel),
  };
}
