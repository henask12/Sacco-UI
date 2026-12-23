"use client";

import { zodResolver } from "@hookform/resolvers/zod";
import { ETHIOPIAN_MONTHS, WEEKDAY_NAMES_LONG } from "@sacco/lib/calendar";
import { Button } from "@sacco/ui/components/button";
import { Checkbox } from "@sacco/ui/components/checkbox";
import { Label } from "@sacco/ui/components/label";
import { Spinner } from "@sacco/ui/components/spinner";
import { FormField } from "@sacco/ui/sacco/form-field";
import { PageHeader } from "@sacco/ui/sacco/page-header";
import { RateInput } from "@sacco/ui/sacco/rate-input";
import { StatusBadge } from "@sacco/ui/sacco/status-badge";
import { useLocale, useTranslations } from "next-intl";
import { useCallback, useId, useState, type ReactNode } from "react";
import { Controller, useForm, useWatch } from "react-hook-form";
import { z } from "zod";
import { DualDate } from "@/components/dates";
import { QueryBoundary } from "@/components/query-boundary";
import { Link } from "@/i18n/navigation";
import { usePermissions, useSession } from "@/lib/permissions";
import { unwrap, ApiProblem } from "@/lib/query/api-problem";
import { applyProblemToForm, useChangeSubmission, type ChangeHeaders } from "@/lib/query/mutations";
import { useStaffApi } from "@/lib/query/use-staff-api";
import { CodeSelect } from "./code-select";
import { HistoryButton } from "./history-button";
import { PendingBanner } from "./pending-banner";
import { useTenantSettings, type TenantSettings, type TenantSettingsInput } from "./queries";
import { SubmissionNotice } from "./submission-notice";

const CALENDARS = ["ETHIOPIAN", "GREGORIAN"] as const;
const ROUNDING = ["HALF_UP", "HALF_EVEN"] as const;
const DAY_COUNT = ["ACTUAL_365", "ACTUAL_360", "THIRTY_360"] as const;
const SHIFT = ["NEXT_WORKING_DAY", "PREVIOUS_WORKING_DAY", "NO_SHIFT"] as const;
const BASIS = ["ACCRUAL", "CASH"] as const;
const LANGUAGES = ["am", "en"] as const;
/** Sunday first, as the design shows; codes from the contract's Weekday. */
const WEEKDAYS = ["SUN", "MON", "TUE", "WED", "THU", "FRI", "SAT"] as const;
/** A fraction from 0 to 1 as the API writes it (docs/13 §5); compared as text, never parsed to a float. */
const RATE = /^(0(\.\d{1,6})?|1(\.0{1,6})?)$/;
const PAGUME = 13;

type Values = {
  displayCalendar: (typeof CALENDARS)[number];
  scheduleCalendar: (typeof CALENDARS)[number];
  fiscalMonth: string;
  fiscalDay: string;
  workingDays: (typeof WEEKDAYS)[number][];
  holidayShiftRule: (typeof SHIFT)[number];
  roundingMode: (typeof ROUNDING)[number];
  dayCountBasis: (typeof DAY_COUNT)[number];
  accountingBasis: (typeof BASIS)[number];
  defaultLanguage: (typeof LANGUAGES)[number];
  withholdingTaxOnInterest: string;
  withholdingTaxOnDividend: string;
  statutoryReserveRate: string;
  loanableFundsCapRate: string;
};

const FIELDS = [
  "displayCalendar", "scheduleCalendar", "fiscalMonth", "fiscalDay", "workingDays", "holidayShiftRule", "roundingMode",
  "dayCountBasis", "accountingBasis", "defaultLanguage", "withholdingTaxOnInterest", "withholdingTaxOnDividend",
  "statutoryReserveRate", "loanableFundsCapRate",
] as const;

function toValues(s: TenantSettings): Values {
  const [month = "11", day = "01"] = s.fiscalYearStart.split("-");
  return {
    displayCalendar: s.displayCalendar,
    scheduleCalendar: s.scheduleCalendar,
    fiscalMonth: String(Number(month)),
    fiscalDay: String(Number(day)),
    workingDays: WEEKDAYS.filter((d) => s.workingDays.includes(d)),
    holidayShiftRule: s.holidayShiftRule,
    roundingMode: s.roundingMode,
    dayCountBasis: s.dayCountBasis,
    accountingBasis: s.accountingBasis,
    defaultLanguage: s.defaultLanguage,
    withholdingTaxOnInterest: s.withholdingTaxOnInterest ?? "",
    withholdingTaxOnDividend: s.withholdingTaxOnDividend ?? "",
    statutoryReserveRate: s.statutoryReserveRate,
    loanableFundsCapRate: s.loanableFundsCapRate,
  };
}

