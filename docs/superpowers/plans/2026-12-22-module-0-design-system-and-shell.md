# Module 0 — Design System and Staff Shell Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Give every SACCO module a shared foundation: the Subframe design source, an approved Amharic vocabulary, the cross-cutting API contract with sample data, the reusable component set and page patterns, and a working staff app shell (navigation, top bar, session, permissions, language and calendar).

**Architecture:** Designs live in the Subframe project "SACCO Core" and the owner approves them before code. Code extends the existing `web/` monorepo: shadcn/Base UI primitives and SACCO composites in `packages/ui`, pure helpers in `packages/lib`, typed clients in `packages/api-client`, and a new dev-only `packages/mocks` with Mock Service Worker handlers that implement the contract. In sample-data mode the staff server registers those handlers in `instrumentation.ts`, so the same typed client and the same server code work against sample data now and the real API later. Client components reach the API only through the staff app's server (BFF proxy).

**Tech Stack:** Next.js 16 (App Router) · React 19 · TypeScript 6.0.3 · Tailwind CSS v4 · shadcn/ui on Base UI · TanStack Query/Table · React Hook Form + Zod · next-intl 4 · openapi-typescript + openapi-fetch · MSW 2 · Vitest + Testing Library · Playwright 1.66 + @axe-core/playwright · Storybook (Vite) · Subframe.

**Spec:** `docs/superpowers/specs/2026-12-22-frontend-implementation-design.md` (approved 2026-12-22). Functional sources it points to: `docs/01-requirements.md` §2 (roles) and status requirements; `docs/13-api-design.md` (paths, enums, ProblemDetails); `docs/14-frontend.md` §4 (components); `docs/15-iam.md` (permissions, SoD pairs).

## Global Constraints

- Stack: Next.js App Router apps `staff` and `portal`, Tailwind CSS v4, shadcn/ui on Base UI primitives, TanStack Query/Table, React Hook Form + Zod, next-intl; Vite for tooling (Vitest, Storybook). No Docker.
- Money as strings + `decimal.js`; dates ISO Gregorian, displayed in either calendar; tenant/member identity never sent from the client.
- Visual direction: deep green primary, warm neutral backgrounds, clear typography and hierarchy, meaningful data visualisation, consistent navigation and interaction patterns, professional tables/forms/dashboards/reports.
- Anti-goals: decorative gradients; purple/blue accents; card grids for their own sake; rounded-everything; emojis; marketing copy; charts that answer no question; padding that wastes space on data screens; widgets added to make a dashboard look full; any figure or feature not backed by a requirement.
- API conventions (`docs/13`): staff paths `/api/v1/...` (`/api/v1/me/...` is the member API — do not use it for staff); enums are upper-case string codes (`"ACTIVE"`); errors are RFC 9457 ProblemDetails with a stable `code`; clients branch on `code`, never on text.
- shadcn components are added only with the official CLI (`pnpm dlx shadcn@latest add …` in `packages/ui`), never hand-copied. Tasks needing `ui.shadcn.com` are marked **[needs shadcn]**; if the host is still blocked, do every other task first.
- Amharic UI text uses only terms in `docs/17-amharic-terminology.md`; entries still `draft` are allowed in code but listed for the owner; the owner reviews each module's Amharic screens.
- Sample data: Mock Service Worker handlers in dev-only `packages/mocks`; enabled only when `NEXT_PUBLIC_API_MODE=mock`; excluded from production builds. Dev sign-in stub disabled in production builds.
- No business calculation code in TypeScript; calculators work only for scripted cases (later modules).
- The project is not under git: each task ends with a **checkpoint** — all checks green, changed files copied to `D:\Personal\SACCO`.

## Review Focus

- **Long Amharic labels** in the sidebar, buttons and table headers must truncate with the full text available on hover/focus, never overflow → test in Task 9.
- **Pagume and leap-year business dates** (2023-09-11 = Pagume 6, 2015) must render correctly in the top bar → test in Task 9.
- **An expired session (401 from the API) on any page** must send the user to sign-in, not show an error page → test in Task 6.
- **A user whose roles grant no module permissions** must see an explanation in place of the navigation, not a broken layout → test in Task 9.
- **Sample-data mode in a production build** must fail at server start with a clear message, and production bundles must not contain the mock handlers → tests in Task 5 and Task 10.

---

## File Structure

