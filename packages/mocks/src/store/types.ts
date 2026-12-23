import type { StaffComponents } from "@sacco/api-client";

type S = StaffComponents["schemas"];
export type PersonRef = S["PersonRef"];
export type FieldChange = S["FieldChange"];
export type FieldType = S["FieldType"];
export type ChangeAction = S["ChangeAction"];
export type ChangeEntityType = S["ChangeEntityType"];
export type ChangeRequest = S["ChangeRequest"];
export type AuditEntry = S["AuditEntry"];
export type TenantSettingsInput = S["TenantSettingsInput"];
export type TenantProfile = S["TenantProfile"];
export type BranchInput = S["BranchInput"];
export type ReferenceItemInput = S["ReferenceItemInput"];
export type ReferenceListCode = S["ReferenceListCode"];
export type HolidayInput = S["HolidayInput"];
export type RecordStatus = S["RecordStatus"];

/** A stored settings record: its current data, version (for ETags) and the change waiting on it. */
export interface Stored<T> {
  id: string;
  data: T;
  status: RecordStatus;
  version: number;
  pendingChangeId: string | null;
  /** Codes cannot change once used (docs/02 §1.7). */
  codeInUse: boolean;
}

/** A record name in both languages; the API answers in the reader's language (docs/02 §1.5, docs/13). */
export type Bilingual = { en: string; am: string };

export interface StoredChangeRequest extends Omit<ChangeRequest, "canDecide" | "entityLabel"> {
  entityLabel: Bilingual;
  version: number;
  /** Runs on approval: makes the change real. */
  apply(): void;
  /** Runs on rejection or return: removes what a create left behind and clears the pending mark. */
  discard(): void;
}

export interface StoredAudit {
  entityType: ChangeEntityType;
  entityId: string;
  entry: AuditEntry;
}

/** Problems the store raises; handlers turn them into ProblemDetails responses. */
export class MockProblem extends Error {
  constructor(
    readonly status: number,
    readonly code: string,
    title: string,
    readonly errors?: Record<string, string[]>,
  ) {
    super(title);
  }
}
