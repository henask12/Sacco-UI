"use client";

import { Popover } from "@base-ui/react/popover";
import {
  addEthiopianMonths,
  ETHIOPIAN_MONTHS,
  ethiopianMonthGrid,
  formatEthiopian,
  todayIsoEat,
  toEthiopian,
  WEEKDAY_NAMES,
  type CalendarLocale,
} from "@sacco/lib/calendar";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { useId, useState } from "react";
import { cn } from "../../lib/utils";
import { formatGregorian, type CalendarKind } from "./date-text";
import { INPUT_CLASSES, InputShell } from "./input-shell";

const GREGORIAN_MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export interface EthCalendarProps {
  /** Selected date (Gregorian ISO), if any. */
  value?: string;
  onSelect(iso: string): void;
  locale: CalendarLocale;
  /** Earliest and latest selectable dates (Gregorian ISO). */
  min?: string;
  max?: string;
  labels?: { previousMonth: string; nextMonth: string; month: string; year: string };
}

/** Years the year select offers: from min to max when given, otherwise 100 years either side of today. */
function yearRange(shownYear: number, min?: string, max?: string): number[] {
  const today = toEthiopian(todayIsoEat()).year;
  const from = Math.min(min ? toEthiopian(min).year : today - 100, shownYear);
  const to = Math.max(max ? toEthiopian(max).year : today + 100, shownYear);
  return Array.from({ length: to - from + 1 }, (_, i) => from + i);
}

const SELECT_CLASSES =
  "h-8 rounded-md border border-input bg-card px-2 text-sm font-semibold focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30";

