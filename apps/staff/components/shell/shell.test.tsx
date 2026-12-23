import { fireEvent, render, screen, within } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import am from "@/messages/am.json";
import en from "@/messages/en.json";
import { NAV_GROUPS } from "@/lib/nav";
import type { SessionContext } from "@/lib/permissions";
import { AppShell } from "./app-shell";
import { BusinessDate } from "./business-date";
import { SidebarNav } from "./sidebar-nav";

vi.mock("@/i18n/navigation", () => ({
  Link: ({ href, children, ...rest }: { href: string; children: ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
  usePathname: () => "/",
  useRouter: () => ({ replace: vi.fn(), refresh: vi.fn() }),
}));
vi.mock("@/lib/preferences-actions", () => ({ setCalendarPreference: vi.fn() }));
vi.mock("@/lib/session-actions", () => ({ signOut: vi.fn() }));

const withIntl = (locale: "en" | "am", ui: ReactNode) => (
  <NextIntlClientProvider locale={locale} messages={locale === "am" ? am : en} timeZone="Africa/Addis_Ababa">
    {ui}
  </NextIntlClientProvider>
);

const session: SessionContext = {
  user: { id: "00000000-0000-4000-a000-000000000001", fullName: "Meron Hailu Tsegaye", fullNameAm: "ሜሮን ኃይሉ ፀጋዬ", roles: ["MANAGER"] },
  tenant: { id: "00000000-0000-4000-a000-000000000002", code: "ATS", nameEn: "Addis Teachers SACCO", nameAm: "የአዲስ መምህራን ሳኮ", defaultLanguage: "en", displayCalendar: "ETHIOPIAN" },
  branch: { id: "00000000-0000-4000-a000-000000000003", code: "BOLE", nameEn: "Bole", nameAm: "ቦሌ" },
  businessDate: "2026-12-22",
  permissions: ["members.view", "approvals.view"],
  amountLimits: [],
  pendingApprovalsCount: 3,
};

describe("BusinessDate", () => {
  it("shows Pagume 6, 2015 for 2023-09-11, Ethiopian first", () => {
    render(withIntl("en", <BusinessDate iso="2023-09-11" calendar="ethiopian" locale="en" />));
    const box = screen.getByTestId("business-date");
    expect(box).toHaveTextContent("Pagume 6, 2015");
    expect(box.textContent!.indexOf("Pagume")).toBeLessThan(box.textContent!.indexOf("2023"));
  });

  it("shows the Amharic Ethiopian date", () => {
    render(withIntl("am", <BusinessDate iso="2023-09-11" calendar="ethiopian" locale="am" />));
    expect(screen.getByTestId("business-date")).toHaveTextContent("ጳጉሜ 6 ቀን 2015");
  });

  it("puts the Gregorian date first when the user chose the Gregorian calendar", () => {
    render(withIntl("en", <BusinessDate iso="2026-12-22" calendar="gregorian" locale="en" />));
    const text = screen.getByTestId("business-date").textContent!;
    expect(text.indexOf("2026")).toBeLessThan(text.indexOf("Tahsas"));
  });
});

describe("SidebarNav", () => {
  const allAvailable = NAV_GROUPS.map((g) => ({ ...g, available: true }));

  it("truncates a long Amharic label and keeps the full text available", () => {
    render(withIntl("am", <SidebarNav groups={allAvailable} permissions={["payroll.view"]} />));
    const link = screen.getByRole("link", { name: "የደመወዝ ተቀናሽ" });
    const label = within(link).getByText("የደመወዝ ተቀናሽ");
    expect(label).toHaveClass("truncate");
    expect(link).toHaveAttribute("title", "የደመወዝ ተቀናሽ");
  });

  it("shows only Home to a user with no module permissions; the home page explains why", () => {
    render(withIntl("en", <SidebarNav groups={allAvailable} permissions={[]} />));
    expect(screen.getByRole("link", { name: "Home" })).toBeInTheDocument();
    expect(screen.queryByRole("link", { name: "Members" })).toBeNull();
    expect(screen.queryByText(/No modules are available/)).toBeNull();
  });

  it("shows no explanation while modules the user may use are still being built", () => {
    render(withIntl("en", <SidebarNav groups={NAV_GROUPS} permissions={["teller.session"]} />));
    expect(screen.queryByText(/No modules are available/)).toBeNull();
    expect(screen.getByRole("link", { name: "Home" })).toBeInTheDocument();
  });
});

describe("AppShell", () => {
  it("shows the Sample data banner only in sample-data mode", () => {
    const { unmount } = render(withIntl("en", <AppShell session={session} locale="en" calendar="ethiopian" sampleData>content</AppShell>));
    expect(screen.getByText(/These are not real members or transactions/)).toBeInTheDocument();
    unmount();
    render(withIntl("en", <AppShell session={session} locale="en" calendar="ethiopian" sampleData={false}>content</AppShell>));
    expect(screen.queryByText(/These are not real members or transactions/)).toBeNull();
  });

  it("shows the branch, the business date and the pending approvals count", () => {
    render(withIntl("en", <AppShell session={session} locale="en" calendar="ethiopian" sampleData={false}>content</AppShell>));
    expect(screen.getByText("Bole branch")).toBeInTheDocument();
    expect(screen.getAllByTestId("business-date")[0]).toHaveTextContent("Tahsas 13, 2019");
    const link = screen.getByRole("link", { name: "Approvals 3 approvals waiting for you" });
    expect(link).toHaveTextContent("3");
    expect(link.getAttribute("href")).toMatch(/\/approvals$/);
    // The accessible name starts with the visible word, so voice control finds it (WCAG 2.5.3).
    expect(link).not.toHaveAttribute("aria-label");
  });

  it("the phone menu links to Approvals with the waiting count", async () => {
    render(withIntl("en", <AppShell session={session} locale="en" calendar="ethiopian" sampleData={false}>content</AppShell>));
    fireEvent.click(screen.getByRole("button", { name: "Menu" }));
    const sheet = await screen.findByRole("dialog");
    const link = within(sheet).getByRole("link", { name: /^Approvals/ });
    expect(link.getAttribute("href")).toMatch(/\/approvals$/);
    expect(link).toHaveTextContent("3");
  });

  it("hides the approvals count from users who cannot approve", () => {
    render(withIntl("en", <AppShell session={{ ...session, permissions: ["members.view"] }} locale="en" calendar="ethiopian" sampleData={false}>content</AppShell>));
    expect(screen.queryByRole("link", { name: /approvals waiting for you/ })).toBeNull();
  });

  it("puts the page content in the main landmark with a skip link", () => {
    render(withIntl("en", <AppShell session={session} locale="en" calendar="ethiopian" sampleData={false}><p>page body</p></AppShell>));
    expect(within(screen.getByRole("main")).getByText("page body")).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Skip to content" })).toHaveAttribute("href", "#content");
  });
});

describe("names that may be cut off keep their full text", () => {
  it("puts the full tenant, branch, user and role names in title attributes", () => {
    const long = { ...session, tenant: { ...session.tenant, nameEn: "Addis Ababa Teachers and Education Workers Savings and Credit Cooperative" } };
    render(withIntl("en", <AppShell session={long} locale="en" calendar="ethiopian" sampleData={false}>x</AppShell>));
    expect(screen.getAllByTitle("Addis Ababa Teachers and Education Workers Savings and Credit Cooperative").length).toBeGreaterThan(0);
    expect(screen.getByTitle("Bole branch")).toBeInTheDocument();
    expect(screen.getByTitle("Meron Hailu Tsegaye")).toBeInTheDocument();
    expect(screen.getByTitle("Manager")).toBeInTheDocument();
  });
});

