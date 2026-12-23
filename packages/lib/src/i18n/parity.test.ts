import { describe, expect, it } from "vitest";
import { missingKeys } from "./parity";

describe("missingKeys", () => {
  it("finds nested keys that the other tree lacks", () => {
    expect(missingKeys({ a: { b: 1, c: 2 }, d: "x" }, { a: { b: 1 }, d: "y" })).toEqual(["a.c"]);
  });

  it("reports a whole missing branch by its leaves", () => {
    expect(missingKeys({ a: { b: 1, c: { d: 2 } } }, {})).toEqual(["a.b", "a.c.d"]);
  });

  it("treats a string where a branch should be as missing leaves", () => {
    expect(missingKeys({ a: { b: 1 } }, { a: "text" })).toEqual(["a.b"]);
  });

  it("finds nothing when the trees have the same keys", () => {
    expect(missingKeys({ a: { b: "en" } }, { a: { b: "am" } })).toEqual([]);
  });
});
