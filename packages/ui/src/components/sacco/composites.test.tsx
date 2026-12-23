import { fireEvent, render, screen } from "@testing-library/react";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { MoneyInput } from "./money-input";
import { ProblemAlert } from "./problem-alert";
import { RateInput } from "./rate-input";
import { StatusBadge } from "./status-badge";
import { STATUS_CODES, STATUS_TONES, statusTone } from "./status-codes";

function ControlledMoney({ onChange }: { onChange: (v: string) => void }) {
  const [value, setValue] = useState("");
  return (
    <MoneyInput
      name="amount"
      aria-label="Amount"
      value={value}
      locale="en"
      onChange={(v) => {
        setValue(v);
        onChange(v);
      }}
    />
  );
}

describe("MoneyInput", () => {
  it("emits canonical amount strings and formats on blur", () => {
    const onChange = vi.fn();
    render(<ControlledMoney onChange={onChange} />);
    const input = screen.getByRole("textbox", { name: "Amount" });
    fireEvent.change(input, { target: { value: "1,250.5" } });
    expect(onChange).toHaveBeenLastCalledWith("1250.50");
    fireEvent.blur(input);
    expect(input).toHaveValue("1,250.50");
    expect(input).toHaveAttribute("aria-invalid", "false");
  });

  it("rejects three decimals without emitting them", () => {
    const onChange = vi.fn();
    render(<ControlledMoney onChange={onChange} />);
    const input = screen.getByRole("textbox", { name: "Amount" });
    fireEvent.change(input, { target: { value: "1.234" } });
    expect(input).toHaveAttribute("aria-invalid", "true");
    expect(onChange).not.toHaveBeenCalledWith("1.234");
    expect(onChange).not.toHaveBeenCalledWith("1.23");
  });

  it("clears the form value while the text on screen is invalid, so a stale amount is never submitted", () => {
    const onChange = vi.fn();
    render(<ControlledMoney onChange={onChange} />);
    const input = screen.getByRole("textbox", { name: "Amount" });
    fireEvent.change(input, { target: { value: "1.23" } });
    expect(onChange).toHaveBeenLastCalledWith("1.23");
    for (const bad of ["1.234", "5000abc", "-200"]) {
      fireEvent.change(input, { target: { value: bad } });
      expect(onChange).toHaveBeenLastCalledWith("");
      expect(input).toHaveValue(bad);
      expect(input).toHaveAttribute("aria-invalid", "true");
    }
  });

  it("shows the currency for the language", () => {
    render(<MoneyInput name="a" aria-label="Amount" value="5000.00" locale="am" onChange={() => {}} />);
    expect(screen.getByText("ብር")).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Amount" })).toHaveValue("5,000.00");
  });
});

function ControlledRate({ onChange }: { onChange: (v: string) => void }) {
  const [value, setValue] = useState("0.130000");
  return (
    <RateInput
      name="rate"
      aria-label="Rate"
      value={value}
      onChange={(v) => {
        setValue(v);
        onChange(v);
      }}
    />
  );
}

describe("RateInput", () => {
  it("tells the form when the text on screen can't be read, and when it can again", () => {
    const onTextInvalid = vi.fn();
    render(<RateInput aria-label="Rate" value="" onChange={() => undefined} onTextInvalid={onTextInvalid} />);
    fireEvent.change(screen.getByRole("textbox", { name: "Rate" }), { target: { value: "abc" } });
    expect(onTextInvalid).toHaveBeenLastCalledWith(true);
    fireEvent.change(screen.getByRole("textbox", { name: "Rate" }), { target: { value: "12.5" } });
    expect(onTextInvalid).toHaveBeenLastCalledWith(false);
  });

  it("shows a fraction as a percentage and emits a 6-decimal fraction", () => {
    const onChange = vi.fn();
    render(<ControlledRate onChange={onChange} />);
    const input = screen.getByRole("textbox", { name: "Rate" });
    expect(input).toHaveValue("13.00");
    fireEvent.change(input, { target: { value: "12.5" } });
    expect(onChange).toHaveBeenLastCalledWith("0.125000");
    fireEvent.change(input, { target: { value: "12.5x" } });
    expect(onChange).toHaveBeenLastCalledWith("");
    expect(input).toHaveValue("12.5x");
    expect(input).toHaveAttribute("aria-invalid", "true");
  });
});

describe("StatusBadge", () => {
  it("has a tone for every status code in the requirements", () => {
    for (const kind of Object.keys(STATUS_CODES) as (keyof typeof STATUS_CODES)[])
      for (const code of STATUS_CODES[kind]) expect(STATUS_TONES[kind][code as never], `${kind}.${code}`).toBeDefined();
    expect(STATUS_CODES.loan).toHaveLength(11);
    expect(statusTone("loan", "IN_ARREARS")).toBe("danger");
    expect(statusTone("member", "APPLICANT")).toBe("info");
  });

  it("shows the given label with its tone", () => {
    render(<StatusBadge kind="loan" code="PENDING_APPROVAL" label="Pending approval" />);
    const badge = screen.getByText("Pending approval");
    expect(badge.closest("[data-slot=status-badge]")).toHaveAttribute("data-tone", "warning");
  });

  it("shows an unknown code as neutral raw text instead of failing", () => {
    render(<StatusBadge kind="loan" code="SOMETHING_NEW" />);
    expect(screen.getByText("SOMETHING_NEW").closest("[data-slot=status-badge]")).toHaveAttribute("data-tone", "neutral");
  });
});

describe("ProblemAlert", () => {
  it("shows the title, the detail and the error code", () => {
    render(
      <ProblemAlert
        problem={{ title: "The amount is more than the available balance", status: 422, code: "SAV_INSUFFICIENT_AVAILABLE_BALANCE", detail: "Enter a smaller amount." }}
      />,
    );
    expect(screen.getByRole("alert")).toHaveTextContent("The amount is more than the available balance");
    expect(screen.getByText("Enter a smaller amount.")).toBeInTheDocument();
    expect(screen.getByText(/SAV_INSUFFICIENT_AVAILABLE_BALANCE/)).toBeInTheDocument();
  });
});
