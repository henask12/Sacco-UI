import { defineConfig, devices } from "@playwright/test";

// End-to-end tests run against the production (standalone) builds: run `pnpm build` first.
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
    { name: "staff-desktop", testMatch: /staff\..*spec\.ts/, use: { ...devices["Desktop Chrome"], baseURL: "http://127.0.0.1:3100" } },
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
  ],
});