function toInput(v: Values): TenantSettingsInput {
  const pad = (n: string) => n.padStart(2, "0");
  return {
    displayCalendar: v.displayCalendar,
    scheduleCalendar: v.scheduleCalendar,
    fiscalYearStart: `${pad(v.fiscalMonth)}-${pad(v.fiscalDay)}`,
    workingDays: v.workingDays,
    holidayShiftRule: v.holidayShiftRule,
    roundingMode: v.roundingMode,
    dayCountBasis: v.dayCountBasis,
    accountingBasis: v.accountingBasis,
    defaultLanguage: v.defaultLanguage,
    withholdingTaxOnInterest: v.withholdingTaxOnInterest || null,
    withholdingTaxOnDividend: v.withholdingTaxOnDividend || null,
    statutoryReserveRate: v.statutoryReserveRate,
    loanableFundsCapRate: v.loanableFundsCapRate,
  };
}

/** Organisation settings (FR-TEN-003, docs/02 §2): every change waits for a second person's approval. */
export function OrganisationSettings() {
  const query = useTenantSettings();
  return <QueryBoundary query={query}>{({ settings, etag }) => <OrganisationForm settings={settings} etag={etag} reload={() => void query.refetch()} />}</QueryBoundary>;
}

function Section({ title, children }: { title: string; children: ReactNode }) {
  const id = useId();
  return (
    <section aria-labelledby={id} className="flex flex-col gap-4 rounded-lg border border-border bg-card p-4 md:p-5">
      <h2 id={id} className="text-base font-semibold">
        {title}
      </h2>
      {children}
    </section>
  );
}

function Fact({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="flex min-w-0 flex-col gap-1">
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="text-sm break-words">{children}</dd>
    </div>
  );
}

