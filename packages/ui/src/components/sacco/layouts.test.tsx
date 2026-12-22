import { render, screen, within } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { EmptyState } from "./empty-state";
import { Figure } from "./figure";
import { ListPage, RecordPage, ReportPage } from "./page-layouts";
import { PageHeader } from "./page-header";
import { Wizard } from "./wizard";

describe("PageHeader", () => {
  it("renders the page title as the only h1, with breadcrumbs and actions", () => {
    render(
      <PageHeader
        title="Almaz Tesfaye Bekele"
        description="M-000124, Bole branch"
        breadcrumbs={[{ label: "Members", href: "/en/members" }, { label: "Almaz Tesfaye Bekele" }]}
        breadcrumbLabel="Breadcrumb"
        actions={<button type="button">New loan application</button>}
      />,
    );
    expect(screen.getAllByRole("heading", { level: 1 })).toHaveLength(1);
    const crumbs = screen.getByRole("navigation", { name: "Breadcrumb" });
    expect(within(crumbs).getByRole("link", { name: "Members" })).toHaveAttribute("href", "/en/members");
    expect(within(crumbs).getByText("Almaz Tesfaye Bekele")).toHaveAttribute("aria-current", "page");
    expect(screen.getByRole("button", { name: "New loan application" })).toBeInTheDocument();
  });
});

describe("Figure", () => {
  it("shows a label, a value and a hint", () => {
    render(<Figure label="Loan outstanding" value="ETB 85,400.00" hint="Next installment ETB 4,215.30" />);
    expect(screen.getByText("Loan outstanding")).toBeInTheDocument();
    expect(screen.getByText("ETB 85,400.00")).toHaveClass("tabular-nums");
  });
});

describe("Wizard", () => {
  it("marks finished steps and the current step", () => {
    render(
      <Wizard steps={["Member and account", "Amount", "Review"]} current={2} stepsLabel="Steps" actions={<button type="button">Record withdrawal</button>}>
        <p>Review content</p>
      </Wizard>,
    );
    const steps = within(screen.getByRole("list", { name: "Steps" })).getAllByRole("listitem");
    expect(steps).toHaveLength(3);
    expect(steps[2]).toHaveAttribute("aria-current", "step");
    expect(steps[0]).toHaveAttribute("data-state", "complete");
    expect(screen.getByText("Review content")).toBeInTheDocument();
  });
});

describe("Page layouts", () => {
  it("ListPage, RecordPage and ReportPage place their slots", () => {
    render(
      <>
        <ListPage header={<h1>Members</h1>} filters={<div>filters</div>}>
          <div>table</div>
        </ListPage>
        <RecordPage header={<h2>Record</h2>} figures={<div>figures</div>} tabs={<div>tabs</div>} aside={<div>side panel</div>}>
          <div>record body</div>
        </RecordPage>
        <ReportPage header={<h2>Report</h2>} parameters={<div>parameters</div>} footnote="Figures are calculated by the server.">
          <div>preview</div>
        </ReportPage>
      </>,
    );
    for (const text of ["filters", "table", "figures", "tabs", "side panel", "record body", "parameters", "preview", "Figures are calculated by the server."])
      expect(screen.getByText(text)).toBeInTheDocument();
    expect(screen.getByText("side panel").closest("aside")).not.toBeNull();
  });
});

describe("EmptyState", () => {
  it("shows the title, description and action", () => {
    render(<EmptyState title="No members match these filters" description="Try another name." action={<button type="button">Clear filters</button>} />);
    expect(screen.getByText("No members match these filters")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Clear filters" })).toBeInTheDocument();
  });
});
