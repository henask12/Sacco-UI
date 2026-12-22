import { describe, expect, it } from "vitest";
import {
  allocate,
  amount,
  formatEtb,
  parseUserAmount,
  percentToRateString,
  rateToPercent,
  round,
  sum,
  toAmountString,
  Decimal,
} from "./index";

describe("amount parsing", () => {
  it("accepts canonical API strings", () => {
    expect(amount("1250.00").toFixed(2)).toBe("1250.00");
    expect(amount("-5.5").toFixed(2)).toBe("-5.50");
  });
  it("rejects numbers and malformed strings", () => {
    expect(() => amount(12 as unknown as string)).toThrow(TypeError);
    expect(() => amount("1,250.00")).toThrow(TypeError);
    expect(() => amount("abc")).toThrow(TypeError);
  });
  it("parses user input with separators and limits decimals", () => {
    expect(parseUserAmount("1,250.5")?.toFixed(2)).toBe("1250.50");
    expect(parseUserAmount(" 10 000 ")?.toFixed(2)).toBe("10000.00");
    expect(parseUserAmount("1.234")).toBeNull();
    expect(parseUserAmount("")).toBeNull();
    expect(parseUserAmount("12a")).toBeNull();
  });
});

describe("exact arithmetic", () => {
  it("does not suffer floating point errors", () => {
    expect(sum(["0.10", "0.20"]).toFixed(2)).toBe("0.30");
    expect(sum(["1000000000000.01", "0.02"]).toFixed(2)).toBe("1000000000000.03");
  });
});

describe("rounding", () => {
  it("HalfUp rounds .5 away from zero", () => {
    expect(round(new Decimal("2.345"), "HalfUp").toFixed(2)).toBe("2.35");
    expect(round(new Decimal("2.355"), "HalfUp").toFixed(2)).toBe("2.36");
  });
  it("HalfEven rounds .5 to the even neighbour", () => {
    expect(round(new Decimal("2.345"), "HalfEven").toFixed(2)).toBe("2.34");
    expect(round(new Decimal("2.355"), "HalfEven").toFixed(2)).toBe("2.36");
  });
  it("matches the savings interest example in docs/03-business-rules.md §2.4", () => {
    // 10,000 × 7% × 30 / 365 = 57.534246… → 57.53
    const interest = new Decimal("10000").times("0.07").times(30).dividedBy(365);
    expect(toAmountString(interest)).toBe("57.53");
  });
});

describe("allocate (largest remainder)", () => {
  it("parts always sum exactly to the total", () => {
    const parts = allocate("100.00", [1, 1, 1]);
    expect(parts).toEqual(["33.34", "33.33", "33.33"]);
    expect(sum(parts).toFixed(2)).toBe("100.00");
  });
  it("splits by weights (guarantor locks example)", () => {
    expect(allocate("90000.00", ["45000.00", "45000.00"])).toEqual(["45000.00", "45000.00"]);
    expect(allocate("10.00", ["30000.00", "45000.00", "45000.00"])).toEqual(["2.50", "3.75", "3.75"]);
  });
  it("gives remainders to the largest fractions, ties to the earlier part", () => {
    expect(allocate("0.05", [1, 1])).toEqual(["0.03", "0.02"]);
  });
  it("works for many random splits", () => {
    for (let n = 0; n < 200; n++) {
      const total = (Math.floor(Math.random() * 1_000_000_00) / 100).toFixed(2);
      const weights = Array.from({ length: 1 + (n % 7) }, () => Math.floor(Math.random() * 1000) + 1);
      expect(sum(allocate(total, weights)).toFixed(2)).toBe(total);
    }
  });
  it("rejects invalid input", () => {
    expect(() => allocate("-1.00", [1])).toThrow(RangeError);
    expect(() => allocate("1.00", [])).toThrow(RangeError);
    expect(() => allocate("1.00", [0, 0])).toThrow(RangeError);
  });
});

describe("rates", () => {
  it("converts between percentages and fraction strings", () => {
    expect(percentToRateString("13")).toBe("0.130000");
    expect(percentToRateString("12.5")).toBe("0.125000");
    expect(percentToRateString("-1")).toBeNull();
    expect(rateToPercent("0.130000")).toBe("13.00");
  });
});

describe("formatting", () => {
  it("formats ETB in English and Amharic", () => {
    expect(formatEtb("1250.00")).toBe("ETB 1,250.00");
    expect(formatEtb("1234567.5", "am")).toBe("ብር 1,234,567.50");
    expect(formatEtb("-0.40")).toBe("ETB -0.40");
    expect(formatEtb("999.99", "en", false)).toBe("999.99");
  });
});
