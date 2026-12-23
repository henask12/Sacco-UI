import type { StaffComponents } from "@sacco/api-client";

// Plain module (no "use client"): the server page and the client screens both read it.

export type ReferenceListCode = StaffComponents["schemas"]["ReferenceListCode"];

/** The ten reference lists of docs/02 §4, in the order the design lists them. */
export const REFERENCE_LISTS: readonly ReferenceListCode[] = [
  "MEMBER_CATEGORY", "KYC_DOCUMENT_TYPE", "RELATIONSHIP_TYPE", "OCCUPATION", "LOAN_PURPOSE",
  "COLLATERAL_TYPE", "EXIT_REASON", "REJECTION_REASON", "REVERSAL_REASON", "HOLD_REASON",
];

/** URL segment of a list: MEMBER_CATEGORY ↔ member-category. */
export const listSlug = (code: ReferenceListCode) => code.toLowerCase().replaceAll("_", "-");
export const listFromSlug = (slug: string): ReferenceListCode | undefined => REFERENCE_LISTS.find((c) => listSlug(c) === slug);
