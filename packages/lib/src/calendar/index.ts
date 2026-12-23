/**
 * Ethiopian ↔ Gregorian calendar conversion.
 *
 * Rules (docs/03-business-rules.md §6, ADR-008):
 * - The API stores and sends Gregorian ISO dates ("YYYY-MM-DD"). Ethiopian dates are for display and input.
 * - Ethiopian year: 12 months of 30 days + Pagume (5 days, 6 in a leap year).
 * - Ethiopian leap year: year % 4 === 3 (the year before a Gregorian leap year).
 *
 * Implementation: both calendars are converted through the Julian Day Number (JDN).
 * The C# implementation in Sacco-API must pass the same fixture: tests/fixtures/ethiopian-calendar.json (in both repositories).
 */

export interface EthiopianDate {
  year: number;
  /** 1..13 (13 = Pagume) */
  month: number;
  /** 1..30 (1..5 or 1..6 in Pagume) */
  day: number;
}

/** JDN of the day before Meskerem 1, year 1 (Ethiopian epoch = JDN 1724221). */
const ETHIOPIAN_EPOCH_OFFSET = 1724220;
/** JDN of 1970-01-01. */
const UNIX_EPOCH_JDN = 2440588;
const MS_PER_DAY = 86_400_000;

export function isEthiopianLeapYear(year: number): boolean {
  return ((year % 4) + 4) % 4 === 3;
}

export function daysInEthiopianMonth(year: number, month: number): number {
  if (!Number.isInteger(month) || month < 1 || month > 13) throw new RangeError(`Invalid Ethiopian month: ${month}`);
  if (month < 13) return 30;
  return isEthiopianLeapYear(year) ? 6 : 5;
}

export function isValidEthiopianDate({ year, month, day }: EthiopianDate): boolean {
  return (
    Number.isInteger(year) &&
    Number.isInteger(month) &&
    Number.isInteger(day) &&
    year >= 1 &&
    month >= 1 &&
    month <= 13 &&
    day >= 1 &&
    day <= daysInEthiopianMonth(year, month)
  );
}

function ethiopianToJdn({ year, month, day }: EthiopianDate): number {
  return ETHIOPIAN_EPOCH_OFFSET + 365 * (year - 1) + Math.floor(year / 4) + 30 * (month - 1) + day;
}

function jdnToEthiopian(jdn: number): EthiopianDate {
  // Inverse of ethiopianToJdn: 4-year cycles of 1461 days.
  const daysSinceEpoch = jdn - (ETHIOPIAN_EPOCH_OFFSET + 1); // 0 = Meskerem 1, year 1
  const year = Math.floor((4 * daysSinceEpoch + 1463) / 1461);
  const startOfYear = ethiopianToJdn({ year, month: 1, day: 1 });
  const dayOfYear = jdn - startOfYear; // 0-based
  const month = Math.floor(dayOfYear / 30) + 1;
  const day = dayOfYear - 30 * (month - 1) + 1;
  return { year, month, day };
}

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;

function isoToJdn(iso: string): number {
  const match = ISO_DATE.exec(iso);
  if (!match) throw new TypeError(`Invalid ISO date: ${iso}`);
  const [, y, m, d] = match;
  const year = Number(y);
  const month = Number(m);
  const day = Number(d);
  const ms = Date.UTC(year, month - 1, day);
  const check = new Date(ms);
  if (check.getUTCFullYear() !== year || check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) {
    throw new RangeError(`Invalid Gregorian date: ${iso}`);
  }
  return Math.floor(ms / MS_PER_DAY) + UNIX_EPOCH_JDN;
}

