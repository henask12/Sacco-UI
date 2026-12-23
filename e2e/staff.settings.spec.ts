import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { apiCall, signInAs, switchRole } from "./helpers";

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

test.describe("branches", () => {
  async function openBranch(page: Page, name: string) {
    await page.goto("/en/settings/branches");
    await page.getByRole("link", { name, exact: true }).click();
    await expect(page.getByRole("heading", { level: 1, name })).toBeVisible();
  }

  test("a tenant admin adds a branch; it shows Pending approval until the manager approves", async ({ page, context, baseURL }) => {
    await signInAs(context, baseURL!, "TENANT_ADMIN");
    await page.goto("/en/settings/branches");
    await page.getByRole("link", { name: "New branch" }).click();
    await page.getByRole("textbox", { name: "Code" }).fill("KAZANCHIS");
    await page.getByRole("textbox", { name: "Name (English)" }).fill("Kazanchis");
    await page.getByRole("textbox", { name: "Name (Amharic)" }).fill("ካዛንቺስ");
    await choose(page, "Region", "Addis Ababa");
    await choose(page, "Zone or sub-city", "Arada");
    await page.getByRole("button", { name: "Submit for approval" }).click();
    await expect(page.getByText("Sent for approval. Nothing changes until another user approves it.")).toBeVisible();
    await page.goto("/en/settings/branches");
    const row = page.getByRole("row").filter({ hasText: "KAZANCHIS" });
    await expect(row.getByText("Pending approval")).toBeVisible();
    await switchRole(context, baseURL!, "MANAGER");
    await page.goto("/en/approvals");
    await page.getByRole("link", { name: "Kazanchis" }).click();
    await page.getByRole("button", { name: "Approve" }).click();
    await page.getByRole("dialog", { name: "Approve this change?" }).getByRole("button", { name: "Approve" }).click();
    await expect(page.getByTestId("request-status")).toHaveText("Approved");
    await page.goto("/en/settings/branches");
    await expect(page.getByRole("row").filter({ hasText: "KAZANCHIS" }).getByText("Active", { exact: true })).toBeVisible();
  });

  test("a branch code already in use can be corrected and sent again", async ({ page, context, baseURL }) => {
    await signInAs(context, baseURL!, "TENANT_ADMIN");
    await page.goto("/en/settings/branches/new");
    await page.getByRole("textbox", { name: "Code" }).fill("BOLE");
    await page.getByRole("textbox", { name: "Name (English)" }).fill("Bole East");
    await page.getByRole("textbox", { name: "Name (Amharic)" }).fill("ምሥራቅ ቦሌ");
    await choose(page, "Region", "Addis Ababa");
    await page.getByRole("button", { name: "Submit for approval" }).click();
    await expect(page.getByText("Another branch already uses this code.")).toBeVisible();
    await page.getByRole("textbox", { name: "Code" }).fill("BOLE-EAST");
    await page.getByRole("button", { name: "Submit for approval" }).click();
    await expect(page.getByText("Sent for approval. Nothing changes until another user approves it.")).toBeVisible();
  });

  test("approving the seeded Gerji request makes the branch Active", async ({ page, context, baseURL }) => {
    await signInAs(context, baseURL!, "MANAGER");
    await page.goto("/en/approvals");
    await page.getByRole("link", { name: "Gerji" }).click();
    await page.getByRole("button", { name: "Approve" }).click();
    await page.getByRole("dialog", { name: "Approve this change?" }).getByRole("button", { name: "Approve" }).click();
    await expect(page.getByTestId("request-status")).toHaveText("Approved");
    await page.goto("/en/settings/branches");
    await expect(page.getByRole("row").filter({ hasText: "GERJI" }).getByText("Active", { exact: true })).toBeVisible();
  });

  test("a branch whose code is in use cannot change its code", async ({ page, context, baseURL }) => {
    await signInAs(context, baseURL!, "TENANT_ADMIN");
    await openBranch(page, "Bole");
    await expect(page.getByText("This code is in use and can't change.")).toBeVisible();
    await page.getByRole("link", { name: "Edit" }).click();
    await expect(page.getByRole("textbox", { name: "Code" })).toBeDisabled();
    await expect(page.getByText("This code is in use and can't change.")).toBeVisible();
  });

  test("editing a branch someone else just changed asks to reload and keeps the typed values", async ({ page, context, baseURL }) => {
    await signInAs(context, baseURL!, "TENANT_ADMIN");
    await openBranch(page, "Bole");
    await page.getByRole("link", { name: "Edit" }).click();
    await page.waitForURL(/\/edit$/);
    await expect(page.getByRole("textbox", { name: "Name (English)" })).toHaveValue("Bole");
    const id = page.url().split("/").at(-2)!;
    await page.getByRole("textbox", { name: "Name (English)" }).fill("Bole Main");
    // Meanwhile another change to the same branch is submitted and approved.
    const read = await apiCall(page, "GET", `/api/v1/branches/${id}`);
    const b = read.body;
    const other = await apiCall(page, "PUT", `/api/v1/branches/${id}`, {
      headers: { "If-Match": read.headers.etag! },
      body: { code: b.code, nameEn: b.nameEn, nameAm: b.nameAm, regionId: b.regionId, zoneId: b.zoneId, woredaId: b.woredaId, kebele: b.kebele, phone: "0116612241", managerId: b.managerId },
    });
    expect(other.status).toBe(202);
    await switchRole(context, baseURL!, "MANAGER");
    const request = await apiCall(page, "GET", `/api/v1/approvals/${other.body.changeRequestId}`);
    expect((await apiCall(page, "POST", `/api/v1/approvals/${other.body.changeRequestId}/approve`, { headers: { "If-Match": request.headers.etag!, "Idempotency-Key": crypto.randomUUID() }, body: {} })).status).toBe(200);
    await switchRole(context, baseURL!, "TENANT_ADMIN");
    await page.getByRole("button", { name: "Submit for approval" }).click();
    await expect(page.getByText(/Someone else changed this record/)).toBeVisible();
    await expect(page.getByRole("textbox", { name: "Name (English)" })).toHaveValue("Bole Main");
    await page.getByRole("button", { name: "Reload" }).click();
    await expect(page.getByRole("textbox", { name: "Name (English)" })).toHaveValue("Bole Main");
    await expect(page.getByRole("textbox", { name: "Phone" })).toHaveValue("0116612241");
    await page.getByRole("button", { name: "Submit for approval" }).click();
    await expect(page.getByText("Sent for approval. Nothing changes until another user approves it.")).toBeVisible();
  });

  test("a branch with a pending change cannot be edited again", async ({ page, context, baseURL }) => {
    await signInAs(context, baseURL!, "TENANT_ADMIN");
    await openBranch(page, "Gerji");
    await expect(page.getByText("Waiting for approval", { exact: true })).toBeVisible();
    await expect(page.getByRole("link", { name: "Edit" })).toHaveCount(0);
    await expect(page.getByRole("button", { name: "Edit" })).toBeDisabled();
    // Not approved yet, so there is nothing to activate or deactivate.
    await expect(page.getByRole("button", { name: /^(Activate|Deactivate)$/ })).toHaveCount(0);
    await expect(page.getByText("A change is waiting for approval. You can edit again after it is decided.").first()).toBeVisible();
  });

  test("deactivating a branch waits for approval", async ({ page, context, baseURL }) => {
    await signInAs(context, baseURL!, "TENANT_ADMIN");
    await openBranch(page, "Merkato");
    await page.getByRole("button", { name: "Deactivate" }).click();
    await page.getByRole("alertdialog", { name: "Deactivate this branch?" }).getByRole("button", { name: "Deactivate" }).click();
    await expect(page.getByRole("alertdialog")).toHaveCount(0);
    await expect(page.getByText("Sent for approval. Nothing changes until another user approves it.")).toBeVisible();
    await expect(page.getByText("Waiting for approval", { exact: true })).toBeVisible();
    await expect(page.getByTestId("record-status")).toHaveText("Active");
    // With a change pending, Edit and Deactivate are locked.
    await expect(page.getByRole("button", { name: "Deactivate" })).toBeDisabled();
    await expect(page.getByRole("button", { name: "Edit" })).toBeDisabled();
  });

  test("the branches list fits a 390px phone (table scrolls, actions visible)", async ({ page, context, baseURL }) => {
    await signInAs(context, baseURL!, "TENANT_ADMIN");
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto("/am/settings/branches");
    await expect(page.getByRole("table")).toBeVisible();
    await expect(page.getByRole("link", { name: "አዲስ ቅርንጫፍ" })).toBeInViewport();
    expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth <= 0)).toBe(true);
  });

  test("region choice limits the zone list", async ({ page, context, baseURL }) => {
    await signInAs(context, baseURL!, "TENANT_ADMIN");
    await page.goto("/en/settings/branches/new");
    await choose(page, "Region", "Oromia");
    await page.getByRole("combobox", { name: "Zone or sub-city" }).click();
    await expect(page.getByRole("option", { name: "East Shewa" })).toBeVisible();
    await expect(page.getByRole("option", { name: "Bole" })).toHaveCount(0);
    await page.keyboard.press("Escape");
    await choose(page, "Region", "Addis Ababa");
    await expect(page.getByRole("combobox", { name: "Zone or sub-city" })).toHaveText("Choose…");
    await page.getByRole("combobox", { name: "Zone or sub-city" }).click();
    await expect(page.getByRole("option", { name: "Bole" })).toBeVisible();
    await expect(page.getByRole("option", { name: "East Shewa" })).toHaveCount(0);
  });

  test("branch pages have no serious accessibility violations in en and am", async ({ page, context, baseURL }) => {
    await signInAs(context, baseURL!, "TENANT_ADMIN");
    for (const locale of ["en", "am"]) {
      for (const path of ["/settings/branches", "/settings/branches/new"]) {
        await page.goto(`/${locale}${path}`);
        await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
        await page.waitForLoadState("networkidle");
        expect((await new AxeBuilder({ page }).analyze()).violations.filter(serious)).toEqual([]);
      }
      await page.goto(`/${locale}/settings/branches`);
      await page.getByRole("table").getByRole("link").first().click();
      await expect(page.getByTestId("record-status")).toBeVisible();
      expect((await new AxeBuilder({ page }).analyze()).violations.filter(serious)).toEqual([]);
    }
  });
});

