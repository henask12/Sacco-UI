# 14 — Frontend (Next.js, Tailwind CSS, shadcn/ui)

**Status:** Draft v0.1 (2026-11-29)
**Related:** [04 Architecture](https://github.com/henask12/Sacco-API/blob/main/docs/04-architecture.md) · [12 Member Portal](https://github.com/henask12/Sacco-API/blob/main/docs/12-member-portal.md) · [13 API Design](https://github.com/henask12/Sacco-API/blob/main/docs/13-api-design.md) · [08 Decisions ADR-015](https://github.com/henask12/Sacco-API/blob/main/docs/08-decisions.md)

---

## 1. Decisions

| Topic | Choice |
|---|---|
| Apps | Two Next.js (App Router) apps: **staff** back office and **portal** for members |
| Styling | Tailwind CSS v4 (CSS-first config with `@theme`, OKLCH colour tokens) |
| Components | shadcn/ui (components copied into our shared UI package and owned by us) on **Base UI** primitives (decided) — custom triggers use the `render` prop, not `asChild` |
| Shared code | pnpm workspace monorepo with Turborepo: `packages/ui`, `packages/lib`, `packages/api-client`, `packages/config` |
| Vite | Used for **tooling**: Vitest for unit and component tests, and Storybook (Vite builder) as the component workshop. `packages/ui` and `packages/lib` must not import from `next/*`, so they also run in any Vite React app |
| Data | TanStack Query (client), server components for read pages |
| Tables | TanStack Table with the shadcn data-table pattern (server-side paging, sorting, filters) |
| Forms | React Hook Form + Zod with shadcn `Field` components; product forms rendered from JSON Schema (see §5) |
| Charts | shadcn Chart (Recharts) for dashboards |
| Icons | lucide-react (or whatever the shadcn init selects — keep one library) |
| Toasts | Sonner |
| i18n | next-intl, `en` and `am`; Noto Sans Ethiopic self-hosted |
| Tests | Vitest + Testing Library; Playwright for end-to-end flows |

## 2. Repository layout

```
web/
├─ apps/
│  ├─ staff/                     Next.js – back office (members, savings, loans, teller, master data, reports)
│  │  ├─ app/[locale]/(auth)/…   login redirect, callback
│  │  ├─ app/[locale]/(app)/…    module pages
│  │  └─ app/api/…               BFF: OIDC callback, token refresh, proxy to the .NET API
│  └─ portal/                    Next.js – member portal (mobile-first, PWA)
│     ├─ app/[locale]/(auth)/…
│     ├─ app/[locale]/(member)/… home, accounts, loans, guarantees, statements, profile
│     └─ app/api/…               BFF (same pattern, member scope)
├─ packages/
│  ├─ ui/                        shadcn components + our composites (no next/* imports)
│  │  ├─ src/components/ui/      shadcn primitives (button, card, dialog, field, table, …)
│  │  ├─ src/components/sacco/   MoneyInput, MoneyText, EthDatePicker, StatusBadge, ApprovalStatus,
│  │  │                          EligibilityChecklist, ScheduleTable, AuditHistory, SchemaForm, EmptyState
│  │  └─ src/styles/globals.css  Tailwind v4 entry, theme tokens (light/dark), Ethiopic font
│  ├─ lib/                       money (decimal.js), Ethiopian calendar, formatters, permissions helpers
│  ├─ api-client/                generated from OpenAPI (staff-v1, member-v1, platform-v1) – do not edit
│  └─ config/                    tsconfig, eslint, prettier, tailwind preset
├─ package.json  pnpm-workspace.yaml  turbo.json
└─ .storybook/ (or packages/ui/.storybook)
```

Start the workspace with the shadcn CLI monorepo template (`shadcn init` with the Next.js template, `--monorepo` and the Base UI base), then add the second app and the extra packages.

## 3. Design system

- **Tokens:** semantic CSS variables (`--background`, `--foreground`, `--primary`, `--muted`, `--destructive`, `--success`, `--warning`, …) defined once in `packages/ui/src/styles/globals.css`. Components use semantic classes (`bg-primary`, `text-muted-foreground`), never raw colours.
- **Tenant branding (decided: allowed):** each tenant's primary colour and logo come from tenant settings and are applied by overriding `--primary` (and related tokens) at the layout root. Contrast is checked when a tenant sets a colour.
- **Light and dark** themes; staff app defaults to light.
- **Density:** staff app uses compact tables and forms; the portal uses larger touch targets (min 44 px) and a single-column mobile layout.
- **Typography:** Latin and Ethiopic fonts paired; line height tuned for Ethiopic script; never truncate Amharic labels in key places (buttons, statuses).
- **Accessibility:** WCAG 2.2 AA — keyboard access, focus rings, labels on every field, dialog titles, colour never the only signal.
- **Distinctive, not generic:** follow the `frontend-design` skill for layout, typography and visual direction; follow the `shadcn` skill for component usage.

## 4. Key shared components

| Component | Purpose |
|---|---|
| `MoneyInput` / `MoneyText` | String-based ETB input and display; no JS number arithmetic |
| `RateInput` | Percentage input that emits a fraction string |
| `EthDatePicker` | Ethiopian (13 months, Pagume 5/6 days) and Gregorian modes; emits ISO Gregorian dates. Built on shadcn `Popover` + our own month grid (the shadcn `Calendar` is Gregorian only) |
| `DateText` | Shows a date in the user's chosen calendar |
| `DataTable` | TanStack Table + server-side paging/sorting/filters, column visibility, CSV export |
| `SchemaForm` | Renders a form from a JSON Schema + UI hints using shadcn `Field` components (product parts, custom member fields) |
| `ConditionBuilder` | Visual builder for no-code conditions ([11 §7](https://github.com/henask12/Sacco-API/blob/main/docs/11-product-engine.md#7-conditions-no-code-rules)) |
| `ProductSimulator` | Runs and shows the simulation for a draft product |
| `EligibilityChecklist` | Pass/fail list with expected vs actual |
| `ScheduleTable` | Loan schedule with paid/overdue states |
| `ApprovalStatus` / `MakerChecker` | Pending approval banner, approve/reject/return actions, diff view |
| `AuditHistory` | Sheet with who/when/what changed |
| `StatusBadge` | Consistent colours for member, account, loan, guarantee states |

## 5. Schema-driven forms (no frontend code for new products)

- The API returns each product part's JSON Schema and UI hints (`/api/v1/product-catalog/parts`).
- `SchemaForm` maps schema types to components: string → `Input`, money → `MoneyInput`, rate → `RateInput`, enum → `Select`/`ToggleGroup`, boolean → `Switch`, date → `EthDatePicker`, array → repeatable rows, object → `FieldSet`.
- Labels, help and option labels come from translation keys in the schema (`x-label-key`), resolved in `en`/`am`.
- Validation runs client-side from the schema (Zod generated from JSON Schema) and always again in the API.
- Result: a new part, new parameter or new custom field appears in the UI without frontend changes.

## 6. Auth in the web apps (BFF)

- Login: the app's server pushes an authorization request to our IAM (PAR), then redirects the browser to the IAM login page (Authorization Code + PKCE). The callback route exchanges the code server-side using `private_key_jwt` and a DPoP proof; tokens stay on the server and the browser only holds an httpOnly, Secure session cookie. See [15 IAM §6.2](https://github.com/henask12/Sacco-API/blob/main/docs/15-iam.md#62-flows).
- Client components call `/api/proxy/...` in the same app; the proxy adds the token and a fresh DPoP proof, refreshes the token when needed and forwards to the .NET API.
- Server components call the API directly with the session's token.
- Logout revokes the refresh token at the API and clears cookies.
- The portal runs on `{sacco}.<portal-domain>`: middleware reads the subdomain to load branding and passes it to the login page as the tenant hint. After login, the tenant comes only from the token.

## 7. Performance on slow networks

- Server components for read pages; small client components; no heavy libraries in the portal bundle.
- Route-level code splitting; images optimised; Ethiopic font subset and `font-display: swap`.
- Skeletons for loading states; retry buttons on errors; optimistic UI only where the API is idempotent.
- Portal installable as a PWA with an offline page (no offline transactions).
- Budget: portal first load under 200 KB of JS on the home page (target, to measure in Phase 0).

## 8. Claude skills for frontend work

| Skill | Source | Use |
|---|---|---|
| `nextjs-frontend` | This repo (`.claude/skills/`) | Project rules: BFF, money, calendar, i18n, schema forms, permissions |
| `frontend-design` | Anthropic official plugin: `/plugin install frontend-design@claude-plugins-official` | Visual direction, typography, layout — avoids generic-looking UI |
| `shadcn` | Official shadcn/ui skill: `npx skills add https://github.com/shadcn-ui/ui --skill shadcn` | Correct shadcn component usage, CLI, composition and styling rules |
| shadcn MCP (optional) | `claude mcp add shadcn -- npx shadcn@latest mcp` (see ui.shadcn.com/docs/mcp) | Lets Claude search and install registry components |

Order of precedence when they disagree: this repo's rules (CLAUDE.md, `nextjs-frontend`) → `shadcn` → `frontend-design`.