| Path | Responsibility |
|---|---|
| Subframe project "SACCO Core" | Theme, design rules document, component sheet, shell and page-pattern designs |
| `docs/17-amharic-terminology.md` | English ↔ Amharic vocabulary with review status |
| `web/packages/api-client/specs/staff-v1.json` | Contract: `GET /api/v1/session`, ProblemDetails responses |
| `web/packages/lib/src/permissions/` | Permission code catalogue and role codes (shared by apps and mocks) |
| `web/packages/lib/src/i18n/parity.ts` | Message-tree comparison for translation parity tests |
| `web/packages/mocks/` (new) | Deterministic Ethiopian sample data and MSW handlers |
| `web/apps/staff/instrumentation.ts`, `lib/api-mode.ts` | Mode guard; registers handlers in sample-data mode |
| `web/apps/staff/lib/api.ts` | Server-side typed staff API client |
| `web/apps/staff/lib/session.ts`, `lib/permissions.tsx` | Session loading, `SessionProvider`, `usePermissions` |
| `web/apps/staff/app/[locale]/dev/sign-in/` | Dev sign-in stub |
| `web/apps/staff/app/api/proxy/[...path]/route.ts` | BFF proxy for client components |
| `web/apps/staff/lib/nav.ts`, `lib/calendar-preference.ts` | Module navigation; calendar preference |
| `web/apps/staff/components/shell/` | AppShell and its parts |
| `web/packages/ui/src/components/ui/` | shadcn primitives (CLI-generated) |
| `web/packages/ui/src/components/sacco/` | SACCO composites and page patterns (beside existing MoneyText, DateText) |

---

### Task 1: Subframe project and theme

**Files:** Subframe only; reads `web/packages/ui/src/styles/globals.css`; modify `docs/16-developer-setup.md` (Design section).

**Interfaces:**
- Produces: project "SACCO Core" (projectId recorded in `docs/16` §Design); theme tokens named as in `globals.css` (`primary`, `background`, `foreground`, `muted`, `border`, `destructive`, `success`, `warning`, `chart-1`…`chart-5`, light and dark); fonts Noto Sans + Noto Sans Ethiopic; radius 0.5rem; design document "SACCO design rules" containing the Global Constraints' visual direction and anti-goals verbatim, plus "money right-aligned with tabular figures; Ethiopian date primary, Gregorian secondary; Ethiopic line height 1.7".

- [ ] **Step 1:** Load the `Subframe:onboarding` skill and follow it; create project "SACCO Core".
- [ ] **Step 2:** Set the theme from `globals.css` (`:root` and `.dark`), add both fonts, radius 0.5rem.
- [ ] **Step 3:** Write the design document "SACCO design rules".
- [ ] **Step 4: Verify:** `get_theme` lists every token in `globals.css` with matching values; any token Subframe cannot express is named in the design document.
- [ ] **Step 5: Checkpoint:** projectId and link in `docs/16`.

### Task 2: Amharic terminology list

**Files:**
- Create: `docs/17-amharic-terminology.md`
- Modify: `docs/10-glossary.md` (link), `README.md` (docs table)

**Interfaces:**
- Produces: table `| Key | English | Amharic | Context | Status |`, Status ∈ `draft` | `approved` | `changed`. Keys are the message keys the apps use: `role.*`, `nav.*`, `status.<kind>.<CODE>`, `action.*`, `term.*`, `calendar.*`.

- [ ] **Step 1:** Draft entries for: tenant roles (docs/01 §2); sidebar groups (Members, Savings, Loans, Guarantees, Teller, Payroll, Accounting, Reports, Settings); statuses — tenant (FR-TEN-004), product (FR-MD-017), member (FR-MEM-007), loan (FR-LN-017), guarantor consent and guarantor (docs/05 `loan_guarantors`), approval (PENDING, APPROVED, REJECTED, RETURNED); actions (save, submit, approve, reject, return, reverse, export, print, sign out); money/date words (ETB/ብር, business date, Ethiopian/Gregorian calendar; month names already in `packages/lib/src/calendar`); SACCO terms from `docs/10-glossary.md`.
- [ ] **Step 2:** Mark all `draft`; send the list to the owner.
- [ ] **Step 3:** Apply the owner's corrections; reviewed entries → `approved`.
- [ ] **Step 4: Checkpoint.**

### Task 3: Subframe designs — component sheet, shell, page patterns

**Files:** Subframe only.

**Interfaces:**
- Consumes: Task 1 theme; Task 2 terms.
- Produces three Subframe pages, each with English and Amharic variants side by side:
  - "Components": button, input, select, combobox, checkbox, switch, MoneyInput, RateInput, EthDatePicker (13-month Ethiopian grid + Gregorian), DataTable (sort, filters, paging, row actions, empty, loading), StatusBadge set, ApprovalStatus banner, PageHeader, Figure, Alert, Empty, Skeleton, dialog, sheet.
  - "Shell": desktop, tablet (collapsed sidebar), phone (sheet); top bar with branch, business date (Ethiopian + Gregorian), approvals count, language, calendar, user menu; breadcrumbs; "Sample data" banner; empty navigation for a user with no module permissions.
  - "Patterns": list page, record page (header, figures strip, tabs, side panel), form page and wizard with review step, approval inbox with diff, report page; empty, loading, error (ProblemDetails), no-permission and pending-approval states.

