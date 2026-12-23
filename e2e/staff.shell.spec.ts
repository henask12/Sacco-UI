import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";

// Sample-data mode, signed in as a manager (MANAGER sample role).

test.beforeEach(async ({ context, baseURL }) => {
  await context.addCookies([{ name: "sacco_dev_role", value: "MANAGER", url: baseURL! }]);
});

test("desktop top bar shows branch, both business dates, language and calendar switches", async ({ page }) => {
  await page.goto("/en");
  const banner = page.getByRole("banner");
  await expect(banner.getByText("Bole branch")).toBeVisible();
  const date = banner.getByTestId("business-date");
  await expect(date).toContainText("Tahsas 13, 2019");
  await expect(date).toContainText("2026");
  await expect(banner.getByRole("group", { name: "Language" })).toBeVisible();
  await expect(banner.getByRole("group", { name: "Calendar" })).toBeVisible();
  await expect(banner.getByRole("link", { name: "Approvals 3 approvals waiting for you" })).toBeVisible();
  await expect(page.getByText("Sample data.")).toBeVisible();
});

for (const locale of ["en", "am"])
  for (const width of [1024, 1100, 1265, 1280, 1366, 1440])
    test(`top bar fits without overlap at ${width}px (${locale})`, async ({ page }) => {
      await page.setViewportSize({ width, height: 800 });
      await page.goto(`/${locale}`);
      const banner = page.getByRole("banner");
      const date = await banner.getByTestId("business-date").boundingBox();
      const actions = await banner.getByTestId("top-bar-actions").boundingBox();
      expect(date && actions).toBeTruthy();
      expect(date!.x + date!.width).toBeLessThanOrEqual(actions!.x);
      const branch = await banner.getByText(locale === "am" ? "ቦሌ ቅርንጫፍ" : "Bole branch").boundingBox();
      expect(branch!.width).toBeGreaterThan(40);
      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });

test("on the tablet icon rail, a focused item shows its name next to the icon", async ({ page }) => {
  await page.setViewportSize({ width: 800, height: 900 });
  await page.goto("/en");
  const rail = page.getByRole("complementary").getByRole("navigation");
  const home = rail.getByRole("link", { name: "Home" });
  await home.focus();
  const tip = home.getByTestId("rail-tooltip");
  await expect(tip).toBeVisible();
  await expect(tip).toHaveText("Home");
  const box = await tip.boundingBox();
  const railBox = await page.getByRole("complementary").boundingBox();
  expect(box!.x).toBeGreaterThanOrEqual(railBox!.x + railBox!.width - 1);
});

test("Amharic page shows the Ethiopian business date", async ({ page }) => {
  await page.goto("/am");
  await expect(page.locator("html")).toHaveAttribute("lang", "am");
  await expect(page.getByRole("banner").getByTestId("business-date")).toContainText("ታኅሣሥ 13 ቀን 2019");
});

test("language switch changes to English", async ({ page }) => {
  await page.goto("/am");
  await page.getByRole("button", { name: "English" }).click();
  await expect(page).toHaveURL(/\/en$/);
  await expect(page.getByRole("heading", { level: 1, name: "Home" })).toBeVisible();
});

test("calendar choice persists across navigation", async ({ page }) => {
  await page.goto("/en");
  await page.getByRole("group", { name: "Calendar" }).getByRole("button", { name: "Gregorian" }).click();
  const date = page.getByRole("banner").getByTestId("business-date");
  await expect(date.locator("time").first()).toHaveText(/2026/);
  await page.goto("/am");
  await expect(page.getByRole("banner").getByTestId("business-date").locator("time").first()).toHaveText(/2026/);
});

test("phone width: the menu opens as a sheet and closes after navigation", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("/en");
  await expect(page.getByRole("navigation", { name: "Main navigation" })).toBeHidden();
  await page.getByRole("button", { name: "Menu" }).click();
  const sheet = page.getByRole("dialog");
  await expect(sheet).toBeVisible();
  await sheet.getByRole("link", { name: "Home" }).click();
  await expect(sheet).toBeHidden();
});

test("Amharic shell has no horizontal overflow at 360px", async ({ page }) => {
  await page.setViewportSize({ width: 360, height: 760 });
  await page.goto("/am");
  await expect(page.getByRole("banner")).toBeVisible();
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
});

for (const width of [390, 800, 1280])
  test(`a user with no module permissions sees the explanation on the page at ${width}px`, async ({ page, context, baseURL }) => {
    await context.addCookies([{ name: "sacco_dev_role", value: "NO_ACCESS", url: baseURL! }]);
    await page.setViewportSize({ width, height: 800 });
    await page.goto("/en");
    await expect(page.getByRole("main").getByText(/No modules are available for your role yet/)).toBeVisible();
    // Said once, not repeated in the sidebar.
    await expect(page.getByText(/No modules are available for your role yet/).filter({ visible: true })).toHaveCount(1);
  });

test("a user whose modules are not open yet is told so in plain words", async ({ page, context, baseURL }) => {
  // The Teller's modules (members, savings, loans, teller) are not built yet; Settings is, since Module 1a.
  await context.addCookies([{ name: "sacco_dev_role", value: "TELLER", url: baseURL! }]);
  await page.goto("/en");
  const main = page.getByRole("main");
  await expect(main.getByText("No modules are open yet.", { exact: false })).toBeVisible();
  await expect(main.getByText(/implementation phase/)).toHaveCount(0);
});

for (const locale of ["en", "am"]) {
  test(`shell has no serious or critical accessibility problems (${locale})`, async ({ page }) => {
    await page.goto(`/${locale}`);
    await expect(page.getByRole("banner")).toBeVisible();
    const results = await new AxeBuilder({ page }).analyze();
    const serious = results.violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(serious.map((v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(", ")}`)).toEqual([]);
  });
}
