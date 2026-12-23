"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@sacco/ui/components/button";
import { Input } from "@sacco/ui/components/input";
import { Spinner } from "@sacco/ui/components/spinner";
import { EmptyState } from "@sacco/ui/sacco/empty-state";
import { FormField } from "@sacco/ui/sacco/form-field";
import { PageHeader } from "@sacco/ui/sacco/page-header";
import { useQueryClient } from "@tanstack/react-query";
import { useLocale, useTranslations } from "next-intl";
import { useCallback } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { QueryBoundary } from "@/components/query-boundary";
import { Link } from "@/i18n/navigation";
import { ApiProblem, unwrap } from "@/lib/query/api-problem";
import { applyProblemToForm, useChangeSubmission, type ChangeHeaders } from "@/lib/query/mutations";
import { useStaffApi } from "@/lib/query/use-staff-api";
import { branchKeys, useBranch, usePlaces, useStaffLookup, type BranchInput, type BranchRecord } from "./branch-queries";
import { CodeSelect } from "./code-select";
import { PendingBanner } from "./pending-banner";
import { SubmissionNotice } from "./submission-notice";

type Values = { code: string; nameEn: string; nameAm: string; regionId: string; zoneId: string; woredaId: string; kebele: string; phone: string; managerId: string };
const FIELDS = ["code", "nameEn", "nameAm", "regionId", "zoneId", "woredaId", "kebele", "phone", "managerId"] as const;
const EMPTY: Values = { code: "", nameEn: "", nameAm: "", regionId: "", zoneId: "", woredaId: "", kebele: "", phone: "", managerId: "" };

const toValues = (b: BranchRecord): Values => ({
  code: b.code,
  nameEn: b.nameEn,
  nameAm: b.nameAm,
  regionId: b.regionId,
  zoneId: b.zoneId ?? "",
  woredaId: b.woredaId ?? "",
  kebele: b.kebele ?? "",
  phone: b.phone ?? "",
  managerId: b.managerId ?? "",
});

const toInput = (v: Values): BranchInput => ({
  code: v.code,
  nameEn: v.nameEn.trim(),
  nameAm: v.nameAm.trim(),
  regionId: v.regionId,
  zoneId: v.zoneId || null,
  woredaId: v.woredaId || null,
  kebele: v.kebele.trim() || null,
  phone: v.phone.trim() || null,
  managerId: v.managerId || null,
});

/** New branch: POST with an Idempotency-Key; nothing exists until it is approved. */
export function NewBranchForm() {
  return <BranchForm />;
}

/** Edit a branch: PUT with If-Match; a stale save keeps the typed values and offers Reload. */
export function EditBranchForm({ id }: { id: string }) {
  const t = useTranslations();
  const query = useBranch(id);
  if (query.error instanceof ApiProblem && query.error.status === 404) return <EmptyState title={t("common.notFound")} />;
  return <QueryBoundary query={query}>{({ branch, etag }) => <BranchForm branch={branch} etag={etag} reload={() => void query.refetch()} />}</QueryBoundary>;
}

