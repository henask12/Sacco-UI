# Module 1a — Approvals and Organisation Settings Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Staff can change their SACCO's settings, branches, reference lists and holidays. Every change waits for a second person's approval in an approvals inbox, and each record shows its full change history.

**Architecture:** This is the first slice of spec Module 1 ("Settings basics"). The maker-checker flow is built once and every later settings screen reuses it. Saving a change sends it to the API, which answers `202` with a change request; nothing changes until a different user approves it in the inbox. Screens are client components that use TanStack Query, call the typed staff client through the BFF proxy (`/api/proxy`) and keep list state in the URL. Sample data gets an in-memory store per browser (a "sandbox"), so the full flow works end to end in sample-data mode and parallel tests don't see each other's changes.

**Tech Stack:** As Module 0: Next.js 16 · React 19 · TypeScript 6.0.3 · Tailwind v4 · Base UI 1.10 · TanStack Table 9 · next-intl 4 · openapi-typescript + openapi-fetch 0.17 · MSW 3 · Vitest 5 · Playwright 1.66 + axe · Storybook · Subframe. New: `@tanstack/react-query` 5.108, `react-hook-form` 7.94, `zod` 4.6, `@hookform/resolvers` 7.0.

**Spec:** `docs/superpowers/specs/2026-12-22-frontend-implementation-design.md` (§7.1 workflow, §7.2 patterns and states, §7.4 data layer, §7.5 row 1, §7.6 done). Functional sources: `docs/01` §2 (roles, segregation of duties), FR-TEN-001/003/006, FR-MD-011/012/016, FR-SEC-002/004; `docs/02` §1 (principles, lifecycle), §2 (tenant settings), §3 (branch), §4 (reference lists, holidays); `docs/03` §6 (calendar rules); `docs/05` (`change_requests`); `docs/13` §5–8 (conventions, paging, errors, ETag/idempotency); `docs/14` §4 (`MakerChecker`, `AuditHistory`).

## Requirement map (spec §7.1 step 1)

| Requirement | Screen / behaviour in this plan |
|---|---|
| FR-MD-016, docs/02 §1.3 — every master data change is approved by a different user and audited with before/after values | Approvals inbox, change request page, pending banner, history sheet (Tasks 6–7) |
| docs/01 §2 — the same user may not make and approve the same record | `canDecide` from the API; own changes show a notice and no decision buttons; API answers `422 APR_SELF_APPROVAL` |
| FR-TEN-003, docs/02 §2 — tenant settings | Organisation settings page (Task 8) |
| FR-TEN-001 — tenant profile | Shown read-only on the organisation page; edited by the platform admin (Module 1d) |
| FR-TEN-006, docs/02 §3 — branches | Branch list, record and form (Task 9) |
| FR-MD-011, docs/02 §4 — reference lists | Reference lists page: member categories, KYC document types, relationship types, occupations, loan purposes, collateral types, exit/rejection/reversal/hold reasons (Task 10) |
| FR-MD-012, docs/02 §2 + §4 — holidays, working days, holiday shift rule | Holidays page; working days and shift rule on the organisation page (Tasks 8, 11) |
| FR-SEC-004 — audit trail: who, when, IP, before/after | History sheet (Task 6) on organisation and branch pages |
| FR-SEC-002 — action-level permissions | Permission codes below; actions shown only with permission; the API decides |

**Roles in this slice** (docs/01 §2): Tenant Admin edits settings (maker); Manager approves (checker); Master Data Officer and Auditor view; the Auditor also reads history.

**Not in this slice** (later Module 1 plans, see Roadmap): users and roles, approval matrix, committees, chart of accounts, GL mapping, journals, periods, employers, number sequences, platform app. Product-engine screens (SchemaForm, ConditionBuilder) stay in Module 3, as the spec's roadmap says.

## Global Constraints

- Requirements are the source of truth: no invented features, figures or business rules. A rule the docs don't settle is recorded as a ruling in the ledger.
- Every create, update, activate, deactivate or delete of a settings record goes through a change request: the API answers `202 { changeRequestId, status: "PENDING" }` and nothing changes until approval (FR-MD-016).
- Maker ≠ checker. The UI shows decision actions only when the API says `canDecide: true`. The UI never decides access on its own.
- Codes are stable: a record's `code` can't be edited once `codeInUse` is true (docs/02 §1.7). Names shown to members are bilingual, `nameEn` + `nameAm` (docs/02 §1.5).
- API conventions (docs/13): upper-case enum codes. Rates are fraction strings (`"0.150000"`) and are never parsed to floats; use `percentToRateString` / `rateToPercent` from `@sacco/lib/money`. Dates are ISO Gregorian. Admin tables use `page`/`pageSize` (max 200) and return `totalCount`; the audit feed uses `limit`/`cursor`.
- Errors are ProblemDetails; clients branch on `code` only. Updates send `If-Match` with the record's `ETag`: a stale one gets `412 PRECONDITION_FAILED`, a missing one `428 PRECONDITION_REQUIRED`. Creating or moving POSTs send `Idempotency-Key`.
- Every screen works in en/am, in both calendars and at phone, tablet and desktop widths. Each has empty, loading, error, no-permission and pending-approval states, plus keyboard and screen-reader basics.
- Buttons and status badges never truncate; tables scroll sideways (Module 0 ruling, docs/14 §3).
- Visual direction as in Module 0: deep green, warm neutrals; no gradients, emojis, marketing copy or decorative charts.
- Primitives are built on Base UI until `ui.shadcn.com` is allowed (Module 0 Task 7 ruling). When the CLI becomes available, Module 0 Task 7 replaces them behind the same props.
- Amharic UI text uses only terms in `docs/17`; new terms go in as `draft` for the owner's review.
- Sample data is only in `packages/mocks`, only with `NEXT_PUBLIC_API_MODE=mock`, and never in a production build (`scripts/check-no-sample-data.mjs` stays green).
- No business calculation in TypeScript. Holiday shifting and due dates are computed by the API, not the UI.
- Git branch `module-1a-approvals-and-settings`, created from `module-0-design-system-and-shell`. Each task ends with a commit and a copy of the changed files to `D:\Personal\SACCO`, with an mtime guard on files that already exist there.

