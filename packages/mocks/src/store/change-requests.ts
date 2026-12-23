import type { Sandbox } from "./sandbox";
import {
  MockProblem,
  type ChangeAction,
  type ChangeEntityType,
  type FieldChange,
  type FieldType,
  type PersonRef,
  type StoredChangeRequest,
  type Bilingual,
} from "./types";

export interface Actor {
  person: PersonRef;
  permissions: readonly string[];
  ip: string;
}

/** Field types per entity, so diffs carry how each value is shown. */
export const FIELD_TYPES: Record<ChangeEntityType, Record<string, FieldType>> = {
  TENANT_SETTINGS: {
    displayCalendar: "CODE", fiscalYearStart: "MONTH_DAY", scheduleCalendar: "CODE", roundingMode: "CODE", dayCountBasis: "CODE",
    workingDays: "WEEKDAYS", holidayShiftRule: "CODE", accountingBasis: "CODE", defaultLanguage: "CODE",
    withholdingTaxOnInterest: "RATE", withholdingTaxOnDividend: "RATE", statutoryReserveRate: "RATE", loanableFundsCapRate: "RATE",
  },
  BRANCH: { code: "TEXT", nameEn: "TEXT", nameAm: "TEXT", regionId: "REFERENCE", zoneId: "REFERENCE", woredaId: "REFERENCE", kebele: "TEXT", phone: "TEXT", managerId: "REFERENCE", status: "CODE" },
  REFERENCE_ITEM: { code: "TEXT", nameEn: "TEXT", nameAm: "TEXT", sortOrder: "INTEGER", isMandatory: "BOOLEAN", hasExpiry: "BOOLEAN", defaultHaircutRate: "RATE", status: "CODE" },
  HOLIDAY: { date: "DATE", nameEn: "TEXT", nameAm: "TEXT", recurrence: "CODE" },
};

const asText = (value: unknown): string | null =>
  value === null || value === undefined || value === "" ? null : Array.isArray(value) ? value.join(",") : String(value);

/** Changed fields between two versions of a record (all set fields for a create). */
export function diffFields(
  entityType: ChangeEntityType,
  before: Record<string, unknown> | null,
  after: Record<string, unknown> | null,
  labelOf: (field: string, value: string) => string | null = () => null,
): FieldChange[] {
  const changes: FieldChange[] = [];
  for (const [field, type] of Object.entries(FIELD_TYPES[entityType])) {
    const b = asText(before?.[field]);
    const a = asText(after?.[field]);
    if (b === a) continue;
    const change: FieldChange = { field, type, before: b, after: a };
    if (type === "REFERENCE") {
      change.beforeLabel = b === null ? null : labelOf(field, b);
      change.afterLabel = a === null ? null : labelOf(field, a);
    }
    changes.push(change);
  }
  return changes;
}

export function submitChange(
  sb: Sandbox,
  input: {
    entityType: ChangeEntityType;
    entityId: string;
    entityLabel: Bilingual;
    action: ChangeAction;
    actor: Actor;
    changes: FieldChange[];
    makerComment?: string | null;
    apply(): void;
    discard(): void;
    at?: string;
  },
): { changeRequestId: string; status: "PENDING" } {
  const id = sb.newId();
  const submittedAt = input.at ?? new Date().toISOString();
  const request: StoredChangeRequest = {
    id,
    entityType: input.entityType,
    entityId: input.entityId,
    entityLabel: input.entityLabel,
    action: input.action,
    status: "PENDING",
    maker: input.actor.person,
    submittedAt,
    changes: input.changes,
    makerComment: input.makerComment ?? null,
    checker: null,
    decidedAt: null,
    decisionComment: null,
    version: 1,
    apply: input.apply,
    discard: input.discard,
  };
  sb.changeRequests.unshift(request);
  sb.audit.unshift({
    entityType: input.entityType,
    entityId: input.entityId,
    entry: { id: sb.newId(), at: submittedAt, actor: input.actor.person, action: "SUBMIT", ip: input.actor.ip, changeRequestId: id, changes: input.changes },
  });
  return { changeRequestId: id, status: "PENDING" };
}

/** Pending, not the caller's own change, and the caller may approve master data (FR-MD-016, docs/01 §2). */
export function canDecide(request: StoredChangeRequest, actor: Actor): boolean {
  return request.status === "PENDING" && request.maker.id !== actor.person.id && actor.permissions.includes("masterdata.approve");
}

export function decide(
  sb: Sandbox,
  id: string,
  decision: "APPROVE" | "REJECT" | "RETURN",
  actor: Actor,
  comment?: string,
): StoredChangeRequest {
  const request = sb.changeRequests.find((r) => r.id === id);
  if (!request) throw new MockProblem(404, "NOT_FOUND", "No such change request");
  if (request.status !== "PENDING") throw new MockProblem(409, "APR_ALREADY_DECIDED", "This request has already been decided");
  if (request.maker.id === actor.person.id) throw new MockProblem(422, "APR_SELF_APPROVAL", "You can't decide your own change");
  if (!actor.permissions.includes("masterdata.approve")) throw new MockProblem(403, "AUTH_FORBIDDEN", "You may not approve changes");
  const reason = comment?.trim() ?? "";
  if (decision !== "APPROVE" && reason.length === 0)
    throw new MockProblem(422, "APR_COMMENT_REQUIRED", "A reason is required", { comment: ["A reason is required."] });

  if (decision === "APPROVE") request.apply();
  else request.discard();
  const decidedAt = new Date().toISOString();
  request.status = decision === "APPROVE" ? "APPROVED" : decision === "REJECT" ? "REJECTED" : "RETURNED";
  request.checker = actor.person;
  request.decidedAt = decidedAt;
  request.decisionComment = reason.length > 0 ? reason : null;
  request.version += 1;
  sb.audit.unshift({
    entityType: request.entityType,
    entityId: request.entityId,
    entry: { id: sb.newId(), at: decidedAt, actor: actor.person, action: decision, ip: actor.ip, changeRequestId: id, changes: request.changes },
  });
  return request;
}
