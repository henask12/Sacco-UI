# Frontend implementation — design

**Date:** 2026-12-22 · **Status:** Draft for approval
**Sources of truth:** functional — `docs/01`–`docs/15`; visual — the Subframe project "SACCO Core"; code rules — `CLAUDE.md` and the `nextjs-frontend` skill.

## 1. Intent

Build the real frontend of the SACCO Core System — the staff back office and the member portal — as production-quality, working screens, module by module, in English and Amharic. It must look and behave like a professional financial platform used daily by Ethiopian cooperative staff and members, not a demo or an admin template. The backend does not exist yet, so screens are built against agreed API contracts with realistic sample data and switch to the real API as each backend module lands.

## 2. Goals

1. A reusable design system (tokens, components, page patterns) used by every module, designed in Subframe and implemented in `web/packages/ui`.
2. A staff app shell (navigation, top bar, permissions, language, calendar) that all modules plug into.
3. Every module's screens implemented as working interfaces: real forms with validation, real tables with server-style paging/sorting/filters, real multi-step flows, real approval (maker-checker) states — driven by the contract and sample data.
4. Full English/Amharic support with proper Ethiopic typography, both calendars, ETB formatting.
5. Each module traceable to its requirement IDs; nothing invented, nothing changed, nothing omitted.

## 3. Non-goals

- Business calculations in the browser. Interest, schedules, eligibility, balances and allocations come from the API (or, until it exists, are precomputed in the sample data from the worked examples in `docs/03`).
- The IAM login, MFA, activation and reset pages: they are server-rendered by the IAM (`docs/15-iam.md`), not part of the Next.js apps. The apps get a development-only sign-in stub until Phase 1A.
- Mobile app (Release 2), SMS, billing (decided out of scope).

## 4. Anti-goals (a failure even if it "works")

Decorative gradients; purple/blue accents; card grids for their own sake; rounded-everything; emojis; marketing copy ("Unlock your financial potential"); charts that answer no question; padding that wastes space on data screens; widgets added to make a dashboard look full; any figure or feature not backed by a requirement.

## 5. Constraints

- Stack (decided): Next.js App Router apps `staff` and `portal`, Tailwind CSS v4, shadcn/ui on Base UI primitives, TanStack Query/Table, React Hook Form + Zod, next-intl; Vite for tooling (Vitest, Storybook). No Docker.
- Money as strings + `decimal.js`; dates ISO Gregorian, displayed in either calendar; tenant/member identity never sent from the client.
- Visual direction (from the project owner): deep green primary, warm neutral backgrounds, clear typography and hierarchy, meaningful data visualisation, consistent navigation and interaction patterns, professional tables/forms/dashboards/reports.
- Low bandwidth: server components for reads, small client bundles, server-side paging.
- One developer working with Claude; shadcn CLI and the .NET SDK need network hosts that are not yet allowed (`ui.shadcn.com`, NuGet, .NET SDK). **Owner will allow `ui.shadcn.com` (2026-12-22)**; components are installed with the official CLI, never hand-copied. Until then, work that does not need them goes first (Subframe designs, contracts, sample data, tokens, composites built on native elements).

## 6. Approaches considered

**What the screens run on until the backend exists**

| Approach | Trade-off | Decision |
|---|---|---|
| A. Contract first + sample data | Working screens now; each module's API contract is fixed before its UI; some rework if a contract changes during backend work | **Chosen by the project owner (2026-12-22)** |
| B. Backend first, then screens | No rework; no new screens until the .NET foundation and IAM exist (currently blocked) | Rejected |

**Where components come from** (my call, open to change)

| Approach | Trade-off | Decision |
|---|---|---|
| Subframe designs + our shadcn/Base UI components in code | Keeps ADR-015; Subframe is the visual reference; theme kept in sync by hand | **Chosen (my call)** |
| Subframe's synced component library in code | Pixel-identical to designs; replaces shadcn and changes ADR-015; Subframe CLI needs network access | Not chosen unless the owner prefers it |

## 7. Design — how it will work

