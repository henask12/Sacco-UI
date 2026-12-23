"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@sacco/ui/components/button";
import { Checkbox } from "@sacco/ui/components/checkbox";
import { Dialog, DialogClose, DialogContent, DialogFooter, DialogHeader, DialogTitle } from "@sacco/ui/components/dialog";
import { Input } from "@sacco/ui/components/input";
import { Label } from "@sacco/ui/components/label";
import { Spinner } from "@sacco/ui/components/spinner";
import { FormField } from "@sacco/ui/sacco/form-field";
import { RateInput } from "@sacco/ui/sacco/rate-input";
import { useTranslations } from "next-intl";
import { useCallback, useId, useState } from "react";
import { Controller, useForm } from "react-hook-form";
import { z } from "zod";
import { QueryBoundary } from "@/components/query-boundary";
import { ApiProblem, unwrap } from "@/lib/query/api-problem";
import { applyProblemToForm, useChangeSubmission, type ChangeHeaders } from "@/lib/query/mutations";
import { useStaffApi } from "@/lib/query/use-staff-api";
import { useReferenceItem, type ReferenceItem, type ReferenceItemInput, type ReferenceListCode } from "./reference-queries";
import { SubmissionNotice } from "./submission-notice";

type Values = { code: string; nameEn: string; nameAm: string; sortOrder: string; isMandatory: boolean; hasExpiry: boolean; defaultHaircutRate: string };
const FIELDS = ["code", "nameEn", "nameAm", "sortOrder", "isMandatory", "hasExpiry", "defaultHaircutRate"] as const;
const RATE = /^(0(\.\d{1,6})?|1(\.0{1,6})?)$/;

const toValues = (i?: ReferenceItem): Values => ({
  code: i?.code ?? "",
  nameEn: i?.nameEn ?? "",
  nameAm: i?.nameAm ?? "",
  sortOrder: i ? String(i.sortOrder) : "",
  isMandatory: i?.isMandatory ?? false,
  hasExpiry: i?.hasExpiry ?? false,
  defaultHaircutRate: i?.defaultHaircutRate ?? "",
});

/** Only the fields that apply to the list are sent (the API answers 422 REF_FIELD_NOT_ALLOWED otherwise). */
function toInput(list: ReferenceListCode, v: Values): ReferenceItemInput {
  const base = { code: v.code, nameEn: v.nameEn.trim(), nameAm: v.nameAm.trim(), sortOrder: Number(v.sortOrder) };
  if (list === "KYC_DOCUMENT_TYPE") return { ...base, isMandatory: v.isMandatory, hasExpiry: v.hasExpiry };
  if (list === "COLLATERAL_TYPE") return { ...base, defaultHaircutRate: v.defaultHaircutRate || null };
  return base;
}

/** Add or edit one reference item in a dialog; the change waits for approval. */
export function ReferenceItemDialog({
  list,
  editId,
  open,
  onOpenChange,
  onSent,
}: {
  list: ReferenceListCode;
  /** The item to edit, or null to add one. */
  editId: string | null;
  open: boolean;
  onOpenChange(open: boolean): void;
  onSent(): void;
}) {
  const t = useTranslations();
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle>{t(editId ? "references.editTitle" : "references.addTitle")}</DialogTitle>
        </DialogHeader>
        {open ? editId ? <EditBody list={list} id={editId} onSent={onSent} /> : <ItemForm list={list} onSent={onSent} /> : null}
      </DialogContent>
    </Dialog>
  );
}

function EditBody({ list, id, onSent }: { list: ReferenceListCode; id: string; onSent(): void }) {
  const query = useReferenceItem(list, id);
  return <QueryBoundary query={query}>{({ item, etag }) => <ItemForm list={list} item={item} etag={etag} reload={() => void query.refetch()} onSent={onSent} />}</QueryBoundary>;
}

