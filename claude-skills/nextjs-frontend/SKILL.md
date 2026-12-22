---
name: nextjs-frontend
description: Conventions for the web/ frontend monorepo of this project — Next.js (App Router) staff app and member portal, Tailwind CSS v4 and shadcn/ui in a shared packages/ui, Vite tooling (Vitest, Storybook), BFF auth with OIDC, generated API clients, TanStack Query and Table, schema-driven product forms, money and Ethiopian date components, English/Amharic i18n, permissions and low-bandwidth performance. Use for any UI work.
---

# Frontend conventions

Design: `docs/14-frontend.md`, portal: `docs/12-member-portal.md`, API rules: `docs/13-api-design.md`. The frontend has **no business logic**: it displays, collects input and calls the API.

Also use, when installed: **`shadcn`** (official skill — component usage, CLI, composition and styling rules) and **`frontend-design`** (Anthropic official — visual direction). If they conflict with this file, this file wins.

## Layout

```
web/apps/staff           Next.js back office
web/apps/portal          Next.js member portal (mobile-first PWA, Member API only)
web/packages/ui          shadcn components (src/components/ui) + SACCO composites (src/components/sacco)
web/packages/lib         money, Ethiopian calendar, formatters, permissions (pure TS)
web/packages/api-client  generated from OpenAPI — never edit
web/packages/config      tsconfig, eslint, Tailwind preset
```

- `packages/ui` and `packages/lib` must **not** import `next/*` (they must also run in Vite: Vitest, Storybook, any future Vite app). Keep `next/link`, `next/image` and router code in the apps.
- Add shadcn components with the CLI inside `packages/ui` (`pnpm dlx shadcn@latest add <name>`), never by copying from the web. Check what is already installed first.
- Shared composites go in `packages/ui/src/components/sacco`, each with a Storybook story (en + am) and a Vitest test.

## Styling (Tailwind v4 + shadcn)

- Theme tokens live only in `packages/ui/src/styles/globals.css` (`@theme`, OKLCH). Use semantic classes (`bg-primary`, `text-muted-foreground`, `border-border`); never raw palette colours (`bg-blue-500`) or hex values.
- Tenant branding overrides `--primary` (and related tokens) at the layout root from tenant settings — no per-tenant CSS files.
- Primitive library is **Base UI**: custom triggers use the `render` prop (not `asChild`); check `pnpm dlx shadcn@latest info` before relying on a component's API.
- Use component variants before custom classes; `className` for layout only; `cn()` for conditional classes; `flex gap-*` instead of `space-*`; `size-*` for equal width and height.
- Forms use shadcn `Field` / `FieldGroup`; validation state via `data-invalid` + `aria-invalid`.
- Dialogs and Sheets always have titles; icons as components; toasts via Sonner.
- Light and dark themes must both work. WCAG 2.2 AA: keyboard, focus, labels, contrast.

## Auth and API calls

- Login with our own IAM (`docs/15-iam.md §6.2`): the app server sends a PAR, redirects to the IAM login page (Authorization Code + PKCE), and `/api/auth/callback` exchanges the code using `private_key_jwt` and a DPoP proof. Tokens and the DPoP private key stay on the server; the browser holds only an httpOnly, Secure, SameSite session cookie.
- Client components call `/api/proxy/...`; the proxy adds the token and a fresh DPoP proof, refreshes the token and forwards. Handle the step-up challenge by sending the user back to the IAM. Server components call the API directly with the session token.
- Use the generated clients only (`pnpm generate:api` after API changes). The staff app uses the `staff` and `platform` clients; the portal uses the `member` client only.
- Never send `tenantId` or (in the portal) `memberId`.
- Money-moving mutations send an `Idempotency-Key` (`crypto.randomUUID()` per submission, reused on retry).

## Data, tables and forms

- TanStack Query; keys start with the module (`['savings', accountId, 'transactions', params]`); invalidate precisely.
- Staff tables: `DataTable` (TanStack Table) with server-side paging, sorting and filters. Portal feeds: cursor-based infinite lists.
- Forms: React Hook Form + Zod; show API ProblemDetails `errors` on fields and the `code` message in an `Alert`.
- **Product settings and custom fields use `SchemaForm`**, driven by the API's JSON Schema — never hand-code a form for a product part. Conditions use `ConditionBuilder`. Draft products show `ProductSimulator` results before submit.

## Money and dates

- Amounts are strings; arithmetic only with `decimal.js` via `packages/lib/money`. Use `MoneyInput`, `MoneyText`, `RateInput` from `packages/ui`.
- API dates are Gregorian ISO. Display with `DateText` in the user's calendar; input with `EthDatePicker` (Ethiopian 13-month and Gregorian modes). The shadcn `Calendar` is Gregorian only — do not use it for Ethiopian input.
- Calendar conversion only through `packages/lib/calendar` (tested against the same date table as the backend).

## i18n

- next-intl with `en` and `am`; no hard-coded user-visible strings; keys by module.
- Bilingual data (`nameEn`, `nameAm`) shown by locale with English fallback.
- Noto Sans Ethiopic self-hosted; check every new screen in Amharic (string length, line height, truncation).
- Member names: given + father + grandfather; search accepts all three.

## Portal specifics

- Mobile-first, single column, touch targets ≥ 44 px, usable on slow 3G; PWA manifest and offline page (no offline transactions).
- View-only in Release 1; every screen maps to a Member API endpoint (list them in the PR).
- Respect the privacy rules: guarantor views show only guarantee-related loan information.
- The SACCO comes from the subdomain only for branding and the login hint; after login, only from the token.
- No SMS in Release 1: login and reset flows use branch activation codes, password/PIN, optional TOTP and email.

## Permissions and UX (staff app)

- `usePermissions()` hides or disables actions the user cannot perform; the API still enforces.
- Show maker-checker state (`ApprovalStatus`) and who made and who approved; `AuditHistory` sheet on key records; `EligibilityChecklist` from API results.

## Performance

- Server components for read pages; small client islands; no heavy libraries in the portal bundle; import only the components used.
- Skeletons (shadcn `Skeleton`) while loading; `Empty` for empty states; retry on network errors using idempotency keys.

## Quality gates

- TypeScript strict, ESLint, no `any` in feature code.
- Vitest + Testing Library for `packages/lib` and `packages/ui`; Storybook stories for shared components; Playwright for key flows (staff: login, deposit, loan application, approval, product creation via `SchemaForm`; portal: login with OTP, balances, statement download).
- `pnpm lint`, `pnpm test` and `pnpm build` must pass before finishing.
