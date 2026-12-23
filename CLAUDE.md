# CLAUDE.md — Sacco-UI (staff back office and member portal)

Instructions for Claude working in this repository. Read this first in every session.

## What this is

The frontend of a **multi-tenant core system for Savings and Credit Cooperatives (SACCOs) in Ethiopia**: the staff back office (`apps/staff`) and the member portal (`apps/portal`). The backend, database and product documentation live in **[Sacco-API](https://github.com/henask12/Sacco-API)**.

## Source of truth

The requirements are in Sacco-API `docs/` (01 requirements, 02 master data, 03 business rules, 12 member portal, 13 API design, 15 IAM, …). Read the relevant doc before changing behaviour; if code and docs disagree, stop and ask. Do not invent features, figures or business rules.

Frontend docs in this repository:

| Doc | Use it for |
|---|---|
| `docs/14-frontend.md` | Apps, design system, shared components, page patterns, states |
| `docs/17-amharic-terminology.md` | The only Amharic wording screens may use; new terms go in as `draft` |
| `docs/superpowers/specs/` | The approved frontend implementation design |
| `docs/superpowers/plans/`, `handovers/` | Module plans, their decisions and deferred findings |
| `packages/api-client/specs/*.json` | Binding API contracts; the screens use only these endpoints |

## Rules

1. **API-first.** All business logic, validation, authorization and calculations live in the .NET API. The apps are thin BFFs: auth, proxy, rendering. No business calculation in TypeScript.
2. **Money and rates are strings.** Never `number` for money or rates; use `@sacco/lib/money` (decimal.js). Rates are fraction strings (`"0.150000"`).
3. **Identity from the session only.** Never send tenant or member identity from the client.
4. **Maker-checker.** Settings writes answer `202` with a change request; updates send `If-Match`, creating POSTs an `Idempotency-Key`; screens branch on the ProblemDetails `code`, never on text.
5. **Both languages and both calendars** on every screen, at phone, tablet and desktop widths; empty, loading, error, no-permission and pending states; keyboard and screen-reader basics (axe clean).
6. **Sample data** only in `packages/mocks` and only with `NEXT_PUBLIC_API_MODE=mock`; it never ships in a production build (`scripts/check-no-sample-data.mjs`).
7. **Primitives** are shadcn components added with the CLI in `packages/ui` (`pnpm dlx shadcn@latest add <name>`); visual direction: deep green, warm neutrals, no gradients, emojis, marketing copy or decorative charts.
8. **Designs** are made in Subframe (project "SACCO Core", `366eb3f00057`) before screens are built.
9. **No Docker.** Never commit secrets or real member data.

## Branching

`main` is always releasable. Each feature: `git switch -c feature/<short-name>` from `main`; tests and review green; `git merge --no-ff` into `main`; delete the branch.

## Skills

Project skill: `claude-skills/nextjs-frontend` (copy to `.claude/skills/`). External: `frontend-design` and `shadcn`. If they conflict: this file and project skills first, then `shadcn`, then `frontend-design`.

## Commands

```bash
pnpm install
NEXT_PUBLIC_API_MODE=mock pnpm --filter @sacco/staff dev   # staff app on sample data
pnpm lint && pnpm typecheck && pnpm test && pnpm build
node scripts/check-no-sample-data.mjs apps/staff/.next
pnpm --filter @sacco/ui build-storybook
PW_CHANNEL=chrome pnpm exec playwright test                # or pnpm e2e
pnpm generate:api                                          # after a contract change
```

The shared fixture `tests/fixtures/ethiopian-calendar.json` must stay identical to the one in Sacco-API.
