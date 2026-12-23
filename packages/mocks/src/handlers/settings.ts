import { toEthiopian, toGregorian } from "@sacco/lib/calendar";
import { http, HttpResponse } from "msw";
import { MOCK_API_ORIGIN } from "../constants";
import type { Seed } from "../seed";
import { Checks, RATE, etagOf, idempotent, pageOf, readJson, requireIfMatch, route, sortBy, type Ctx } from "../store/http";
import { getOr404, proposeCreate, proposeDelete, proposeStatus, proposeUpdate, type Sandbox } from "../store/sandbox";
import { MockProblem, type BranchInput, type HolidayInput, type ReferenceItemInput, type ReferenceListCode, type Stored, type TenantSettingsInput } from "../store/types";

const API = `${MOCK_API_ORIGIN}/api/v1`;
const segment = (request: Request, fromEnd: number) => new URL(request.url).pathname.split("/").at(-fromEnd)!;
const pending = (sb: Sandbox, id: string | null) => {
  const r = id ? sb.changeRequests.find((c) => c.id === id) : undefined;
  return r ? { changeRequestId: r.id, action: r.action, submittedAt: r.submittedAt, maker: r.maker } : null;
};

// ---------- tenant settings ----------
function checkSettings(body: TenantSettingsInput) {
  const c = new Checks();
  c.pattern("fiscalYearStart", body.fiscalYearStart, /^(0[1-9]|1[0-3])-(0[1-9]|[12][0-9]|30)$/);
  if (!Array.isArray(body.workingDays) || body.workingDays.length === 0) c.add("workingDays", "Choose at least one working day.");
  for (const f of ["statutoryReserveRate", "loanableFundsCapRate"] as const) c.require(f, body[f]).pattern(f, body[f], RATE);
  for (const f of ["withholdingTaxOnInterest", "withholdingTaxOnDividend"] as const) c.pattern(f, body[f], RATE);
  c.done();
}

function settingsHandlers(seed: Seed) {
  const read = (ctx: Ctx) => {
    const s = ctx.sb.settings;
    return HttpResponse.json(
      { ...s.data, profile: ctx.sb.profile, baseCurrency: "ETB", currencyDecimals: 2, pagumeRule: "SKIP_PAGUME", businessDate: seed.businessDate, pendingChange: pending(ctx.sb, s.pendingChangeId) },
      { headers: { ETag: etagOf(s.version) } },
    );
  };
  return [
    http.get(`${API}/tenant-settings`, route(seed, "settings.view", read)),
    http.put(`${API}/tenant-settings`, route(seed, "settings.edit", async (ctx) => {
      const s = ctx.sb.settings;
      requireIfMatch(ctx.request, s.version);
      const body = await readJson<TenantSettingsInput>(ctx.request);
      checkSettings(body);
      const settingsMap = new Map([[s.id, s]]);
      return HttpResponse.json(proposeUpdate(ctx.sb, "TENANT_SETTINGS", settingsMap, s.id, { ...s.data, ...body }, { en: "Organisation settings", am: "የድርጅት ቅንብሮች" }, ctx.actor), { status: 202 });
    })),
  ];
}

// ---------- branches ----------
function checkBranch(body: BranchInput) {
  new Checks()
    .require("code", body.code).pattern("code", body.code, /^[A-Z0-9-]{2,20}$/)
    .require("nameEn", body.nameEn).maxLength("nameEn", body.nameEn, 100)
    .require("nameAm", body.nameAm).maxLength("nameAm", body.nameAm, 100)
    .require("regionId", body.regionId)
    .maxLength("kebele", body.kebele, 20)
    .pattern("phone", body.phone, /^\+?[0-9]{9,13}$/)
    .done();
}

function branchView(sb: Sandbox, r: Stored<BranchInput>, lang: "en" | "am") {
  const managerId = r.data.managerId ?? null;
  return {
    ...r.data,
    id: r.id,
    regionLabel: sb.labelOf("regionId", r.data.regionId, lang) ?? "",
    zoneLabel: r.data.zoneId ? sb.labelOf("zoneId", r.data.zoneId, lang) : null,
    woredaLabel: r.data.woredaId ? sb.labelOf("woredaId", r.data.woredaId, lang) : null,
    manager: managerId ? { id: managerId, name: sb.labelOf("managerId", managerId) ?? "" } : null,
    status: r.status,
    codeInUse: r.codeInUse,
    pendingChange: pending(sb, r.pendingChangeId),
  };
}

