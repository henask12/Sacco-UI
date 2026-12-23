import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { apiCall, noHorizontalOverflow, signInAs, switchRole } from "./helpers";

test("the manager's inbox lists the three seeded requests to decide", async ({ page, context, baseURL }) => {
  await signInAs(context, baseURL!, "MANAGER");
  await page.goto("/en/approvals");
  await expect(page.getByRole("heading", { name: "Approvals", level: 1 })).toBeVisible();
  await expect(page.getByRole("tab", { name: "To decide", selected: true })).toBeVisible();
  const rows = page.getByRole("table").getByRole("row");
  await expect(rows).toHaveCount(4); // header + 3
  await expect(page.getByRole("link", { name: "Gerji" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Employer letter" })).toBeVisible();
  await expect(page.getByRole("link", { name: /Eid al-Adha/ })).toBeVisible();
});

test("approving a branch request marks it approved and lowers the waiting count", async ({ page, context, baseURL }) => {
  await signInAs(context, baseURL!, "MANAGER");
  await page.goto("/en/approvals");
  await expect(page.getByTestId("approvals-count")).toHaveText("3");
  await page.getByRole("link", { name: "Gerji" }).click();
  await expect(page.getByRole("heading", { level: 1 })).toContainText("Gerji");
  await expect(page.getByRole("cell", { name: "GERJI", exact: true })).toBeVisible();
  await page.getByRole("button", { name: "Approve" }).click();
  const dialog = page.getByRole("dialog", { name: "Approve this change?" });
  await dialog.getByRole("button", { name: "Approve" }).click();
  await expect(page.getByText("The decision is saved.")).toBeVisible();
  await expect(page.getByTestId("request-status")).toHaveText("Approved");
  await expect(page.getByText("Decided by")).toBeVisible();
  await expect(page.getByTestId("approvals-count")).toHaveText("2");
});

test("returning needs a reason and shows it on the request", async ({ page, context, baseURL }) => {
  await signInAs(context, baseURL!, "MANAGER");
  await page.goto("/en/approvals");
  await page.getByRole("link", { name: "Employer letter" }).click();
  await page.getByRole("button", { name: "Return for correction" }).click();
  const dialog = page.getByRole("dialog", { name: "Return this change for correction?" });
  await dialog.getByRole("button", { name: "Return for correction" }).click();
  await expect(dialog.getByText("A reason is required.")).toBeVisible();
  await dialog.getByRole("textbox", { name: "Reason" }).fill("Only FAYDA is mandatory for now.");
  await dialog.getByRole("button", { name: "Return for correction" }).click();
  await expect(page.getByTestId("request-status")).toHaveText("Returned for changes");
  await expect(page.getByText("Only FAYDA is mandatory for now.")).toBeVisible();
});

test("the maker sees their own request without decision buttons", async ({ page, context, baseURL }) => {
  await signInAs(context, baseURL!, "TENANT_ADMIN");
  await page.goto("/en/approvals");
  await expect(page.getByRole("tab", { name: "To decide" })).toHaveCount(0);
  await page.getByRole("tab", { name: "Submitted by me" }).click();
  await page.getByRole("link", { name: "Gerji" }).click();
  await expect(page.getByText("You submitted this change. Another user with approval rights must decide it.")).toBeVisible();
  await expect(page.getByRole("button", { name: "Approve" })).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Reject" })).toHaveCount(0);
});

test("a request decided elsewhere shows its final status instead of failing", async ({ page, context, baseURL }) => {
  await signInAs(context, baseURL!, "MANAGER");
  await page.goto("/en/approvals");
  await page.getByRole("link", { name: /Eid al-Adha/ }).click();
  await expect(page.getByRole("button", { name: "Approve" })).toBeVisible();
  // Someone else (the same sandbox, through the API) approves it first.
  const id = page.url().split("/").pop()!;
  const read = await apiCall(page, "GET", `/api/v1/approvals/${id}`);
  const decided = await apiCall(page, "POST", `/api/v1/approvals/${id}/approve`, { headers: { "If-Match": read.headers.etag!, "Idempotency-Key": crypto.randomUUID() }, body: {} });
  expect(decided.status).toBe(200);
  await page.getByRole("button", { name: "Approve" }).click();
  await page.getByRole("dialog", { name: "Approve this change?" }).getByRole("button", { name: "Approve" }).click();
  await expect(page.getByText("Someone else has already decided this request.")).toBeVisible();
  await expect(page.getByTestId("request-status")).toHaveText("Approved");
});

test("the submitter can open the request after switching roles in the same browser", async ({ page, context, baseURL }) => {
  await signInAs(context, baseURL!, "TENANT_ADMIN");
  await page.goto("/en/approvals?view=MINE");
  await expect(page.getByRole("link", { name: "Gerji" })).toBeVisible();
  await switchRole(context, baseURL!, "MANAGER");
  await page.goto("/en/approvals");
  await expect(page.getByRole("link", { name: "Gerji" })).toBeVisible();
});

test("change request page fits a 390px phone in Amharic", async ({ page, context, baseURL }) => {
  await signInAs(context, baseURL!, "MANAGER");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/am/approvals");
  await page.getByRole("link", { name: "ገርጂ" }).click();
  await expect(page.getByTestId("change-diff-stacked")).toBeVisible();
  expect(await noHorizontalOverflow(page)).toBe(true);
});

test("approvals pages have no serious accessibility violations in en and am", async ({ page, context, baseURL }) => {
  await signInAs(context, baseURL!, "MANAGER");
  for (const locale of ["en", "am"]) {
    await page.goto(`/${locale}/approvals`);
    await expect(page.getByRole("table")).toBeVisible();
    let results = await new AxeBuilder({ page }).analyze();
    expect(results.violations.filter((v) => v.impact === "serious" || v.impact === "critical")).toEqual([]);
    await page.getByRole("table").getByRole("link").first().click();
    await expect(page.getByTestId("request-status")).toBeVisible();
    results = await new AxeBuilder({ page }).analyze();
    expect(results.violations.filter((v) => v.impact === "serious" || v.impact === "critical")).toEqual([]);
  }
});

test("a user without approvals.view gets the no-permission message", async ({ page, context, baseURL }) => {
  await signInAs(context, baseURL!, "TELLER");
  await page.goto("/en/approvals");
  await expect(page.getByText("You can't open this page")).toBeVisible();
});

test("on a phone the menu leads to the approvals inbox", async ({ page, context, baseURL }) => {
  await signInAs(context, baseURL!, "MANAGER");
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/en");
  await page.getByRole("button", { name: "Menu" }).click();
  await page.getByRole("dialog").getByRole("link", { name: /^Approvals/ }).click();
  await expect(page.getByRole("heading", { name: "Approvals", level: 1 })).toBeVisible();
  await expect(page.getByRole("table").getByRole("link", { name: "Gerji" })).toBeVisible();
});
