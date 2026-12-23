"use client";

import { useId, useState } from "react";
import { Button } from "../ui/button";
import { Dialog, DialogClose, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle, DialogTrigger } from "../ui/dialog";
import { Spinner } from "../ui/spinner";
import { Textarea } from "../ui/textarea";

export type Decision = "APPROVE" | "REJECT" | "RETURN";

export interface DecisionDialogLabels {
  trigger: string;
  title: string;
  description?: string;
  comment: string;
  reason: string;
  reasonRequired: string;
  cancel: string;
  confirm: string;
}

const MAX = 500;

/**
 * Confirms a decision on a change request. Approve takes an optional comment; reject and return need
 * a reason (1–500 characters), which the submitter sees. Stays open if the decision fails.
 */
export function DecisionDialog({ decision, onConfirm, labels, disabled }: { decision: Decision; onConfirm(comment?: string): Promise<void>; labels: DecisionDialogLabels; disabled?: boolean }) {
  const [open, setOpen] = useState(false);
  const [comment, setComment] = useState("");
  const [missing, setMissing] = useState(false);
  const [busy, setBusy] = useState(false);
  const id = useId();
  const needsReason = decision !== "APPROVE";

  async function confirm() {
    const text = comment.trim();
    if (needsReason && text.length === 0) return setMissing(true);
    setBusy(true);
    try {
      await onConfirm(text.length > 0 ? text : undefined);
      setOpen(false);
      setComment("");
    } finally {
      setBusy(false);
    }
  }

  return (
    <Dialog open={open} onOpenChange={(next) => (setOpen(next), setMissing(false))}>
      <DialogTrigger render={<Button variant={decision === "APPROVE" ? "default" : "outline"} disabled={disabled} />}>{labels.trigger}</DialogTrigger>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>{labels.title}</DialogTitle>
          {labels.description ? <DialogDescription>{labels.description}</DialogDescription> : null}
        </DialogHeader>
        <div className="flex flex-col gap-1.5">
          <label htmlFor={`${id}-comment`} className="text-sm font-semibold">
            {needsReason ? labels.reason : labels.comment}
          </label>
          <Textarea
            id={`${id}-comment`}
            value={comment}
            maxLength={MAX}
            aria-invalid={missing}
            aria-describedby={missing ? `${id}-error` : undefined}
            onChange={(e) => (setComment(e.target.value), setMissing(false))}
          />
          <div className="flex items-center justify-between gap-2 text-xs">
            <span id={`${id}-error`} className="text-destructive">
              {missing ? labels.reasonRequired : ""}
            </span>
            <span className="text-muted-foreground">
              {comment.length} / {MAX}
            </span>
          </div>
        </div>
        <DialogFooter>
          <DialogClose render={<Button variant="ghost" />}>{labels.cancel}</DialogClose>
          <Button variant={decision === "REJECT" ? "destructive" : "default"} onClick={() => void confirm()} disabled={busy} aria-busy={busy}>
            {busy ? <Spinner /> : null}
            {labels.confirm}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}
