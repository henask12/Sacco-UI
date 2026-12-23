# Sacco-UI — SACCO staff back office and member portal

Next.js apps for the multi-tenant SACCO core system for Ethiopia: the **staff back office** (`apps/staff`) and the **member portal** (`apps/portal`), with shared packages for the design system, money and Ethiopian-calendar helpers, the typed API client and sample data.

**Backend, database and the product documentation** (requirements, business rules, API design — the source of truth) live in **[Sacco-API](https://github.com/henask12/Sacco-API)**. This repository holds the frontend docs: [14 Frontend](docs/14-frontend.md), [17 Amharic terminology](docs/17-amharic-terminology.md) and the frontend plans, specs and handovers in [`docs/superpowers`](docs/superpowers).

**Status:** Module 0 (design system and staff shell) and Module 1a (approvals and organisation settings) are done and run on **sample data** until the .NET API exists. The API contract the screens are built against is in `packages/api-client/specs/*.json`; the backend must implement it.

**Branching:** `main` is always releasable. Each feature gets a branch `feature/<short-name>` from `main`, merged back with `git merge --no-ff` once its tests and review pass.

**Stack:** Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS v4 · shadcn/ui on Base UI · TanStack Query and Table · React Hook Form + Zod · next-intl (`en`, `am`) · pnpm + Turborepo · Vitest · Storybook · Playwright. No Docker.

Older plans and docs written before the split refer to paths under `web/`; that folder is the root of this repository.

## Requirements

Node.js (version in `.nvmrc`) and pnpm 10.28 (`corepack enable`).

## Commands

```bash
pnpm install
pnpm dev                     # staff app on http://localhost:3000, portal on http://localhost:3001
NEXT_PUBLIC_API_MODE=mock pnpm --filter @sacco/staff dev   # staff app on sample data (no API needed)
pnpm lint
pnpm typecheck
pnpm test                    # Vitest (money, calendar, components)
pnpm build                   # production builds (standalone, with assets copied)
pnpm storybook               # component workshop on http://localhost:6006
pnpm e2e                     # Playwright: smoke tests on the production builds (run pnpm build first)
                             # and screen tests on the staff app in sample-data mode (started automatically)
pnpm generate:api            # regenerate API clients (set SACCO_API_URL once the .NET API runs)
```

Layout:

```
.
├─ apps/staff        Next.js back office (default English)
├─ apps/portal       Next.js member portal (default Amharic, mobile-first)
├─ packages/config   TypeScript and ESLint configs
├─ packages/lib      money (decimal.js) and Ethiopian calendar — no Next.js imports
├─ packages/ui       Tailwind v4 theme, SACCO components (MoneyText, DateText), Storybook
├─ packages/api-client  typed clients generated from the OpenAPI specs (specs/*.json are binding contracts)
├─ packages/mocks    sample data: Mock Service Worker handlers for the contracts (development only)
└─ e2e/              Playwright tests
```

## Sample-data mode (until the .NET API exists)

- Start the staff app with `NEXT_PUBLIC_API_MODE=mock`. The server answers its own API calls from `packages/mocks` (deterministic Ethiopian sample data) and a yellow "Sample data" banner shows on every page.
- Open http://localhost:3000 — you are sent to **Development sign-in** (`/en/dev/sign-in`). Pick a role (Teller / Cashier, Manager, Auditor, …, or "No module access") to see the screens with that role's permissions. Choose again at any time to switch roles.
- The sign-in page and the sample data exist only in this mode. A normal build swaps `@sacco/mocks` for an empty stub (`apps/staff/lib/no-sample-data.ts`); `node scripts/check-no-sample-data.mjs apps/staff/.next` proves it (CI runs it). A production build made with `NEXT_PUBLIC_API_MODE=mock` refuses to start.
- Routes the sample data doesn't cover yet answer `404 MOCK_ROUTE_NOT_IMPLEMENTED`.
- **Each browser has its own copy of the sample data.** Sign-in sets a `sacco_dev_sandbox` cookie; changes you make (settings, branches, approvals) live in that copy until the server restarts. Signing out keeps the cookie, so your changes survive a role switch. Use a private window, or clear the cookie, for fresh data. The server keeps at most 100 copies and drops the least recently used.
- **Trying maker-checker.** Changes to settings wait for a second person. Sign in as **Tenant Admin**, change something and submit it; then sign in again as **Manager** (same browser) and approve or return it in **Approvals** (the count in the top bar links there). The Tenant Admin can't approve their own change, and the Manager can't edit settings.
- **After editing code, restart the dev server** if pages start failing with `fetch failed … sacco-mock.local`: a hot reload can drop the sample-data hook (known issue, builds and tests are not affected).

Production run (no Docker): after `pnpm build`, deploy `apps/<app>/.next/standalone` and start it with `node apps/<app>/server.js` (environment: `PORT`, `HOSTNAME`). Static assets are already copied in by the `postbuild` step. `/api/health` answers `{"status":"ok"}` for health checks.

## Design (Subframe)

- Project **SACCO Core** — projectId `366eb3f00057` — https://app.subframe.com/366eb3f00057
- Its theme was imported from `packages/ui/src/styles/globals.css` (36 colour tokens in light and dark, radius 8px, type scale caption/body/heading-1…3/figure). When a token changes in code, change it in Subframe too.
- The pinned design document "SACCO design rules" holds the visual direction, anti-goals and the known gaps (Noto Sans Ethiopic is not uploaded to Subframe; tabular figures and Amharic line height are code-only).

## Shared test fixture

`tests/fixtures/ethiopian-calendar.json` is shared with the C# calendar in Sacco-API (same file in both repositories); change both together.

## CI

The workflow is shipped as `ci/github-ci.yml`. Move it once to `.github/workflows/ci.yml` to turn it on.
