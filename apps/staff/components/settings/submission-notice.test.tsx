import { render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it } from "vitest";
import { ApiProblem } from "@/lib/query/api-problem";
import en from "@/messages/en.json";
import { SubmissionNotice } from "./submission-notice";

describe("SubmissionNotice", () => {
  it("says the server could not be reached after a network failure", () => {
    render(
      <NextIntlClientProvider locale="en" messages={en}>
        <SubmissionNotice state="error" problem={new ApiProblem({ status: 0, code: "NETWORK_ERROR", title: "Failed to fetch" })} onReload={() => undefined} />
      </NextIntlClientProvider>,
    );
    expect(screen.getByText(en.problems.NETWORK_ERROR)).toBeInTheDocument();
  });
});
