import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import type { ReactNode } from "react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import { CalendarProvider } from "@/lib/calendar-context";
import { SessionProvider, type SessionContext } from "@/lib/permissions";
import en from "@/messages/en.json";
import { OrganisationSettings } from "./organisation-form";
import type { TenantSettings } from "./queries";

vi.mock("@/i18n/navigation", () => ({
  Link: ({ href, children, ...rest }: { href: string; children: ReactNode }) => (
    <a href={href} {...rest}>
      {children}
    </a>
  ),
  usePathname: () => "/",
  useRouter: () => ({ replace: vi.fn(), refresh: vi.fn() }),
}));

const MAKER = { id: "00000000-0000-4000-a000-000000000001", name: "Selamawit Girma Haile" };
const saved: TenantSettings = {
  displayCalendar: "ETHIOPIAN", fiscalYearStart: "11-01", scheduleCalendar: "ETHIOPIAN", roundingMode: "HALF_UP", dayCountBasis: "ACTUAL_365",
  workingDays: ["MON", "TUE", "WED", "THU", "FRI", "SAT"], holidayShiftRule: "NEXT_WORKING_DAY", accountingBasis: "ACCRUAL", defaultLanguage: "am",
  withholdingTaxOnInterest: null, withholdingTaxOnDividend: null, statutoryReserveRate: "0.300000", loanableFundsCapRate: "0.800000",
  profile: { nameEn: "Addis Teachers SACCO", nameAm: "የአዲስ መምህራን ሳኮ", legalName: "Addis Ababa Teachers SACCO", registrationNumber: "AA/1", registeringAuthority: "REGIONAL", region: "Addis Ababa", address: "Bole", contactPhone: "0116612240", contactEmail: null, status: "ACTIVE" },
  baseCurrency: "ETB", currencyDecimals: 2, pagumeRule: "SKIP_PAGUME", businessDate: "2026-12-22", pendingChange: null,
};

let current: TenantSettings;
const put = vi.fn();
vi.mock("@/lib/query/use-staff-api", () => ({
  useStaffApi: () => ({
    GET: async () => ({ data: current, response: new Response(null, { status: 200, headers: { etag: 'W/"1"' } }) }),
    PUT: async (_path: string, init: { body: unknown }) => {
      put(init.body);
      current = { ...saved, pendingChange: { changeRequestId: "11111111-1111-4111-a111-111111111111", action: "UPDATE", submittedAt: "2026-12-22T07:00:00Z", maker: MAKER } };
      return { data: { changeRequestId: "11111111-1111-4111-a111-111111111111", status: "PENDING" }, response: new Response(null, { status: 202 }) };
    },
  }),
}));

const session = {
  user: { id: MAKER.id, fullName: MAKER.name, fullNameAm: "ሰላማዊት", roles: ["TENANT_ADMIN"] },
  tenant: { id: "00000000-0000-4000-a000-000000000002", code: "ATS", nameEn: "Addis Teachers SACCO", nameAm: "የአዲስ መምህራን ሳኮ", defaultLanguage: "en", displayCalendar: "ETHIOPIAN" },
  branch: { id: "00000000-0000-4000-a000-000000000003", code: "BOLE", nameEn: "Bole", nameAm: "ቦሌ" },
  businessDate: "2026-12-22",
  permissions: ["settings.view", "settings.edit"],
  amountLimits: [],
  pendingApprovalsCount: 0,
} as SessionContext;

const renderForm = () =>
  render(
    <QueryClientProvider client={new QueryClient({ defaultOptions: { queries: { retry: false } } })}>
      <NextIntlClientProvider locale="en" messages={en} timeZone="Africa/Addis_Ababa">
        <SessionProvider session={session}>
          <CalendarProvider calendar="ethiopian">
            <OrganisationSettings />
          </CalendarProvider>
        </SessionProvider>
      </NextIntlClientProvider>
    </QueryClientProvider>,
  );

describe("OrganisationSettings", () => {
  beforeEach(() => {
    current = saved;
    put.mockClear();
  });

  it("after a successful submit shows the values in force, locked, not the proposed ones", async () => {
    renderForm();
    const sunday = await screen.findByRole("checkbox", { name: "Sunday" });
    fireEvent.click(sunday);
    expect(sunday).toBeChecked();
    fireEvent.click(screen.getByRole("button", { name: "Submit for approval" }));
    await screen.findByText("Sent for approval. Nothing changes until another user approves it.");
    expect(put).toHaveBeenCalledWith(expect.objectContaining({ workingDays: ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"], fiscalYearStart: "11-01" }));
    await screen.findByText("Waiting for approval");
    await waitFor(() => expect(screen.getByRole("checkbox", { name: "Sunday" })).not.toBeChecked());
    expect(screen.getByRole("checkbox", { name: "Sunday" })).toHaveAttribute("aria-disabled", "true");
    expect(screen.getByRole("button", { name: "Submit for approval" })).toBeDisabled();
  });

  it("keeps Submit disabled until something changes", async () => {
    renderForm();
    await screen.findByRole("checkbox", { name: "Sunday" });
    expect(screen.getByRole("button", { name: "Submit for approval" })).toBeDisabled();
    fireEvent.click(screen.getByRole("checkbox", { name: "Sunday" }));
    expect(screen.getByRole("button", { name: "Submit for approval" })).toBeEnabled();
  });

  it("does not send unreadable text in an optional rate as 'not applied'", async () => {
    renderForm();
    await screen.findByRole("checkbox", { name: "Sunday" });
    fireEvent.change(screen.getByRole("textbox", { name: "Withholding tax on interest" }), { target: { value: "abc" } });
    fireEvent.click(screen.getByRole("button", { name: "Submit for approval" }));
    expect(await screen.findByText("Enter a value from 0 to 100%.")).toBeInTheDocument();
    expect(put).not.toHaveBeenCalled();
  });

  it("sends an empty withholding tax as null (not applied)", async () => {
    renderForm();
    await screen.findByRole("checkbox", { name: "Sunday" });
    fireEvent.click(screen.getByRole("checkbox", { name: "Sunday" }));
    fireEvent.click(screen.getByRole("button", { name: "Submit for approval" }));
    await waitFor(() => expect(put).toHaveBeenCalled());
    expect(put.mock.calls[0]![0]).toMatchObject({ withholdingTaxOnInterest: null, withholdingTaxOnDividend: null, statutoryReserveRate: "0.300000" });
  });
});
