import { expect, test } from "@playwright/test";

// Sample-data mode. Page content checks moved here from the smoke test (they need a session).

test.beforeEach(async ({ context, baseURL }) => {
  await context.addCookies([{ name: "sacco_dev_role", value: "MANAGER", url: baseURL! }]);
});

test("Amharic page shows the Ethiopian business date", async ({ page }) => {
  await page.goto("/am");
  await expect(page.locator("html")).toHaveAttribute("lang", "am");
  const ethiopianDate = page.locator('time[data-slot="date-text"]').first();
  await expect(ethiopianDate).toContainText("ቀን");
});

test("language switcher changes to English", async ({ page }) => {
  await page.goto("/am");
  await page.getByRole("button", { name: "English" }).click();
  await expect(page).toHaveURL(/\/en$/);
});