- [ ] **Step 1:** `get_design_directions`; build each page section by section from theme tokens; screenshot each and fix visible problems.
- [ ] **Step 2:** Check every page against the anti-goals; remove anything decorative.
- [ ] **Step 3:** `open_subframe` for the owner; record verdicts with `record_design_preference`.
- [ ] **Step 4:** Revise until approved. **Gate: Tasks 8 and 9 start only after approval.**

### Task 4: Cross-cutting contract, permission and role catalogue

**Files:**
- Create: `web/packages/lib/src/permissions/index.ts`, `web/packages/lib/src/permissions/permissions.test.ts`
- Modify: `web/packages/lib/package.json` (export `./permissions`)
- Modify: `web/packages/api-client/specs/staff-v1.json`; regenerate `src/generated/staff.ts`
- Create: `web/packages/api-client/src/contract.test.ts`; modify its `package.json` (`test` script, Vitest)

**Interfaces:**
- Produces (TS, `@sacco/lib/permissions`):
  - `PERMISSIONS` (`as const`) and `type PermissionCode`: `members.view`, `members.create`, `savings.view`, `savings.deposit`, `savings.withdraw`, `loans.view`, `loans.apply`, `loans.approve`, `guarantees.view`, `teller.session`, `payroll.view`, `accounting.view`, `journal.post`, `journal.approve`, `reports.view`, `masterdata.edit`, `masterdata.approve`, `iam.users.create`, `iam.users.approve`, `approvals.view`, `settings.view`.
  - `SOD_PAIRS: readonly [PermissionCode, PermissionCode][]` = `journal.post`/`journal.approve`, `masterdata.edit`/`masterdata.approve`, `iam.users.create`/`iam.users.approve`, `loans.apply`/`loans.approve`.
  - `STAFF_ROLES` (`as const`) and `type StaffRoleCode`: `TENANT_ADMIN`, `MANAGER`, `MASTER_DATA_OFFICER`, `LOAN_OFFICER`, `CREDIT_COMMITTEE`, `TELLER`, `ACCOUNTANT`, `AUDITOR`, `EMPLOYER_LIAISON` (docs/01 §2 tenant staff roles).
- Produces (OpenAPI): `GET /api/v1/session` → `SessionContext`:
  `user { id: uuid, fullName, fullNameAm?, roles: string[] }`, `tenant { id: uuid, code, nameEn, nameAm, logoUrl?, primaryColor?, defaultLanguage: "en"|"am", displayCalendar: "ETHIOPIAN"|"GREGORIAN" }`, `branch { id: uuid, code, nameEn, nameAm }`, `businessDate (format: date)`, `permissions: string[]`, `amountLimits: { permission: string, maxAmount: string }[]`, `pendingApprovalsCount: integer`. Responses 401 and 403 → `ProblemDetails` (with `code`).

- [ ] **Step 1: Write the failing tests**

```ts
// permissions.test.ts
it("permission codes are unique and dotted lower-case", () => {
  expect(new Set(PERMISSIONS).size).toBe(PERMISSIONS.length);
  for (const p of PERMISSIONS) expect(p).toMatch(/^[a-z]+(\.[a-z]+)+$/);
});
it("every SoD pair names two known, different permissions", () => {
  for (const [a, b] of SOD_PAIRS) { expect(PERMISSIONS).toContain(a); expect(PERMISSIONS).toContain(b); expect(a).not.toBe(b); }
});
it("role codes are upper-case string codes", () => {
  for (const r of STAFF_ROLES) expect(r).toMatch(/^[A-Z]+(_[A-Z]+)*$/);
});
// contract.test.ts
it("staff contract defines the session endpoint", async () => {
  const spec = JSON.parse(await readFile(new URL("../specs/staff-v1.json", import.meta.url), "utf8"));
  const get = spec.paths["/api/v1/session"].get;
  expect(Object.keys(get.responses)).toEqual(expect.arrayContaining(["200", "401"]));
  expect(spec.components.schemas.SessionContext.required).toEqual(
    expect.arrayContaining(["user", "tenant", "branch", "businessDate", "permissions", "amountLimits", "pendingApprovalsCount"]));
  expect(spec.components.schemas.Tenant.properties.displayCalendar.enum).toEqual(["ETHIOPIAN", "GREGORIAN"]);
});
```

