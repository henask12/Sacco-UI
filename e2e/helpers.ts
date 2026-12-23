import type { BrowserContext, Page } from "@playwright/test";

/**
 * Signs in with the development sign-in cookies. Each test gets its own sample-data sandbox
 * unless it passes one, so parallel tests never see each other's changes.
 */
export async function signInAs(context: BrowserContext, baseURL: string, role: string, sandbox: string = crypto.randomUUID()) {
  await context.addCookies([
    { name: "sacco_dev_role", value: role, url: baseURL },
    { name: "sacco_dev_sandbox", value: sandbox, url: baseURL },
  ]);
  return sandbox;
}

/** Switches the signed-in role and keeps the sandbox (as the real dev sign-in does). */
export async function switchRole(context: BrowserContext, baseURL: string, role: string) {
  await context.addCookies([{ name: "sacco_dev_role", value: role, url: baseURL }]);
}

/** Calls the sample-data API through the app's BFF proxy with the page's cookies. */
export async function apiCall(page: Page, method: string, path: string, init: { headers?: Record<string, string>; body?: unknown } = {}) {
  const response = await page.request.fetch(`/api/proxy${path}`, {
    method,
    headers: { "content-type": "application/json", ...init.headers },
    data: init.body === undefined ? undefined : JSON.stringify(init.body),
  });
  return { status: response.status(), headers: response.headers(), body: await response.json().catch(() => null) };
}

export async function noHorizontalOverflow(page: Page) {
  return page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth <= 0);
}
