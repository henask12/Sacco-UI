import type { PermissionCode } from "@sacco/lib/permissions";

export type NavGroupId = "members" | "savings" | "loans" | "guarantees" | "teller" | "payroll" | "accounting" | "reports" | "settings";

export interface NavGroup {
  id: NavGroupId;
  /** Message key of the label. */
  labelKey: `nav.${string}`;
  /** Permission that shows the group. */
  permission: PermissionCode;
  /** Path after the locale, e.g. "/members". */
  href: string;
  /** False until the module is built; unavailable groups are never shown (spec §7.3a). */
  available: boolean;
}

/** Sidebar groups in the order of the approved Subframe shell. Each module flips `available` when it ships. */
export const NAV_GROUPS: readonly NavGroup[] = [
  { id: "members", labelKey: "nav.members", permission: "members.view", href: "/members", available: false },
  { id: "savings", labelKey: "nav.savings", permission: "savings.view", href: "/savings", available: false },
  { id: "loans", labelKey: "nav.loans", permission: "loans.view", href: "/loans", available: false },
  { id: "guarantees", labelKey: "nav.guarantees", permission: "guarantees.view", href: "/guarantees", available: false },
  { id: "teller", labelKey: "nav.teller", permission: "teller.session", href: "/teller", available: false },
  { id: "payroll", labelKey: "nav.payroll", permission: "payroll.view", href: "/payroll", available: false },
  { id: "accounting", labelKey: "nav.accounting", permission: "accounting.view", href: "/accounting", available: false },
  { id: "reports", labelKey: "nav.reports", permission: "reports.view", href: "/reports", available: false },
  { id: "settings", labelKey: "nav.settings", permission: "settings.view", href: "/settings", available: false },
];

/** Groups the user can open now: built and permitted. */
export function visibleNav(permissions: readonly string[], groups: readonly NavGroup[] = NAV_GROUPS): NavGroup[] {
  return groups.filter((g) => g.available && permissions.includes(g.permission));
}

/** Whether the user's roles grant any module at all (built or not), to explain an empty menu. */
export function hasAnyModulePermission(permissions: readonly string[], groups: readonly NavGroup[] = NAV_GROUPS): boolean {
  return groups.some((g) => permissions.includes(g.permission));
}
