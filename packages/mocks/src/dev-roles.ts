import type { PermissionCode, StaffRoleCode } from "@sacco/lib/permissions";

/** Roles offered by the development sign-in (staff roles from docs/01 §2, plus one with no module access). */
export type DevRole = StaffRoleCode | "NO_ACCESS";

export const DEV_ROLES: readonly DevRole[] = [
  "TENANT_ADMIN",
  "MANAGER",
  "MASTER_DATA_OFFICER",
  "LOAN_OFFICER",
  "CREDIT_COMMITTEE",
  "TELLER",
  "ACCOUNTANT",
  "AUDITOR",
  "EMPLOYER_LIAISON",
  "NO_ACCESS",
];

/** Sample permissions per role. No role holds both halves of a segregation-of-duties pair. */
export const DEV_ROLE_PERMISSIONS: Record<DevRole, PermissionCode[]> = {
  TENANT_ADMIN: ["settings.view", "settings.edit", "iam.users.create", "approvals.view", "audit.view", "reports.view"],
  MANAGER: [
    "members.view",
    "savings.view",
    "loans.view",
    "loans.approve",
    "guarantees.view",
    "accounting.view",
    "journal.approve",
    "masterdata.approve",
    "iam.users.approve",
    "reports.view",
    "approvals.view",
    "settings.view",
    "audit.view",
  ],
  MASTER_DATA_OFFICER: ["settings.view", "masterdata.edit", "savings.view", "loans.view", "approvals.view"],
  LOAN_OFFICER: ["members.view", "members.create", "savings.view", "loans.view", "loans.apply", "guarantees.view"],
  CREDIT_COMMITTEE: ["members.view", "loans.view", "loans.approve", "guarantees.view", "approvals.view"],
  TELLER: ["members.view", "savings.view", "savings.deposit", "savings.withdraw", "loans.view", "teller.session"],
  ACCOUNTANT: ["accounting.view", "journal.post", "payroll.view", "reports.view"],
  AUDITOR: [
    "members.view",
    "savings.view",
    "loans.view",
    "guarantees.view",
    "payroll.view",
    "accounting.view",
    "reports.view",
    "approvals.view",
    "settings.view",
    "audit.view",
  ],
  EMPLOYER_LIAISON: ["payroll.view"],
  NO_ACCESS: [],
};

/** Sample amount limits (ETB). Real limits come from the tenant's role settings. */
export const DEV_ROLE_LIMITS: Partial<Record<DevRole, { permission: PermissionCode; maxAmount: string }[]>> = {
  TELLER: [
    { permission: "savings.withdraw", maxAmount: "50000.00" },
    { permission: "savings.deposit", maxAmount: "200000.00" },
  ],
  MANAGER: [{ permission: "loans.approve", maxAmount: "500000.00" }],
  CREDIT_COMMITTEE: [{ permission: "loans.approve", maxAmount: "2000000.00" }],
};

export function isDevRole(value: string | null | undefined): value is DevRole {
  return value != null && (DEV_ROLES as readonly string[]).includes(value);
}
