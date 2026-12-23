import type { Meta, StoryObj } from "@storybook/react-vite";
import { useState } from "react";
import { Alert } from "./alert";
import { ApprovalStatus } from "./approval-status";
import { DataTable, type DataTableColumn, type TableState } from "./data-table";
import { EmptyState, NoPermission } from "./empty-state";
import { EthCalendar, EthDatePicker } from "./eth-date-picker";
import { Figure, FigureStrip } from "./figure";
import { MoneyInput } from "./money-input";
import { MoneyText } from "./money-text";
import { PageHeader } from "./page-header";
import { ProblemAlert } from "./problem-alert";
import { RateInput } from "./rate-input";
import { StatusBadge } from "./status-badge";
import { STATUS_CODES } from "./status-codes";
import { Wizard } from "./wizard";

const meta = { title: "SACCO/Composites" } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const LOAN_LABELS: Record<string, string> = {
  DRAFT: "Draft", SUBMITTED: "Submitted", UNDER_APPRAISAL: "Under appraisal", PENDING_APPROVAL: "Pending approval",
  APPROVED: "Approved", REJECTED: "Rejected", ACTIVE: "Active (disbursed)", IN_ARREARS: "In arrears",
  RESTRUCTURED: "Restructured", CLOSED: "Closed", WRITTEN_OFF: "Written off",
};

export const Inputs: Story = {
  render: function Render() {
    const [amount, setAmount] = useState("5000.00");
    const [rate, setRate] = useState("0.075000");
    const [date, setDate] = useState("2026-12-22");
    return (
      <div className="flex max-w-sm flex-col gap-4">
        <label className="flex flex-col gap-1.5 text-sm font-semibold">
          Withdrawal amount
          <MoneyInput name="amount" value={amount} onChange={setAmount} locale="en" />
        </label>
        <span className="text-xs text-muted-foreground">Value sent to the API: "{amount}"</span>
        <label className="flex flex-col gap-1.5 text-sm font-semibold">
          Interest rate per year
          <RateInput name="rate" value={rate} onChange={setRate} />
        </label>
        <span className="text-xs text-muted-foreground">Value sent to the API: "{rate}"</span>
        <EthDatePicker label="Value date" value={date} onChange={setDate} calendar="ethiopian" locale="en" />
      </div>
    );
  },
};

export const EthiopianCalendar: Story = {
  render: () => (
    <div className="flex gap-8">
      <EthCalendar value="2026-12-22" locale="en" onSelect={() => {}} />
      <EthCalendar value="2026-12-22" locale="am" onSelect={() => {}} />
      <EthCalendar value="2023-09-11" locale="en" onSelect={() => {}} />
    </div>
  ),
};

export const StatusBadges: Story = {
  render: () => (
    <div className="flex flex-wrap gap-2">
      {STATUS_CODES.loan.map((code) => (
        <StatusBadge key={code} kind="loan" code={code} label={LOAN_LABELS[code]} />
      ))}
    </div>
  ),
};

export const Alerts: Story = {
  render: () => (
    <div className="flex max-w-2xl flex-col gap-3">
      <ApprovalStatus state="PENDING" title="Waiting for approval" detail="Submitted by Tigist Alemu on Tahsas 12, 2019." />
      <ApprovalStatus state="APPROVED" title="Approved" detail="Approved by Meron Hailu on Tahsas 13, 2019." />
      <ApprovalStatus state="RETURNED" title="Returned for changes" detail="Meron Hailu: please attach the board decision for the new rate." />
      <ApprovalStatus state="REJECTED" title="Rejected" detail="Meron Hailu: the fee change was not approved by the board." />
      <ProblemAlert problem={{ title: "Something went wrong", status: 503, code: "SYS_SERVICE_UNAVAILABLE", detail: "The members list could not be loaded. Try again in a moment." }} />
      <ProblemAlert problem={{ title: "The amount is more than the available balance", status: 422, code: "SAV_INSUFFICIENT_AVAILABLE_BALANCE", detail: "Available balance is ETB 12,350.75." }} />
      <Alert tone="info">Compare the member with the photo and signature on file before paying out.</Alert>
    </div>
  ),
};

