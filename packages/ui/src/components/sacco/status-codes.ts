/**
 * Status codes from the requirements (upper-case API codes, docs/13) and the tone each one shows.
 * Tones (Subframe "SACCO components" sheet): neutral for drafts and finished states, info (sand) for
 * steps in progress, warning (amber) when someone must act, success for good standing, danger for problems.
 */
export type Tone = "neutral" | "success" | "warning" | "danger" | "info";

export const STATUS_CODES = {
  tenant: ["ACTIVE", "SUSPENDED", "CLOSED"], // FR-TEN-004
  product: ["DRAFT", "ACTIVE", "SUSPENDED", "RETIRED"], // FR-MD-017
  member: ["APPLICANT", "ACTIVE", "DORMANT", "SUSPENDED", "DECEASED", "EXIT_IN_PROGRESS", "EXITED"], // FR-MEM-007
  loan: [
    "DRAFT", "SUBMITTED", "UNDER_APPRAISAL", "PENDING_APPROVAL", "APPROVED", "REJECTED",
    "ACTIVE", "IN_ARREARS", "RESTRUCTURED", "CLOSED", "WRITTEN_OFF",
  ], // FR-LN-017
  guarantorConsent: ["PENDING", "ACCEPTED", "DECLINED"], // docs/05 loan_guarantors.consent_status
  guarantor: ["ACTIVE", "RELEASED", "REPLACED", "INVOKED"], // docs/05 loan_guarantors.status
  approval: ["PENDING", "APPROVED", "REJECTED", "RETURNED"], // maker-checker
  record: ["PENDING_APPROVAL", "ACTIVE", "INACTIVE"], // settings records (branches, reference items, holidays)
} as const;

export type StatusKind = keyof typeof STATUS_CODES;
export type StatusCode<K extends StatusKind> = (typeof STATUS_CODES)[K][number];

export const STATUS_TONES: { [K in StatusKind]: Record<StatusCode<K>, Tone> } = {
  tenant: { ACTIVE: "success", SUSPENDED: "danger", CLOSED: "neutral" },
  product: { DRAFT: "neutral", ACTIVE: "success", SUSPENDED: "danger", RETIRED: "neutral" },
  member: {
    APPLICANT: "info", ACTIVE: "success", DORMANT: "neutral", SUSPENDED: "danger",
    DECEASED: "neutral", EXIT_IN_PROGRESS: "warning", EXITED: "neutral",
  },
  loan: {
    DRAFT: "neutral", SUBMITTED: "info", UNDER_APPRAISAL: "info", PENDING_APPROVAL: "warning",
    APPROVED: "success", REJECTED: "danger", ACTIVE: "success", IN_ARREARS: "danger",
    RESTRUCTURED: "warning", CLOSED: "neutral", WRITTEN_OFF: "danger",
  },
  guarantorConsent: { PENDING: "warning", ACCEPTED: "success", DECLINED: "danger" },
  guarantor: { ACTIVE: "success", RELEASED: "neutral", REPLACED: "neutral", INVOKED: "danger" },
  approval: { PENDING: "warning", APPROVED: "success", REJECTED: "danger", RETURNED: "neutral" },
  record: { PENDING_APPROVAL: "warning", ACTIVE: "success", INACTIVE: "neutral" },
};

/** The tone for a status; a code the UI doesn't know yet is neutral. */
export function statusTone(kind: StatusKind, code: string): Tone {
  return (STATUS_TONES[kind] as Record<string, Tone>)[code] ?? "neutral";
}
