import { expect, test } from "@playwright/test";

// Sample-data mode (next dev with NEXT_PUBLIC_API_MODE=mock).

test("a visitor without a role goes to the development sign-in and comes back after choosing one", async ({ page }) => {
  await page.goto("/en");
  await expect(page).toHaveURL(/\/en\/dev\/sign-in$/);
  await page.getByRole("button", { name: "Teller / Cashier" }).click();
  await expect(page).toHaveURL(/\/en$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("an expired session returns to the sign-in page, not an error page", async ({ page, context, baseURL }) => {
  await context.addCookies([
    { name: "sacco_dev_role", value: "TELLER", url: baseURL! },
    { name: "sacco_dev_expired", value: "1", url: baseURL! },
  ]);
  await page.goto("/am");
  await expect(page).toHaveURL(/\/am\/dev\/sign-in$/);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
});

test("choosing a role again clears an expired session", async ({ page, context, baseURL }) => {
  await context.addCookies([
    { name: "sacco_dev_role", value: "TELLER", url: baseURL! },
    { name: "sacco_dev_expired", value: "1", url: baseURL! },
  ]);
  await page.goto("/en/dev/sign-in");
  await page.getByRole("button", { name: "Manager" }).click();
  await expect(page).toHaveURL(/\/en$/);
});