interface Row {
  id: string;
  no: string;
  name: string;
  compulsory: string;
  status: string;
}
const rows: Row[] = [
  { id: "1", no: "M-000124", name: "Almaz Tesfaye Bekele", compulsory: "48600.00", status: "ACTIVE" },
  { id: "2", no: "M-000147", name: "Hirut Mekonnen Abebe", compulsory: "22800.00", status: "DORMANT" },
  { id: "3", no: "M-000163", name: "Meseret Haile Desta", compulsory: "4800.00", status: "APPLICANT" },
];
const columns: DataTableColumn<Row>[] = [
  { id: "memberNumber", header: "Member no.", cell: (r) => <span className="text-muted-foreground">{r.no}</span>, sortable: true },
  { id: "name", header: "Name", cell: (r) => <span className="font-semibold">{r.name}</span>, sortable: true },
  { id: "compulsorySaving", header: "Compulsory saving", cell: (r) => <MoneyText value={r.compulsory} />, align: "right", sortable: true },
  { id: "status", header: "Status", cell: (r) => <StatusBadge kind="member" code={r.status} label={r.status === "ACTIVE" ? "Active" : r.status === "DORMANT" ? "Dormant" : "Applicant"} /> },
];

export const MembersTable: Story = {
  render: function Render() {
    const [state, setState] = useState<TableState>({ pageSize: 25, page: 1, filters: {} });
    return (
      <div className="flex flex-col gap-4">
        <PageHeader title="Members" description="1,284 members in Bole branch" />
        <DataTable columns={columns} rows={rows} getRowId={(r) => r.id} state={state} onStateChange={setState} paging={{ mode: "page", totalCount: 1284 }} summary="Showing 1 to 3 of 1,284" empty={<EmptyState title="No members match these filters" />} />
        <span className="text-xs text-muted-foreground">State sent to the API: {JSON.stringify(state)}</span>
      </div>
    );
  },
};

export const RecordHeader: Story = {
  render: () => (
    <div className="flex flex-col gap-5">
      <PageHeader
        title="Almaz Tesfaye Bekele"
        status={<StatusBadge kind="member" code="ACTIVE" label="Active" />}
        description="M-000124, Bole branch, joined Meskerem 4, 2012"
        breadcrumbs={[{ label: "Members", href: "#" }, { label: "Almaz Tesfaye Bekele" }]}
      />
      <FigureStrip>
        <Figure label="Compulsory saving" value={<MoneyText value="48600.00" />} hint="ETB 1,200.00 per month by payroll" />
        <Figure label="Voluntary saving" value={<MoneyText value="12350.75" />} hint="Available ETB 12,350.75" />
        <Figure label="Loan outstanding" value={<MoneyText value="85400.00" />} hint="Next installment ETB 4,215.30 on Tir 5, 2019" />
      </FigureStrip>
    </div>
  ),
};

export const WizardReview: Story = {
  render: () => (
    <Wizard
      steps={["Member and account", "Amount", "Review"]}
      current={2}
      actions={
        <>
          <button type="button" className="h-9 px-4 text-sm font-semibold">Back</button>
          <button type="button" className="h-9 rounded-lg bg-primary px-4 text-sm font-semibold text-primary-foreground">Record withdrawal</button>
        </>
      }
    >
      <Figure label="Amount to pay out" value={<MoneyText value="5000.00" />} hint="Balance after ETB 7,350.75" className="px-0" />
    </Wizard>
  ),
};

export const States: Story = {
  render: () => (
    <div className="flex max-w-2xl flex-col gap-4">
      <div className="rounded-lg border border-border bg-card">
        <EmptyState title="No members match these filters" description="Try another name or member number, or clear the filters." />
      </div>
      <NoPermission title="You don't have permission to see this" description="Ask your system administrator if you need access to accounting." />
    </div>
  ),
};