function normaliseBranch(body: BranchInput): BranchInput {
  return { code: body.code, nameEn: body.nameEn?.trim(), nameAm: body.nameAm?.trim(), regionId: body.regionId, zoneId: body.zoneId ?? null, woredaId: body.woredaId ?? null, kebele: body.kebele || null, phone: body.phone || null, managerId: body.managerId ?? null };
}

function branchHandlers(seed: Seed) {
  const base = `${API}/branches`;
  return [
    http.get(base, route(seed, "settings.view", (ctx) => {
      const url = new URL(ctx.request.url);
      const search = url.searchParams.get("search")?.toLowerCase().trim();
      const status = url.searchParams.get("status");
      let items = [...ctx.sb.branches.values()];
      if (status) items = items.filter((b) => b.status === status);
      if (search) items = items.filter((b) => [b.data.code, b.data.nameEn, b.data.nameAm].some((v) => v.toLowerCase().includes(search)));
      items = sortBy(items, url.searchParams.get("sort"), { code: (b) => b.data.code, nameEn: (b) => b.data.nameEn }, "code");
      const page = pageOf(items, url);
      return HttpResponse.json({ items: page.items.map((b) => branchView(ctx.sb, b, ctx.lang)), totalCount: page.totalCount });
    })),
    http.post(base, route(seed, "settings.edit", (ctx) => idempotent(ctx, async () => {
      const body = normaliseBranch(await readJson<BranchInput>(ctx.request));
      checkBranch(body);
      if ([...ctx.sb.branches.values()].some((b) => b.data.code === body.code)) throw new MockProblem(409, "BR_CODE_TAKEN", "Another branch already uses this code");
      return HttpResponse.json(proposeCreate(ctx.sb, "BRANCH", ctx.sb.branches, body, { en: body.nameEn, am: body.nameAm }, ctx.actor), { status: 202 });
    }))),
    http.get(`${base}/:id`, route(seed, "settings.view", (ctx) => {
      const r = getOr404(ctx.sb.branches, segment(ctx.request, 1));
      return HttpResponse.json(branchView(ctx.sb, r, ctx.lang), { headers: { ETag: etagOf(r.version) } });
    })),
    http.put(`${base}/:id`, route(seed, "settings.edit", async (ctx) => {
      const r = getOr404(ctx.sb.branches, segment(ctx.request, 1));
      requireIfMatch(ctx.request, r.version);
      const body = normaliseBranch(await readJson<BranchInput>(ctx.request));
      checkBranch(body);
      if (r.codeInUse && body.code !== r.data.code) throw new MockProblem(422, "MD_CODE_LOCKED", "This code is in use and can't change");
      if ([...ctx.sb.branches.values()].some((b) => b.id !== r.id && b.data.code === body.code)) throw new MockProblem(409, "BR_CODE_TAKEN", "Another branch already uses this code");
      return HttpResponse.json(proposeUpdate(ctx.sb, "BRANCH", ctx.sb.branches, r.id, body, { en: body.nameEn, am: body.nameAm }, ctx.actor), { status: 202 });
    })),
    ...(["activate", "deactivate"] as const).map((verb) =>
      http.post(`${base}/:id/${verb}`, route(seed, "settings.edit", (ctx) => idempotent(ctx, () => {
        const r = getOr404(ctx.sb.branches, segment(ctx.request, 2));
        requireIfMatch(ctx.request, r.version);
        return HttpResponse.json(proposeStatus(ctx.sb, "BRANCH", ctx.sb.branches, r.id, verb === "activate" ? "ACTIVE" : "INACTIVE", { en: r.data.nameEn, am: r.data.nameAm }, ctx.actor), { status: 202 });
      }))),
    ),
  ];
}

