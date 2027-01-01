// Live tests sign in with the public demo accounts; the password is read from the login page.
import { expect, type Page } from "@playwright/test";

let cached: string | undefined;
export async function demoPassword(page: Page) {
  if (cached) return cached;
  await page.goto("/login");
  cached = (await page.getByTestId("demo-password").innerText()).trim();
  return cached;
}

export async function login(page: Page, username: string) {
  const pwd = await demoPassword(page);
  await page.goto("/login");
  await page.getByLabel("ইউজারনেম").fill(username);
  await page.getByLabel("পাসওয়ার্ড").fill(pwd);
  await page.getByRole("button", { name: "লগইন" }).click();
  await expect(page).toHaveURL(/\/dashboard\//);
}

export async function logout(page: Page) {
  await page.getByRole("button", { name: "লগআউট" }).click();
  await expect(page).not.toHaveURL(/\/dashboard/);
}

export async function ask(page: Page, q: string) {
  if (!(await page.getByLabel("আপনার প্রশ্ন").isVisible())) await page.getByRole("button", { name: "সহায়তা চ্যাট খুলুন" }).click();
  const before = await page.locator('[data-role="assistant"]').count();
  await page.getByLabel("আপনার প্রশ্ন").fill(q);
  await page.getByRole("button", { name: "পাঠান", exact: true }).click();
  await expect(page.locator('[data-role="assistant"]')).toHaveCount(before + 1);
  return page.locator('[data-role="assistant"]').last();
}