- [ ] **Step 2:** `pnpm --filter @sacco/lib test` and `pnpm --filter @sacco/api-client test` → FAIL.
- [ ] **Step 3:** Add the catalogue and the contract (money as `type: string`); `pnpm generate:api`.
- [ ] **Step 4:** Both test commands and `pnpm typecheck` → PASS.
- [ ] **Step 5: Checkpoint.**

### Task 5: Sample-data package and mode guard

**Files:**
- Create: `web/packages/mocks/{package.json,tsconfig.json,eslint.config.js,vitest.config.ts}`
- Create: `web/packages/mocks/src/index.ts`, `src/node.ts`, `src/seed.ts`, `src/dev-roles.ts`, `src/handlers/session.ts`, `src/handlers/fallback.ts`, `src/mocks.test.ts`
- Create: `web/apps/staff/lib/api-mode.ts`, `web/apps/staff/lib/api-mode.test.ts`, `web/apps/staff/instrumentation.ts`, `web/apps/staff/vitest.config.ts`
- Modify: `web/apps/staff/package.json` (devDependency `@sacco/mocks`, `test` script), `next.config.ts` (`transpilePackages` += `@sacco/mocks`)

**Interfaces:**
- Consumes: `StaffPaths` types, `createStaffApi`, `PERMISSIONS`, `STAFF_ROLES`, `toEthiopian`.
- Produces (`@sacco/mocks`):
  - `MOCK_API_ORIGIN = "http://sacco-mock.local"`; `DEV_ROLE_HEADER = "x-sacco-dev-role"`; `DEV_EXPIRED_HEADER = "x-sacco-dev-expired"` (dev-only stand-ins for the session token; never sent in live mode).
  - `type DevRole = StaffRoleCode | "NO_ACCESS"`; `DEV_ROLE_PERMISSIONS: Record<DevRole, PermissionCode[]>` — `NO_ACCESS` → `[]`; `AUDITOR` → only `*.view` codes; no role holds both codes of any `SOD_PAIRS` entry.
  - `createSeed(seed = 1): Seed` — deterministic; three-part Ethiopian names with Amharic forms; tenant "Addis Teachers SACCO" / Amharic name; branch `BOLE` "Bole" / "ቦሌ"; business date `2026-12-22`.
  - `staffHandlers: RequestHandler[]` — `GET ${MOCK_API_ORIGIN}/api/v1/session` builds `SessionContext` for the role in `DEV_ROLE_HEADER` (missing/unknown → 401 `AUTH_SESSION_REQUIRED`); `DEV_EXPIRED_HEADER: 1` → every route 401 `AUTH_SESSION_EXPIRED`; any other path under the origin → 404 `MOCK_ROUTE_NOT_IMPLEMENTED`.
  - `@sacco/mocks/node`: `mockServer = setupServer(...staffHandlers)`.
- Produces (staff): `resolveApiMode(env: { NEXT_PUBLIC_API_MODE?: string; NODE_ENV?: string }): "mock" | "live"`; `instrumentation.ts` `register()` — Node runtime + mode `mock` → dynamic `import("@sacco/mocks/node")`, `mockServer.listen({ onUnhandledRequest: "bypass" })`. The import sits inside `if (process.env.NEXT_PUBLIC_API_MODE === "mock")` so production bundles drop it.

- [ ] **Step 1: Write the failing tests**

```ts
// mocks.test.ts  (setupServer(...staffHandlers) in beforeAll/afterAll)
const api = (headers: Record<string, string>) => createStaffApi({ baseUrl: MOCK_API_ORIGIN, headers });
it("session permissions match the dev role", async () => {
  const { data } = await api({ [DEV_ROLE_HEADER]: "TELLER" }).GET("/api/v1/session");
  expect(data!.permissions).toEqual(DEV_ROLE_PERMISSIONS.TELLER);
  expect(data!.businessDate).toBe("2026-12-22");
});
it("same seed gives the same session", async () => { /* two calls deep-equal */ });
it("no dev role means 401 AUTH_SESSION_REQUIRED", async () => { /* error.code */ });
it("expired session answers 401 AUTH_SESSION_EXPIRED on every route", async () => {});
it("routes not implemented yet answer 404 MOCK_ROUTE_NOT_IMPLEMENTED", async () => {});
it("no dev role holds both permissions of an SoD pair", () => {
  for (const perms of Object.values(DEV_ROLE_PERMISSIONS))
    for (const [a, b] of SOD_PAIRS) expect(perms.includes(a) && perms.includes(b)).toBe(false);
});
// api-mode.test.ts
it("refuses sample-data mode in production", () => {
  expect(() => resolveApiMode({ NEXT_PUBLIC_API_MODE: "mock", NODE_ENV: "production" }))
    .toThrow("Sample-data mode (NEXT_PUBLIC_API_MODE=mock) is not allowed in production builds");
});
it("allows sample-data mode in development", () => expect(resolveApiMode({ NEXT_PUBLIC_API_MODE: "mock", NODE_ENV: "development" })).toBe("mock"));
it("defaults to live", () => expect(resolveApiMode({})).toBe("live"));
```