// ---------- lookups ----------
function lookupHandlers(seed: Seed) {
  const asItems = (ctx: Ctx, places: { id: string; en: string; am: string }[]) => HttpResponse.json(places.map((p) => ({ id: p.id, label: p[ctx.lang] })));
  return [
    http.get(`${API}/lookups/regions`, route(seed, "settings.view", (ctx) => asItems(ctx, ctx.sb.regions))),
    http.get(`${API}/lookups/zones`, route(seed, "settings.view", (ctx) => asItems(ctx, ctx.sb.zones.filter((z) => z.parentId === new URL(ctx.request.url).searchParams.get("regionId"))))),
    http.get(`${API}/lookups/woredas`, route(seed, "settings.view", (ctx) => asItems(ctx, ctx.sb.woredas.filter((w) => w.parentId === new URL(ctx.request.url).searchParams.get("zoneId"))))),
    http.get(`${API}/lookups/staff`, route(seed, "settings.view", (ctx) => {
      const search = new URL(ctx.request.url).searchParams.get("search")?.toLowerCase() ?? "";
      return HttpResponse.json(ctx.sb.people.filter((p) => p.name.toLowerCase().includes(search)).map((p) => ({ id: p.id, label: p.name })));
    })),
  ];
}

// ---------- reference lists ----------
const LISTS: readonly ReferenceListCode[] = ["MEMBER_CATEGORY", "KYC_DOCUMENT_TYPE", "RELATIONSHIP_TYPE", "OCCUPATION", "LOAN_PURPOSE", "COLLATERAL_TYPE", "EXIT_REASON", "REJECTION_REASON", "REVERSAL_REASON", "HOLD_REASON"];

function listOf(request: Request, fromEnd: number): ReferenceListCode {
  const list = segment(request, fromEnd) as ReferenceListCode;
  if (!LISTS.includes(list)) throw new MockProblem(404, "NOT_FOUND", "No such reference list");
  return list;
}

function normaliseItem(list: ReferenceListCode, body: ReferenceItemInput) {
  const c = new Checks()
    .require("code", body.code).pattern("code", body.code, /^[A-Z0-9_-]{2,30}$/)
    .require("nameEn", body.nameEn).maxLength("nameEn", body.nameEn, 100)
    .require("nameAm", body.nameAm).maxLength("nameAm", body.nameAm, 100);
  if (!Number.isInteger(body.sortOrder) || body.sortOrder < 0) c.add("sortOrder", "Whole number, 0 or more");
  c.pattern("defaultHaircutRate", body.defaultHaircutRate, RATE).done();
  const kycFields = body.isMandatory !== undefined || body.hasExpiry !== undefined;
  const collateralField = body.defaultHaircutRate !== undefined && body.defaultHaircutRate !== null;
  if ((kycFields && list !== "KYC_DOCUMENT_TYPE") || (collateralField && list !== "COLLATERAL_TYPE"))
    throw new MockProblem(422, "REF_FIELD_NOT_ALLOWED", "This field doesn't apply to this list");
  const item: ReferenceItemInput & { list: ReferenceListCode } = { list, code: body.code, nameEn: body.nameEn.trim(), nameAm: body.nameAm.trim(), sortOrder: body.sortOrder };
  if (list === "KYC_DOCUMENT_TYPE") Object.assign(item, { isMandatory: !!body.isMandatory, hasExpiry: !!body.hasExpiry });
  if (list === "COLLATERAL_TYPE") item.defaultHaircutRate = body.defaultHaircutRate ?? null;
  return item;
}

