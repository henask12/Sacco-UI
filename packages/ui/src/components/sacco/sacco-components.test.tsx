import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { DateText } from "./date-text";
import { MoneyText } from "./money-text";

describe("MoneyText", () => {
  it("formats an API amount string in English", () => {
    render(<MoneyText value="1250.00" />);
    expect(screen.getByText("ETB 1,250.00")).toBeInTheDocument();
  });

  it("formats in Amharic", () => {
    render(<MoneyText value="1234567.5" locale="am" />);
    expect(screen.getByText("ብር 1,234,567.50")).toBeInTheDocument();
  });

  it("marks negative amounts with the destructive token", () => {
    render(<MoneyText value="-40.00" />);
    expect(screen.getByText("ETB -40.00")).toHaveClass("text-destructive");
  });

  it("can hide the currency and skip highlighting", () => {
    render(<MoneyText value="-1.00" withCurrency={false} highlightNegative={false} />);
    expect(screen.getByText("-1.00")).not.toHaveClass("text-destructive");
  });
});

describe("DateText", () => {
  it("shows the Ethiopian date and keeps the ISO date in dateTime", () => {
    render(<DateText value="2026-11-29" />);
    const el = screen.getByText("Hidar 20, 2019");
    expect(el.tagName).toBe("TIME");
    expect(el).toHaveAttribute("datetime", "2026-11-29");
    expect(el.getAttribute("title")).toContain("2026");
  });

  it("shows Amharic Ethiopian dates", () => {
    render(<DateText value="2025-01-07" locale="am" />);
    expect(screen.getByText("ታኅሣሥ 29 ቀን 2017")).toBeInTheDocument();
  });

  it("shows the Gregorian date when asked, with the Ethiopian one as title", () => {
    render(<DateText value="2026-11-29" calendar="gregorian" />);
    const el = screen.getByText("29 Nov 2026");
    expect(el).toHaveAttribute("title", "Hidar 20, 2019");
  });
});
