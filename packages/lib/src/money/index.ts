/**
 * Money helpers for the SACCO frontend.
 *
 * Rules (CLAUDE.md rule 5, docs/03-business-rules.md §1):
 * - Amounts travel as strings with 2 decimals ("1250.00"); rates as fraction strings ("0.130000").
 * - Arithmetic uses decimal.js only. Never `Number()` / `parseFloat` on money.
 * - Rounding happens only at defined points, with the tenant's rounding mode.
 * - Splits use the largest remainder method so parts always add up to the total.
 *
 * The frontend does no business calculations; these helpers exist for input parsing,
 * display and previews (e.g. a form total) that the API recomputes anyway.
 */
import Decimal from "decimal.js";

export type AmountString = string;
export type RateString = string;
export type RoundingMode = "HalfUp" | "HalfEven";

/** Isolated decimal.js constructor so app-wide settings can't leak in. */
const D = Decimal.clone({ precision: 40, rounding: Decimal.ROUND_HALF_UP });

const AMOUNT_PATTERN = /^-?\d+(\.\d+)?$/;

function toDecimalMode(mode: RoundingMode): Decimal.Rounding {
  return mode === "HalfEven" ? D.ROUND_HALF_EVEN : D.ROUND_HALF_UP;
}

/** Parse a canonical amount string from the API ("1250.00", "-5.5"). Throws on anything else. */
export function amount(value: AmountString): Decimal {
  if (typeof value !== "string" || !AMOUNT_PATTERN.test(value)) {
    throw new TypeError(`Invalid amount string: ${String(value)}`);
  }
  return new D(value);
}

/**
 * Parse what a user typed into an amount field: allows thousands separators and spaces,
 * at most `maxDecimals` decimals. Returns null if it is not a valid amount.
 */
export function parseUserAmount(input: string, maxDecimals = 2): Decimal | null {
  const cleaned = input.replace(/[\s,]/g, "");
  if (cleaned === "" || !AMOUNT_PATTERN.test(cleaned)) return null;
  const decimals = cleaned.split(".")[1]?.length ?? 0;
  if (decimals > maxDecimals) return null;
  return new D(cleaned);
}

/** Round to `decimals` places (default 2) with the tenant's rounding mode. */
export function round(value: Decimal, mode: RoundingMode = "HalfUp", decimals = 2): Decimal {
  return value.toDecimalPlaces(decimals, toDecimalMode(mode));
}

/** Canonical API string for an amount: fixed 2 decimals, rounded with the given mode. */
export function toAmountString(value: Decimal, mode: RoundingMode = "HalfUp"): AmountString {
  return round(value, mode).toFixed(2);
}

/** Sum amount strings exactly. */
export function sum(values: readonly AmountString[]): Decimal {
  return values.reduce((acc, v) => acc.plus(amount(v)), new D(0));
}

/** Parse a rate fraction string ("0.130000" = 13%). */
export function rate(value: RateString): Decimal {
  if (typeof value !== "string" || !/^\d+(\.\d+)?$/.test(value)) {
    throw new TypeError(`Invalid rate string: ${String(value)}`);
  }
  return new D(value);
}

/** Convert a user-entered percentage ("13" or "13.5") to a fraction string with 6 decimals. */
export function percentToRateString(percent: string): RateString | null {
  const parsed = parseUserAmount(percent, 4);
  if (!parsed || parsed.isNegative()) return null;
  return parsed.dividedBy(100).toFixed(6);
}

/** Display a rate fraction as a percentage string ("0.130000" -> "13.00"). */
export function rateToPercent(value: RateString, decimals = 2): string {
  return rate(value).times(100).toFixed(decimals);
}

/**
 * Split `total` into parts proportional to `weights` using the largest remainder method.
 * Parts are rounded down to 2 decimals, then the remaining cents go one by one to the parts
 * with the largest remainders (ties: earlier index first). The parts always sum to `total`.
 */
export function allocate(total: AmountString, weights: readonly (AmountString | number)[]): AmountString[] {
  const t = amount(total);
  if (t.isNegative()) throw new RangeError("Total must not be negative");
  if (weights.length === 0) throw new RangeError("At least one weight is required");
  const w = weights.map((x) => new D(x));
  if (w.some((x) => x.isNegative())) throw new RangeError("Weights must not be negative");
  const weightSum = w.reduce((a, b) => a.plus(b), new D(0));
  if (weightSum.isZero()) throw new RangeError("Weights must not all be zero");

  const totalCents = t.times(100);
  const raw = w.map((x) => totalCents.times(x).dividedBy(weightSum));
  const floors = raw.map((x) => x.floor());
  let remaining = totalCents.minus(floors.reduce((a, b) => a.plus(b), new D(0))).toNumber();

  const order = raw
    .map((x, i) => ({ i, remainder: x.minus(x.floor()) }))
    .sort((a, b) => b.remainder.comparedTo(a.remainder) || a.i - b.i);

  const cents = floors.slice();
  for (const { i } of order) {
    if (remaining <= 0) break;
    cents[i] = cents[i]!.plus(1);
    remaining -= 1;
  }
  return cents.map((c) => c.dividedBy(100).toFixed(2));
}

export type DisplayLocale = "en" | "am";

/**
 * Format an amount for display, e.g. "ETB 1,250.00" (en) or "ብር 1,250.00" (am).
 * Uses string formatting of the decimal value, so no precision is lost.
 */
export function formatEtb(value: AmountString, locale: DisplayLocale = "en", withCurrency = true): string {
  const d = amount(value);
  const negative = d.isNegative();
  const [intPart = "0", fracPart = "00"] = d.abs().toFixed(2).split(".");
  const grouped = intPart.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
  const number = `${negative ? "-" : ""}${grouped}.${fracPart}`;
  if (!withCurrency) return number;
  return locale === "am" ? `ብር ${number}` : `ETB ${number}`;
}

export { D as Decimal };