## Review Focus

- **Two staff edit the same record:** the second save gets `412`. The form keeps the user's input and says the record changed, with a Reload action; it never silently overwrites → tests in Task 5 (unit) and Task 9 (e2e).
- **Double-click or retry on "Submit for approval":** one change request only. The form reuses one `Idempotency-Key` per submission until it succeeds → tests in Task 4 (store replays) and Task 5 (key kept across retries).
- **A record already has a pending change:** edit and status actions are disabled, a banner links to the pending request, and a direct API call gets `409 MD_CHANGE_PENDING` → tests in Task 4 and Task 9.
- **The maker opens their own pending request:** no decision buttons; a notice says another user must decide; a forced call gets `422 APR_SELF_APPROVAL` → tests in Task 4 and Task 7.
- **Someone else decides the request while it's open:** Approve gets `409 APR_ALREADY_DECIDED`; the page shows the final status and who decided → tests in Task 4 and Task 7.

---

## File Structure

| Path | Responsibility |
|---|---|
| Subframe "SACCO Core": canvases "Approvals", "Settings", "Maker-checker components" | Designs for this slice |
| `docs/17-amharic-terminology.md` | New terms (draft) |
| `web/packages/lib/src/permissions/index.ts` | Adds `settings.edit`, `audit.view`; SoD pair `settings.edit` + `masterdata.approve` |
| `web/packages/api-client/specs/staff-v1.json` | Contract for approvals, audit, tenant settings, branches, lookups, reference lists, holidays |
| `web/packages/mocks/src/store/` (new) | `sandbox.ts`, `change-requests.ts`, `http.ts` (ETag, idempotency, problems) |
| `web/packages/mocks/src/handlers/` | `approvals.ts`, `audit.ts`, `tenant-settings.ts`, `branches.ts`, `lookups.ts`, `reference-lists.ts`, `holidays.ts`; `session.ts` counts approvals from the store |
| `web/packages/ui/src/components/form/` (new) | `button.tsx`, `field.tsx`, `text-input.tsx`, `select-input.tsx`, `checkbox.tsx`, `textarea.tsx`, `dialog.tsx`, `sheet.tsx` |
| `web/packages/ui/src/components/sacco/` | `change-diff.tsx`, `pending-change-banner.tsx`, `decision-dialog.tsx`, `audit-history.tsx` |
| `web/apps/staff/lib/query/` (new) | `provider.tsx`, `api-problem.ts`, `mutations.ts`, `table-url-state.ts` |
| `web/apps/staff/lib/format-change.ts` | Turns a `FieldChange` into display text (labels, codes, dates, rates, weekdays) |
| `web/apps/staff/app/[locale]/(app)/approvals/` | Inbox and change request pages |
| `web/apps/staff/app/[locale]/(app)/settings/` | Settings index, `organisation/`, `branches/`, `reference-lists/[list]/`, `holidays/` |
| `web/apps/staff/components/settings/`, `components/approvals/` | Screen components |
| `web/e2e/helpers.ts`, `staff.approvals.spec.ts`, `staff.settings.spec.ts` | Browser tests (sandbox cookie per test) |

---

### Task 1: Words, permissions and branch

**Files:**
- Modify: `docs/17-amharic-terminology.md`, `web/packages/lib/src/permissions/index.ts` + test, `web/packages/mocks/src/dev-roles.ts` + `mocks.test.ts`

**Interfaces:**
- Produces: `PERMISSIONS` adds `"settings.edit"` and `"audit.view"`. `SOD_PAIRS` adds `["settings.edit", "masterdata.approve"]`. `DEV_ROLE_PERMISSIONS` changes: TENANT_ADMIN gains `settings.view`, `settings.edit`, `approvals.view`, `audit.view`; MANAGER gains `settings.view`, `approvals.view`, `audit.view` (keeps `masterdata.approve`); MASTER_DATA_OFFICER gains `settings.view`, `approvals.view`; AUDITOR gains `settings.view`, `approvals.view`, `audit.view`.

- [ ] **Step 0:** Check that you are on `module-1a-approvals-and-settings` (created with this plan from `module-0-design-system-and-shell`). Create the plan workspace and ledger (executing-plans setup).
- [ ] **Step 1: Failing tests**