function jdnToIso(jdn: number): string {
  const date = new Date((jdn - UNIX_EPOCH_JDN) * MS_PER_DAY);
  const y = String(date.getUTCFullYear()).padStart(4, "0");
  const m = String(date.getUTCMonth() + 1).padStart(2, "0");
  const d = String(date.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Gregorian ISO date → Ethiopian date. */
export function toEthiopian(isoDate: string): EthiopianDate {
  return jdnToEthiopian(isoToJdn(isoDate));
}

/** Ethiopian date → Gregorian ISO date. Throws on an invalid Ethiopian date. */
export function toGregorian(date: EthiopianDate): string {
  if (!isValidEthiopianDate(date)) {
    throw new RangeError(`Invalid Ethiopian date: ${date.year}-${date.month}-${date.day}`);
  }
  return jdnToIso(ethiopianToJdn(date));
}

/** Month names. Amharic spellings to be confirmed with local staff (docs/10-glossary.md). */
export const ETHIOPIAN_MONTHS = {
  en: [
    "Meskerem", "Tikimt", "Hidar", "Tahsas", "Tir", "Yekatit", "Megabit",
    "Miyazya", "Ginbot", "Sene", "Hamle", "Nehase", "Pagume",
  ],
  am: [
    "መስከረም", "ጥቅምት", "ኅዳር", "ታኅሣሥ", "ጥር", "የካቲት", "መጋቢት",
    "ሚያዝያ", "ግንቦት", "ሰኔ", "ሐምሌ", "ነሐሴ", "ጳጉሜ",
  ],
} as const;

export type CalendarLocale = keyof typeof ETHIOPIAN_MONTHS;

/** "Hidar 20, 2019" (en) or "ኅዳር 20 ቀን 2019" (am). */
export function formatEthiopian(date: EthiopianDate, locale: CalendarLocale = "en"): string {
  const names = ETHIOPIAN_MONTHS[locale] ?? ETHIOPIAN_MONTHS.en;
  const name = names[date.month - 1];
  if (!name) throw new RangeError(`Invalid Ethiopian month: ${date.month}`);
  return locale === "am" ? `${name} ${date.day} ቀን ${date.year}` : `${name} ${date.day}, ${date.year}`;
}

/** Numeric Ethiopian display form used in API `…Et` fields: "2019-03-20". */
export function toEthiopianIso(date: EthiopianDate): string {
  return `${String(date.year).padStart(4, "0")}-${String(date.month).padStart(2, "0")}-${String(date.day).padStart(2, "0")}`;
}

/** Today's date (Gregorian ISO) in East Africa Time (UTC+3), the business time zone. */
export function todayIsoEat(now: Date = new Date()): string {
  const eat = new Date(now.getTime() + 3 * 60 * 60 * 1000);
  return eat.toISOString().slice(0, 10);
}

/** Short weekday names, Sunday first (index = JavaScript getUTCDay()). */
export const WEEKDAY_NAMES = {
  en: ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"],
  am: ["እሑድ", "ሰኞ", "ማክሰኞ", "ረቡዕ", "ሐሙስ", "ዓርብ", "ቅዳሜ"],
} as const;

/** Full weekday names, Sunday first (settings and change history). Amharic names are already full words. */
export const WEEKDAY_NAMES_LONG = {
  en: ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"],
  am: WEEKDAY_NAMES.am,
} as const;

export interface MonthGridDay {
  /** Ethiopian day of the month (1-30, Pagume 1-6). */
  day: number;
  /** The same day as a Gregorian ISO date. */
  iso: string;
  /** 0 = Sunday … 6 = Saturday. */
  weekday: number;
}

/** Every day of an Ethiopian month with its Gregorian date and weekday, for calendar grids. */
export function ethiopianMonthGrid(year: number, month: number): MonthGridDay[] {
  if (!Number.isInteger(month) || month < 1 || month > 13) throw new RangeError(`Invalid Ethiopian month: ${month}`);
  const days = daysInEthiopianMonth(year, month);
  return Array.from({ length: days }, (_, i) => {
    const iso = toGregorian({ year, month, day: i + 1 });
    return { day: i + 1, iso, weekday: new Date(`${iso}T00:00:00Z`).getUTCDay() };
  });
}

/** Move a year/month by whole Ethiopian months (13 per year). */
export function addEthiopianMonths(value: { year: number; month: number }, months: number): { year: number; month: number } {
  const index = value.year * 13 + (value.month - 1) + months;
  return { year: Math.floor(index / 13), month: (index % 13) + 1 };
}