- [ ] **Step 2:** `pnpm --filter @sacco/mocks test` and `pnpm --filter @sacco/staff test` → FAIL.
- [ ] **Step 3:** Implement per Interfaces.
- [ ] **Step 4:** Both test commands, `pnpm lint`, `pnpm typecheck` → PASS.
- [ ] **Step 5: Checkpoint.**

### Task 6: Staff API client, dev sign-in, session and permissions

**Files:**
- Create: `web/apps/staff/lib/api.ts`, `lib/session.ts`, `lib/permissions.tsx`, `lib/permissions.test.tsx`
- Create: `web/apps/staff/app/[locale]/dev/sign-in/page.tsx`, `.../actions.ts`
- Create: `web/apps/staff/app/api/proxy/[...path]/route.ts`, `route.test.ts`
- Modify: `web/apps/staff/proxy.ts`, `app/[locale]/layout.tsx`, `messages/{en,am}.json`
- Modify: `web/playwright.config.ts`, `web/e2e/staff.smoke.spec.ts`; create `web/e2e/staff.session.spec.ts`

**Interfaces:**
- Consumes: `resolveApiMode`, `MOCK_API_ORIGIN`, `DEV_ROLE_HEADER`, `DEV_EXPIRED_HEADER`, `DevRole`, `SessionContext`, `PermissionCode`.
- Produces:
  - `staffApi(): Promise<ReturnType<typeof createStaffApi>>` — mock: base `MOCK_API_ORIGIN`, headers from cookies `sacco_dev_role` / `sacco_dev_expired`; live: base `SACCO_API_URL` (token handling arrives in Phase 1A).
  - Dev sign-in page lists the dev roles by their docs/01 names ("Teller / Cashier", "Loan Officer", …, "No module access"); a server action sets `sacco_dev_role` (httpOnly, SameSite=Lax, path `/`) and redirects to `/{locale}`; in live mode the page calls `notFound()`.
  - `proxy.ts`: in mock mode a request without `sacco_dev_role` redirects to `/{locale}/dev/sign-in` (the sign-in path itself is excluded).
  - `getSession(): Promise<SessionContext>` — on 401 redirects to the sign-in page (mock) or the IAM login (live, Phase 1A).
  - `SessionProvider({ session, children })`, `useSession(): SessionContext`, `usePermissions(): { can(code: PermissionCode): boolean; limitFor(code: PermissionCode): string | null }`.
  - Proxy route `/api/proxy/[...path]`: forwards method, query and body to `staffApi()` under `/api/v1/`; drops client-sent `x-sacco-*`, `x-tenant-id`, `x-member-id` headers.
  - Playwright: project `staff-desktop` (production build, port 3100) runs `staff.smoke.spec.ts` only; new project `staff-mock` runs `staff.(session|shell).spec.ts` against `next dev --port 3200` with `NEXT_PUBLIC_API_MODE=mock`.

- [ ] **Step 1: Write the failing tests**

```tsx
// permissions.test.tsx
it("can() follows the session permissions", () => { /* ["members.view"] → can("members.view") true, can("loans.approve") false */ });
it("limitFor() returns the amount limit string or null", () => { /* "50000.00"; unknown → null */ });
// route.test.ts
it("proxy never forwards client identity headers", async () => { /* request with x-tenant-id, x-sacco-dev-role → upstream fetch spy sees neither */ });
```

```ts
// staff.session.spec.ts
test("unsigned users go to dev sign-in and back after choosing a role", async ({ page }) => {
  await page.goto("/en");
  await expect(page).toHaveURL(/\/en\/dev\/sign-in$/);
  await page.getByRole("button", { name: "Teller / Cashier" }).click();
  await expect(page).toHaveURL(/\/en$/);
});
test("an expired session returns to sign-in, not an error page", async ({ page, context }) => {
  await context.addCookies([{ name: "sacco_dev_role", value: "TELLER", url: "http://127.0.0.1:3200" },
                            { name: "sacco_dev_expired", value: "1", url: "http://127.0.0.1:3200" }]);
  await page.goto("/am");
  await expect(page).toHaveURL(/\/am\/dev\/sign-in$/);
});
```

`staff.smoke.spec.ts` keeps only checks needing no API: health; security headers (checked on `/api/health`); `GET /` with `maxRedirects: 0` → 307 to `/en`. Its page-content tests move to Task 9's `staff.shell.spec.ts`.