```ts
it("tenant admin edits settings, manager approves them, and no role holds both", () => {
  expect(DEV_ROLE_PERMISSIONS.TENANT_ADMIN).toEqual(expect.arrayContaining(["settings.edit", "audit.view"]));
  expect(DEV_ROLE_PERMISSIONS.MANAGER).toContain("masterdata.approve");
  expect(DEV_ROLE_PERMISSIONS.AUDITOR).not.toContain("settings.edit");
});
// existing "no dev role breaks a SoD pair" test now also covers the new pair
```
- [ ] **Step 2:** `pnpm --filter @sacco/lib test && pnpm --filter @sacco/mocks test` → FAIL.
- [ ] **Step 3:** Implement per Interfaces. Add draft docs/17 rows for every new UI word in this plan: approvals inbox, to decide, submitted by me, change request, current value, proposed value, approve, return, reject, comment, reason, pending approval, submit for approval, history, settings, organisation, branch(es), reference list(s), holiday(s), recurrence and its three options, working days, every tenant-setting label in docs/02 §2 and its option labels, each of the 10 reference list names, the error messages from the Task 3 codes.
- [ ] **Step 4:** Tests and the terminology checker (`node <workspace>/check-terminology.mjs docs/17-amharic-terminology.md` → `0 problems`) → PASS.
- [ ] **Step 5:** Commit; copy to the device.

### Task 2: Subframe designs (owner approval gate)

**Files:** Subframe project 366eb3f00057. Canvases: "Maker-checker components", "Approvals", "Settings".

