import { expect, test } from "@playwright/test";

// Production build, live API mode: only checks that need no API.
// Screens are tested in sample-data mode (staff.session.spec.ts, staff.pages.spec.ts).

test("health endpoint answers", async ({ request }) => {
  const response = await request.get("/api/health");
  expect(response.ok()).toBe(true);
  expect(await response.json()).toEqual({ status: "ok" });
});

test("security headers are set", async ({ request }) => {
  const response = await request.get("/api/health");
  expect(response.headers()["x-frame-options"]).toBe("DENY");
  expect(response.headers()["x-content-type-options"]).toBe("nosniff");
});

test("the root redirects to the default language", async ({ request }) => {
  const response = await request.get("/", { maxRedirects: 0 });
  expect(response.status()).toBe(307);
  expect(response.headers()["location"]).toMatch(/\/en$/);
});

test("the development sign-in does not exist outside sample-data mode", async ({ request }) => {
  const response = await request.get("/en/dev/sign-in", { maxRedirects: 0 });
  expect(response.status()).toBe(404);
});
