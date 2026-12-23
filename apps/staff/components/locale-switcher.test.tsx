import { fireEvent, render, screen } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it, vi } from "vitest";
import en from "@/messages/en.json";
import { LocaleSwitcher } from "./locale-switcher";

const replace = vi.fn();
vi.mock("@/i18n/navigation", () => ({ usePathname: () => "/settings/branches", useRouter: () => ({ replace }) }));
vi.mock("next/navigation", () => ({ useSearchParams: () => new URLSearchParams("page=2&status=ACTIVE") }));

describe("LocaleSwitcher", () => {
  it("the language switch keeps ?page=2&status=ACTIVE", () => {
    render(
      <NextIntlClientProvider locale="en" messages={en}>
        <LocaleSwitcher />
      </NextIntlClientProvider>,
    );
    fireEvent.click(screen.getByRole("button", { name: "አማርኛ" }));
    expect(replace).toHaveBeenCalledWith("/settings/branches?page=2&status=ACTIVE", { locale: "am" });
  });
});
