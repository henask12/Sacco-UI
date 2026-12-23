/**
 * Permission and role codes shared by the apps and the sample data (docs/15-iam.md §9).
 * The API resolves a user's permissions on every request; the UI only uses these codes
 * to show or hide actions. It never decides access on its own.
 */

export const PERMISSIONS = [
  "members.view",
  "members.create",
  "savings.view",
  "savings.deposit",
  "savings.withdraw",
  "loans.view",
  "loans.apply",
  "loans.approve",
  "guarantees.view",
  "teller.session",
  "payroll.view",
  "accounting.view",
  "journal.post",
  "journal.approve",
  "reports.view",
  "masterdata.edit",
  "masterdata.approve",
  "iam.users.create",
  "iam.users.approve",
  "approvals.view",
  "settings.view",
  "settings.edit",
  "audit.view",
] as const;

export type PermissionCode = (typeof PERMISSIONS)[number];

/** Pairs that one user may never hold together (maker and checker of the same thing). */
export const SOD_PAIRS: readonly (readonly [PermissionCode, PermissionCode])[] = [
  ["journal.post", "journal.approve"],
  ["masterdata.edit", "masterdata.approve"],
  ["iam.users.create", "iam.users.approve"],
  ["loans.apply", "loans.approve"],
  // Organisation settings are made by the tenant admin and approved as master data (docs/02 §11).
  ["settings.edit", "masterdata.approve"],
];

/** Default tenant staff roles (docs/01 §2). Tenants can add their own roles later. */
export const STAFF_ROLES = [
  "TENANT_ADMIN",
  "MANAGER",
  "MASTER_DATA_OFFICER",
  "LOAN_OFFICER",
  "CREDIT_COMMITTEE",
  "TELLER",
  "ACCOUNTANT",
  "AUDITOR",
  "EMPLOYER_LIAISON",
] as const;

export type StaffRoleCode = (typeof STAFF_ROLES)[number];
