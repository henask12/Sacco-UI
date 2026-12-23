import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { AuditHistory } from "./audit-history";
import { ChangeDiff } from "./change-diff";
import { DecisionDialog } from "./decision-dialog";
import { PendingChangeBanner } from "./pending-change-banner";

const diffLabels = { field: "Field", current: "Current value", proposed: "Proposed value" };

describe("maker-checker composites", () => {
  it("ChangeDiff marks changed rows and stacks on phones", () => {
    render(
      <ChangeDiff
        labels={diffLabels}
        rows={[
          { label: "Code", before: "None", after: "GERJI", changed: true },
          { label: "Name (Amharic)", before: "ገርጂ", after: "ገርጂ", changed: false },
        ]}
      />,
    );
    const table = screen.getByRole("table");
    const rows = table.querySelectorAll("tbody tr");
    expect(rows[0]).toHaveAttribute("data-changed", "true");
    expect(rows[1]).toHaveAttribute("data-changed", "false");
    expect(screen.getByTestId("change-diff-stacked")).toHaveClass("sm:hidden");
    expect(table.closest("[data-slot=change-diff-table]")).toHaveClass("hidden", "sm:block");
  });

  it("reject cannot be confirmed without a reason", async () => {
    const onConfirm = vi.fn(async () => {});
    render(
      <DecisionDialog
        decision="REJECT"
        onConfirm={onConfirm}
        labels={{ trigger: "Reject", title: "Reject this change?", comment: "Comment (optional)", reason: "Reason", reasonRequired: "A reason is required.", cancel: "Cancel", confirm: "Reject" }}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Reject" }));
    const dialog = await screen.findByRole("dialog", { name: "Reject this change?" });
    fireEvent.click(within(dialog).getByRole("button", { name: "Reject" }));
    expect(await screen.findByText("A reason is required.")).toBeInTheDocument();
    expect(onConfirm).not.toHaveBeenCalled();
    fireEvent.change(within(dialog).getByRole("textbox", { name: "Reason" }), { target: { value: "Manager missing" } });
    fireEvent.click(within(dialog).getByRole("button", { name: "Reject" }));
    await waitFor(() => expect(onConfirm).toHaveBeenCalledWith("Manager missing"));
  });

  it("approve needs no comment", async () => {
    const onConfirm = vi.fn(async () => {});
    render(
      <DecisionDialog
        decision="APPROVE"
        onConfirm={onConfirm}
        labels={{ trigger: "Approve", title: "Approve this change?", comment: "Comment (optional)", reason: "Reason", reasonRequired: "A reason is required.", cancel: "Cancel", confirm: "Approve" }}
      />,
    );
    fireEvent.click(screen.getByRole("button", { name: "Approve" }));
    const dialog = await screen.findByRole("dialog", { name: "Approve this change?" });
    fireEvent.click(within(dialog).getByRole("button", { name: "Approve" }));
    await waitFor(() => expect(onConfirm).toHaveBeenCalledWith(undefined));
  });

  it("history shows entries newest first and loads more", () => {
    const onLoadMore = vi.fn();
    const entries = [
      { id: "2", when: "Tahsas 13, 2019, 09:15", who: "Dawit Bekele", action: "Approved", ip: "from 10.20.4.17", changes: null },
      { id: "1", when: "Tahsas 12, 2019, 16:02", who: "Selamawit Girma", action: "Submitted", ip: "from 10.20.4.31", changes: <p>Phone</p> },
    ];
    render(<AuditHistory open onOpenChange={() => {}} entries={entries} hasMore onLoadMore={onLoadMore} loading={false} labels={{ title: "History", loadMore: "Load more", empty: "No changes recorded yet." }} />);
    const items = screen.getAllByRole("listitem");
    expect(items[0]).toHaveTextContent("Approved");
    expect(items[1]).toHaveTextContent("Submitted");
    fireEvent.click(screen.getByRole("button", { name: "Load more" }));
    expect(onLoadMore).toHaveBeenCalled();
  });

  it("the pending banner is announced as a status with its link", () => {
    render(<PendingChangeBanner title="Waiting for approval" text="Submitted by Selamawit Girma on Tahsas 13, 2019." action={<a href="/x">View request</a>} />);
    expect(screen.getByRole("status")).toHaveTextContent("Waiting for approval");
    expect(screen.getByRole("link", { name: "View request" })).toBeInTheDocument();
  });
});

import { within } from "@testing-library/react";
