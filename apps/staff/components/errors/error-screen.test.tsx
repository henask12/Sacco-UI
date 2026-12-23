import { fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it, vi } from "vitest";
import am from "@/messages/am.json";
import en from "@/messages/en.json";
import { ErrorScreen } from "./error-screen";

describe("error screen", () => {
  it("explains the failure in the user's language, gives the reference and retries", () => {
    const reset = vi.fn();
    render(
      <NextIntlClientProvider locale="en" messages={en}>
        <ErrorScreen error={Object.assign(new Error("boom"), { digest: "abc123" })} reset={reset} />
      </NextIntlClientProvider>,
    );
    expect(screen.getByRole("heading", { name: "Something went wrong" })).toBeInTheDocument();
    expect(screen.getByText(/abc123/)).toBeInTheDocument();
    expect(screen.queryByText(/boom/)).toBeNull();
    fireEvent.click(screen.getByRole("button", { name: "Try again" }));
    expect(reset).toHaveBeenCalledTimes(1);
  });

  it("is in Amharic on Amharic pages", () => {
    render(
      <NextIntlClientProvider locale="am" messages={am}>
        <ErrorScreen error={new Error("boom")} reset={() => {}} />
      </NextIntlClientProvider>,
    );
    expect(screen.getByRole("heading", { name: am.errors.title })).toBeInTheDocument();
  });
});