- [ ] **Step 2:** `pnpm --filter @sacco/staff test`; `pnpm build && pnpm e2e` → FAIL.
- [ ] **Step 3:** Implement per Interfaces; message keys for the sign-in page in en and am.
- [ ] **Step 4:** Re-run → PASS (smoke and session projects).
- [ ] **Step 5: Checkpoint.**

### Task 7: shadcn/Base UI primitives **[needs shadcn]**

**Files:**
- Create (CLI): `web/packages/ui/components.json`; `web/packages/ui/src/components/ui/{button,input,label,field,select,combobox,checkbox,radio-group,switch,toggle-group,dialog,alert-dialog,sheet,popover,tooltip,dropdown-menu,tabs,table,badge,alert,skeleton,empty,separator,scroll-area,sidebar,breadcrumb,pagination,sonner,spinner}.tsx`
- Create: `web/packages/ui/src/components/ui/primitives.test.tsx`, `primitives.stories.tsx`

**Interfaces:**
- Consumes: Base UI; existing `globals.css` tokens, which the CLI must not change.
- Produces: `@sacco/ui/components/ui/<name>`; Base UI APIs (`render` prop, not `asChild`).

- [ ] **Step 1:** Record the SHA-256 of `globals.css`; `pnpm dlx shadcn@latest init` (Base UI base, existing CSS file); `pnpm dlx shadcn@latest add` the list.
- [ ] **Step 2: Write the test** `renders every primitive in en and am without console errors` (spy on `console.error`, expect zero calls) and stories per group.
- [ ] **Step 3:** `pnpm --filter @sacco/ui test`, `build-storybook`, `pnpm lint`, `pnpm typecheck` → PASS; `globals.css` hash unchanged (if the CLI added variables, keep only ones the primitives need and record them in the Subframe design document).
- [ ] **Step 4: Checkpoint.**

### Task 8: SACCO composites and page patterns **[needs shadcn]**

**Files:**
- Create in `web/packages/ui/src/components/sacco/`: `page-header.tsx`, `figure.tsx`, `status-badge.tsx`, `status-codes.ts`, `approval-status.tsx`, `money-input.tsx`, `rate-input.tsx`, `eth-date-picker.tsx`, `data-table.tsx`, `list-page.tsx`, `record-page.tsx`, `form-page.tsx`, `wizard.tsx`, `report-page.tsx`, `problem-alert.tsx`, `no-permission.tsx`, `empty-state.tsx`; stories for each; tests `composites.test.tsx`, `eth-date-picker.test.tsx`, `data-table.test.tsx`
- Modify: `web/packages/ui/package.json` (`@tanstack/react-table`, `react-hook-form`, `zod`)

**Interfaces:**
- Consumes: Task 7 primitives; `@sacco/lib/money` (`parseUserAmount`, `toAmountString`, `formatEtb`, `percentToRateString`, `rateToPercent`); `@sacco/lib/calendar` (`toEthiopian`, `toGregorian`, `daysInEthiopianMonth`, `isEthiopianLeapYear`, `ETHIOPIAN_MONTHS`); existing `CalendarKind` from `date-text.tsx`; `ProblemDetails` from `@sacco/api-client`.
- Produces:
  - `STATUS_CODES` in `status-codes.ts`: `member` (APPLICANT, ACTIVE, DORMANT, SUSPENDED, DECEASED, EXIT_IN_PROGRESS, EXITED), `loan` (DRAFT, SUBMITTED, UNDER_APPRAISAL, PENDING_APPROVAL, APPROVED, REJECTED, ACTIVE, IN_ARREARS, RESTRUCTURED, CLOSED, WRITTEN_OFF), `product` (DRAFT, ACTIVE, SUSPENDED, RETIRED), `tenant` (ACTIVE, SUSPENDED, CLOSED), `guarantorConsent` (PENDING, ACCEPTED, DECLINED), `guarantor` (ACTIVE, RELEASED, REPLACED, INVOKED), `approval` (PENDING, APPROVED, REJECTED, RETURNED). Saving-account statuses are added in Module 3 once docs define them.
  - `StatusBadge({ kind: keyof typeof STATUS_CODES; code: string })` — label from `status.<kind>.<CODE>`; unknown code → neutral badge showing the raw code.
  - `PageHeader({ title, description?, actions?, breadcrumbs?: { label: string; href?: string }[] })`; `Figure({ label, value: ReactNode, period?, change?: { value: string; direction: "up" | "down" | "flat" } })`.
  - `ApprovalStatus({ state: "PENDING" | "APPROVED" | "REJECTED" | "RETURNED"; makerName; checkerName?; submittedAt })`.
  - `MoneyInput({ name, value: string, onChange(value: string): void, locale: "en" | "am", disabled? })` — emits `toAmountString` output (e.g. `"1250.50"`), never numbers; more than 2 decimals → invalid, no emit.
  - `RateInput({ name, value: string /* fraction */, onChange(value: string): void })` — shows percent, emits fraction strings.
  - `EthDatePicker({ value?: string, onChange(iso: string): void, calendar: CalendarKind, locale: "en" | "am", min?, max? })`.
  - `DataTable<T>({ columns: ColumnDef<T>[]; rows: T[]; state: TableState; onStateChange(s: TableState): void; nextCursor?: string; total?: number; empty: ReactNode; loading?: boolean })`, `TableState = { sort?: string; pageSize: number; cursor?: string; filters: Record<string, string> }`.
  - `ListPage`, `RecordPage`, `FormPage`, `Wizard`, `ReportPage` layouts per the approved "Patterns" page; `ProblemAlert({ problem: ProblemDetails })` shows the localized title and the code; `NoPermission()`; `EmptyState({ title, description?, action? })`.