### 7.1 Design workflow per module (Subframe → code)

1. List the module's requirement IDs, users (roles) and workflows from `docs/01`, `02`, `03`, `11`–`13`.
2. Design its screens in the Subframe project "SACCO Core" (theme = our tokens), reusing existing components; show them to the owner; record decisions.
3. Owner approves the screens.
4. Write/extend the module's API contract (OpenAPI in `packages/api-client/specs/*-v1.json`), regenerate the typed client.
5. Add sample-data handlers for those endpoints.
6. Implement screens with `packages/ui` components; write component and end-to-end tests.
7. Verify: en/am, both calendars, keyboard and screen reader basics, phone/tablet/desktop widths, empty/loading/error states, permission variants; screenshots compared with the Subframe design; send screenshots to the owner.

### 7.2 Design system (`packages/ui`, Subframe theme)

- **Amharic wording** (owner's decision 2026-12-22: the owner reviews): first an Amharic terminology list (financial and SACCO terms, statuses, actions) is drafted and approved by the owner; screens use only approved terms; each module's Amharic screens are reviewed by the owner before the module is done.
- **Tokens:** the existing theme (deep green `--primary`, warm neutral surfaces, success/warning/destructive, chart colours, radius 0.5rem). Typography: Noto Sans + Noto Sans Ethiopic; one type scale for both scripts with Ethiopic line height 1.7; tabular figures for money.
- **Components:** shadcn primitives added via the CLI (button, input, select, combobox, dialog, sheet, tabs, table, badge, tooltip, dropdown, calendar shell, toast/sonner, skeleton, empty, alert, field) plus SACCO composites from `docs/14 §4`: MoneyText/MoneyInput/RateInput, DateText/EthDatePicker, DataTable, StatusBadge, ApprovalStatus + MakerChecker panel, AuditHistory, EligibilityChecklist, ScheduleTable, SchemaForm, ConditionBuilder, ProductSimulator, PageHeader, Figure (label + value + period + change).
- **Page patterns** (every module uses these, nothing ad hoc):
  - *List page*: page header (title, primary action), filter bar, DataTable with server paging, row actions, bulk export.
  - *Record page*: header with identity and status, key figures strip, tabs (e.g. member 360), side panel for approvals/audit.
  - *Form page / wizard*: sectioned form or numbered steps, sticky action bar, inline validation, review step for money-moving actions.
  - *Approval inbox*: queue of pending maker-checker items with diff view.
  - *Report page*: parameters, preview table, export (PDF/Excel generated by the API).
- **States:** every screen designs empty, loading (skeleton), error (ProblemDetails code message), no-permission and pending-approval states.
- **Charts:** only where a requirement defines the figure; bar/line with labelled axes, ETB units, no decorative charts.

### 7.3 Apps

- **staff** — tenant staff back office (this section's shell).
- **portal** — members (Phase 9).
- **platform** (my call: a third small Next.js app, `apps/platform`, on its own host) — platform administrators: tenants (create, seed, suspend), part feature flags, shared templates, and later the IAM admin screens from `docs/15 §12`. Kept separate because platform users have no tenant, use a different API audience and must never share a session or cookies with tenant staff.
- **Account security screens** (password/PIN, authenticator app, passkeys, recovery codes) are served by the IAM's own `/security` page (my call: passkeys are bound to the IAM's domain, and credential changes stay in one hardened place). The portal and staff app show the sessions/devices list via the API and link to `/security`. `docs/12 §2` is adjusted to match.

### 7.3a Staff app shell

- Left sidebar grouped by module (Members, Savings, Loans, Guarantees, Teller, Payroll, Accounting, Reports, Settings); entries shown only when the module exists and the user has permission; collapsible on tablet, sheet on phone.
- Top bar: branch, **business date** (Ethiopian primary, Gregorian secondary), approvals waiting for me (count), language switch, calendar switch, user menu.
- Breadcrumbs on record pages; consistent page header.
- Permission-aware actions via `usePermissions()`; maker-checker state shown wherever a record is pending.

### 7.4 Data layer (approach A)

- Contracts: OpenAPI documents per surface in `packages/api-client/specs/`, written per module before its UI. **They are binding** (my call, follows from approach A): the backend implements them, and CI compares the backend's generated document with the committed one; `generate.mjs` switches from overwrite to check once the API exists. A change needed during backend work is made deliberately in the committed contract, and the affected screens are updated in the same change. Contracts are reviewed as part of each module's code review; the owner approves screens, not JSON.
- Contracts include the cross-cutting pieces the shell needs first: current user (permissions, amount limits, branch, business date), approvals (change requests and diffs), error codes, product-part schemas and UI hints — all derived from `docs/02`, `11`, `13`, `15`.
- Generated typed clients (`openapi-typescript` + `openapi-fetch`); TanStack Query hooks per module.
- Sample data: Mock Service Worker handlers in a dev-only package (`packages/mocks`), realistic Ethiopian data (three-part names, Amharic names, ETB amounts, Ethiopian dates), deterministic seed; precomputed figures consistent with `docs/03` examples; simulates paging, filters, validation errors, maker-checker transitions and ProblemDetails. Enabled only when `NEXT_PUBLIC_API_MODE=mock`; excluded from production builds.
- **Calculated results in sample-data mode** (owner's decision 2026-12-22: scripted examples): calculators (loan schedule, maximum loan, eligibility checklist, product simulator, guarantor capacity, exit settlement) work fully for a set of realistic scripted cases taken from the worked examples in `docs/03` (plus a few more per calculator, computed offline and checked against those rules). Any other input shows a clear "available when the loan service is connected" state. No business calculation code is written in TypeScript.
- Dev sign-in stub (until Phase 1A): pick a role (teller, loan officer, manager, auditor, member, platform admin) to exercise permission variants; disabled in production builds.

### 7.5 Module order (follows `docs/06`)

| Order | Module | Main screens |
|---|---|---|
| 0 | Design system + staff shell | Subframe project "SACCO Core" created and themed from `packages/ui/src/styles/globals.css` (none exists yet), component sheet, shell, states |
| 1 | Settings basics (Phase 1) | Tenant settings, branches, users and roles, reference lists, holidays, chart of accounts, GL mapping, manual journals, accounting periods, approvals inbox; platform app: tenants and part feature flags |
| 2 | Members (Phase 2) | Member list, registration wizard, member 360, documents, shares |
| 3 | Savings + teller (Phase 3) | Saving products (SchemaForm), accounts, deposit/withdraw, holds, contributions/arrears, teller session, statements |
| 4 | Loans (Phase 4) | Loan products + simulator, application with eligibility and max-loan, approvals, schedule, disbursement, repayment |
| 5 | Guarantees (Phase 5) | Guarantor capture/capacity, pledges, collateral, delinquency |
| 6 | Jobs and period close (Phase 6) | EOD/job dashboard, period close, year-end, dividends |
| 7 | Groups (Phase 7) | Group register, Iqub circles/rounds, group loans |
| 8 | Interest-free (Phase 8) | Murabaha/Qard Hasan products and contracts |
| 9 | Member portal (Phase 9) | Home, accounts, transactions, statements, loans, guarantees, security |
| 10 | Payroll, reports (Phase 10) | Deduction schedules, remittance import, reports |

The staff **dashboard** is added when the modules behind its figures exist, and shows only requirement-backed figures: savings by type, loans outstanding, PAR30, disbursements this period, contribution arrears, approvals waiting for me.

### 7.6 Definition of done per module

Requirement IDs listed and covered; Subframe designs approved; Amharic wording reviewed by the owner; contract committed and client generated; screens work end-to-end on sample data; en/am and both calendars; responsive; accessible basics; empty/loading/error/permission states; Vitest + Playwright tests green; lint/typecheck/build green; screenshots sent.

## 8. Left to the builder

Internal component structure, exact sample records, Storybook organisation, test granularity, minor layout details within the approved Subframe designs.
