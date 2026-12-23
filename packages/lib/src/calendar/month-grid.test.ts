import { describe, expect, it } from "vitest";
import { addEthiopianMonths, ethiopianMonthGrid, WEEKDAY_NAMES, WEEKDAY_NAMES_LONG } from "./index";

describe("ethiopianMonthGrid", () => {
  it("lays out Tahsas 2019 from Thursday 10 Dec 2026", () => {
    const grid = ethiopianMonthGrid(2019, 4);
    expect(grid).toHaveLength(30);
    expect(grid[0]).toEqual({ day: 1, iso: "2026-12-10", weekday: 4 });
    expect(grid[12]).toEqual({ day: 13, iso: "2026-12-22", weekday: 2 });
    expect(grid[29]!.iso).toBe("2027-01-08");
  });

  it("has 6 days of Pagume in a leap year (2015) and 5 otherwise (2016)", () => {
    expect(ethiopianMonthGrid(2015, 13).map((d) => d.day)).toEqual([1, 2, 3, 4, 5, 6]);
    expect(ethiopianMonthGrid(2015, 13)[5]!.iso).toBe("2023-09-11");
    expect(ethiopianMonthGrid(2016, 13)).toHaveLength(5);
  });

  it("rejects a month outside 1 to 13", () => {
    expect(() => ethiopianMonthGrid(2019, 14)).toThrow(RangeError);
  });
});

describe("addEthiopianMonths", () => {
  it("moves across Pagume and the new year", () => {
    expect(addEthiopianMonths({ year: 2015, month: 12 }, 1)).toEqual({ year: 2015, month: 13 });
    expect(addEthiopianMonths({ year: 2015, month: 13 }, 1)).toEqual({ year: 2016, month: 1 });
    expect(addEthiopianMonths({ year: 2016, month: 1 }, -1)).toEqual({ year: 2015, month: 13 });
  });
});

describe("WEEKDAY_NAMES", () => {
  it("starts on Sunday in both languages", () => {
    expect(WEEKDAY_NAMES.en[0]).toBe("Sun");
    expect(WEEKDAY_NAMES.am[0]).toBe("እሑድ");
    expect(WEEKDAY_NAMES.am).toHaveLength(7);
  });
});

describe("long weekday names", () => {
  it("start on Sunday in both languages", () => {
    expect(WEEKDAY_NAMES_LONG.en[1]).toBe("Monday");
    expect(WEEKDAY_NAMES_LONG.am[6]).toBe("ቅዳሜ");
    expect(WEEKDAY_NAMES_LONG.en).toHaveLength(7);
  });
});

