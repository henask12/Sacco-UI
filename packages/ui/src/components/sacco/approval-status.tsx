import { Alert } from "./alert";
import { statusTone } from "./status-codes";

export interface ApprovalStatusProps {
  state: "PENDING" | "APPROVED" | "REJECTED" | "RETURNED";
  /** Translated title, e.g. "Waiting for approval". */
  title: string;
  /** Translated detail, e.g. "Submitted by Tigist Alemu on Tahsas 12, 2019." */
  detail?: string;
}

/** Maker-checker state of a record, shown at the top of a record or form. */
export function ApprovalStatus({ state, title, detail }: ApprovalStatusProps) {
  return (
    <Alert tone={statusTone("approval", state)} title={title}>
      {detail ? <p>{detail}</p> : null}
    </Alert>
  );
}
