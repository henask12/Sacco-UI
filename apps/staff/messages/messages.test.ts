import { missingKeys } from "@sacco/lib/i18n";
import { STATUS_CODES } from "@sacco/ui/sacco/status-codes";
import { DEV_ROLES } from "@sacco/mocks";
import { describe, expect, it } from "vitest";
import am from "./am.json";
import en from "./en.json";
import { NAV_GROUPS } from "../lib/nav";

type Tree = Record<string, unknown>;
const get = (tree: Tree, path: string) => path.split(".").reduce<unknown>((node, key) => (node as Tree | undefined)?.[key], tree);

describe("staff messages", () => {
  it("English and Amharic have the same keys", () => {
    expect(missingKeys(en, am)).toEqual([]);
    expect(missingKeys(am, en)).toEqual([]);
  });

  it("every status code in the requirements has a label in both languages", () => {
    for (const [kind, codes] of Object.entries(STATUS_CODES))
      for (const code of codes)
        for (const [lang, tree] of [["en", en], ["am", am]] as const)
          expect(get(tree, `status.${kind}.${code}`), `${lang} status.${kind}.${code}`).toEqual(expect.any(String));
  });

  it("every navigation group and sample role has a label", () => {
    for (const group of NAV_GROUPS) expect(get(en, group.labelKey), group.labelKey).toEqual(expect.any(String));
    for (const role of DEV_ROLES) expect(get(am, `role.${role}`), role).toEqual(expect.any(String));
  });

  it("Amharic texts are written in Ethiopic, not left in English", () => {
    for (const key of ["nav.payroll", "shell.noModules", "status.loan.IN_ARREARS", "calendar.ethiopian"])
      expect(String(get(am, key))).toMatch(/[\u1200-\u137F]/);
  });
});
