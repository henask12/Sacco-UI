import { createTranslator } from "next-intl";
import { describe, expect, it } from "vitest";
import am from "@/messages/am.json";
import en from "@/messages/en.json";
import { formatChange } from "./format-change";

const ctx = (locale: "en" | "am", calendar: "ethiopian" | "gregorian" = "ethiopian") => ({
  t: createTranslator({ locale, messages: locale === "en" ? en : am }),
  locale,
  calendar,
});

describe("formatChange", () => {
  it("formats every field type", () => {
    const c = ctx("en");
    expect(formatChange("TENANT_SETTINGS", { field: "statutoryReserveRate", type: "RATE", before: "0.300000", after: "0.150000" }, c)).toEqual({
      label: "Statutory reserve",
      before: "30.00%",
      after: "15.00%",
    });
    expect(formatChange("TENANT_SETTINGS", { field: "fiscalYearStart", type: "MONTH_DAY", before: null, after: "11-01" }, c).after).toBe("Hamle 1");
    expect(formatChange("TENANT_SETTINGS", { field: "fiscalYearStart", type: "MONTH_DAY", before: null, after: "11-01" }, ctx("am")).after).toBe("ሐምሌ 1");
    expect(formatChange("TENANT_SETTINGS", { field: "workingDays", type: "WEEKDAYS", before: "MON,SAT", after: "MON" }, c).before).toBe("Monday, Saturday");
    expect(formatChange("TENANT_SETTINGS", { field: "holidayShiftRule", type: "CODE", before: "NEXT_WORKING_DAY", after: "NO_SHIFT" }, c).after).toBe("Keep the date");
    expect(formatChange("BRANCH", { field: "status", type: "CODE", before: "ACTIVE", after: "INACTIVE" }, c).after).toBe("Inactive");
    expect(formatChange("REFERENCE_ITEM", { field: "isMandatory", type: "BOOLEAN", before: "false", after: "true" }, c)).toMatchObject({ before: "No", after: "Yes" });
    expect(formatChange("BRANCH", { field: "managerId", type: "REFERENCE", before: null, after: "9b1d", afterLabel: "Dawit Bekele" }, c)).toMatchObject({ label: "Manager", before: "None", after: "Dawit Bekele" });
    expect(formatChange("HOLIDAY", { field: "date", type: "DATE", before: null, after: "2027-05-17" }, c).after).toBe("Ginbot 9, 2019");
    expect(formatChange("HOLIDAY", { field: "date", type: "DATE", before: null, after: "2027-05-17" }, ctx("en", "gregorian")).after).toBe("17 May 2027");
    expect(formatChange("REFERENCE_ITEM", { field: "sortOrder", type: "INTEGER", before: "3", after: "4" }, c)).toMatchObject({ label: "Order", after: "4" });
  });
});
