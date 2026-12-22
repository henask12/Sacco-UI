import { expect, test } from "@playwright/test";

test("redirects to a locale and shows the dashboard", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/(en|am)$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("Amharic dashboard shows the Ethiopian business date", async ({ page }) => {
  await page.goto("/am");
  await expect(page.locator("html")).toHaveAttribute("lang", "am");
  await expect(page.getByRole("heading", { level: 1, name: "ዳሽቦርድ" })).toBeVisible();
  const ethiopianDate = page.locator('time[data-slot="date-text"]').first();
  await expect(ethiopianDate).toContainText("ቀን");
  await expect(page.getByText("ብር 1,250,000.50")).toBeVisible();
});

test("language switcher changes to English", async ({ page }) => {
  await page.goto("/am");
  await page.getByRole("button", { name: "English" }).click();
  await expect(page).toHaveURL(/\/en$/);
  await expect(page.getByRole("heading", { level: 1, name: "Dashboard" })).toBeVisible();
});

test("health endpoint answers", async ({ request }) => {
  const response = await request.get("/api/health");
  expect(response.ok()).toBe(true);
  expect(await response.json()).toEqual({ status: "ok" });
});

test("security headers are set", async ({ request }) => {
  const response = await request.get("/en");
  expect(response.headers()["x-frame-options"]).toBe("DENY");
  expect(response.headers()["x-content-type-options"]).toBe("nosniff");
});
