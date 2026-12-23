export type ApiMode = "mock" | "live";

/**
 * Decides whether the staff app talks to the real API or to the sample data.
 * Sample data is for development only: a production build that asks for it refuses to start.
 */
export function resolveApiMode(env: { NEXT_PUBLIC_API_MODE?: string; NODE_ENV?: string }): ApiMode {
  const mode = env.NEXT_PUBLIC_API_MODE ?? "live";
  if (mode !== "mock" && mode !== "live") throw new Error(`Unknown NEXT_PUBLIC_API_MODE "${mode}" (use "mock" or "live")`);
  if (mode === "mock" && env.NODE_ENV === "production")
    throw new Error("Sample-data mode (NEXT_PUBLIC_API_MODE=mock) is not allowed in production builds");
  return mode;
}
