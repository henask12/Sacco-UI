"use client";

import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@sacco/ui/components/alert-dialog";
import { Button } from "@sacco/ui/components/button";
import { useTranslations } from "next-intl";
import { useState } from "react";

/** Activate or deactivate a record after a confirmation; the change then waits for approval like any other. */
export function StatusAction({
  label,
  title,
  disabled,
  onConfirm,
  srSuffix,
  size,
}: {
  label: string;
  title: string;
  disabled?: boolean;
  onConfirm(): Promise<unknown>;
  /** Extra words for screen readers when several rows have the same button, e.g. the item code. */
  srSuffix?: string;
  size?: "sm" | "default";
}) {
  const t = useTranslations("common");
  const [open, setOpen] = useState(false);
  return (
    <AlertDialog open={open} onOpenChange={setOpen}>
      <AlertDialogTrigger render={<Button variant="outline" size={size} disabled={disabled} />}>
        {label}
        {srSuffix ? <span className="sr-only"> {srSuffix}</span> : null}
      </AlertDialogTrigger>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{title}</AlertDialogTitle>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>{t("cancel")}</AlertDialogCancel>
          <AlertDialogAction
            onClick={() => {
              setOpen(false);
              void onConfirm().catch(() => undefined);
            }}
          >
            {label}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
}