/** 13-month Ethiopian calendar grid; each day also shows its Gregorian day underneath. */
export function EthCalendar({ value, onSelect, locale, min, max, labels = { previousMonth: "Previous month", nextMonth: "Next month", month: "Month", year: "Year" } }: EthCalendarProps) {
  const start = toEthiopian(value ?? todayIsoEat());
  const [shown, setShown] = useState({ year: start.year, month: start.month });
  const days = ethiopianMonthGrid(shown.year, shown.month);
  const first = days[0]!;
  const last = days[days.length - 1]!;
  const gregorianRange = (iso: string) => `${GREGORIAN_MONTHS[Number(iso.slice(5, 7)) - 1]} ${iso.slice(0, 4)}`;
  const title = `${ETHIOPIAN_MONTHS[locale][shown.month - 1]} ${shown.year}`;

  return (
    <div data-slot="eth-calendar" className="flex w-72 flex-col gap-3">
      <div className="flex items-center justify-between">
        <button type="button" aria-label={labels.previousMonth} onClick={() => setShown(addEthiopianMonths(shown, -1))} className="flex size-8 items-center justify-center rounded-md hover:bg-muted">
          <ChevronLeft aria-hidden className="size-4" />
        </button>
        <div className="flex flex-col items-center gap-1">
          <span className="sr-only" aria-live="polite">
            {title}
          </span>
          <div className="flex items-center gap-1">
            <select aria-label={labels.month} value={shown.month} onChange={(e) => setShown({ ...shown, month: Number(e.target.value) })} className={SELECT_CLASSES}>
              {ETHIOPIAN_MONTHS[locale].map((name, i) => (
                <option key={name} value={i + 1}>
                  {name}
                </option>
              ))}
            </select>
            <select aria-label={labels.year} value={shown.year} onChange={(e) => setShown({ ...shown, year: Number(e.target.value) })} className={SELECT_CLASSES}>
              {yearRange(shown.year, min, max).map((y) => (
                <option key={y} value={y}>
                  {y}
                </option>
              ))}
            </select>
          </div>
          <span className="text-xs text-muted-foreground">
            {gregorianRange(first.iso) === gregorianRange(last.iso) ? gregorianRange(first.iso) : `${gregorianRange(first.iso)} – ${gregorianRange(last.iso)}`}
          </span>
        </div>
        <button type="button" aria-label={labels.nextMonth} onClick={() => setShown(addEthiopianMonths(shown, 1))} className="flex size-8 items-center justify-center rounded-md hover:bg-muted">
          <ChevronRight aria-hidden className="size-4" />
        </button>
      </div>
      <div className="grid grid-cols-7 gap-0.5">
        {WEEKDAY_NAMES[locale].map((name) => (
          <span key={name} className="flex h-6 items-center justify-center text-xs text-muted-foreground">
            {name}
          </span>
        ))}
        {Array.from({ length: first.weekday }, (_, i) => (
          <span key={`blank-${i}`} aria-hidden />
        ))}
        {days.map((d) => {
          const selected = d.iso === value;
          const disabled = (min !== undefined && d.iso < min) || (max !== undefined && d.iso > max);
          const gDay = Number(d.iso.slice(8, 10));
          return (
            <button
              key={d.iso}
              type="button"
              disabled={disabled}
              aria-pressed={selected}
              aria-label={formatEthiopian({ year: shown.year, month: shown.month, day: d.day }, locale)}
              onClick={() => onSelect(d.iso)}
              className={cn(
                "flex h-10 flex-col items-center justify-center rounded-md leading-tight hover:bg-muted disabled:pointer-events-none disabled:opacity-40",
                selected && "bg-primary text-primary-foreground hover:bg-primary",
              )}
            >
              <span className="text-sm tabular-nums">{d.day}</span>
              <span className={cn("text-[10px] tabular-nums", selected ? "text-primary-foreground" : "text-muted-foreground")}>
                {gDay === 1 ? `${GREGORIAN_MONTHS[Number(d.iso.slice(5, 7)) - 1]} 1` : gDay}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}

export interface EthDatePickerProps {
  label: string;
  /** Selected date (Gregorian ISO) or "". */
  value: string;
  onChange(iso: string): void;
  /** The user's calendar: Ethiopian uses our 13-month grid, Gregorian the browser's date field. */
  calendar: CalendarKind;
  locale: CalendarLocale;
  min?: string;
  max?: string;
  placeholder?: string;
  /** Names of the calendar's arrows and selects, in the page's language (English by default). */
  labels?: EthCalendarProps["labels"];
}

/** Date field for both calendars. The value is always a Gregorian ISO date (docs/13). */
export function EthDatePicker({ label, value, onChange, calendar, locale, min, max, placeholder = "", labels }: EthDatePickerProps) {
  const id = useId();
  const [open, setOpen] = useState(false);

  if (calendar === "gregorian") {
    return (
      <div className="flex flex-col gap-1.5">
        <label htmlFor={id} className="text-sm font-semibold">
          {label}
        </label>
        <InputShell>
          <input id={id} type="date" value={value} min={min} max={max} onChange={(e) => onChange(e.target.value)} className={INPUT_CLASSES} />
        </InputShell>
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-1.5">
      <span id={`${id}-label`} className="text-sm font-semibold">
        {label}
      </span>
      <Popover.Root open={open} onOpenChange={setOpen}>
        <Popover.Trigger
          aria-labelledby={`${id}-label ${id}-value`}
          className="flex h-9 w-full items-center gap-2 rounded-lg border border-input bg-card px-3 text-left text-sm focus-visible:border-ring focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/30"
        >
          <span id={`${id}-value`} className="flex min-w-0 flex-1 items-center justify-between gap-2">
            <span className={cn("truncate", !value && "text-muted-foreground")}>{value ? formatEthiopian(toEthiopian(value), locale) : placeholder}</span>
            {value ? <span className="shrink-0 text-muted-foreground">{formatGregorian(value, locale)}</span> : null}
          </span>
          <CalendarDays aria-hidden className="size-4 shrink-0 text-muted-foreground" />
        </Popover.Trigger>
        <Popover.Portal>
          {/* isolate z-50, as the shadcn popover: the calendar must open above a dialog that holds the field. */}
          <Popover.Positioner sideOffset={4} align="start" className="isolate z-50">
            <Popover.Popup className="rounded-lg border border-border bg-popover p-3 text-popover-foreground shadow-md outline-none">
              <EthCalendar
                value={value || undefined}
                locale={locale}
                labels={labels}
                min={min}
                max={max}
                onSelect={(iso) => {
                  onChange(iso);
                  setOpen(false);
                }}
              />
            </Popover.Popup>
          </Popover.Positioner>
        </Popover.Portal>
      </Popover.Root>
    </div>
  );
}