- [ ] **Step 1:** Components, reusing the existing theme and components: `ChangeDiff` (field | current | proposed, changed values emphasised, wraps on phones), `PendingChangeBanner` (warning tone, "Waiting for approval since …, submitted by …", link), `DecisionDialog` (approve with optional comment; return or reject with required reason), `AuditHistory` sheet (entries newest first: when, who, action, IP, compact diff, "Load more"). Add `Button` (primary/secondary/ghost/danger), `Checkbox`, `Textarea`, `Dialog` to the component sheet if missing.
- [ ] **Step 2:** "Approvals" pages: inbox (tabs To decide / Submitted by me / All; filters; page-number table), change request (header, facts, diff, decision area), own-change view (notice, no buttons), decided view. Amharic variants of the inbox and change request; phone variant of the change request.
- [ ] **Step 3:** "Settings" pages: settings index (section list with one-line descriptions), organisation (read-only profile block plus sections: Calendar and dates, Money and interest, Taxes and reserves, Language; pending banner state), branches list, branch record (with banner and History), branch form, reference lists (list picker plus items table plus item dialog, KYC and collateral extra columns), holidays (year switcher, table, dialog, the tenant's shift rule shown). Amharic variant of the branch form and organisation page; phone variant of the branches list.
- [ ] **Step 4:** Screenshot every page, fix obvious problems, `open_subframe`, send the owner the links. **Tasks 6–11 wait for the owner's approval of these designs**; Tasks 3–5 go ahead meanwhile.
- [ ] **Step 5:** Ledger: approval date, and any changes the owner asked for.

### Task 3: API contract

**Files:** Modify `web/packages/api-client/specs/staff-v1.json`, regenerate `src/generated/staff.ts`, extend `src/contract.test.ts`.

**Interfaces (schemas; all required unless marked `?`; `pendingChange` is `PendingChange | null`):**
- `PersonRef { id: uuid; name: string }` · `PendingChange { changeRequestId: uuid; action: ChangeAction; submittedAt: date-time; maker: PersonRef }` · `ChangeRequestRef { changeRequestId: uuid; status: "PENDING" }`
- `ChangeAction` = `CREATE|UPDATE|ACTIVATE|DEACTIVATE|DELETE`; `ChangeStatus` = `PENDING|APPROVED|REJECTED|RETURNED` (same as `STATUS_CODES.approval`); `ChangeEntityType` = `TENANT_SETTINGS|BRANCH|REFERENCE_ITEM|HOLIDAY`
- `FieldType` = `TEXT|CODE|DATE|MONTH_DAY|RATE|BOOLEAN|INTEGER|WEEKDAYS|REFERENCE`; `FieldChange { field: string; type: FieldType; before: string|null; after: string|null; beforeLabel?: string|null; afterLabel?: string|null }`. Labels are sent for `REFERENCE` (localized by `Accept-Language`). `MONTH_DAY` is an Ethiopian `"MM-DD"`. `WEEKDAYS` is a comma list of `Weekday`.
- `ChangeRequestSummary { id; entityType; entityId: uuid; entityLabel: string; action; status; maker: PersonRef; submittedAt; canDecide: boolean }`; `ChangeRequest = Summary + { changes: FieldChange[]; makerComment?: string|null; checker?: PersonRef|null; decidedAt?: date-time|null; decisionComment?: string|null }`
- `AuditAction` = `SUBMIT|APPROVE|REJECT|RETURN`; `AuditEntry { id; at: date-time; actor: PersonRef; action: AuditAction; ip: string; changeRequestId: uuid; changes: FieldChange[] }`
- Enums: `Calendar` `ETHIOPIAN|GREGORIAN`; `PagumeRule` `SKIP_PAGUME` (the only rule in docs/03 §6); `RoundingMode` `HALF_UP|HALF_EVEN`; `DayCountBasis` `ACTUAL_365|ACTUAL_360|THIRTY_360`; `Weekday` `MON..SUN`; `HolidayShiftRule` `NEXT_WORKING_DAY|PREVIOUS_WORKING_DAY|NO_SHIFT`; `AccountingBasis` `ACCRUAL|CASH`; `RecordStatus` `PENDING_APPROVAL|ACTIVE|INACTIVE`; `ReferenceListCode` `MEMBER_CATEGORY|KYC_DOCUMENT_TYPE|RELATIONSHIP_TYPE|OCCUPATION|LOAN_PURPOSE|COLLATERAL_TYPE|EXIT_REASON|REJECTION_REASON|REVERSAL_REASON|HOLD_REASON`; `HolidayRecurrence` `NONE|YEARLY_ETHIOPIAN|YEARLY_GREGORIAN`.
- `TenantProfile { nameEn; nameAm; legalName; registrationNumber; registeringAuthority: "FEDERAL"|"REGIONAL"; region: string; address: string; contactPhone; contactEmail?; status: "ACTIVE"|"SUSPENDED"|"CLOSED" }`
- `TenantSettingsInput { displayCalendar; fiscalYearStart: string /* "MM-DD" Ethiopian, ^(0[1-9]|1[0-3])-(0[1-9]|[12][0-9]|30)$ */; scheduleCalendar; roundingMode; dayCountBasis; workingDays: Weekday[] /* min 1, unique */; holidayShiftRule; accountingBasis; defaultLanguage: "en"|"am"; withholdingTaxOnInterest: Rate|null; withholdingTaxOnDividend: Rate|null; statutoryReserveRate: Rate; loanableFundsCapRate: Rate }` with `Rate` = string `^(0(\.\d{1,6})?|1(\.0{1,6})?)$`. `TenantSettings = TenantSettingsInput + { profile; baseCurrency: "ETB"; currencyDecimals: 2; pagumeRule; businessDate: date; pendingChange }`.
- `BranchInput { code: ^[A-Z0-9-]{2,20}$; nameEn: 1..100; nameAm: 1..100; regionId: uuid; zoneId?: uuid|null; woredaId?: uuid|null; kebele?: ≤20|null; phone?: ^\+?[0-9]{9,13}$|null; managerId?: uuid|null }`; `Branch = BranchInput + { id; regionLabel; zoneLabel?; woredaLabel?; manager?: PersonRef|null; status: RecordStatus; codeInUse: boolean; pendingChange }`
- `ReferenceItemInput { code: ^[A-Z0-9_-]{2,30}$; nameEn; nameAm; sortOrder: int ≥0; isMandatory?: boolean; hasExpiry?: boolean /* KYC_DOCUMENT_TYPE only */; defaultHaircutRate?: Rate|null /* COLLATERAL_TYPE only */ }`; `ReferenceItem = input + { id; status: RecordStatus; codeInUse; pendingChange }`
- `HolidayInput { date: date; nameEn; nameAm; recurrence }`; `Holiday = input + { id; status: "PENDING_APPROVAL"|"ACTIVE"; pendingChange }`. For a recurring holiday, `date` is the occurrence inside the requested range.
- `LookupItem { id: uuid; label: string }`. Pages: `{ items: T[]; totalCount: int }`.

**Paths** (all under `/api/v1`, all with `401`/`403` ProblemDetails; writes also answer `400` with `errors`):

| Method + path | Request | Success | Other codes |
|---|---|---|---|
| GET `/approvals?view=TO_DECIDE\|MINE\|ALL&status&entityType&page&pageSize&sort=-submittedAt` | — | 200 `ChangeRequestSummaryPage` | |
| GET `/approvals/{id}` | — | 200 `ChangeRequest` + `ETag` | 404 |
| POST `/approvals/{id}/approve` · `/reject` · `/return` | `If-Match`, `Idempotency-Key`; body `{ comment?: string }`; reject/return need a comment of 1..500 chars | 200 `ChangeRequest` | 409 `APR_ALREADY_DECIDED`, 412, 422 `APR_SELF_APPROVAL`, 422 `APR_COMMENT_REQUIRED` |
| GET `/audit?entityType&entityId&limit=1..100&cursor` | — | 200 `{ items: AuditEntry[]; nextCursor: string\|null }` | |
| GET / PUT `/tenant-settings` | PUT: `If-Match`, `TenantSettingsInput` | 200 + `ETag` / 202 `ChangeRequestRef` | 409 `MD_CHANGE_PENDING`, 412, 428 |
| GET `/branches?status&search&page&pageSize&sort` · POST `/branches` | POST: `Idempotency-Key`, `BranchInput` | 200 page / 202 | 409 `BR_CODE_TAKEN` |
| GET / PUT `/branches/{id}` · POST `/branches/{id}/activate` · `/deactivate` | `If-Match` (+ `Idempotency-Key` on POST) | 200 + `ETag` / 202 | 404, 409 `MD_CHANGE_PENDING`, 412, 428, 422 `MD_CODE_LOCKED` |
| GET `/lookups/regions` · `/lookups/zones?regionId` · `/lookups/woredas?zoneId` · `/lookups/staff?search` | — | 200 `LookupItem[]` | |
| GET `/reference-lists/{list}/items?status&page&pageSize&sort=sortOrder` · POST same | POST: `Idempotency-Key`, `ReferenceItemInput` | 200 page / 202 | 409 `REF_CODE_TAKEN`, 422 `REF_FIELD_NOT_ALLOWED` |
| PUT `/reference-lists/{list}/items/{id}` · POST `…/{id}/activate` · `…/{id}/deactivate` | as branches | 202 | as branches |
| GET `/holidays?from&to` (range ≤ 400 days) · POST `/holidays` | POST: `Idempotency-Key`, `HolidayInput` | 200 `{ items: Holiday[] }` / 202 | 422 `HOL_RANGE_TOO_LONG`, 409 `HOL_DATE_TAKEN` |
| PUT / DELETE `/holidays/{id}` | `If-Match` | 202 | 404, 409 `MD_CHANGE_PENDING`, 412, 428 |

- [ ] **Step 1: Failing contract tests**

```ts
it("every write answers 202 with a ChangeRequestRef", () => { /* walk spec paths: PUT/POST/DELETE under settings paths have "202" → ChangeRequestRef */ });
it("every PUT and DELETE declares If-Match and 412/428", () => {});
it("every creating POST declares Idempotency-Key", () => {});
it("ChangeStatus matches the UI's approval status codes", () => expect(spec.components.schemas.ChangeStatus.enum).toEqual([...STATUS_CODES.approval]));
it("rates are strings with a pattern, never numbers", () => {});
```
- [ ] **Step 2:** `pnpm --filter @sacco/api-client test` → FAIL.
- [ ] **Step 3:** Write the schemas and paths above. `node scripts/generate.mjs` regenerates the client.
- [ ] **Step 4:** Tests, typecheck → PASS. **Step 5:** Commit; copy.

### Task 4: Sample data — sandbox store and handlers

**Files:** Create `web/packages/mocks/src/store/{sandbox,change-requests,http}.ts`, `handlers/{approvals,audit,tenant-settings,branches,lookups,reference-lists,holidays}.ts`, `store.test.ts`, `handlers.test.ts`. Modify `constants.ts`, `index.ts`, `handlers/session.ts`, `seed.ts`; `apps/staff/lib/{dev-cookies,api,no-sample-data}.ts`, `app/[locale]/dev/sign-in/actions.ts`.

**Interfaces:**
- `DEV_SANDBOX_HEADER = "x-sacco-dev-sandbox"`. Cookie `sacco_dev_sandbox` (random UUID): set by `signInAs` when absent and kept by `signOut`, so a role switch keeps the same data. `apiConnection()` forwards it. The stub exports the header name.
- `getSandbox(key: string | null): Sandbox`: in-memory map capped at 100 entries (least recently used goes first); `null` → key `"default"`. A sandbox starts from `createSeed()`.
- `submitChange(sb, { entityType, entityId, entityLabel, action, maker: PersonRef, changes: FieldChange[], apply(): void }): ChangeRequestRef` writes a `SUBMIT` audit entry. `decide(sb, id, { decision: "APPROVE"|"REJECT"|"RETURN", actor: PersonRef, actorPermissions, comment? })` throws `MockProblem` 409/422/403 per the Task 3 codes, runs `apply()` on approve and writes the decision audit entry. `canDecide` = pending, actor ≠ maker, and the actor has `masterdata.approve`.
- `http.ts`: `etagOf(version: number) = W/"<version>"`; `requireIfMatch(request, version)` → 428/412 problems; `idempotent(sb, request, run)` replays the stored response for the same `Idempotency-Key` + method + path.
- Seed additions: profile "Addis Teachers SACCO" (legal name "Addis Ababa Teachers Savings and Credit Cooperative Society", REGIONAL authority, Addis Ababa). Settings use the docs/02 §2 defaults (Ethiopian, `11-01`, Mon–Sat, HALF_UP, ACTUAL_365, NEXT_WORKING_DAY, ACCRUAL, `am`, statutory reserve `"0.300000"`, loanable cap `"0.800000"`, WHT null). Branches: BOLE (active, code in use), PIASSA, MERKATO. Regions: Addis Ababa (sub-cities Bole, Arada, Addis Ketema as zones), Oromia (East Shewa, West Shewa). Reference items: the docs/02 §4 examples for every list (KYC: Fayda ID mandatory, Passport with expiry). Holidays for 2019 E.C. use `toGregorian`: Enkutatash, Meskel, Timket, Adwa, Patriots' Victory, Downfall of the Derg (YEARLY_ETHIOPIAN); Genna (Jan 7) and Labour Day (May 1) (YEARLY_GREGORIAN); Siklet 2027-04-30, Fasika 2027-05-02, Eid al-Fitr 2027-03-10 (NONE, estimated date, marked as sample). Three seeded pending requests made by the TENANT_ADMIN person: branch CREATE "Gerji / ገርጂ", reference UPDATE of KYC "Employer letter" `isMandatory false→true`, holiday CREATE "Eid al-Adha" 2027-05-17.
- `session.ts`: `pendingApprovalsCount` = the number of pending requests the role can decide in that sandbox (Manager 3, Credit Committee 0 until loans arrive).

- [ ] **Step 1: Failing tests** (store + handlers through `createStaffApi` with `mockServer`, as Module 0 `mocks.test.ts` does)

```ts
it("a submitted change stays invisible until a different user approves it", async () => { /* POST branch as TENANT_ADMIN → 202; GET list shows PENDING_APPROVAL; approve as MANAGER → ACTIVE */ });
it("the maker cannot approve their own change: 422 APR_SELF_APPROVAL", async () => {});
it("a decided request answers 409 APR_ALREADY_DECIDED", async () => {});
it("reject and return need a comment: 422 APR_COMMENT_REQUIRED", async () => {});
it("an edit while a change is pending answers 409 MD_CHANGE_PENDING", async () => {});
it("a stale If-Match answers 412 and a missing one 428", async () => {});
it("the same Idempotency-Key creates one change request", async () => { /* two POSTs, same key → same changeRequestId; list has one pending item */ });
it("a locked code cannot change: 422 MD_CODE_LOCKED", async () => {});
it("two sandboxes never see each other's changes", async () => {});
it("history lists submit and approve with before/after values", async () => {});
it("seeded 2019 E.C. holidays fall on the right Gregorian dates", () => { /* Enkutatash 2026-09-11, Meskel 2026-09-27, Genna 2027-01-07, Timket 2027-01-19, Adwa 2027-03-02 */ });
it("the manager sees 3 approvals waiting, the credit committee 0", async () => {});
```
- [ ] **Step 2:** `pnpm --filter @sacco/mocks test` → FAIL. **Step 3:** Implement. **Step 4:** Tests, typecheck, `pnpm build` + `check-no-sample-data` → PASS. **Step 5:** Commit; copy.

### Task 5: Form primitives and data layer

**Files:** Create `web/packages/ui/src/components/form/*` (see File Structure) + `form.test.tsx` + `form.stories.tsx`, exported as `@sacco/ui/form/*`; `web/apps/staff/lib/query/*` + tests. Modify the `components/locale-switcher.tsx` and staff root layout (wrap in `QueryProvider`). Add dependencies `@tanstack/react-query`, `react-hook-form`, `zod`, `@hookform/resolvers` to `apps/staff`.

**Interfaces:**
- `Button({ variant: "primary"|"secondary"|"ghost"|"danger" = "primary", size: "sm"|"md" = "md", loading?: boolean, ...button })`: shows a spinner and stays the same width while loading; never truncates.
- `Field({ label, hint?, error?, required?, children(props: { id, "aria-describedby", "aria-invalid" }) })`: wires the label, hint and error ids. `TextInput`, `SelectInput({ options: { value, label }[] })` (native `select`), `Checkbox`, `Textarea({ maxLength })` with a character count.
- `Dialog({ open, onOpenChange, title, description?, children, footer })` and `Sheet({ side: "right", … })` on Base UI Dialog: focus trap, Escape closes, focus returns to the trigger.
- `class ApiProblem extends Error { status: number; code: string; fieldErrors: Record<string, string[]> }`; `unwrap<T>(result: { data?: T; error?: unknown; response: Response }): T` throws `ApiProblem`; `readEtag(response): string | null`.
- `QueryBoundary({ query, isEmpty?(data): boolean, empty: ReactNode, skeleton?: ReactNode, children(data) })` renders a skeleton while loading, `ProblemAlert` with a Retry button on error, `empty` when `isEmpty`, otherwise `children`. Every screen in Tasks 7–11 uses it for its loading, error and empty states.
- `useChangeSubmission<TBody>(send: (body: TBody, headers: { "Idempotency-Key": string; "If-Match"?: string }) => Promise<ChangeRequestRef>, options: { etag?: string | null })` → `{ submit(body): Promise<ChangeRequestRef>; state: "idle"|"submitting"|"sent"|"stale"|"error"; problem: ApiProblem | null }`. It keeps one idempotency key until a success; maps `412` → `"stale"`; and maps field errors onto react-hook-form via `applyProblemToForm(problem, setError)` (unknown fields → `root`).
- `useTableUrlState(defaults: TableState): [TableState, (next: TableState) => void]` reads and writes `page`, `pageSize`, `sort`, `status`, `search`, `view`, `entityType` in the URL with `router.replace`.
- `LocaleSwitcher` keeps the query string (fixes the Module 0 deferred minor).

- [ ] **Step 1: Failing tests**

```ts
it("keeps the same Idempotency-Key when a submission is retried, and a new one after success", async () => {});
it("a 412 answer puts the form in the stale state and keeps the typed values", async () => {});
it("field errors from the API land on their fields; unknown ones on the form", () => {});
it("table state round-trips through the URL", () => {});
it("the language switch keeps ?page=2&status=ACTIVE", () => {});
it("QueryBoundary shows a skeleton, then the problem with Retry, then the empty state", async () => {});
// form.test.tsx
it("Field connects label, hint and error to the input", () => {});
it("Dialog traps focus, closes on Escape and returns focus to its trigger", async () => {});
it("a loading Button is disabled, announces busy and keeps its label", () => {});
```
- [ ] **Step 2:** → FAIL. **Step 3:** Implement. **Step 4:** Unit tests, Storybook build → PASS. **Step 5:** Commit; copy.

### Task 6: Maker-checker composites *(after design approval)*

**Files:** Create in `packages/ui/src/components/sacco/`: `change-diff.tsx`, `pending-change-banner.tsx`, `decision-dialog.tsx`, `audit-history.tsx` + `maker-checker.test.tsx` + stories. Create `apps/staff/lib/format-change.ts` + test.

**Interfaces:**
- `ChangeDiff({ rows: { label: string; before: ReactNode; after: ReactNode; changed: boolean }[], labels: { field, current, proposed, none } })` is a table on wide screens and stacked label/current/proposed blocks below `sm`; unchanged rows are muted.
- `formatChange(change: FieldChange, ctx: { t, locale, calendar }): { label: string; before: string; after: string }`. Field labels come from `changeFields.<ENTITY_TYPE>.<field>`. Formatting: `CODE` via `codes.<field>.<VALUE>`; `DATE` via `formatEthiopian`/`formatGregorian` by calendar; `MONTH_DAY` as the Ethiopian month name + day; `RATE` via `rateToPercent` + "%"; `BOOLEAN` Yes/No; `WEEKDAYS` as weekday names in Sunday-first order; `REFERENCE` via the label fields; `null` shows the "none" word.
- `PendingChangeBanner({ submittedAt: ReactNode, makerName, href, labels })` uses role `status`.
- `DecisionDialog({ decision: "APPROVE"|"REJECT"|"RETURN", onConfirm(comment?: string): Promise<void>, labels })`: a comment is required for reject and return (Textarea, max 500). The confirm button shows loading.
- `AuditHistory({ open, onOpenChange, entries, hasMore, onLoadMore, loading, renderChange, labels })`: newest first, each entry a list item with its date, actor, action and IP.
- `STATUS_CODES.record = ["PENDING_APPROVAL", "ACTIVE", "INACTIVE"]` with tones warning / success / neutral; staff messages `status.record.*` in en and am (the messages test checks every code has a label).

- [ ] **Step 1: Failing tests**

```ts
it("formats every field type", () => { /* RATE "0.150000" → "15%"; MONTH_DAY "11-01" → "Hamle 1" / "ሐምሌ 1"; WEEKDAYS "MON,SAT" → "Monday, Saturday"; null → "—" */ });
it("ChangeDiff marks changed rows and stacks on phones", () => {});
it("reject cannot be confirmed without a reason", async () => {});
it("history shows entries newest first and loads more", async () => {});
```
- [ ] **Step 2:** → FAIL. **Step 3:** Implement per the approved "Maker-checker components" canvas. **Step 4:** → PASS; stories render. **Step 5:** Commit; copy.

### Task 7: Approvals inbox and change request page *(after design approval)*

**Files:** `app/[locale]/(app)/approvals/page.tsx`, `approvals/[id]/page.tsx`, `components/approvals/*`; modify `components/shell/app-shell.tsx` (the approvals count becomes a link to `/approvals` when the user has `approvals.view`), messages; `e2e/helpers.ts`, `e2e/staff.approvals.spec.ts`.

**Interfaces:**
- Inbox tabs: `TO_DECIDE` (only with `masterdata.approve`), `MINE`, and `ALL` (with `approvals.view`). The default is the first allowed tab. Filters: entity type and status (not on To decide). Uses the `DataTable` page mode with `useTableUrlState`. Columns: entity, change (action), submitted by, submitted (date), status.
- Change request page: header (entity label, action, `StatusBadge` kind `approval`), facts, `ChangeDiff`, the maker's comment, and the decision area when `canDecide`. When the viewer is the maker and the request is pending, it shows the notice `approvals.ownChange` and no buttons. Decided requests show who decided, when, and the reason. On `409 APR_ALREADY_DECIDED` the page refetches and shows `approvals.alreadyDecided`. There's a link to the record when the entity still exists.
- `e2e/helpers.ts`: `signInAs(context, baseURL, role, sandbox = crypto.randomUUID())` sets the role and sandbox cookies.

- [ ] **Step 1: Failing e2e** (`staff-sample-data` project)

```ts
test("the manager's inbox lists the three seeded requests to decide", async () => {});
test("approving a branch request activates the branch", async () => { /* MANAGER approves "Gerji" → status Approved; /settings/branches shows Gerji Active */ });
test("returning needs a reason and shows it on the request", async () => {});
test("the maker sees their own request without decision buttons", async () => { /* TENANT_ADMIN → "Submitted by me" → open → notice, no Approve */ });
test("a request decided elsewhere shows its final status instead of failing", async () => { /* approve via API in the same sandbox, then click Approve → message + Approved */ });
test("change request page fits a 390px phone in Amharic", async () => { /* no horizontal overflow; diff stacked */ });
test("approvals pages have no serious accessibility violations in en and am", async () => {});
```
- [ ] **Step 2:** → FAIL. **Step 3:** Implement. **Step 4:** e2e, unit, lint, typecheck, build → PASS. **Step 5:** Screenshots vs Subframe. **Step 6:** Commit; copy.

### Task 8: Settings index and organisation settings *(after design approval)*

**Files:** `app/[locale]/(app)/settings/page.tsx`, `settings/organisation/page.tsx`, `components/settings/{settings-index,organisation-form,history-button}.tsx`; modify `lib/nav.ts` (`settings.available = true`), messages; `e2e/staff.settings.spec.ts`.

**Interfaces:**
- Settings index lists the sections built so far (Organisation, Branches, Reference lists, Holidays), each with a one-line description. Later slices add theirs.
- Organisation form (react-hook-form + zod, mirroring the Task 3 patterns):
  - The profile shows read-only.
  - The currency, decimals, business date and Pagume rule are read-only text.
  - Calendar fields are selects. Fiscal year start is an Ethiopian month select (13) plus a day select (1–30, or 1–6 for Pagume).
  - Working days are seven checkboxes, Sunday first, and at least one must be on.
  - Rates use `RateInput`; an empty withholding tax means "not applied".
  - "Submit for approval" is disabled without `settings.edit` or while a change is pending. After a `202`: a success alert plus the pending banner.
- `HistoryButton({ entityType, entityId })` opens `AuditHistory`, fed by an infinite query on `/audit`. It's shown only with `audit.view`.

- [ ] **Step 1: Failing e2e**

```ts
test("the settings menu entry opens the settings index", async () => {});
test("changing the holiday shift rule creates a pending change and locks the form", async () => { /* TENANT_ADMIN */ });
test("the manager approves it and the organisation page shows the new rule", async () => {});
test("a user without settings.edit sees the settings read-only", async () => { /* AUDITOR */ });
test("working days cannot all be cleared", async () => {});
test("history lists the submit and the approval with before/after values", async () => {});
test("a teller opening /settings sees the no-permission message", async () => {});
test("the Amharic organisation page shows the fiscal year start as ሐምሌ 1", async () => {});
```
- [ ] **Step 2:** → FAIL. **Step 3:** Implement. **Step 4:** → PASS. **Step 5:** Screenshots. **Step 6:** Commit; copy.

### Task 9: Branches *(after design approval)*

**Files:** `settings/branches/page.tsx`, `branches/new/page.tsx`, `branches/[id]/page.tsx`, `branches/[id]/edit/page.tsx`, `components/settings/branch-*.tsx`; messages; e2e.

**Interfaces:**
- List: search, status filter, page-number table (code, name in the UI language, region, manager, status), "New branch" with `settings.edit`.
- Record: identity header with status, details, pending banner, History, Edit and Activate/Deactivate actions (disabled while pending, with the reason shown).
- Form: code (locked when `codeInUse`, with the reason), both names, cascading region → zone → woreda selects from the lookups, kebele, phone, manager (staff lookup select). On a stale save: an alert with Reload; the typed values are kept.

- [ ] **Step 1: Failing e2e**

```ts
test("a tenant admin adds a branch; it shows Pending approval until the manager approves", async () => {});
test("a branch whose code is in use cannot change its code", async () => { /* BOLE */ });
test("editing a branch someone else just changed asks to reload and keeps the typed values", async () => { /* approve another edit via API in the sandbox while the form is open */ });
test("a branch with a pending change cannot be edited again", async () => {});
test("the branches list fits a 390px phone (table scrolls, actions visible)", async () => {});
test("region choice limits the zone list", async () => {});
```
- [ ] **Step 2:** → FAIL. **Step 3:** Implement. **Step 4:** → PASS. **Step 5:** Screenshots. **Step 6:** Commit; copy.

### Task 10: Reference lists *(after design approval)*

**Files:** `settings/reference-lists/page.tsx` (redirects to the first list), `reference-lists/[list]/page.tsx`, `components/settings/reference-*.tsx`; messages; e2e.

**Interfaces:**
- A list picker shows the 10 `ReferenceListCode`s (a side list on desktop, a select on phones). The table shows code, English name, Amharic name, sort order, status, and the extra columns per list (KYC: Mandatory, Has expiry; Collateral: Default haircut %).
- An add/edit `Dialog` with the same field rules. Activate/Deactivate confirm in a dialog. Each action creates a change request and shows the pending badge on the row.
- An unknown `[list]` segment → `notFound()`.

- [ ] **Step 1: Failing e2e**

```ts
test("each reference list opens from the picker", async () => {});
test("adding a loan purpose sends it for approval", async () => {});
test("KYC document types show Mandatory and Has expiry; other lists don't", async () => {});
test("deactivating an occupation needs approval and shows Pending on the row", async () => {});
test("an unknown list shows the not-found page", async () => {});
```
- [ ] **Step 2:** → FAIL. **Step 3:** Implement. **Step 4:** → PASS. **Step 5:** Commit; copy.

### Task 11: Holidays *(after design approval)*

**Files:** `settings/holidays/page.tsx`, `components/settings/holiday-*.tsx`; messages; e2e.

**Interfaces:**
- A year switcher follows the calendar preference: an Ethiopian year means Meskerem 1 to the end of Pagume, converted with `toGregorian`; a Gregorian year means Jan 1 to Dec 31. It sends `from`/`to`. The table shows date (`DateText`), name, recurrence and status.
- A note shows the tenant's current holiday shift rule and working days, from `/tenant-settings`, with a link to change them. It shows only the rule; it calculates nothing.
- An add/edit `Dialog`: `EthDatePicker` (or the native date field in Gregorian mode), both names, recurrence select. Remove confirms, then creates a change request.

- [ ] **Step 1: Failing e2e**

```ts
test("2019 E.C. lists Enkutatash on Meskerem 1 and Genna on Tahsas 29", async () => {});
test("switching to Gregorian lists the 2027 holidays", async () => {});
test("adding a holiday sends it for approval", async () => {});
test("removing a holiday needs approval", async () => {});
test("the page shows the tenant's holiday shift rule", async () => {});
```
- [ ] **Step 2:** → FAIL. **Step 3:** Implement. **Step 4:** → PASS. **Step 5:** Commit; copy.

### Task 12: Verification and handover

- [ ] **Step 1:** From `web/`: `pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm --filter @sacco/ui build-storybook && node scripts/check-no-sample-data.mjs apps/staff/.next && PW_CHANNEL=chrome pnpm exec playwright test` → all exit 0.
- [ ] **Step 2:** Match each Review Focus line with its passing test name in the docs/06 progress note. Add the new sections to docs/16 (the sandbox cookie, the role switch to approve).
- [ ] **Step 3:** Screenshots of every page in en/am at desktop and phone widths, compared with Subframe; send them to the owner for the Amharic review.
- [ ] **Step 4:** Final whole-branch review (executing-plans); one fix pass; ledger; commit; sync to `D:\Personal\SACCO` (fingerprint check as in Module 0).

---

## Roadmap — rest of Module 1 (each gets its own plan)

| Slice | Scope | Requirements |
|---|---|---|
| 1b Users, roles and approval rules | Staff users (invite, disable, unlock, MFA reset through maker-checker), roles (permissions with SoD warnings, amount limits, branch scope), committees, approval matrix, security events, access review, tenant IAM settings | FR-IAM-007–010, 013, 014; FR-SEC-002/003; FR-MD-009; docs/15 §9, §12 |
| 1c Accounting setup | Chart of accounts, GL mapping, accounting periods, manual journals with maker-checker, employers (they need a GL account), number sequences, transaction types | FR-ACC-001/004/005; FR-MD-010/011/013; docs/02 §3, §12, §13 |
| 1d Platform app | `apps/platform`: tenants (create with seed template, suspend, list, profile), part feature flags; dev sign-in role "platform admin" | FR-TEN-001–004; docs/06 Phase 1 |