function ItemForm({ list, item, etag = null, reload, onSent }: { list: ReferenceListCode; item?: ReferenceItem; etag?: string | null; reload?(): void; onSent(): void }) {
  const t = useTranslations();
  const api = useStaffApi();
  const ids = { mandatory: useId(), expiry: useId() };
  const label = (f: string) => t(`changeFields.REFERENCE_ITEM.${f}` as never);
  const schema = z.object({
    code: z.string().regex(/^[A-Z0-9_-]{2,30}$/, t("problems.invalidCode")),
    nameEn: z.string().trim().min(1, t("problems.required")).max(100),
    nameAm: z.string().trim().min(1, t("problems.required")).max(100),
    sortOrder: z.string().regex(/^\d+$/, t("problems.required")),
    isMandatory: z.boolean(),
    hasExpiry: z.boolean(),
    defaultHaircutRate: z.union([z.literal(""), z.string().regex(RATE, t("problems.rateRange"))]),
  });
  const form = useForm<Values>({ resolver: zodResolver(schema), values: toValues(item), resetOptions: { keepDirtyValues: true } });
  const itemId = item?.id;
  const send = useCallback(
    async (body: ReferenceItemInput, headers: ChangeHeaders) =>
      itemId
        ? unwrap(await api.PUT("/api/v1/reference-lists/{list}/items/{id}", { params: { path: { list, id: itemId }, header: headers as { "If-Match": string } }, body }))
        : unwrap(await api.POST("/api/v1/reference-lists/{list}/items", { params: { path: { list }, header: headers }, body })),
    [api, list, itemId],
  );
  const submission = useChangeSubmission(send, { etag });
  const busy = submission.state === "submitting";
  const locked = item?.pendingChange != null;

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await submission.submit(toInput(list, values));
      onSent();
    } catch (error) {
      if (error instanceof ApiProblem && Object.keys(error.fieldErrors).length > 0) applyProblemToForm(error, (name, e) => form.setError(name as keyof Values, e), FIELDS);
    }
  });
  const [haircutUnreadable, setHaircutUnreadable] = useState(false);
  const err = (name: keyof Values) => form.formState.errors[name]?.message ?? (name === "defaultHaircutRate" && haircutUnreadable ? t("problems.rateRange") : undefined);
  const text = (name: "code" | "nameEn" | "nameAm" | "sortOrder", extra: { hint?: string; disabled?: boolean; upper?: boolean; number?: boolean } = {}) => (
    <FormField label={label(name)} hint={extra.hint} error={err(name)} required>
      {(p) => (
        <Controller
          control={form.control}
          name={name}
          render={({ field }) => (
            <Input
              {...p}
              name={field.name}
              ref={field.ref}
              value={field.value}
              onBlur={field.onBlur}
              onChange={(e) => field.onChange(extra.upper ? e.target.value.toUpperCase() : e.target.value)}
              disabled={busy || locked || extra.disabled}
              type={extra.number ? "number" : "text"}
              min={extra.number ? 0 : undefined}
              step={extra.number ? 1 : undefined}
              inputMode={extra.number ? "numeric" : undefined}
              autoComplete="off"
            />
          )}
        />
      )}
    </FormField>
  );
  const check = (name: "isMandatory" | "hasExpiry", id: string) => (
    <Controller
      control={form.control}
      name={name}
      render={({ field }) => (
        <div className="flex items-center gap-2">
          <Checkbox id={id} checked={field.value} disabled={busy || locked} onCheckedChange={(on) => field.onChange(on === true)} />
          <Label htmlFor={id} className="font-normal">
            {label(name)}
          </Label>
        </div>
      )}
    />
  );

  return (
    <form onSubmit={(e) => (haircutUnreadable ? e.preventDefault() : void onSubmit(e))} noValidate className="flex flex-col gap-4">
      <SubmissionNotice state={submission.state === "sent" ? "idle" : submission.state} problem={submission.problem} onReload={() => (submission.reset(), reload?.())} />
      {locked ? <p className="text-sm text-muted-foreground">{t("change.locked")}</p> : null}
      {form.formState.errors.root?.server ? <p className="text-sm text-destructive">{form.formState.errors.root.server.message}</p> : null}
      {text("code", { upper: true, disabled: item?.codeInUse, hint: item?.codeInUse ? t("problems.MD_CODE_LOCKED") : undefined })}
      {text("nameEn")}
      {text("nameAm")}
      {text("sortOrder", { number: true })}
      {list === "KYC_DOCUMENT_TYPE" ? (
        <div className="flex flex-wrap gap-x-6 gap-y-2">
          {check("isMandatory", ids.mandatory)}
          {check("hasExpiry", ids.expiry)}
        </div>
      ) : null}
      {list === "COLLATERAL_TYPE" ? (
        <FormField label={label("defaultHaircutRate")} hint={t("settings.notApplied")} error={err("defaultHaircutRate")}>
          {(p) => (
            <Controller
              control={form.control}
              name="defaultHaircutRate"
              render={({ field }) => (
                <RateInput
                  {...p}
                  value={field.value}
                  onChange={field.onChange}
                  onBlur={field.onBlur}
                  onTextInvalid={setHaircutUnreadable}
                  disabled={busy || locked}
                  invalid={!!err("defaultHaircutRate")}
                />
              )}
            />
          )}
        </FormField>
      ) : null}
      <DialogFooter>
        <DialogClose render={<Button type="button" variant="ghost" />}>{t("common.cancel")}</DialogClose>
        <Button type="submit" disabled={busy || locked || (item !== undefined && !form.formState.isDirty)} aria-busy={busy}>
          {busy ? <Spinner /> : null}
          {t("change.submit")}
        </Button>
      </DialogFooter>
    </form>
  );
}
