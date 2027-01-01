// Fee page for students and guardians. Needs the real backend (E2E_API_URL); the backend there
// has no SSLCommerz store configured, so online payment shows as switched off.
import { expect, test, type Page } from "@playwright/test";

test.skip(!process.env.E2E_API_URL, "needs a real backend (E2E_API_URL)");

const PWD = process.env.SEED_DEMO_PASSWORD ?? "e2e-password";
async function login(page: Page, username: string) {
  await page.goto("/login");
  await page.getByLabel("ইউজারনেম").fill(username);
  await page.getByLabel("পাসওয়ার্ড", { exact: true }).fill(PWD);
  await page.getByRole("button", { name: "লগইন" }).click();
  await page.waitForURL(/\/dashboard/);
}

test("a student sees invoices, dues and the lock status", async ({ page }) => {
  await login(page, "student1");
  await page.getByRole("link", { name: "ফি ও পেমেন্ট" }).click();
  await expect(page.getByRole("heading", { name: "ফি ও পেমেন্ট" })).toBeVisible();
  await expect(page.getByText("মোট ফি")).toBeVisible();
  await expect(page.getByText(/অ্যাডমিট কার্ড ও রেজাল্ট/)).toBeVisible();
  await expect(page.getByText("অনলাইন পেমেন্ট এখনো চালু হয়নি। স্কুলের হিসাব শাখায় পরিশোধ করুন।")).toBeVisible();
});

test("a guardian sees each child; other roles cannot open the page", async ({ page }) => {
  await login(page, "guardian1");
  await page.goto("/dashboard/fees");
  await expect(page.getByRole("region")).toHaveCount(2);
  await page.getByRole("button", { name: "লগআউট" }).click();
  await page.waitForURL(/\/login/);
  await login(page, "accountant");
  await page.goto("/dashboard/fees");
  await expect(page).toHaveURL(/\/dashboard\/accounts/);
});
