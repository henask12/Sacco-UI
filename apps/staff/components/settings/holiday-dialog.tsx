"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@sacco/ui/components/button";
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@sacco/ui/components/dialog";
import { Input } from "@sacco/ui/components/input";
import { Spinner } from "@sacco/ui/components/spinner";
import { EthDatePicker } from "@sacco/ui/sacco/eth-date-picker";
import { FormField } from "@sacco/ui/sacco/form-field";
import { useLocale, useTranslations } from "next-intl";
import { useCallback } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { QueryBoundary } from "@/components/query-boundary";
import { useCalendar } from "@/lib/calendar-context";
import { ApiProblem, unwrap } from "@/lib/query/api-problem";
import { applyProblemToForm, useChangeSubmission, type ChangeHeaders } from "@/lib/query/mutations";
import { useStaffApi } from "@/lib/query/use-staff-api";
import { CodeSelect } from "./code-select";
import { useHoliday, type Holiday, type HolidayInput, type HolidayRecurrence } from "./holiday-queries";
import { SubmissionNotice } from "./submission-notice";

const RECURRENCES: HolidayRecurrence[] = ["NONE", "YEARLY_ETHIOPIAN", "YEARLY_GREGORIAN"];
type Values = { date: string; nameEn: string; nameAm: string; recurrence: HolidayRecurrence };
const FIELDS = ["date", "nameEn", "nameAm", "recurrence"] as const;

/** Add or edit a holiday in a dialog; the change waits for approval. */
export function HolidayDialog({ editId, open, onOpenChange, onSent }: { editId: string | null; open: boolean; onOpenChange(open: boolean): void; onSent(): void }) {
  const t = useTranslations("holidays");
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{t(editId ? "editTitle" : "addTitle")}</DialogTitle>
        </DialogHeader>
        {open ? editId ? <EditBody id={editId} onSent={onSent} /> : <HolidayForm onSent={onSent} /> : null}
      </DialogContent>
    </Dialog>
  );
}

function EditBody({ id, onSent }: { id: string; onSent(): void }) {
  const query = useHoliday(id);
  return <QueryBoundary query={query}>{({ holiday, etag }) => <HolidayForm holiday={holiday} etag={etag} reload={() => void query.refetch()} onSent={onSent} />}</QueryBoundary>;
}

function HolidayForm({ holiday, etag = null, reload, onSent }: { holiday?: Holiday; etag?: string | null; reload?(): void; onSent(): void }) {
  const t = useTranslations();
  const locale = useLocale() as "en" | "am";
  const calendar = useCalendar();
  const api = useStaffApi();
  const schema = z.object({
    date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, t("problems.required")),
    nameEn: z.string().trim().min(1, t("problems.required")).max(100),
    nameAm: z.string().trim().min(1, t("problems.required")).max(100),
    recurrence: z.enum(RECURRENCES),
  });
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    values: { date: holiday?.date ?? "", nameEn: holiday?.nameEn ?? "", nameAm: holiday?.nameAm ?? "", recurrence: holiday?.recurrence ?? "NONE" },
    resetOptions: { keepDirtyValues: true },
  });
  const holidayId = holiday?.id;
  const send = useCallback(
    async (body: HolidayInput, headers: ChangeHeaders) =>
      holidayId
        ? unwrap(await api.PUT("/api/v1/holidays/{id}", { params: { path: { id: holidayId }, header: headers as { "If-Match": string } }, body }))
        : unwrap(await api.POST("/api/v1/holidays", { params: { header: headers }, body })),
    [api, holidayId],
  );
  const submission = useChangeSubmission(send, { etag });
  const busy = submission.state === "submitting";
  const locked = holiday?.pendingChange != null;

  const onSubmit = form.handleSubmit(async (v) => {
    try {
      await submission.submit({ date: v.date, nameEn: v.nameEn.trim(), nameAm: v.nameAm.trim(), recurrence: v.recurrence });
      onSent();
    } catch (error) {
      if (error instanceof ApiProblem && Object.keys(error.fieldErrors).length > 0) applyProblemToForm(error, (name, e) => form.setError(name as keyof Values, e), FIELDS);
    }
  });
  const err = (name: keyof Values) => form.formState.errors[name]?.message;
  const text = (name: "nameEn" | "nameAm") => (
    <FormField label={t(`changeFields.HOLIDAY.${name}`)} error={err(name)} required>
      {(p) => <Controller control={form.control} name={name} render={({ field }) => <Input {...p} {...field} disabled={busy || locked} autoComplete="off" />} />}
    </FormField>
  );

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-4">
      <SubmissionNotice state={submission.state === "sent" ? "idle" : submission.state} problem={submission.problem} onReload={() => (submission.reset(), reload?.())} />
      {locked ? <p className="text-sm text-muted-foreground">{t("change.locked")}</p> : null}
      {form.formState.errors.root?.server ? <p className="text-sm text-destructive">{form.formState.errors.root.server.message}</p> : null}
      <div className="flex flex-col gap-1.5">
        <Controller
          control={form.control}
          name="date"
          render={({ field }) => (
            <EthDatePicker
              label={t("changeFields.HOLIDAY.date")}
              value={field.value}
              onChange={field.onChange}
              calendar={calendar}
              locale={locale}
              labels={{ previousMonth: t("calendar.previousMonth"), nextMonth: t("calendar.nextMonth"), month: t("settings.fiscalMonth"), year: t("holidays.year") }}
            />
          )}
        />
        {err("date") ? <p className="text-sm text-destructive">{err("date")}</p> : null}
      </div>
      {text("nameEn")}
      {text("nameAm")}
      <FormField label={t("changeFields.HOLIDAY.recurrence")} error={err("recurrence")}>
        {(p) => (
          <Controller
            control={form.control}
            name="recurrence"
            render={({ field }) => (
              <CodeSelect {...p} value={field.value} onChange={field.onChange} disabled={busy || locked} options={RECURRENCES.map((r) => ({ value: r, label: t(`codes.recurrence.${r}`) }))} />
            )}
          />
        )}
      </FormField>
      <DialogFooter>
        <DialogClose render={<Button type="button" variant="ghost" />}>{t("common.cancel")}</DialogClose>
        <Button type="submit" disabled={busy || locked || (holiday !== undefined && !form.formState.isDirty)} aria-busy={busy}>
          {busy ? <Spinner /> : null}
          {t("change.submit")}
        </Button>
      </DialogFooter>
    </form>
  );
}
