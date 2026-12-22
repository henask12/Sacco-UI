import { describe, expect, it } from "vitest";
import { PERMISSIONS, SOD_PAIRS, STAFF_ROLES } from "./index";

describe("permission catalogue", () => {
  it("permission codes are unique and dotted lower-case", () => {
    expect(new Set(PERMISSIONS).size).toBe(PERMISSIONS.length);
    for (const p of PERMISSIONS) expect(p).toMatch(/^[a-z]+(\.[a-z]+)+$/);
  });

  it("every SoD pair names two known, different permissions", () => {
    expect(SOD_PAIRS.length).toBeGreaterThan(0);
    for (const [a, b] of SOD_PAIRS) {
      expect(PERMISSIONS).toContain(a);
      expect(PERMISSIONS).toContain(b);
      expect(a).not.toBe(b);
    }
  });

  it("includes the conflicting pairs named in docs/15 §9", () => {
    expect(SOD_PAIRS).toContainEqual(["journal.post", "journal.approve"]);
    expect(SOD_PAIRS).toContainEqual(["iam.users.create", "iam.users.approve"]);
  });

  it("role codes are upper-case string codes", () => {
    expect(STAFF_ROLES.length).toBe(9);
    for (const r of STAFF_ROLES) expect(r).toMatch(/^[A-Z]+(_[A-Z]+)*$/);
  });
});