test.describe("reference lists", () => {
  const LISTS = ["Member categories", "KYC document types", "Relationship types", "Occupations", "Loan purposes", "Collateral types", "Exit reasons", "Rejection reasons", "Reversal reasons", "Hold reasons"];
  const picker = (page: Page) => page.getByRole("navigation", { name: "Reference lists" });

  test("each reference list opens from the picker", async ({ page, context, baseURL }) => {
    await signInAs(context, baseURL!, "TENANT_ADMIN");
    await page.goto("/en/settings/reference-lists");
    await expect(page).toHaveURL(/\/settings\/reference-lists\/member-category$/);
    for (const name of LISTS) {
      await picker(page).getByRole("link", { name }).click();
      await expect(page.getByRole("heading", { level: 2, name })).toBeVisible();
      await expect(picker(page).getByRole("link", { name })).toHaveAttribute("aria-current", "page");
    }
  });

  test("adding a loan purpose sends it for approval", async ({ page, context, baseURL }) => {
    await signInAs(context, baseURL!, "TENANT_ADMIN");
    await page.goto("/en/settings/reference-lists/loan-purpose");
    await page.getByRole("button", { name: "Add item" }).click();
    const dialog = page.getByRole("dialog", { name: "New item" });
    await dialog.getByRole("textbox", { name: "Code" }).fill("SOLAR");
    await dialog.getByRole("textbox", { name: "Name (English)" }).fill("Solar panels");
    await dialog.getByRole("textbox", { name: "Name (Amharic)" }).fill("የፀሐይ ኃይል");
    await dialog.getByRole("spinbutton", { name: "Order" }).fill("9");
    await dialog.getByRole("button", { name: "Submit for approval" }).click();
    await expect(dialog).toHaveCount(0);
    await expect(page.getByText("Sent for approval. Nothing changes until another user approves it.")).toBeVisible();
    await expect(page.getByRole("row").filter({ hasText: "SOLAR" }).getByText("Pending approval")).toBeVisible();
  });

  test("KYC document types show Mandatory and Has expiry; other lists don't", async ({ page, context, baseURL }) => {
    await signInAs(context, baseURL!, "TENANT_ADMIN");
    await page.goto("/en/settings/reference-lists/kyc-document-type");
    await expect(page.getByRole("columnheader", { name: "Mandatory" })).toBeVisible();
    await expect(page.getByRole("columnheader", { name: "Has an expiry date" })).toBeVisible();
    await page.getByRole("button", { name: "Add item" }).click();
    await expect(page.getByRole("dialog").getByRole("checkbox", { name: "Mandatory" })).toBeVisible();
    await page.keyboard.press("Escape");
    await page.goto("/en/settings/reference-lists/occupation");
    await expect(page.getByRole("heading", { level: 2, name: "Occupations" })).toBeVisible();
    await expect(page.getByRole("columnheader", { name: "Mandatory" })).toHaveCount(0);
    await expect(page.getByRole("columnheader", { name: "Has an expiry date" })).toHaveCount(0);
    await page.goto("/en/settings/reference-lists/collateral-type");
    await expect(page.getByRole("columnheader", { name: "Default haircut" })).toBeVisible();
  });

  test("deactivating an occupation needs approval and shows Pending on the row", async ({ page, context, baseURL }) => {
    await signInAs(context, baseURL!, "TENANT_ADMIN");
    await page.goto("/en/settings/reference-lists/occupation");
    const row = page.getByRole("row").filter({ hasText: "MERCHANT" });
    await row.getByRole("button", { name: /^Deactivate/ }).click();
    await page.getByRole("alertdialog", { name: "Deactivate this item?" }).getByRole("button", { name: "Deactivate" }).click();
    await expect(page.getByRole("alertdialog")).toHaveCount(0);
    await expect(page.getByText("Sent for approval. Nothing changes until another user approves it.")).toBeVisible();
    await expect(row.getByText("Pending", { exact: true })).toBeVisible();
    await expect(row.getByText("Active", { exact: true })).toBeVisible();
    await expect(row.getByRole("button", { name: /^Edit/ })).toBeDisabled();
  });

  test("editing an item keeps its code when the code is in use", async ({ page, context, baseURL }) => {
    await signInAs(context, baseURL!, "TENANT_ADMIN");
    await page.goto("/en/settings/reference-lists/kyc-document-type");
    await page.getByRole("row").filter({ hasText: "PASSPORT" }).getByRole("button", { name: /^Edit/ }).click();
    const dialog = page.getByRole("dialog", { name: "Edit item" });
    await expect(dialog.getByRole("textbox", { name: "Name (English)" })).toHaveValue("Passport");
    await dialog.getByRole("textbox", { name: "Name (English)" }).fill("Passport (any country)");
    await dialog.getByRole("button", { name: "Submit for approval" }).click();
    await expect(page.getByText("Sent for approval. Nothing changes until another user approves it.")).toBeVisible();
    await expect(page.getByRole("row").filter({ hasText: "PASSPORT" }).getByText("Pending", { exact: true })).toBeVisible();
  });

  test("an unknown list shows the not-found page", async ({ page, context, baseURL }) => {
    await signInAs(context, baseURL!, "TENANT_ADMIN");
    await page.goto("/en/settings/reference-lists/not-a-list");
    await expect(page.getByText("Page not found")).toBeVisible();
  });

  test("reference lists fit a phone with a list select and pass axe in en and am", async ({ page, context, baseURL }) => {
    await signInAs(context, baseURL!, "TENANT_ADMIN");
    for (const locale of ["en", "am"]) {
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.goto(`/${locale}/settings/reference-lists/kyc-document-type`);
      await expect(page.getByRole("table")).toBeVisible();
      expect((await new AxeBuilder({ page }).analyze()).violations.filter(serious)).toEqual([]);
      await page.setViewportSize({ width: 390, height: 844 });
      await expect(page.getByTestId("reference-list-select")).toBeVisible();
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth <= 0)).toBe(true);
    }
    await page.goto("/en/settings/reference-lists/kyc-document-type");
    await page.getByTestId("reference-list-select").click();
    await page.getByRole("option", { name: "Hold reasons" }).click();
    await expect(page.getByRole("heading", { level: 2, name: "Hold reasons" })).toBeVisible();
  });
});