- [ ] **Step 1: Write the failing tests**

```tsx
it("MoneyInput emits canonical strings", async () => { /* type "1,250.5" then blur → onChange("1250.50") */ });
it("MoneyInput rejects three decimals", async () => { /* "1.234" → aria-invalid=true, last onChange not "1.234" */ });
it("RateInput shows 13.00% for 0.130000 and emits 0.125000 for 12.5", () => {});
it("EthDatePicker offers Pagume 6 in 2015 but not in 2016", () => {});
it("EthDatePicker emits 2025-01-07 for Tahsas 29, 2017", () => {});
it("DataTable keeps filters and resets the cursor when sorting changes", () => {});
it("StatusBadge has a label for every loan code (FR-LN-017) in en and am", () => {
  for (const code of STATUS_CODES.loan) { /* rendered text is not the raw code */ }
});
it("ProblemAlert shows the title and the code", () => {});
```

- [ ] **Step 2:** `pnpm --filter @sacco/ui test` → FAIL.
- [ ] **Step 3:** Implement per Interfaces and the approved Subframe pages; status labels from `docs/17` keys.
- [ ] **Step 4:** Tests, Storybook build, lint, typecheck → PASS; compare Storybook with `screenshot_component` output and fix visible differences.
- [ ] **Step 5: Checkpoint.**

### Task 9: Staff app shell

