# Module 1a handover — approvals and organisation settings

Date: 2026-12-23. Branch: `module-1a-approvals-and-settings` (from `module-0-design-system-and-shell`). Plan: `docs/superpowers/plans/2026-12-23-module-1a-approvals-and-organisation-settings.md`.

Checks at handover: 865 unit tests, 79 Playwright tests (axe in English and Amharic, phone widths), lint, typecheck, both builds, Storybook, production bundle free of sample data. A fresh whole-branch review found 0 critical and 6 important issues; all six (plus one re-graded minor) are fixed with tests.

## Waiting for the owner

1. **What "Return for correction" should do.** docs/02 §1.1 says a returned change goes back to the maker as an editable draft. This slice treats Return like Reject with a reason: the proposal is discarded, and the maker re-enters it. Changing that needs drafts and a "correct and resubmit" flow in the API contract.
2. **Approval of the Module 1a designs** in Subframe (canvases Approvals, Settings, Maker-checker components).
3. **Review of the Amharic wording** in `docs/17-amharic-terminology.md` (420 entries, all draft). The screenshots are in "Module 1a screens.pdf".
4. Whether to merge the branch, open a pull request, or keep it as it is.

## Fixes from the final review

- idempotency key kept after an error answer — query.test "uses a new Idempotency-Key after the API answered with an error, and keeps it after a network failure" RED→GREEN; handlers.test "a replayed Idempotency-Key returns the stored error answer too" RED→GREEN; e2e "a branch code already in use can be corrected and sent again" (mutation: key kept → FAIL, restored → PASS); suite 865/865, e2e 79/79
- silent network failure on submit — query.test "a network failure becomes a NETWORK_ERROR problem the screen can show" RED→GREEN; submission-notice.test; forms put only field errors on the form, dialogs render root errors; suite 865/865
- phones could not reach Approvals — shell.test "the phone menu links to Approvals with the waiting count" RED→GREEN; e2e "on a phone the menu leads to the approvals inbox"; suite 865/865, e2e 79/79
- unchanged edit creating an empty change request — organisation-form.test "keeps Submit disabled until something changes" RED→GREEN; handlers.test "an update that changes nothing answers 422 MD_NO_CHANGES and locks nothing" RED→GREEN; contract 422 MD_NO_CHANGES on settings/branch/reference/holiday PUTs; suite 865/865
- unreadable optional rate sent as "not applied" — composites.test "tells the form when the text on screen can't be read…" RED→GREEN; organisation-form.test "does not send unreadable text in an optional rate as 'not applied'" RED→GREEN; same guard on the collateral default haircut; suite 865/865
- (re-graded Minor 8 → Important: breaks Review Focus #1 when a Reload fails offline) failed refetch wiping the form — query.test "QueryBoundary keeps the data on screen when a later refetch fails" RED→GREEN; suite 865/865

## Decisions made during the work (rulings)

Each line: what was decided, why, and what it costs if it is wrong. In the order they were made.

- Pre-flight: Ruling: T7 checks the request shows Approved and the approvals count drops; the "Gerji Active in the branch list" check moves to T9 — the branches page doesn't exist at T7 — cost if wrong: none, the same behaviour is tested one task later.
- Pre-flight: Ruling: Task 2's design gate — the owner said "continue all approved now" before the 1a designs existed; designs are made and sent, and Tasks 6–11 continue without waiting; requested design changes become follow-up work — the owner asked for continuous progress — cost if wrong: rework of screens the owner wants changed.
- Pre-flight: Ruling: "all approved" covers the Module 0 designs and the Module 1a plan, not the 190 Amharic terms; docs/17 entries stay draft until the owner has read them — approving words unseen would hide real review — cost if wrong: one more ask for the word review.
- Task 1: Ruling: the Module 1a words also go into both message files now (from one source, terms_1a.py), not only docs/17 — one source keeps docs/17 and the app in step; unused keys are harmless — cost if wrong: none.
- Task 1: Ruling: the word-list checker now reads keys with digits and camel-case first parts (it silently skipped them before; 193 entries counted instead of 181) — cost if wrong: none, workspace tool only.
- Task 1: Ruling: copies to D:\Personal\SACCO happen every few tasks (after Tasks 3, 6, 9, 12) instead of after each one — each copy needs a staging round-trip — cost if wrong: the PC lags a few tasks if this session is lost.
- Task 2: Ruling: maker-checker pieces are drawn on one sheet page, not as Subframe components — code owns the components (as Module 0's "SACCO sheet" did) — cost if wrong: none for code; Subframe reuse is by copy.
- Task 2: Ruling: Amharic variants made for the change request (phone) and the branch form; the inbox and organisation page are English only — those two Amharic views show the same layouts' wrapping risks — cost if wrong: Amharic wrapping on the inbox is first seen in app screenshots (Task 12).
- Task 3: Ruling: the full branch schema is BranchRecord (the session already has a short Branch schema) — renaming the session's would break Module 0 — cost if wrong: one schema name.
- Task 3: Ruling: holidays answer { items } (HolidayList) and decisions take DecisionInput { comment? } — the plan named the shapes, not the schema names — cost if wrong: none.
- Task 3: Ruling: the contract is generated by build_contract_1a.py (workspace) so every write path gets the same 202/If-Match/Idempotency rules; the committed spec is the artifact — cost if wrong: none.
- Task 4: Ruling: each dev role is now its own sample person (two names added; staffFor by role position) — the old length-based pick made MANAGER and AUDITOR the same person, which breaks "maker ≠ checker" — cost if wrong: none; fixes Module 0 deferred minor "seed identity clash".
- Task 4: Ruling: the maker check runs before the permission check, so a maker forcing an approval gets 422 APR_SELF_APPROVAL (more useful than 403) — cost if wrong: one status code.
- Task 4: Ruling: submitting a change does not bump the record's version (approval or rejection does), so a second edit with the same ETag gets 409 MD_CHANGE_PENDING rather than 412 — cost if wrong: none.
- Task 4: Ruling: collateral haircut defaults are seeded empty (docs/02 gives no numbers); sample Eid dates are labelled "(sample date)" — cost if wrong: none.
- Task 4: Ruling: contract.test.ts gets a file-level no-explicit-any exception (it walks the untyped OpenAPI JSON) — found by lint after Task 3 — cost if wrong: none.
- Task 5: Ruling: QueryBoundary lives in apps/staff/components (it needs the app's messages); the plan named the component, not its folder — cost if wrong: a move.
- Task 5: Ruling: the browser client now sends Accept-Language = the page's language, so region and staff names come back in Amharic on Amharic pages — fixes the Module 0 deferred minor "Accept-Language not aligned with the route locale" for client calls — cost if wrong: none.
- Task 5: Ruling: added common.errorCode ("Error code" / "የስህተት ኮድ") to docs/17 for the load-error alert — cost if wrong: one word.
- Task 6: Ruling: rates in change tables show two decimals ("15.00%"), as the approved approval pattern does, not "15%" as the plan's test example wrote — cost if wrong: one format call.
- Task 6: Ruling: an empty value shows the "None" word (change.none), as the plan's Interfaces and the designs say; the plan's test comment "—" is overruled — cost if wrong: one word.
- Task 6: Ruling: WEEKDAY_NAMES_LONG added to the calendar library (English full names; Amharic names are already full) for settings and history — cost if wrong: none.
- Task 6: Ruling: PendingChangeBanner takes title/text/action (the app supplies the localized date and link) rather than submittedAt/makerName/href — keeps date formatting in the app — cost if wrong: none.
- Task 7: Ruling: sample data stored each change request's record name in the submitter's language only — names are now kept in both languages and answered in the reader's (Accept-Language), and referenced values (region, zone, manager) are relabelled at read; the contract says labels come in the request language and docs/02 §1.5 makes names bilingual — cost if wrong: none for the real API, which must do the same.
- Task 7: Ruling: axe flagged the top-bar approvals link (aria-label hid the visible word) — the link's name now starts with the visible "Approvals", the count stays aria-hidden and an sr-only phrase says how many wait (WCAG 2.5.3) — cost if wrong: screen readers hear "Approvals 3 approvals waiting for you", slightly repetitive.
- Task 7: Ruling: axe flagged inactive tab text (text-foreground/60 on muted) for contrast — the shadcn tabs primitive now uses text-muted-foreground (≈5.3:1) — cost if wrong: a local edit to a CLI-added file; re-adding tabs with the CLI would undo it.
- Task 7: Ruling: the inbox lists oldest first by default, as in the approved design (first in, first decided); the Submitted column is sortable — cost if wrong: one default to flip.
- Task 7: Ruling: change request title is the record name with "type · change" below, not the design's "New branch: Gerji" (that needs one term per type and change pair); the design's submitter role and the reference-list name in the inbox subtitle are not in the contract (PersonRef has no role, summaries carry no list code) and are left out; "Open the record" is added because the plan requires a link to the record — cost if wrong: small layout changes when the contract grows.
- Task 7: Ruling: every decision outcome closes the dialog and shows a page message (saved / already decided / problem), then refreshes the page so the top-bar count updates; a 409 also refetches the request — cost if wrong: a failed decision needs reopening the dialog, the typed reason is lost.
- Task 7: Ruling: e2e "Returned" checks the full label "Returned for changes"; two extra e2e tests (role switch in the same browser, no permission for a Teller) — cost if wrong: none.
- Task 7: Ruling: new draft terms approvals.emptyAll, approvals.description, approvals.count, common.breadcrumb (docs/17 now 415 entries, 0 problems) — cost if wrong: the owner's word-list review covers them.
- Task 8: Ruling: the history of organisation settings uses the tenant id as entityId (TenantSettings has no id of its own; there is one settings record per tenant, and the sample data keys it so) — cost if wrong: the real API must key TENANT_SETTINGS audit by tenant id, or the contract adds an id.
- Task 8: Ruling: axe flagged the success badge (4.03:1 on its tint); success and danger badge text is now a step darker in light mode (dark mode unchanged) — cost if wrong: a slightly darker green/red than the Subframe theme's token.
- Task 8: Ruling: Base UI's Select.Icon put a "▼" text node inside the chevron svg (visible to textContent, not on screen); the shadcn select trigger now passes children={null} — cost if wrong: a local edit to a CLI-added file.
- Task 8: Ruling: after a successful submit the form resets to the values in force (reset() in react-hook-form 7.94 applies the form's keepDirtyValues, so it is turned off for that reset); covered by a component test and an e2e assertion — cost if wrong: none.
- Task 8: Ruling: the profile shows all TenantProfile fields (address, phone, email too) and currency and decimals as two facts, where the design showed six facts — the terms existed and the plan says the profile shows read-only — cost if wrong: a slightly longer card.
- Task 8: Ruling: the shell test "modules not open yet" now signs in as Teller, because Settings is open since this task and the Manager holds settings.view — cost if wrong: none.
- Task 8: Ruling: extra e2e test for phone fit and axe on the settings index and organisation page in en and am — cost if wrong: none.
- Task 9: Ruling: a branch that is still a pending create (status PENDING_APPROVAL, e.g. Gerji) shows no Activate/Deactivate at all (there is nothing approved to switch); the "disabled while pending" check runs on Merkato after a deactivation is submitted — the brief's test named Deactivate disabled on a pending branch — cost if wrong: one button shown disabled instead of hidden.
- Task 9: Ruling: the manager field is a select over the staff lookup's first answer (no search box), since sample SACCOs have few staff — cost if wrong: switch to a Combobox with server search when staff lists grow.
- Task 9: Ruling: after a new branch is sent, the form stays on screen, locked, with the success notice (the API returns only the change request, not the new branch's page) — cost if wrong: a redirect to the list instead.
- Task 9: Ruling: the phone rule text ("Enter 9 to 13 digits…") is shown as the phone hint, as in the design, and again as the error — cost if wrong: duplicated words on error.
- Task 9: Ruling: two e2e fixes — wait for the edit URL before reading the branch id; the Gerji-Active check moved here from Task 7 per the pre-flight ruling, plus extra tests for deactivation and axe on list, new and record pages — cost if wrong: none.
- Task 9: Ruling: new draft terms branches.count and branches.name (docs/17 now 417 entries, 0 problems).
- Task 10: Ruling: the add/edit form is a Dialog as the plan says, not the side panel drawn in the Subframe design; the KYC flags are checkboxes in the form (the design showed them as text) — cost if wrong: re-housing the same form in a panel.
- Task 10: Ruling: list URLs use a lower-case slug of the code (/settings/reference-lists/kyc-document-type); /settings/reference-lists redirects to member-category — cost if wrong: renaming a route segment.
- Task 10: Ruling: rows get an Actions column (Edit, Activate/Deactivate) with the item code as screen-reader text; a row with a waiting change shows a second "Pending" badge beside its status, and its actions are disabled — cost if wrong: layout only.
- Task 10: Ruling: Activate/Deactivate reads the item first for its ETag (the list carries none) and sends If-Match + Idempotency-Key — cost if wrong: one extra GET per status change.
- Task 10: Ruling: the DataTable scroll box is now position: relative (Module 0 primitive) — sr-only text inside cells escaped the scroll box and made phone pages scroll sideways; unit test RED→GREEN — cost if wrong: none known.
- Task 10: Ruling: "an unknown list shows the not-found page" passed before the feature (the catch-all route already 404s); it stays as the guard for the [list] route's own notFound() — cost if wrong: none.
- Task 10: Ruling: deactivation e2e tests wait for the confirmation dialog to close before checking buttons (it raced under full-suite load) — cost if wrong: none.
- Task 10: Ruling: new draft term references.actions (docs/17 now 418 entries, 0 problems).
- Task 11: Ruling: the Task 3 contract had PUT/DELETE /holidays/{id} with If-Match but no way to read a holiday's ETag (no single GET, no ETag in the list); added GET /api/v1/holidays/{id} (the stored holiday, base date, with ETag) to the contract builder, regenerated the types and answered it in the sample data; a new contract test checks that every If-Match write has a read returning an ETag (RED on the two holiday writes, then GREEN) — cost if wrong: the backend must implement one more read, which matches branches and reference items.
- Task 11: Ruling: the year switcher keeps its year in the URL as ?year=e2019 / ?year=g2027, so switching calendars falls back to the current year of the new calendar instead of reading 2019 as a Gregorian year; the default is the business date's year — cost if wrong: a URL format change.
- Task 11: Ruling: working days in the rule note are listed by name ("Monday, Tuesday, …"), not summarised as a range ("Monday to Saturday" in the design) — no logic in the UI beyond naming — cost if wrong: wording only.
- Task 11: Ruling: the table adds an Actions column (Edit, Remove) not drawn in the design; a holiday with a waiting change shows a Pending badge and its actions are disabled — cost if wrong: layout only.
- Task 11: Ruling: EthDatePicker (Module 0) gains a labels prop passed to its calendar (Amharic pages had English arrow and select names; unit test RED→GREEN) and its popup gets isolate z-50 like the shadcn popover (it opened under the dialog; caught by the add-holiday e2e) — cost if wrong: none known.
- Task 11: Ruling: the Name and Status column headings reuse branches.name and changeFields.BRANCH.status (same words) instead of new keys — cost if wrong: a key to split if the wording ever differs.
- Final: Ruling: "Return for correction" stays a decision that discards the proposal with a reason (like Reject, but labelled as a request to correct) — docs/02 §1.1 says a returned change goes back to the maker as an editable draft, which needs drafts, a stored proposal and a "correct and resubmit" flow in the contract; that is a product decision for the owner before Module 1b reuses maker-checker — cost if wrong: a maker re-enters a returned change by hand (the proposed values stay visible on the request page).
- Final: Ruling: reference lists and holidays are edited with settings.edit (Tenant Admin), not masterdata.edit (Master Data Officer) — docs/01 §2 is ambiguous; the plan chose organisation settings; product master data in Module 3 uses masterdata.edit — cost if wrong: a permission code swap on four screens and their API routes.
- Final: Ruling: regions, zones and woredas are a platform-maintained lookup in this slice; tenant-added places (docs/02 §4) are not in the plan or roadmap — cost if wrong: a later slice adds a place editor.
- Final: Ruling: "number formats" (FR-TEN-003) is not in docs/02 §2 or the contract and is left out; to confirm with the owner — cost if wrong: one more organisation field.
- Final: Ruling: saving a draft before submitting (docs/02 §1.1) is not in this slice; changes go straight to approval — tied to the Return question above — cost if wrong: a draft state in a later slice.
- Final: Ruling: the fiscal-year start keeps Pagume days 1–6 as the plan says (Pagume 6 exists only in leap years; the API must handle a start that doesn't exist in a year) — cost if wrong: limit Pagume to 1–5.
- Final: Ruling: after a stale Reload the form does not mark which fields the other user changed; the approver sees the full diff — cost if wrong: a highlight in a later polish pass.
- Final: Ruling: visual match with Subframe and Amharic wording are the owner's review; screenshots sent as "Module 1a screens.pdf" — cost if wrong: follow-up design changes.
- Final: Ruling: Genna as a yearly Gregorian holiday (7 Jan) is sample data only, as the plan specified — cost if wrong: none for real tenants.
- Final: Ruling: this plan's workspace (.superpowers/sdd/2026-12-23-module-1a-…) is kept, not deleted — it holds the only copies of build_contract_1a.py, terms_1a.py, apply_terms.py and check-terminology.mjs (deferred minor on generators) — cost if wrong: a git-ignored folder stays on disk.

## Deferred minor findings

- Task 7: minor (deferred): in sample-data dev mode, a hot reload of the staff dev server drops the sample-data interception (fetch to sacco-mock.local fails until restart); pre-existing since Module 0, builds and tests unaffected; likely fix is routing server fetches through msw getResponse.
- Task 7: minor (deferred): people's names (submitter, decider) come as one PersonRef.name and show in Latin script on Amharic pages; the contract has no Amharic name for people.
- Final: minor (deferred): status changes and removals read the record just before writing, so If-Match guards little and the verb can come from a stale list (reference-lists.tsx, holidays.tsx; reviewer disagrees with Task 10 ruling) — compare the fresh status with the row's, or put ETags in the lists.
- Final: minor (deferred): no refetch on 409 MD_CHANGE_PENDING; the form stays enabled with no banner until a reload (branch-form, organisation-form, branch-record).
- Final: minor (deferred): BR_CODE_TAKEN / REF_CODE_TAKEN / HOL_DATE_TAKEN show as a page alert, not on their field.
- Final: minor (deferred): a failed decision (not 409) closes the dialog and loses the typed reason (change-request-view; reviewer disagrees with Task 7 ruling) — rethrow except APR_ALREADY_DECIDED.
- Final: minor (deferred): decision Idempotency-Key is new on every attempt; a lost response then a retry reads "someone else decided"; a 412 on a decision shows raw PRECONDITION_FAILED.
- Final: minor (deferred): rates in the change diff are rounded to 2 decimals (format-change.ts; reviewer disagrees with Task 6 ruling) — show full precision trimmed.
- Final: minor (deferred): "Open the record" for a reference item goes to Member categories; for a holiday to the current year — add the list code / record path to the change request contract.
- Final: minor (deferred): History is not refreshed after a submit or decision within 30 s; the sheet says "No changes recorded yet." when loading failed.
- Final: minor (deferred): accessibility — required fields lack aria-required; date and fiscal-year errors are not linked to their controls; EthDatePicker has no disabled prop (a locked holiday's date stays editable).
- Final: minor (deferred): success/danger badge colours are raw oklch() values (reviewer disagrees with Task 8 ruling) — add text tokens in globals.css.
- Final: minor (deferred): changing region clears zone/woreda without marking them dirty, so after a stale Reload the old zone can return under the new region.
- Final: minor (deferred): submit has no re-entry guard beyond the disabled button; the sample data races two concurrent requests with one key.
- Final: minor (deferred): sample-data/contract gaps — holiday PUT never checks HOL_DATE_TAKEN; the 500-character reason limit is not enforced; fiscalYearStart accepts 13-30; a yearly Gregorian 29 Feb gives invalid dates; decision paths don't declare 428; If-Match required:true can make frameworks answer 400; /audit entityId doesn't say settings use the tenant id.
- Final: minor (deferred): the contract and word-list generators (build_contract_1a.py, terms_1a.py, apply_terms.py) live only in the git-ignored workspace (reviewer disagrees with Task 1/3 rulings) — commit them under scripts/ or treat the JSON and docs/17 as hand-edited from now on.
- Final: minor (deferred): plan-level for the owner — read screens are client components (skeleton, then fetch) where spec §5 / docs/14 §7 say server components for reads; spec §7.2's sticky action bar is missing on the long organisation form.
