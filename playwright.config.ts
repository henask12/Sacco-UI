import { defineConfig, devices } from "@playwright/test";

// Smoke tests run against the production (standalone) builds: run `pnpm build` first.
// Screen tests run against `next dev` in sample-data mode (NEXT_PUBLIC_API_MODE=mock), which a production build refuses.
// Browsers: `pnpm exec playwright install chromium`, or set PW_CHANNEL=chrome to use an installed Chrome.
const channel = process.env.PW_CHANNEL;

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: { trace: "on-first-retry", ...(channel ? { channel } : {}) },
  projects: [
    { name: "staff-desktop", testMatch: /staff\.smoke\.spec\.ts/, use: { ...devices["Desktop Chrome"], baseURL: "http://127.0.0.1:3100" } },
    {
      name: "staff-sample-data",
      testMatch: /staff\.(session|pages|shell|approvals|settings)\.spec\.ts/,
      use: { ...devices["Desktop Chrome"], baseURL: "http://127.0.0.1:3200" },
    },
    { name: "portal-mobile", testMatch: /portal\..*spec\.ts/, use: { ...devices["Pixel 7"], baseURL: "http://127.0.0.1:3101" } },
  ],
  webServer: [
    {
      command: "node apps/staff/.next/standalone/apps/staff/server.js",
      env: { PORT: "3100", HOSTNAME: "127.0.0.1", NEXT_TELEMETRY_DISABLED: "1" },
      url: "http://127.0.0.1:3100/api/health",
      reuseExistingServer: !process.env.CI,
    },
    {
      command: "node apps/portal/.next/standalone/apps/portal/server.js",
      env: { PORT: "3101", HOSTNAME: "127.0.0.1", NEXT_TELEMETRY_DISABLED: "1" },
      url: "http://127.0.0.1:3101/api/health",
      reuseExistingServer: !process.env.CI,
    },
    {
      command: "pnpm --filter @sacco/staff exec next dev --port 3200 --hostname 127.0.0.1",
      env: { NEXT_PUBLIC_API_MODE: "mock", NEXT_TELEMETRY_DISABLED: "1" },
      url: "http://127.0.0.1:3200/api/health",
      timeout: 180_000,
      reuseExistingServer: !process.env.CI,
    },
  ],
});
