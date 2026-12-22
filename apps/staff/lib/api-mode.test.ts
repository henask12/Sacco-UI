import { describe, expect, it } from "vitest";
import { resolveApiMode } from "./api-mode";

describe("resolveApiMode", () => {
  it("refuses sample-data mode in production", () => {
    expect(() => resolveApiMode({ NEXT_PUBLIC_API_MODE: "mock", NODE_ENV: "production" })).toThrow(
      "Sample-data mode (NEXT_PUBLIC_API_MODE=mock) is not allowed in production builds",
    );
  });

  it("allows sample-data mode in development and tests", () => {
    expect(resolveApiMode({ NEXT_PUBLIC_API_MODE: "mock", NODE_ENV: "development" })).toBe("mock");
    expect(resolveApiMode({ NEXT_PUBLIC_API_MODE: "mock", NODE_ENV: "test" })).toBe("mock");
  });

  it("defaults to the live API", () => {
    expect(resolveApiMode({})).toBe("live");
    expect(resolveApiMode({ NEXT_PUBLIC_API_MODE: "live", NODE_ENV: "production" })).toBe("live");
  });

  it("rejects an unknown mode instead of guessing", () => {
    expect(() => resolveApiMode({ NEXT_PUBLIC_API_MODE: "mok" })).toThrow('Unknown NEXT_PUBLIC_API_MODE "mok"');
  });
});
