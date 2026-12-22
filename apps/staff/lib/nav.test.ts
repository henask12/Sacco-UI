import { describe, expect, it } from "vitest";
import { hasAnyModulePermission, NAV_GROUPS, visibleNav } from "./nav";

describe("navigation", () => {
  it("lists the nine modules of the design in order", () => {
    expect(NAV_GROUPS.map((g) => g.id)).toEqual([
      "members", "savings", "loans", "guarantees", "teller", "payroll", "accounting", "reports", "settings",
    ]);
  });

  it("hides modules that are not available yet", () => {
    expect(visibleNav(["members.view"])).toEqual([]);
  });

  it("shows an available module only with its permission", () => {
    const groups = NAV_GROUPS.map((g) => ({ ...g, available: g.id === "settings" }));
    expect(visibleNav(["settings.view"], groups).map((g) => g.id)).toEqual(["settings"]);
    expect(visibleNav([], groups)).toEqual([]);
  });

  it("knows whether the user's roles grant any module at all", () => {
    expect(hasAnyModulePermission([])).toBe(false);
    expect(hasAnyModulePermission(["approvals.view"])).toBe(false);
    expect(hasAnyModulePermission(["teller.session"])).toBe(true);
  });
});
