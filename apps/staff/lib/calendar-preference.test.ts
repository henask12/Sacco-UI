import { describe, expect, it } from "vitest";
import { calendarFromCookie } from "./calendar-preference";

describe("calendarFromCookie", () => {
  it("uses the user's saved choice", () => {
    expect(calendarFromCookie("gregorian", "ETHIOPIAN")).toBe("gregorian");
    expect(calendarFromCookie("ethiopian", "GREGORIAN")).toBe("ethiopian");
  });

  it("falls back to the tenant's display calendar, ignoring unknown values", () => {
    expect(calendarFromCookie(undefined, "GREGORIAN")).toBe("gregorian");
    expect(calendarFromCookie("lunar", "ETHIOPIAN")).toBe("ethiopian");
  });
});