function referenceHandlers(seed: Seed) {
  const base = `${API}/reference-lists/:list/items`;
  const itemView = (sb: Sandbox, r: Stored<ReferenceItemInput & { list: ReferenceListCode }>) => {
    const { list, ...data } = r.data;
    void list;
    return { ...data, id: r.id, status: r.status, codeInUse: r.codeInUse, pendingChange: pending(sb, r.pendingChangeId) };
  };
  const itemsOf = (sb: Sandbox, list: ReferenceListCode) => [...sb.referenceItems.values()].filter((r) => r.data.list === list);
  const label = (d: { nameEn: string; nameAm: string }) => ({ en: d.nameEn, am: d.nameAm });
  return [
    http.get(base, route(seed, "settings.view", (ctx) => {
      const url = new URL(ctx.request.url);
      let items = itemsOf(ctx.sb, listOf(ctx.request, 2));
      const status = url.searchParams.get("status");
      if (status) items = items.filter((r) => r.status === status);
      items = sortBy(items, url.searchParams.get("sort"), { sortOrder: (r) => r.data.sortOrder, code: (r) => r.data.code, nameEn: (r) => r.data.nameEn }, "sortOrder");
      const page = pageOf(items, url);
      return HttpResponse.json({ items: page.items.map((r) => itemView(ctx.sb, r)), totalCount: page.totalCount });
    })),
    http.post(base, route(seed, "settings.edit", (ctx) => idempotent(ctx, async () => {
      const list = listOf(ctx.request, 2);
      const item = normaliseItem(list, await readJson<ReferenceItemInput>(ctx.request));
      if (itemsOf(ctx.sb, list).some((r) => r.data.code === item.code)) throw new MockProblem(409, "REF_CODE_TAKEN", "Another item in this list already uses this code");
      return HttpResponse.json(proposeCreate(ctx.sb, "REFERENCE_ITEM", ctx.sb.referenceItems, item, label(item), ctx.actor), { status: 202 });
    }))),
    http.get(`${base}/:id`, route(seed, "settings.view", (ctx) => {
      listOf(ctx.request, 3);
      const r = getOr404(ctx.sb.referenceItems, segment(ctx.request, 1));
      return HttpResponse.json(itemView(ctx.sb, r), { headers: { ETag: etagOf(r.version) } });
    })),
    http.put(`${base}/:id`, route(seed, "settings.edit", async (ctx) => {
      const list = listOf(ctx.request, 3);
      const r = getOr404(ctx.sb.referenceItems, segment(ctx.request, 1));
      requireIfMatch(ctx.request, r.version);
      const item = normaliseItem(list, await readJson<ReferenceItemInput>(ctx.request));
      if (r.codeInUse && item.code !== r.data.code) throw new MockProblem(422, "MD_CODE_LOCKED", "This code is in use and can't change");
      if (itemsOf(ctx.sb, list).some((o) => o.id !== r.id && o.data.code === item.code)) throw new MockProblem(409, "REF_CODE_TAKEN", "Another item in this list already uses this code");
      return HttpResponse.json(proposeUpdate(ctx.sb, "REFERENCE_ITEM", ctx.sb.referenceItems, r.id, item, label(item), ctx.actor), { status: 202 });
    })),
    ...(["activate", "deactivate"] as const).map((verb) =>
      http.post(`${base}/:id/${verb}`, route(seed, "settings.edit", (ctx) => idempotent(ctx, () => {
        listOf(ctx.request, 4);
        const r = getOr404(ctx.sb.referenceItems, segment(ctx.request, 2));
        requireIfMatch(ctx.request, r.version);
        return HttpResponse.json(proposeStatus(ctx.sb, "REFERENCE_ITEM", ctx.sb.referenceItems, r.id, verb === "activate" ? "ACTIVE" : "INACTIVE", label(r.data), ctx.actor), { status: 202 });
      }))),
    ),
  ];
}

// ---------- holidays ----------
const DAY = 86_400_000;

/** Dates of a holiday rule that fall in [from, to]. */
export function occurrences(h: HolidayInput, from: string, to: string): string[] {
  if (h.recurrence === "NONE") return h.date >= from && h.date <= to ? [h.date] : [];
  const fromYear = Number(from.slice(0, 4));
  const toYear = Number(to.slice(0, 4));
  const dates: string[] = [];
  if (h.recurrence === "YEARLY_GREGORIAN") {
    for (let y = fromYear; y <= toYear; y++) dates.push(`${y}${h.date.slice(4)}`);
  } else {
    const { month, day } = toEthiopian(h.date);
    for (let y = toEthiopian(from).year; y <= toEthiopian(to).year; y++) {
      try {
        dates.push(toGregorian({ year: y, month, day }));
      } catch {
        // Pagume 6 exists only in leap years.
      }
    }
  }
  return dates.filter((d) => d >= from && d <= to);
}

