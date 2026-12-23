import { http, HttpResponse } from "msw";
import { MOCK_API_ORIGIN } from "../constants";
import type { Seed } from "../seed";
import { canDecide, decide } from "../store/change-requests";
import { etagOf, idempotent, pageOf, readJson, requireIfMatch, route, sortBy, type Ctx } from "../store/http";
import { MockProblem, type FieldChange, type StoredChangeRequest } from "../store/types";

/** Labels of referenced values (region, manager…) in the reader's language; the stored label if the value is gone. */
const relabel = (changes: FieldChange[], ctx: Ctx): FieldChange[] =>
  changes.map((c) =>
    c.type !== "REFERENCE"
      ? c
      : {
          ...c,
          beforeLabel: c.before === null ? null : (ctx.sb.labelOf(c.field, c.before, ctx.lang) ?? c.beforeLabel ?? null),
          afterLabel: c.after === null ? null : (ctx.sb.labelOf(c.field, c.after, ctx.lang) ?? c.afterLabel ?? null),
        },
  );

const view = (request: StoredChangeRequest, ctx: Ctx) => {
  const { version, apply, discard, entityLabel, ...rest } = request;
  void [version, apply, discard, entityLabel];
  return { ...rest, changes: relabel(request.changes, ctx), entityLabel: request.entityLabel[ctx.lang], canDecide: canDecide(request, ctx.actor) };
};
const summary = (request: StoredChangeRequest, ctx: Ctx) => {
  const { changes, makerComment, checker, decidedAt, decisionComment, ...rest } = view(request, ctx);
  void [changes, makerComment, checker, decidedAt, decisionComment];
  return rest;
};

export function approvalHandlers(seed: Seed) {
  const base = `${MOCK_API_ORIGIN}/api/v1/approvals`;
  return [
    http.get(base, route(seed, "approvals.view", (ctx) => {
      const url = new URL(ctx.request.url);
      const v = url.searchParams.get("view") ?? "ALL";
      const status = url.searchParams.get("status");
      const entityType = url.searchParams.get("entityType");
      let items = ctx.sb.changeRequests.filter((r) =>
        v === "TO_DECIDE" ? canDecide(r, ctx.actor) : v === "MINE" ? r.maker.id === ctx.actor.person.id : true,
      );
      if (status && v !== "TO_DECIDE") items = items.filter((r) => r.status === status);
      if (entityType) items = items.filter((r) => r.entityType === entityType);
      items = sortBy(items, url.searchParams.get("sort"), { submittedAt: (r) => r.submittedAt }, "-submittedAt");
      const page = pageOf(items, url);
      return HttpResponse.json({ items: page.items.map((r) => summary(r, ctx)), totalCount: page.totalCount });
    })),
    http.get(`${base}/:id`, route(seed, "approvals.view", (ctx) => {
      const id = new URL(ctx.request.url).pathname.split("/").pop()!;
      const request = ctx.sb.changeRequests.find((r) => r.id === id);
      if (!request) throw new MockProblem(404, "NOT_FOUND", "No such change request");
      return HttpResponse.json(view(request, ctx), { headers: { ETag: etagOf(request.version) } });
    })),
    ...(["approve", "reject", "return"] as const).map((action) =>
      http.post(`${base}/:id/${action}`, route(seed, null, (ctx) =>
        idempotent(ctx, async () => {
          const id = new URL(ctx.request.url).pathname.split("/").at(-2)!;
          const request = ctx.sb.changeRequests.find((r) => r.id === id);
          if (!request) throw new MockProblem(404, "NOT_FOUND", "No such change request");
          if (request.status === "PENDING") requireIfMatch(ctx.request, request.version);
          const body = await readJson<{ comment?: string }>(ctx.request);
          const decided = decide(ctx.sb, id, action === "approve" ? "APPROVE" : action === "reject" ? "REJECT" : "RETURN", ctx.actor, body.comment);
          return HttpResponse.json(view(decided, ctx));
        }),
      )),
    ),
  ];
}

export function auditHandler(seed: Seed) {
  return http.get(`${MOCK_API_ORIGIN}/api/v1/audit`, route(seed, "audit.view", (ctx) => {
    const url = new URL(ctx.request.url);
    const entityType = url.searchParams.get("entityType");
    const entityId = url.searchParams.get("entityId");
    const limit = Math.min(100, Math.max(1, Number(url.searchParams.get("limit") ?? 50) || 50));
    const start = Number(url.searchParams.get("cursor") ?? 0) || 0;
    const all = ctx.sb.audit.filter((a) => a.entityType === entityType && a.entityId === entityId).map((a) => ({ ...a.entry, changes: relabel(a.entry.changes, ctx) }));
    const items = all.slice(start, start + limit);
    return HttpResponse.json({ items, nextCursor: start + limit < all.length ? String(start + limit) : null });
  }));
}
