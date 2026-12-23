import type { Meta, StoryObj } from "@storybook/react-vite";
import { Button } from "../ui/button";
import { AuditHistory } from "./audit-history";
import { ChangeDiff } from "./change-diff";
import { DecisionDialog } from "./decision-dialog";
import { PendingChangeBanner } from "./pending-change-banner";

const meta = { title: "SACCO/Maker-checker" } satisfies Meta;
export default meta;
type Story = StoryObj<typeof meta>;

const labels = { field: "Field", current: "Current value", proposed: "Proposed value" };

export const Diff: Story = {
  render: () => (
    <ChangeDiff
      labels={labels}
      rows={[
        { label: "Code", before: "None", after: "GERJI", changed: true },
        { label: "Name (Amharic)", before: "None", after: "ገርጂ", changed: true },
        { label: "Region", before: "Addis Ababa", after: "Addis Ababa", changed: false },
      ]}
    />
  ),
};

export const PendingBanner: Story = {
  render: () => (
    <PendingChangeBanner
      title="Waiting for approval"
      text="Submitted by Selamawit Girma on Tahsas 13, 2019. A change is waiting for approval. You can edit again after it is decided."
      action={<Button variant="outline" size="sm">View request</Button>}
    />
  ),
};

export const RejectDialog: Story = {
  render: () => (
    <DecisionDialog
      decision="REJECT"
      onConfirm={async () => {}}
      labels={{ trigger: "Reject", title: "Reject this change?", description: "The submitter sees your reason.", comment: "Comment (optional)", reason: "Reason", reasonRequired: "A reason is required.", cancel: "Cancel", confirm: "Reject" }}
    />
  ),
};

export const History: Story = {
  render: () => (
    <AuditHistory
      open
      onOpenChange={() => {}}
      subtitle="Bole branch"
      hasMore
      loading={false}
      onLoadMore={() => {}}
      labels={{ title: "History", loadMore: "Load more", empty: "No changes recorded yet." }}
      entries={[
        { id: "2", when: "Tahsas 13, 2019, 09:15", who: "Dawit Bekele", action: "Approved", ip: "from 10.20.4.17", changes: null },
        { id: "1", when: "Tahsas 12, 2019, 16:02", who: "Selamawit Girma", action: "Submitted", ip: "from 10.20.4.31", changes: <ChangeDiff labels={labels} rows={[{ label: "Phone", before: "0116612240", after: "0116612241", changed: true }]} /> },
      ]}
    />
  ),
};
