"use client";

import { Button } from "@sacco/ui/components/button";
import { AuditHistory } from "@sacco/ui/sacco/audit-history";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { DualDate } from "@/components/dates";
import { useCalendar } from "@/lib/calendar-context";
import { formatChange } from "@/lib/format-change";
import { usePermissions } from "@/lib/permissions";
import { useAuditFeed, type ChangeEntityType } from "./queries";

/** Opens the record's change history (FR-SEC-004: who, when, IP, before and after). Only with audit.view. */
export function HistoryButton({ entityType, entityId, subtitle }: { entityType: ChangeEntityType; entityId: string; subtitle?: string }) {
  const t = useTranslations();
  const locale = useLocale() as "en" | "am";
  const calendar = useCalendar();
  const { can } = usePermissions();
  const [open, setOpen] = useState(false);
  const feed = useAuditFeed(entityType, entityId, open);
  if (!can("audit.view")) return null;

  const entries = (feed.data?.pages ?? []).flatMap((p) => p.items).map((e) => ({
    id: e.id,
    when: <DualDate iso={e.at} withTime />,
    who: e.actor.name,
    action: t(`change.audit.${e.action}`),
    ip: t("change.fromIp", { ip: e.ip }),
    changes:
      e.changes.length === 0 ? null : (
        <ul className="flex flex-col gap-1 text-sm">
          {e.changes.map((c) => {
            const f = formatChange(entityType, c, { t, locale, calendar });
            return (
              <li key={c.field} className="flex flex-col">
                <span className="text-xs text-muted-foreground">{f.label}</span>
                <span>
                  <span className="text-muted-foreground line-through decoration-1">{f.before}</span>
                  <span aria-hidden> → </span>
                  <span className="sr-only">, </span>
                  <span className="font-semibold">{f.after}</span>
                </span>
              </li>
            );
          })}
        </ul>
      ),
  }));

  return (
    <>
      <Button variant="outline" onClick={() => setOpen(true)}>
        {t("change.history")}
      </Button>
      <AuditHistory
        open={open}
        onOpenChange={setOpen}
        entries={entries}
        hasMore={!!feed.hasNextPage}
        onLoadMore={() => void feed.fetchNextPage()}
        loading={feed.isFetching}
        subtitle={subtitle}
        labels={{ title: t("change.history"), loadMore: t("change.loadMore"), empty: t("change.noHistory") }}
      />
    </>
  );
}
