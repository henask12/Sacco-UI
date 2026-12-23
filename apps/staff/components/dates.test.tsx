import { render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it } from "vitest";
import { CalendarProvider } from "@/lib/calendar-context";
import { DualDate } from "./dates";

const at = (iso: string, withTime = false) =>
  render(
    <NextIntlClientProvider locale="en" messages={{}}>
      <CalendarProvider calendar="ethiopian">
        <DualDate iso={iso} withTime={withTime} />
      </CalendarProvider>
    </NextIntlClientProvider>,
  );

describe("DualDate", () => {
  it("shows the East Africa Time date of a timestamp, not the UTC date", () => {
    // 22:30 UTC on 21 Dec is 01:30 on 22 Dec in Addis Ababa.
    at("2026-12-21T22:30:00Z");
    expect(screen.getByText("Tahsas 13, 2019")).toBeInTheDocument();
    expect(screen.getByText("22 Dec 2026")).toBeInTheDocument();
  });

  it("shows a plain date as it is", () => {
    at("2026-12-21");
    expect(screen.getByText("Tahsas 12, 2019")).toBeInTheDocument();
  });

  it("adds the East Africa Time clock time when asked", () => {
    at("2026-12-21T07:42:00Z", true);
    expect(screen.getByText("Tahsas 12, 2019, 10:42")).toBeInTheDocument();
  });
});