**Files:**
- Create: `web/apps/staff/lib/nav.ts`, `lib/nav.test.ts`, `lib/calendar-preference.ts`
- Create in `web/apps/staff/components/shell/`: `app-shell.tsx`, `sidebar-nav.tsx`, `top-bar.tsx`, `business-date.tsx`, `approvals-indicator.tsx`, `user-menu.tsx`, `calendar-switcher.tsx`, `sample-data-banner.tsx`, `shell.test.tsx`
- Create: `web/packages/lib/src/i18n/parity.ts`, `parity.test.ts` (export `./i18n`); `web/apps/staff/messages/messages.test.ts`
- Modify: `web/apps/staff/app/[locale]/layout.tsx`, `app/[locale]/page.tsx` (replace the placeholder dashboard with a short home listing the user's available modules — no figures until their modules exist), `messages/{en,am}.json`, root `package.json` (devDependency `@axe-core/playwright`)
- Create: `web/e2e/staff.shell.spec.ts`

**Interfaces:**
- Consumes: `useSession`, `usePermissions`, `getSession`, Task 7/8 components, `DateText`, `formatEthiopian`, approved terms.
- Produces:
  - `NAV_GROUPS: { id: "members"|"savings"|"loans"|"guarantees"|"teller"|"payroll"|"accounting"|"reports"|"settings"; labelKey: string; permission: PermissionCode; href: string; available: boolean }[]` — `available: false` for all until each module ships.
  - `visibleNav(permissions: readonly string[], groups = NAV_GROUPS)` → groups that are available and permitted.
  - Cookie `sacco_calendar` = `CalendarKind`; `getCalendarPreference(session: SessionContext): Promise<CalendarKind>` (cookie, else `tenant.displayCalendar` lower-cased).
  - `missingKeys(a: object, b: object): string[]` — dotted paths in `a` missing from `b`.
  - `ApprovalsIndicator` shows `pendingApprovalsCount` as text; it becomes a link when Module 1 adds the inbox.

- [ ] **Step 1: Write the failing tests**

```ts
// nav.test.ts
it("hides modules that are not available yet", () => expect(visibleNav(["members.view"])).toEqual([]));
it("shows an available module only with its permission", () => {
  const groups = NAV_GROUPS.map(g => ({ ...g, available: g.id === "settings" }));
  expect(visibleNav(["settings.view"], groups).map(g => g.id)).toEqual(["settings"]);
  expect(visibleNav([], groups)).toEqual([]);
});
// parity.test.ts / messages.test.ts
it("missingKeys finds nested gaps", () => expect(missingKeys({ a: { b: 1, c: 2 } }, { a: { b: 1 } })).toEqual(["a.c"]));
it("en and am have the same keys", () => { expect(missingKeys(en, am)).toEqual([]); expect(missingKeys(am, en)).toEqual([]); });
```

```tsx
// shell.test.tsx
it("shows Pagume 6, 2015 for business date 2023-09-11", () => { /* en: "Pagume 6, 2015"; am: "ጳጉሜ 6 ቀን 2015"; Gregorian shown second */ });
it("truncates the longest Amharic nav label and keeps the full text accessible", () => { /* class truncate + title (or tooltip) equals full label */ });
it("explains an empty navigation for a user with no module permissions", () => { /* text of shell.noModules */ });
it("shows the Sample data banner only in sample-data mode", () => {});
it("shows the pending approvals count", () => { /* 3 → "3" */ });
```

```ts
// staff.shell.spec.ts  (staff-mock project, signed in as MANAGER unless stated)
test("desktop top bar shows branch, both business dates, language and calendar switches", async ({ page }) => {});
test("Amharic page shows the Ethiopian business date", async ({ page }) => { /* lang="am", "ታኅሣሥ 13" */ });
test("language switch changes to English", async ({ page }) => {});
test("calendar choice persists across navigation", async ({ page }) => {});
test("phone width: sidebar opens as a sheet and closes after navigation", async ({ page }) => {});
test("Amharic shell has no horizontal overflow at 360px", async ({ page }) => {
  /* document.documentElement.scrollWidth <= 360 */
});
test("shell has no serious or critical accessibility violations in en and am", async ({ page }) => {
  /* new AxeBuilder({ page }).analyze() → violations filtered to serious|critical = [] */
});
```

- [ ] **Step 2:** `pnpm --filter @sacco/staff test`, `pnpm --filter @sacco/lib test`, e2e → FAIL.
- [ ] **Step 3:** Implement per Interfaces and the approved "Shell" page; message keys from `docs/17`.
- [ ] **Step 4:** Unit + e2e, lint, typecheck, build → PASS.
- [ ] **Step 5:** Screenshots at desktop, tablet and phone widths in en and am; compare with Subframe; send to the owner for the Amharic review.
- [ ] **Step 6: Checkpoint.**

### Task 10: Module 0 verification and handover

**Files:** `docs/06-implementation-plan.md` (Module 0 note), `docs/16-developer-setup.md` (sample-data mode, dev sign-in, Subframe link)

- [ ] **Step 1:** From `web/`: `pnpm lint && pnpm typecheck && pnpm test && pnpm build && pnpm --filter @sacco/ui build-storybook && pnpm e2e` → all green.
- [ ] **Step 2:** Production bundle check: after a build without `NEXT_PUBLIC_API_MODE`, `grep -r "MOCK_ROUTE_NOT_IMPLEMENTED" apps/staff/.next/standalone` → no matches.
- [ ] **Step 3:** List each Review Focus line with its passing test name in the Module 0 note.
- [ ] **Step 4:** Send the owner the shell and component screenshots (en/am, desktop/phone); record the Amharic sign-off in `docs/17`.
- [ ] **Step 5:** Update both docs; final checkpoint to `D:\Personal\SACCO`.

---

## Roadmap — later modules (each gets its own plan when it starts)

| Module | Scope (spec §7.5) | Composites first needed there |
|---|---|---|
| 1 Settings basics + `apps/platform` | tenant settings, branches, users/roles, reference lists, holidays, CoA, GL mapping, manual journals, periods, approvals inbox; platform: tenants, part flags; dev sign-in role "platform admin" | MakerChecker panel, AuditHistory, approval diff |
| 2 Members | list, registration wizard, member 360, documents, shares | — |
| 3 Savings + teller | products, accounts, deposit/withdraw, holds, contributions, teller session, statements | SchemaForm, ConditionBuilder |
| 4 Loans | products + simulator (scripted cases), application, eligibility, max loan, approvals, schedule, disbursement, repayment | ProductSimulator, EligibilityChecklist, ScheduleTable |
| 5 Guarantees | capture/capacity, pledges, collateral, delinquency | — |
| 6 Jobs and close | EOD dashboard, period close, year-end, dividends; staff dashboard with requirement-backed figures only | charts (per `dataviz` rules) |
| 7 Groups | register, Iqub circles/rounds, group loans | — |
| 8 Interest-free | Murabaha, Qard Hasan contracts | — |
| 9 Member portal | home, accounts, statements, loans, guarantees, sessions (link to IAM `/security`); dev sign-in role "member" | — |
| 10 Payroll and reports | deduction schedules, remittance import, reports | — |
