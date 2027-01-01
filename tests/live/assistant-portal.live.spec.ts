// Step 2 against a real backend with the seeded demo data (needs LIVE_PASSWORD = the demo password).
import { expect, test, type Page } from "@playwright/test";

const PWD = process.env.LIVE_PASSWORD;
test.skip(!PWD, "LIVE_PASSWORD not set");

async function login(page: Page, username: string) {
  await page.goto("/login");
  await page.getByLabel("ইউজারনেম").fill(username);
  await page.getByLabel("পাসওয়ার্ড").fill(PWD!);
  await page.getByRole("button", { name: "লগইন" }).click();
  await expect(page).toHaveURL(/\/dashboard\//);
}
async function ask(page: Page, q: string) {
  if (!(await page.getByLabel("আপনার প্রশ্ন").isVisible())) await page.getByRole("button", { name: "সহায়তা চ্যাট খুলুন" }).click();
  const before = await page.locator('[data-role="assistant"]').count();
  await page.getByLabel("আপনার প্রশ্ন").fill(q);
  await page.getByRole("button", { name: "পাঠান", exact: true }).click();
  await expect(page.locator('[data-role="assistant"]')).toHaveCount(before + 1);
  return page.locator('[data-role="assistant"]').last();
}

test("student with dues: result and admit card are locked with the amount", async ({ page }) => {
  await login(page, "student2");
  await expect(await ask(page, "আমার বকেয়া কত?")).toContainText("মোট বকেয়া");
  const r = await ask(page, "আমার রেজাল্ট কী?");
  await expect(r).toContainText("বকেয়া থাকায় ফলাফল এখন বন্ধ");
  await expect(r).not.toContainText("জিপিএ");
});

test("student without dues sees the published result", async ({ page }) => {
  await login(page, "student1");
  await expect(await ask(page, "রেজাল্ট")).toContainText("জিপিএ");
  await expect(await ask(page, "ক্লাস টিচার কে?")).toContainText("শ্রেণি শিক্ষক");
});

test("guardian: child picker, ticket handover and support page", async ({ page }) => {
  await login(page, "guardian1");
  await page.getByRole("button", { name: "সহায়তা চ্যাট খুলুন" }).click();
  await page.getByLabel("কোন সন্তানের তথ্য").selectOption({ label: "ফারিহা ইসলাম" });
  const d = await ask(page, "বকেয়া কত?");
  await expect(d).toContainText("মোট বকেয়া");
  await expect(d).not.toContainText("তানভীর");
  const q = `ইউনিফর্মের মাপ নিয়ে প্রশ্ন ${Date.now()}`;
  await ask(page, q);
  await page.getByRole("form", { name: "শিক্ষক বা অফিসকে জিজ্ঞেস করুন" }).getByRole("button", { name: "প্রশ্ন পাঠান" }).click();
  await expect(page.getByText("আপনার প্রশ্ন পাঠানো হয়েছে")).toBeVisible();
  await page.getByRole("link", { name: "সহায়তা", exact: true }).click();
  await expect(page.getByTestId("my-tickets")).toContainText(q);
});
