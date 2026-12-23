import { resolveApiMode } from "./lib/api-mode";

/**
 * Node.js start-up checks (loaded by instrumentation.ts).
 * - Fails fast on a bad or forbidden API mode (sample data in a production build).
 * - In sample-data mode, answers the server's API calls with the mock handlers.
 * Without NEXT_PUBLIC_API_MODE=mock at build time, @sacco/mocks/node resolves to an empty stub
 * (next.config.ts), so the sample data never ships.
 */
export async function registerNode() {
  try {
    resolveApiMode({ NEXT_PUBLIC_API_MODE: process.env.NEXT_PUBLIC_API_MODE, NODE_ENV: process.env.NODE_ENV });
  } catch (error) {
    // Stop the process: a server that cannot reach the right data must not answer requests.
    console.error(`[sacco] ${(error as Error).message}`);
    process.exit(1);
  }
  if (process.env.NEXT_PUBLIC_API_MODE === "mock") {
    const { mockServer } = await import("@sacco/mocks/node");
    mockServer.listen({ onUnhandledFrame: "bypass" });
  }
}
