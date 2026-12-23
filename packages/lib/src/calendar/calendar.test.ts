import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { describe, expect, it } from "vitest";
import {
  daysInEthiopianMonth,
  formatEthiopian,
  isEthiopianLeapYear,
  isValidEthiopianDate,
  toEthiopian,
  toEthiopianIso,
  toGregorian,
  todayIsoEat,
  type EthiopianDate,
} from "./index";

interface Fixture {
  cases: { gregorian: string; ethiopian: EthiopianDate; note?: string }[];
}

// Shared with the C# implementation in Sacco-API (tests/fixtures/ethiopian-calendar.json at the repo root of both).
const fixturePath = fileURLToPath(new URL("../../../../tests/fixtures/ethiopian-calendar.json", import.meta.url));
const fixture = JSON.parse(readFileSync(fixturePath, "utf8")) as Fixture;

describe("Ethiopian calendar — shared fixture", () => {
  it("has a meaningful number of cases", () => {
    expect(fixture.cases.length).toBeGreaterThan(500);
  });

  it.each(fixture.cases)("$gregorian ↔ $ethiopian.year-$ethiopian.month-$ethiopian.day", ({ gregorian, ethiopian }) => {
    expect(toEthiopian(gregorian)).toEqual(ethiopian);
    expect(toGregorian(ethiopian)).toBe(gregorian);
  });
});

describe("Ethiopian calendar — real-world anchors", () => {
  it.each([
    ["2025-01-07", { year: 2017, month: 4, day: 29 }, "Genna"],
    ["2025-01-19", { year: 2017, month: 5, day: 11 }, "Timket"],
    ["2023-09-11", { year: 2015, month: 13, day: 6 }, "Pagume 6 in a leap year"],
    ["2023-09-12", { year: 2016, month: 1, day: 1 }, "New year after a leap year"],
    ["2026-09-11", { year: 2019, month: 1, day: 1 }, "Enkutatash 2019"],
    ["2026-11-29", { year: 2019, month: 3, day: 20 }, "docs example"],
  ])("%s is %o (%s)", (iso, eth) => {
    expect(toEthiopian(iso)).toEqual(eth);
    expect(toGregorian(eth)).toBe(iso);
  });
});

describe("Ethiopian calendar — rules", () => {
  it("leap years are those with year % 4 === 3", () => {
    expect(isEthiopianLeapYear(2015)).toBe(true);
    expect(isEthiopianLeapYear(2016)).toBe(false);
    expect(isEthiopianLeapYear(2019)).toBe(true);
  });

  it("Pagume has 6 days in a leap year and 5 otherwise; other months 30", () => {
    expect(daysInEthiopianMonth(2015, 13)).toBe(6);
    expect(daysInEthiopianMonth(2016, 13)).toBe(5);
    expect(daysInEthiopianMonth(2016, 1)).toBe(30);
    expect(() => daysInEthiopianMonth(2016, 14)).toThrow(RangeError);
  });

  it("rejects invalid Ethiopian dates", () => {
    expect(isValidEthiopianDate({ year: 2016, month: 13, day: 6 })).toBe(false);
    expect(isValidEthiopianDate({ year: 2016, month: 2, day: 31 })).toBe(false);
    expect(() => toGregorian({ year: 2016, month: 13, day: 6 })).toThrow(RangeError);
  });

  it("rejects invalid Gregorian input", () => {
    expect(() => toEthiopian("2025-02-30")).toThrow(RangeError);
    expect(() => toEthiopian("29/11/2026")).toThrow(TypeError);
  });

  it("round-trips every day for 30 years", () => {
    const start = Date.UTC(2000, 0, 1);
    for (let i = 0; i < 365 * 30; i++) {
      const iso = new Date(start + i * 86_400_000).toISOString().slice(0, 10);
      expect(toGregorian(toEthiopian(iso))).toBe(iso);
    }
  });

  it("consecutive Gregorian days are consecutive Ethiopian days", () => {
    let prev = toEthiopian("2014-01-01");
    const start = Date.UTC(2014, 0, 2);
    for (let i = 0; i < 365 * 12; i++) {
      const cur = toEthiopian(new Date(start + i * 86_400_000).toISOString().slice(0, 10));
      const sameMonth = cur.year === prev.year && cur.month === prev.month && cur.day === prev.day + 1;
      const newMonth = cur.year === prev.year && cur.month === prev.month + 1 && cur.day === 1;
      const newYear = cur.year === prev.year + 1 && cur.month === 1 && cur.day === 1;
      expect(sameMonth || newMonth || newYear).toBe(true);
      prev = cur;
    }
  });
});

describe("Ethiopian calendar — formatting", () => {
  const date = { year: 2019, month: 3, day: 20 };
  it("formats in English and Amharic", () => {
    expect(formatEthiopian(date, "en")).toBe("Hidar 20, 2019");
    expect(formatEthiopian(date, "am")).toBe("ኅዳር 20 ቀን 2019");
  });
  it("produces the numeric …Et form used by the Member API", () => {
    expect(toEthiopianIso(date)).toBe("2019-03-20");
  });
  it("today is computed in East Africa Time", () => {
    // 22:30 UTC on 28 Nov is already 29 Nov in Addis Ababa.
    expect(todayIsoEat(new Date("2026-11-28T22:30:00Z"))).toBe("2026-11-29");
  });
});
