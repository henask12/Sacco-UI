"use client";

import { cn } from "@sacco/ui/lib/utils";
import type { CalendarKind } from "@sacco/ui/sacco/date-text";
import { useTranslations } from "next-intl";
import { useTransition } from "react";
import { useRouter } from "@/i18n/navigation";
import { setCalendarPreference } from "@/lib/preferences-actions";

/** Ethiopian or Gregorian first: saved for the user and applied to every date on screen. */
export function CalendarSwitcher({ value }: { value: CalendarKind }) {
  const t = useTranslations();
  const router = useRouter();
  const [pending, startTransition] = useTransition();
  const options: { kind: CalendarKind; label: string }[] = [
    { kind: "ethiopian", label: t("calendar.ethiopianShort") },
    { kind: "gregorian", label: t("calendar.gregorianShort") },
  ];
  return (
    <div role="group" aria-label={t("shell.calendar")} aria-busy={pending} className="flex h-8 items-center rounded-md border border-border p-0.5">
      {options.map(({ kind, label }) => (
        <button
          key={kind}
          type="button"
          aria-pressed={kind === value}
          disabled={pending}
          onClick={() =>
            startTransition(async () => {
              await setCalendarPreference(kind);
              router.refresh();
            })
          }
          className={cn("flex h-full items-center rounded-sm px-2.5 text-xs", kind === value ? "bg-muted font-semibold text-foreground" : "text-muted-foreground hover:text-foreground")}
        >
          {label}
        </button>
      ))}
    </div>
  );
}
