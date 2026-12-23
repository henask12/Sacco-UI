"use client";

import { PendingChangeBanner } from "@sacco/ui/sacco/pending-change-banner";
import { useTranslations } from "next-intl";
import { useDateFormat } from "@/components/dates";
import { Link } from "@/i18n/navigation";
import type { PendingChange } from "./queries";

/** A change to this record waits for approval: who and when, why editing is locked, and a link to the request. */
export function PendingBanner({ pending }: { pending: PendingChange }) {
  const t = useTranslations("change");
  const f = useDateFormat();
  const d = f.date(pending.submittedAt);
  return (
    <PendingChangeBanner
      title={t("pendingTitle")}
      text={`${t("pendingText", { name: pending.maker.name, date: `${d.primary} (${d.secondary})` })} ${t("locked")}`}
      action={
        <Link
          href={`/approvals/${pending.changeRequestId}`}
          className="inline-flex h-8 items-center rounded-md border border-border bg-background px-3 text-sm font-semibold whitespace-nowrap hover:bg-muted"
        >
          {t("viewRequest")}
        </Link>
      }
    />
  );
}