function BranchForm({ branch, etag = null, reload }: { branch?: BranchRecord; etag?: string | null; reload?(): void }) {
  const t = useTranslations();
  const locale = useLocale();
  const api = useStaffApi();
  const client = useQueryClient();
  const editing = branch !== undefined;
  const codeLocked = branch?.codeInUse ?? false;

  const schema = z.object({
    code: z.string().regex(/^[A-Z0-9-]{2,20}$/, t("problems.invalidCode")),
    nameEn: z.string().trim().min(1, t("problems.required")).max(100),
    nameAm: z.string().trim().min(1, t("problems.required")).max(100),
    regionId: z.string().min(1, t("problems.required")),
    zoneId: z.string(),
    woredaId: z.string(),
    kebele: z.string().max(20),
    phone: z.union([z.literal(""), z.string().trim().regex(/^\+?[0-9]{9,13}$/, t("problems.invalidPhone"))]),
    managerId: z.string(),
  });
  const form = useForm<Values>({
    resolver: zodResolver(schema),
    values: branch ? toValues(branch) : EMPTY,
    resetOptions: { keepDirtyValues: true },
  });

  const branchId = branch?.id;
  const send = useCallback(
    async (body: BranchInput, headers: ChangeHeaders) =>
      branchId
        ? unwrap(await api.PUT("/api/v1/branches/{id}", { params: { path: { id: branchId }, header: headers as { "If-Match": string } }, body }))
        : unwrap(await api.POST("/api/v1/branches", { params: { header: headers }, body })),
    [api, branchId],
  );
  const submission = useChangeSubmission(send, { etag });
  const locked = branch?.pendingChange != null || (!editing && submission.state === "sent");
  const disabled = locked || submission.state === "submitting";

  const regionId = useWatch({ control: form.control, name: "regionId" });
  const zoneId = useWatch({ control: form.control, name: "zoneId" });
  const regions = usePlaces("regions");
  const zones = usePlaces("zones", regionId || undefined);
  const woredas = usePlaces("woredas", zoneId || undefined);
  const staff = useStaffLookup();
  const choose = { value: "", label: t("branches.choose") };
  const options = (items?: { id: string; label: string }[]) => [choose, ...(items ?? []).map((i) => ({ value: i.id, label: i.label }))];

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await submission.submit(toInput(values));
      void client.invalidateQueries({ queryKey: branchKeys.all });
      if (editing) {
        form.reset(toValues(branch), { keepDirtyValues: false });
        reload?.();
      }
    } catch (error) {
      if (error instanceof ApiProblem && Object.keys(error.fieldErrors).length > 0) applyProblemToForm(error, (name, e) => form.setError(name as keyof Values, e), FIELDS);
    }
  });

  const err = (name: keyof Values) => form.formState.errors[name]?.message;
  const text = (name: "code" | "nameEn" | "nameAm" | "kebele" | "phone", extra: { hint?: string; disabled?: boolean; upper?: boolean; inputMode?: "tel" } = {}) => (
    <FormField label={t(`changeFields.BRANCH.${name}`)} hint={extra.hint} error={err(name)} required={name === "code" || name === "nameEn" || name === "nameAm"}>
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
              disabled={disabled || extra.disabled}
              inputMode={extra.inputMode}
              autoComplete="off"
            />
          )}
        />
      )}
    </FormField>
  );
  const select = (name: "regionId" | "zoneId" | "woredaId" | "managerId", opts: { value: string; label: string }[], onPick?: () => void) => (
    <FormField label={t(`changeFields.BRANCH.${name}`)} error={err(name)} required={name === "regionId"}>
      {(p) => (
        <Controller
          control={form.control}
          name={name}
          render={({ field }) => (
            <CodeSelect
              {...p}
              value={field.value}
              options={opts}
              disabled={disabled}
              onChange={(v) => {
                if (v !== field.value) onPick?.();
                field.onChange(v);
              }}
            />
          )}
        />
      )}
    </FormField>
  );

  const name = branch ? (locale === "am" ? branch.nameAm : branch.nameEn) : undefined;
  const title = editing ? t("branches.editTitle") : t("branches.new");
  const crumbs = [
    { label: t("settings.title"), href: "/settings" },
    { label: t("settings.branches"), href: "/settings/branches" },
    ...(branch ? [{ label: name!, href: `/settings/branches/${branch.id}` }] : []),
    { label: title },
  ];

  return (
    <form onSubmit={onSubmit} noValidate className="flex flex-col gap-5">
      <PageHeader title={title} breadcrumbs={crumbs} breadcrumbLabel={t("common.breadcrumb")} linkAs={Link} />
      {branch?.pendingChange ? <PendingBanner pending={branch.pendingChange} /> : null}
      <SubmissionNotice state={submission.state} problem={submission.problem} onReload={() => (submission.reset(), reload?.())} />
      {form.formState.errors.root?.server ? <p className="text-sm text-destructive">{form.formState.errors.root.server.message}</p> : null}
      <div className="flex max-w-3xl flex-col gap-4 rounded-lg border border-border bg-card p-4 md:p-5">
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {text("code", { upper: true, disabled: codeLocked, hint: codeLocked ? t("branches.codeLocked") : undefined })}
          <div className="max-md:hidden" />
          {text("nameEn")}
          {text("nameAm")}
          {select("regionId", options(regions.data), () => (form.setValue("zoneId", ""), form.setValue("woredaId", "")))}
          {select("zoneId", options(zones.data), () => form.setValue("woredaId", ""))}
          {select("woredaId", options(woredas.data))}
          {text("kebele")}
          {text("phone", { inputMode: "tel", hint: t("problems.invalidPhone") })}
          {select("managerId", options(staff.data))}
        </div>
        <div className="flex flex-wrap justify-end gap-2 border-t border-border pt-4">
          <Link href={branch ? `/settings/branches/${branch.id}` : "/settings/branches"} className="inline-flex h-9 items-center rounded-md px-4 text-sm font-semibold hover:bg-muted">
            {t("common.cancel")}
          </Link>
          <Button type="submit" disabled={disabled || (editing && !form.formState.isDirty)} aria-busy={submission.state === "submitting"}>
            {submission.state === "submitting" ? <Spinner /> : null}
            {t("change.submit")}
          </Button>
        </div>
      </div>
    </form>
  );
}