function OrganisationForm({ settings, etag, reload }: { settings: TenantSettings; etag: string | null; reload(): void }) {
  const t = useTranslations();
  const locale = useLocale() as "en" | "am";
  const session = useSession();
  const { can } = usePermissions();
  const api = useStaffApi();
  const ids = { month: useId(), day: useId(), days: useId() };
  const label = (field: string) => t(`changeFields.TENANT_SETTINGS.${field}` as never);
  const options = <T extends string>(codes: readonly T[], group: string) => codes.map((c) => ({ value: c, label: t(`codes.${group}.${c}` as never) }));

  const rate = z.string().regex(RATE, t("problems.rateRange"));
  const schema = z.object({
    displayCalendar: z.enum(CALENDARS),
    scheduleCalendar: z.enum(CALENDARS),
    fiscalMonth: z.string(),
    fiscalDay: z.string(),
    workingDays: z.array(z.enum(WEEKDAYS)).min(1, t("settings.workingDaysRequired")),
    holidayShiftRule: z.enum(SHIFT),
    roundingMode: z.enum(ROUNDING),
    dayCountBasis: z.enum(DAY_COUNT),
    accountingBasis: z.enum(BASIS),
    defaultLanguage: z.enum(LANGUAGES),
    withholdingTaxOnInterest: z.union([z.literal(""), rate]),
    withholdingTaxOnDividend: z.union([z.literal(""), rate]),
    statutoryReserveRate: z.string().min(1, t("problems.required")).pipe(rate),
    loanableFundsCapRate: z.string().min(1, t("problems.required")).pipe(rate),
  });

  const form = useForm<Values>({ resolver: zodResolver(schema), values: toValues(settings), resetOptions: { keepDirtyValues: true } });
  const send = useCallback(
    async (body: TenantSettingsInput, headers: ChangeHeaders) =>
      unwrap(await api.PUT("/api/v1/tenant-settings", { params: { header: headers as { "If-Match": string } }, body })),
    [api],
  );
  const submission = useChangeSubmission(send, { etag });
  const locked = !can("settings.edit") || settings.pendingChange !== null;
  const disabled = locked || submission.state === "submitting";

  const onSubmit = form.handleSubmit(async (values) => {
    try {
      await submission.submit(toInput(values));
      // reset() also applies the form's keepDirtyValues option; turn it off to show the values in force again.
      form.reset(toValues(settings), { keepDirtyValues: false });
      reload();
    } catch (error) {
      if (error instanceof ApiProblem && Object.keys(error.fieldErrors).length > 0) {
        applyProblemToForm(error, (name, e) => form.setError((name === "fiscalYearStart" ? "fiscalDay" : name) as never, e), [...FIELDS, "fiscalYearStart"]);
      }
    }
  });

  // RateInput hands "" up for text it can't read; for an optional rate "" means "not applied", so unreadable text must block the submit.
  const [unreadable, setUnreadable] = useState<Partial<Record<keyof Values, boolean>>>({});
  const err = (name: keyof Values) => (form.formState.errors[name]?.message as string | undefined) ?? (unreadable[name] ? t("problems.rateRange") : undefined);
  const select = (name: keyof Values, codes: readonly string[], group: string) => (
    <FormField label={label(name)} error={err(name)}>
      {(p) => (
        <Controller
          control={form.control}
          name={name}
          render={({ field }) => <CodeSelect {...p} value={String(field.value)} onChange={field.onChange} options={options(codes, group)} disabled={disabled} />}
        />
      )}
    </FormField>
  );
  const rateField = (name: keyof Values, hint?: string) => (
    <FormField label={label(name)} hint={hint} error={err(name)}>
      {(p) => (
        <Controller
          control={form.control}
          name={name}
          render={({ field }) => (
            <RateInput
              {...p}
              value={String(field.value)}
              onChange={field.onChange}
              onBlur={field.onBlur}
              onTextInvalid={(bad) => setUnreadable((u) => ({ ...u, [name]: bad }))}
              disabled={disabled}
              invalid={!!err(name)}
            />
          )}
        />
      )}
    </FormField>
  );

  const month = useWatch({ control: form.control, name: "fiscalMonth" });
  const dayCount = Number(month) === PAGUME ? 6 : 30;
  const p = settings.profile;
  const tenantName = locale === "am" ? p.nameAm : p.nameEn;

  return (
    <form onSubmit={(e) => (Object.values(unreadable).some(Boolean) ? e.preventDefault() : void onSubmit(e))} noValidate className="flex flex-col gap-6">
      <PageHeader
        title={t("settings.organisation")}
        breadcrumbs={[{ label: t("settings.title"), href: "/settings" }, { label: t("settings.organisation") }]}
        breadcrumbLabel={t("common.breadcrumb")}
        linkAs={Link}
        actions={<HistoryButton entityType="TENANT_SETTINGS" entityId={session.tenant.id} subtitle={t("settings.organisation")} />}
      />

      {settings.pendingChange ? <PendingBanner pending={settings.pendingChange} /> : null}
      <SubmissionNotice state={submission.state} problem={submission.problem} onReload={() => (submission.reset(), reload())} />
      {form.formState.errors.root?.server ? <p className="text-sm text-destructive">{form.formState.errors.root.server.message}</p> : null}

      <Section title={t("settings.profile")}>
        <p className="-mt-2 text-sm text-muted-foreground">
          {tenantName}. {t("settings.profileNote")}
        </p>
        <dl className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <Fact label={t("settings.profileFields.legalName")}>{p.legalName}</Fact>
          <Fact label={t("settings.profileFields.registrationNumber")}>{p.registrationNumber}</Fact>
          <Fact label={t("settings.profileFields.registeringAuthority")}>{`${t(`codes.registeringAuthority.${p.registeringAuthority}`)}, ${p.region}`}</Fact>
          <Fact label={t("settings.profileFields.address")}>{p.address}</Fact>
          <Fact label={t("settings.profileFields.contactPhone")}>{p.contactPhone}</Fact>
          {p.contactEmail ? <Fact label={t("settings.profileFields.contactEmail")}>{p.contactEmail}</Fact> : null}
          <Fact label={label("baseCurrency")}>{settings.baseCurrency}</Fact>
          <Fact label={label("currencyDecimals")}>{settings.currencyDecimals}</Fact>
          <Fact label={t("shell.businessDate")}>
            <DualDate iso={settings.businessDate} />
          </Fact>
          <Fact label={t("settings.profileFields.status")}>
            <StatusBadge kind="tenant" code={p.status} label={t(`status.tenant.${p.status}`)} />
          </Fact>
        </dl>
      </Section>

      <Section title={t("settings.sectionCalendar")}>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {select("displayCalendar", CALENDARS, "displayCalendar")}
          {select("scheduleCalendar", CALENDARS, "scheduleCalendar")}
          <fieldset className="flex min-w-0 flex-col gap-2">
            <legend className="mb-2 text-sm font-medium">{label("fiscalYearStart")}</legend>
            <div className="flex gap-2">
              <Controller
                control={form.control}
                name="fiscalMonth"
                render={({ field }) => (
                  <CodeSelect
                    id={ids.month}
                    aria-label={t("settings.fiscalMonth")}
                    data-testid="fiscal-month"
                    value={field.value}
                    onChange={(m) => {
                      field.onChange(m);
                      if (Number(m) === PAGUME && Number(form.getValues("fiscalDay")) > 6) form.setValue("fiscalDay", "1");
                    }}
                    options={ETHIOPIAN_MONTHS[locale].map((name, i) => ({ value: String(i + 1), label: name }))}
                    disabled={disabled}
                    className="flex-1"
                  />
                )}
              />
              <Controller
                control={form.control}
                name="fiscalDay"
                render={({ field }) => (
                  <CodeSelect
                    id={ids.day}
                    aria-label={t("settings.fiscalDay")}
                    data-testid="fiscal-day"
                    value={field.value}
                    onChange={field.onChange}
                    options={Array.from({ length: dayCount }, (_, i) => ({ value: String(i + 1), label: String(i + 1) }))}
                    disabled={disabled}
                    className="w-24"
                  />
                )}
              />
            </div>
            {err("fiscalDay") ? <p className="text-sm text-destructive">{err("fiscalDay")}</p> : null}
          </fieldset>
          <div className="flex flex-col gap-2">
            <span className="text-sm font-medium">{label("pagumeRule")}</span>
            <span className="text-sm">{t(`codes.pagumeRule.${settings.pagumeRule}`)}</span>
          </div>
          <fieldset className="flex min-w-0 flex-col gap-2" aria-describedby={err("workingDays") ? `${ids.days}-error` : undefined}>
            <legend className="mb-2 text-sm font-medium">{label("workingDays")}</legend>
            <Controller
              control={form.control}
              name="workingDays"
              render={({ field }) => (
                <div className="flex flex-wrap gap-x-4 gap-y-2">
                  {WEEKDAYS.map((d, i) => {
                    const id = `${ids.days}-${d}`;
                    const checked = field.value.includes(d);
                    return (
                      <div key={d} className="flex items-center gap-2">
                        <Checkbox
                          id={id}
                          checked={checked}
                          disabled={disabled}
                          aria-invalid={!!err("workingDays")}
                          onCheckedChange={(on) => field.onChange(WEEKDAYS.filter((w) => (w === d ? on : field.value.includes(w))))}
                        />
                        <Label htmlFor={id} className="font-normal">
                          {WEEKDAY_NAMES_LONG[locale][i]}
                        </Label>
                      </div>
                    );
                  })}
                </div>
              )}
            />
            {err("workingDays") ? (
              <p id={`${ids.days}-error`} className="text-sm text-destructive">
                {err("workingDays")}
              </p>
            ) : null}
          </fieldset>
          {select("holidayShiftRule", SHIFT, "holidayShiftRule")}
        </div>
      </Section>

      <Section title={t("settings.sectionMoney")}>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          {select("roundingMode", ROUNDING, "roundingMode")}
          {select("dayCountBasis", DAY_COUNT, "dayCountBasis")}
          {select("accountingBasis", BASIS, "accountingBasis")}
        </div>
      </Section>

      <Section title={t("settings.sectionTaxes")}>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          {rateField("withholdingTaxOnInterest", t("settings.notApplied"))}
          {rateField("withholdingTaxOnDividend", t("settings.notApplied"))}
          {rateField("statutoryReserveRate")}
          {rateField("loanableFundsCapRate")}
        </div>
      </Section>

      <Section title={t("settings.sectionLanguage")}>
        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">{select("defaultLanguage", LANGUAGES, "defaultLanguage")}</div>
      </Section>

      <div className="flex justify-end border-t border-border pt-4">
        <Button type="submit" disabled={disabled || !form.formState.isDirty} aria-busy={submission.state === "submitting"}>
          {submission.state === "submitting" ? <Spinner /> : null}
          {t("change.submit")}
        </Button>
      </div>
    </form>
  );
}
