import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { toGregorian } from "@sacco/lib/calendar";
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

  it("jumps straight to another year and month, e.g. a date of birth decades back", () => {
    const onSelect = vi.fn();
    render(<EthCalendar value="2026-12-22" onSelect={onSelect} locale="en" />);
    fireEvent.change(screen.getByRole("combobox", { name: "Year" }), { target: { value: "1975" } });
    fireEvent.change(screen.getByRole("combobox", { name: "Month" }), { target: { value: "1" } });
    fireEvent.click(screen.getByRole("button", { name: "Meskerem 1, 1975" }));
    expect(onSelect).toHaveBeenCalledWith(toGregorian({ year: 1975, month: 1, day: 1 }));
  });

  it("offers only the years between min and max", () => {
    render(<EthCalendar value="2026-12-22" onSelect={() => {}} locale="en" min="2020-01-01" max="2027-01-01" />);
    const years = Array.from((screen.getByRole("combobox", { name: "Year" }) as HTMLSelectElement).options).map((o) => o.value);
    expect(years).toEqual(["2012", "2013", "2014", "2015", "2016", "2017", "2018", "2019"]);
  });

  it("keeps the month and year selects in step with the month arrows", () => {
    render(<EthCalendar value="2027-09-10" onSelect={() => {}} locale="en" />);
    fireEvent.click(screen.getByRole("button", { name: "Next month" }));
    expect(screen.getByRole("combobox", { name: "Year" })).toHaveValue("2020");
    expect(screen.getByRole("combobox", { name: "Month" })).toHaveValue("1");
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

describe("EthDatePicker labels", () => {
  it("passes its labels to the calendar, so Amharic pages name the month, year and arrows in Amharic", async () => {
    render(
      <EthDatePicker
        label="ቀን"
        value="2026-12-22"
        onChange={() => undefined}
        calendar="ethiopian"
        locale="am"
        labels={{ previousMonth: "ያለፈው ወር", nextMonth: "የሚቀጥለው ወር", month: "ወር", year: "ዓመት" }}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: /ቀን/ }));
    expect(await screen.findByRole("button", { name: "ያለፈው ወር" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "የሚቀጥለው ወር" })).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "ወር" })).toBeInTheDocument();
    expect(screen.getByRole("combobox", { name: "ዓመት" })).toBeInTheDocument();
  });
});