function checkHoliday(body: HolidayInput) {
  new Checks()
    .require("date", body.date).pattern("date", body.date, /^\d{4}-\d{2}-\d{2}$/)
    .require("nameEn", body.nameEn).maxLength("nameEn", body.nameEn, 100)
    .require("nameAm", body.nameAm).maxLength("nameAm", body.nameAm, 100)
    .require("recurrence", body.recurrence)
    .done();
}

function holidayHandlers(seed: Seed) {
  const base = `${API}/holidays`;
  const label = (d: HolidayInput) => ({ en: d.nameEn, am: d.nameAm });
  return [
    http.get(base, route(seed, "settings.view", (ctx) => {
      const url = new URL(ctx.request.url);
      const from = url.searchParams.get("from") ?? "";
      const to = url.searchParams.get("to") ?? "";
      if (!/^\d{4}-\d{2}-\d{2}$/.test(from) || !/^\d{4}-\d{2}-\d{2}$/.test(to) || to < from)
        throw new MockProblem(400, "VALIDATION_FAILED", "from and to are required dates", { from: ["Required"], to: ["Required"] });
      if ((Date.parse(to) - Date.parse(from)) / DAY > 400) throw new MockProblem(422, "HOL_RANGE_TOO_LONG", "Choose a period of one year or less");
      const items = [...ctx.sb.holidays.values()].flatMap((h) =>
        occurrences(h.data, from, to).map((date) => ({ ...h.data, date, id: h.id, status: h.status, pendingChange: pending(ctx.sb, h.pendingChangeId) })),
      );
      items.sort((a, b) => a.date.localeCompare(b.date));
      return HttpResponse.json({ items });
    })),
    http.post(base, route(seed, "settings.edit", (ctx) => idempotent(ctx, async () => {
      const body = await readJson<HolidayInput>(ctx.request);
      checkHoliday(body);
      if ([...ctx.sb.holidays.values()].some((h) => occurrences(h.data, body.date, body.date).length > 0))
        throw new MockProblem(409, "HOL_DATE_TAKEN", "There is already a holiday on this date");
      const data: HolidayInput = { date: body.date, nameEn: body.nameEn.trim(), nameAm: body.nameAm.trim(), recurrence: body.recurrence };
      return HttpResponse.json(proposeCreate(ctx.sb, "HOLIDAY", ctx.sb.holidays, data, label(data), ctx.actor), { status: 202 });
    }))),
    http.get(`${base}/:id`, route(seed, "settings.view", (ctx) => {
      const r = getOr404(ctx.sb.holidays, segment(ctx.request, 1));
      return HttpResponse.json({ ...r.data, id: r.id, status: r.status, pendingChange: pending(ctx.sb, r.pendingChangeId) }, { headers: { ETag: etagOf(r.version) } });
    })),
    http.put(`${base}/:id`, route(seed, "settings.edit", async (ctx) => {
      const r = getOr404(ctx.sb.holidays, segment(ctx.request, 1));
      requireIfMatch(ctx.request, r.version);
      const body = await readJson<HolidayInput>(ctx.request);
      checkHoliday(body);
      const data: HolidayInput = { date: body.date, nameEn: body.nameEn.trim(), nameAm: body.nameAm.trim(), recurrence: body.recurrence };
      return HttpResponse.json(proposeUpdate(ctx.sb, "HOLIDAY", ctx.sb.holidays, r.id, data, label(data), ctx.actor), { status: 202 });
    })),
    http.delete(`${base}/:id`, route(seed, "settings.edit", (ctx) => {
      const r = getOr404(ctx.sb.holidays, segment(ctx.request, 1));
      requireIfMatch(ctx.request, r.version);
      return HttpResponse.json(proposeDelete(ctx.sb, "HOLIDAY", ctx.sb.holidays, r.id, label(r.data), ctx.actor), { status: 202 });
    })),
  ];
}

export function settingsAreaHandlers(seed: Seed) {
  return [...settingsHandlers(seed), ...branchHandlers(seed), ...lookupHandlers(seed), ...referenceHandlers(seed), ...holidayHandlers(seed)];
}
