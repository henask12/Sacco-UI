import { expect, test } from "@playwright/test";

test("portal defaults to Amharic and is usable on a phone", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL(/\/am$/);
  await expect(page.getByRole("heading", { level: 1, name: "እንኳን ደህና መጡ" })).toBeVisible();
  // Mobile layout: no horizontal scrolling
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

test("portal switches to English", async ({ page }) => {
  await page.goto("/am");
  await page.getByRole("button", { name: "English" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Welcome" })).toBeVisible();
});