test.describe("holidays", () => {
  const row = (page: Page, name: string) => page.getByRole("row").filter({ hasText: name });

  test("2019 E.C. lists Enkutatash on Meskerem 1 and Genna on Tahsas 29", async ({ page, context, baseURL }) => {
    await signInAs(context, baseURL!, "TENANT_ADMIN");
    await page.goto("/en/settings/holidays");
    await expect(page.getByTestId("holiday-year")).toHaveText("2019");
    await expect(row(page, "Enkutatash")).toContainText("Meskerem 1, 2019");
    await expect(row(page, "Genna")).toContainText("Tahsas 29, 2019");
    await expect(row(page, "Eid al-Adha")).toContainText("Pending approval");
  });

  test("switching to Gregorian lists the 2027 holidays", async ({ page, context, baseURL }) => {
    await signInAs(context, baseURL!, "TENANT_ADMIN");
    await page.goto("/en/settings/holidays");
    await page.getByRole("banner").getByRole("group", { name: "Calendar" }).getByRole("button", { name: "Gregorian" }).click();
    await expect(page.getByTestId("holiday-year")).toHaveText("2026");
    await page.getByRole("button", { name: "Next year" }).click();
    await expect(page.getByTestId("holiday-year")).toHaveText("2027");
    await expect(row(page, "Genna")).toContainText("7 Jan 2027");
    await expect(row(page, "International Labour Day")).toContainText("1 May 2027");
    await page.getByRole("button", { name: "Previous year" }).click();
    await expect(page.getByTestId("holiday-year")).toHaveText("2026");
    await expect(row(page, "Enkutatash")).toBeVisible();
  });

  test("adding a holiday sends it for approval", async ({ page, context, baseURL }) => {
    await signInAs(context, baseURL!, "TENANT_ADMIN");
    await page.goto("/en/settings/holidays");
    await page.getByRole("button", { name: "Add holiday" }).click();
    const dialog = page.getByRole("dialog", { name: "New holiday" });
    await dialog.getByRole("button", { name: /^Date/ }).click();
    await page.getByRole("combobox", { name: "Year" }).selectOption("2019");
    await page.getByRole("combobox", { name: "Month" }).selectOption({ label: "Megabit" });
    await page.getByRole("button", { name: "Megabit 15, 2019" }).click();
    await dialog.getByRole("textbox", { name: "Name (English)" }).fill("Sample closing day");
    await dialog.getByRole("textbox", { name: "Name (Amharic)" }).fill("የናሙና ዝግ ቀን");
    await choose(page, "Repeats", "Does not repeat");
    await dialog.getByRole("button", { name: "Submit for approval" }).click();
    await expect(dialog).toHaveCount(0);
    await expect(page.getByText("Sent for approval. Nothing changes until another user approves it.")).toBeVisible();
    await expect(row(page, "Sample closing day")).toContainText("Megabit 15, 2019");
    await expect(row(page, "Sample closing day")).toContainText("Pending approval");
  });

  test("removing a holiday needs approval", async ({ page, context, baseURL }) => {
    await signInAs(context, baseURL!, "TENANT_ADMIN");
    await page.goto("/en/settings/holidays");
    await row(page, "Meskel").getByRole("button", { name: /^Remove/ }).click();
    await page.getByRole("alertdialog", { name: "Remove this holiday?" }).getByRole("button", { name: "Remove" }).click();
    await expect(page.getByRole("alertdialog")).toHaveCount(0);
    await expect(page.getByText("Sent for approval. Nothing changes until another user approves it.")).toBeVisible();
    await expect(row(page, "Meskel")).toContainText("Pending");
    await expect(row(page, "Meskel").getByRole("button", { name: /^Remove/ })).toBeDisabled();
    await switchRole(context, baseURL!, "MANAGER");
    await page.goto("/en/approvals");
    await page.getByRole("link", { name: "Meskel" }).click();
    await page.getByRole("button", { name: "Approve" }).click();
    await page.getByRole("dialog", { name: "Approve this change?" }).getByRole("button", { name: "Approve" }).click();
    await expect(page.getByTestId("request-status")).toHaveText("Approved");
    await page.goto("/en/settings/holidays");
    await expect(row(page, "Enkutatash")).toBeVisible();
    await expect(row(page, "Meskel")).toHaveCount(0);
  });

  test("the page shows the tenant's holiday shift rule", async ({ page, context, baseURL }) => {
    await signInAs(context, baseURL!, "TENANT_ADMIN");
    await page.goto("/en/settings/holidays");
    const note = page.getByTestId("holiday-rule");
    await expect(note).toContainText("Move to the next working day");
    await expect(note).toContainText("Monday, Tuesday, Wednesday, Thursday, Friday, Saturday");
    await note.getByRole("link", { name: "Change in organisation settings" }).click();
    await expect(page.getByRole("heading", { level: 1, name: "Organisation" })).toBeVisible();
  });

  test("holidays fit a phone and pass axe in en and am", async ({ page, context, baseURL }) => {
    await signInAs(context, baseURL!, "TENANT_ADMIN");
    for (const locale of ["en", "am"]) {
      await page.setViewportSize({ width: 1280, height: 900 });
      await page.goto(`/${locale}/settings/holidays`);
      await expect(page.getByRole("table")).toBeVisible();
      expect((await new AxeBuilder({ page }).analyze()).violations.filter(serious)).toEqual([]);
      await page.setViewportSize({ width: 390, height: 844 });
      expect(await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth <= 0)).toBe(true);
    }
  });
});
