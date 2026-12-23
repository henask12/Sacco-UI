import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { signInAs, switchRole } from "./helpers";

const serious = (v: { impact?: string | null }) => v.impact === "serious" || v.impact === "critical";

/** Picks an option in a labelled select (Base UI Select: a combobox button and a listbox). */
async function choose(page: Page, label: string, option: string) {
  await page.getByRole("combobox", { name: label }).click();
  await page.getByRole("option", { name: option, exact: true }).click();
}

async function submitPreviousWorkingDay(page: Page) {
  await page.goto("/en/settings/organisation");
  await choose(page, "Due date on a holiday", "Move to the previous working day");
  await page.getByRole("button", { name: "Submit for approval" }).click();
  await expect(page.getByText("Sent for approval. Nothing changes until another user approves it.")).toBeVisible();
}

async function approveOrganisationChange(page: Page) {
  await page.goto("/en/approvals");
  await page.getByRole("link", { name: "Organisation settings" }).click();
  await page.getByRole("button", { name: "Approve" }).click();
  await page.getByRole("dialog", { name: "Approve this change?" }).getByRole("button", { name: "Approve" }).click();
  await expect(page.getByTestId("request-status")).toHaveText("Approved");
}

test.describe("organisation settings", () => {
  test("the settings menu entry opens the settings index", async ({ page, context, baseURL }) => {
    await signInAs(context, baseURL!, "TENANT_ADMIN");
    await page.goto("/en");
    await page.getByRole("navigation", { name: "Main navigation" }).getByRole("link", { name: "Settings" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Settings" })).toBeVisible();
    for (const name of ["Organisation", "Branches", "Reference lists", "Holidays"]) await expect(page.getByRole("link", { name: new RegExp(`^${name}`) })).toBeVisible();
  });

  test("changing the holiday shift rule creates a pending change and locks the form", async ({ page, context, baseURL }) => {
    await signInAs(context, baseURL!, "TENANT_ADMIN");
    await submitPreviousWorkingDay(page);
    await expect(page.getByText("Waiting for approval", { exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: "View request" })).toBeVisible();
    await expect(page.getByRole("button", { name: "Submit for approval" })).toBeDisabled();
    await expect(page.getByRole("combobox", { name: "Due date on a holiday" })).toBeDisabled();
    // The locked form shows the rule in force, not the proposed one.
    await expect(page.getByRole("combobox", { name: "Due date on a holiday" })).toHaveText("Move to the next working day");
    // Nothing changes until approval: the saved rule is still the old one after a reload.
    await page.reload();
    await expect(page.getByRole("combobox", { name: "Due date on a holiday" })).toHaveText("Move to the next working day");
  });

  test("the manager approves it and the organisation page shows the new rule", async ({ page, context, baseURL }) => {
    await signInAs(context, baseURL!, "TENANT_ADMIN");
    await submitPreviousWorkingDay(page);
    await switchRole(context, baseURL!, "MANAGER");
    await approveOrganisationChange(page);
    await page.goto("/en/settings/organisation");
    await expect(page.getByRole("combobox", { name: "Due date on a holiday" })).toHaveText("Move to the previous working day");
    await expect(page.getByText("Waiting for approval", { exact: true })).toHaveCount(0);
  });

  test("a user without settings.edit sees the settings read-only", async ({ page, context, baseURL }) => {
    await signInAs(context, baseURL!, "AUDITOR");
    await page.goto("/en/settings/organisation");
    await expect(page.getByRole("heading", { level: 1, name: "Organisation" })).toBeVisible();
    await expect(page.getByRole("combobox", { name: "Due date on a holiday" })).toBeDisabled();
    await expect(page.getByRole("checkbox", { name: "Monday" })).toBeDisabled();
    await expect(page.getByRole("button", { name: "Submit for approval" })).toBeDisabled();
  });

  test("working days cannot all be cleared", async ({ page, context, baseURL }) => {
    await signInAs(context, baseURL!, "TENANT_ADMIN");
    await page.goto("/en/settings/organisation");
    for (const day of ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"]) await page.getByRole("checkbox", { name: day }).click();
    await page.getByRole("button", { name: "Submit for approval" }).click();
    await expect(page.getByText("Choose at least one working day.")).toBeVisible();
    await expect(page.getByText("Waiting for approval", { exact: true })).toHaveCount(0);
  });

  test("history lists the submit and the approval with before/after values", async ({ page, context, baseURL }) => {
    await signInAs(context, baseURL!, "TENANT_ADMIN");
    await submitPreviousWorkingDay(page);
    await switchRole(context, baseURL!, "MANAGER");
    await approveOrganisationChange(page);
    await page.goto("/en/settings/organisation");
    await page.getByRole("button", { name: "History" }).click();
    const sheet = page.getByRole("dialog", { name: "History" });
    await expect(sheet.getByText("Submitted", { exact: true })).toBeVisible();
    await expect(sheet.getByText("Approved", { exact: true })).toBeVisible();
    await expect(sheet.getByText("Move to the next working day").first()).toBeVisible();
    await expect(sheet.getByText("Move to the previous working day").first()).toBeVisible();
  });

  test("a teller opening /settings sees the no-permission message", async ({ page, context, baseURL }) => {
    await signInAs(context, baseURL!, "TELLER");
    await page.goto("/en/settings");
    await expect(page.getByText("You can't open this page")).toBeVisible();
    await page.goto("/en/settings/organisation");
    await expect(page.getByText("You can't open this page")).toBeVisible();
  });

  test("the Amharic organisation page shows the fiscal year start as ሐምሌ 1", async ({ page, context, baseURL }) => {
    await signInAs(context, baseURL!, "TENANT_ADMIN");
    await page.goto("/am/settings/organisation");
    await expect(page.getByTestId("fiscal-month")).toHaveText("ሐምሌ");
    await expect(page.getByTestId("fiscal-day")).toHaveText("1");
  });

  test("organisation page fits a 390px phone and has no serious accessibility violations", async ({ page, context, baseURL }) => {
    await signInAs(context, baseURL!, "TENANT_ADMIN");
    for (const locale of ["en", "am"]) {
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.goto(`/${locale}/settings`);
      expect((await new AxeBuilder({ page }).analyze()).violations.filter(serious)).toEqual([]);
      await page.goto(`/${locale}/settings/organisation`);
      await expect(page.getByRole("button", { name: /Submit for approval|ለማጽደቅ አቅርብ/ })).toBeVisible();
      expect((await new AxeBuilder({ page }).analyze()).violations.filter(serious)).toEqual([]);
      await page.setViewportSize({ width: 390, height: 844 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth <= 0)).toBe(true);
    }
  });
});
