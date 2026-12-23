import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { SessionProvider, usePermissions, useSession, type SessionContext } from "./permissions";

const baseSession: SessionContext = {
  user: { id: "00000000-0000-4000-a000-000000000001", fullName: "Abel Girma Kassa", roles: ["TELLER"] },
  tenant: {
    id: "00000000-0000-4000-a000-000000000002",
    code: "ATS",
    nameEn: "Addis Teachers SACCO",
    nameAm: "የአዲስ መምህራን ሳኮ",
    defaultLanguage: "en",
    displayCalendar: "ETHIOPIAN",
  },
  branch: { id: "00000000-0000-4000-a000-000000000003", code: "BOLE", nameEn: "Bole", nameAm: "ቦሌ" },
  businessDate: "2026-12-22",
  permissions: ["members.view"],
  amountLimits: [{ permission: "savings.withdraw", maxAmount: "50000.00" }],
  pendingApprovalsCount: 0,
};

function Probe() {
  const { can, limitFor } = usePermissions();
  const session = useSession();
  return (
    <ul>
      <li>user:{session.user.fullName}</li>
      <li>members.view:{String(can("members.view"))}</li>
      <li>loans.approve:{String(can("loans.approve"))}</li>
      <li>withdraw limit:{String(limitFor("savings.withdraw"))}</li>
      <li>deposit limit:{String(limitFor("savings.deposit"))}</li>
    </ul>
  );
}

describe("session and permissions", () => {
  it("can() follows the session permissions", () => {
    render(
      <SessionProvider session={baseSession}>
        <Probe />
      </SessionProvider>,
    );
    expect(screen.getByText("members.view:true")).toBeInTheDocument();
    expect(screen.getByText("loans.approve:false")).toBeInTheDocument();
  });

  it("limitFor() returns the amount limit string, or null when there is none", () => {
    render(
      <SessionProvider session={baseSession}>
        <Probe />
      </SessionProvider>,
    );
    expect(screen.getByText("withdraw limit:50000.00")).toBeInTheDocument();
    expect(screen.getByText("deposit limit:null")).toBeInTheDocument();
  });

  it("useSession() outside the provider fails loudly instead of guessing", () => {
    expect(() => render(<Probe />)).toThrow("useSession must be used inside SessionProvider");
  });
});
