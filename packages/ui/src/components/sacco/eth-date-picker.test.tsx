import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { EthCalendar, EthDatePicker } from "./eth-date-picker";

describe("EthCalendar", () => {
  it("offers Pagume 6 in 2015 but not in 2016", () => {
    const { unmount } = render(<EthCalendar value="2023-09-06" locale="en" onSelect={() => {}} />);
    expect(screen.getByRole("button", { name: "Pagume 6, 2015" })).toBeInTheDocument();
    unmount();
    render(<EthCalendar value="2024-09-06" locale="en" onSelect={() => {}} />);
    expect(screen.getByRole("button", { name: "Pagume 5, 2016" })).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Pagume 6, 2016" })).toBeNull();
  });

  it("emits the Gregorian ISO date of the picked Ethiopian day", () => {
    const onSelect = vi.fn();
    render(<EthCalendar value="2025-01-01" locale="en" onSelect={onSelect} />);
    fireEvent.click(screen.getByRole("button", { name: "Tahsas 29, 2017" }));
    expect(onSelect).toHaveBeenCalledWith("2025-01-07");
  });

  it("moves between months, across the new year", () => {
    render(<EthCalendar value="2023-09-11" locale="en" onSelect={() => {}} />);
    expect(screen.getByText("Pagume 2015")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "Next month" }));
    expect(screen.getByText("Meskerem 2016")).toBeInTheDocument();
  });

  it("shows Amharic month and weekday names", () => {
    render(<EthCalendar value="2026-12-22" locale="am" onSelect={() => {}} />);
    expect(screen.getByText("ታኅሣሥ 2019")).toBeInTheDocument();
    expect(screen.getByText("እሑድ")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "ታኅሣሥ 13 ቀን 2019" })).toHaveAttribute("aria-pressed", "true");
  });

  it("disables days outside min and max", () => {
    render(<EthCalendar value="2026-12-22" locale="en" min="2026-12-15" max="2026-12-25" onSelect={() => {}} />);
    expect(screen.getByRole("button", { name: "Tahsas 5, 2019" })).toBeDisabled();
    expect(screen.getByRole("button", { name: "Tahsas 13, 2019" })).toBeEnabled();
    expect(screen.getByRole("button", { name: "Tahsas 17, 2019" })).toBeDisabled();
  });
});

describe("EthDatePicker", () => {
  it("shows the chosen date in the Ethiopian calendar with the Gregorian date beside it", () => {
    render(<EthDatePicker label="Value date" value="2026-12-22" calendar="ethiopian" locale="en" onChange={() => {}} />);
    const trigger = screen.getByRole("button", { name: /Value date/ });
    expect(trigger).toHaveTextContent("Tahsas 13, 2019");
    expect(trigger).toHaveTextContent("22 Dec 2026");
  });

  it("uses a native date field in the Gregorian calendar", () => {
    const onChange = vi.fn();
    render(<EthDatePicker label="Value date" value="2026-12-22" calendar="gregorian" locale="en" onChange={onChange} />);
    const input = screen.getByLabelText("Value date");
    expect(input).toHaveAttribute("type", "date");
    fireEvent.change(input, { target: { value: "2026-12-24" } });
    expect(onChange).toHaveBeenCalledWith("2026-12-24");
  });
});
