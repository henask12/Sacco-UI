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

test("a suspended SACCO shows a no-access page with a way to sign out, not an error page", async ({ page, context, baseURL }) => {
  await context.addCookies([
    { name: "sacco_dev_role", value: "TELLER", url: baseURL! },
    { name: "sacco_dev_suspended", value: "1", url: baseURL! },
  ]);
  await page.goto("/en");
  await expect(page).toHaveURL(/\/en\/no-access$/);
  await expect(page.getByRole("heading", { name: "You can't use the staff app" })).toBeVisible();
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/en\/dev\/sign-in$/);
});

for (const [locale, heading] of [["en", "Page not found"], ["am", "ገጹ አልተገኘም"]] as const)
  test(`an unknown address shows a ${locale} not-found page with a way home`, async ({ page, context, baseURL }) => {
    await context.addCookies([{ name: "sacco_dev_role", value: "TELLER", url: baseURL! }]);
    const response = await page.goto(`/${locale}/no-such-page`);
    expect(response?.status()).toBe(404);
    await expect(page.getByRole("heading", { name: heading })).toBeVisible();
    await page.getByRole("link", { name: locale === "en" ? "Go to home" : "ወደ መነሻ ይሂዱ" }).click();
    await expect(page).toHaveURL(new RegExp(`/${locale}$`));
  });
