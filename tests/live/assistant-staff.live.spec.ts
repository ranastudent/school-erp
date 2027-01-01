// Step 3 against a real backend with the seeded demo data (needs LIVE_PASSWORD = the demo password).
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
async function logout(page: Page) {
  await page.getByRole("button", { name: "লগআউট" }).click();
  await expect(page).not.toHaveURL(/\/dashboard/);
}
async function ask(page: Page, q: string) {
  if (!(await page.getByLabel("আপনার প্রশ্ন").isVisible())) await page.getByRole("button", { name: "সহায়তা চ্যাট খুলুন" }).click();
  const before = await page.locator('[data-role="assistant"]').count();
  await page.getByLabel("আপনার প্রশ্ন").fill(q);
  await page.getByRole("button", { name: "পাঠান", exact: true }).click();
  await expect(page.locator('[data-role="assistant"]')).toHaveCount(before + 1);
  return page.locator('[data-role="assistant"]').last();
}

test("teacher: classes, attendance, marks", async ({ page }) => {
  await login(page, "teacher1");
  await expect(await ask(page, "রবিবার আমার ক্লাস")).toContainText(/ক্লাস/);
  await expect(await ask(page, "কোন হাজিরা বাকি?")).toContainText(/হাজিরা/);
  await expect(await ask(page, "কোন নম্বর বাকি?")).toContainText(/নম্বর/);
});

test("accountant and headmaster summaries", async ({ page }) => {
  await login(page, "accountant");
  await expect(await ask(page, "আজকের আদায়")).toContainText("আজ আদায়");
  await expect(await ask(page, "মোট বকেয়া")).toContainText("মোট বকেয়া");
  await logout(page);
  await login(page, "headmaster");
  await expect(await ask(page, "কী অনুমোদন বাকি?")).toContainText("অনুমোদন");
  await expect(await ask(page, "আজকের হাজিরা")).toContainText(/হাজিরা|ছুটির দিন|উপস্থিতি/);
});

test("guardian question → class teacher reply → guardian sees it", async ({ page }) => {
  const q = `ক্রীড়া প্রতিযোগিতার তারিখ জানতে চাই ${Date.now()}`;
  await login(page, "guardian1");
  await ask(page, q);
  await page.getByRole("form", { name: "শিক্ষক বা অফিসকে জিজ্ঞেস করুন" }).getByRole("button", { name: "প্রশ্ন পাঠান" }).click();
  await expect(page.getByText("আপনার প্রশ্ন পাঠানো হয়েছে")).toBeVisible();
  await logout(page);

  await login(page, "teacher1");
  await page.goto("/dashboard/teacher/support");
  const item = page.getByTestId("inbox").getByRole("listitem").filter({ hasText: q });
  await item.getByLabel("উত্তর", { exact: true }).fill("ফেব্রুয়ারির প্রথম সপ্তাহে।");
  await item.getByRole("button", { name: "উত্তর পাঠান" }).click();
  await expect(item).toContainText("উত্তর: ফেব্রুয়ারির প্রথম সপ্তাহে।");
  await logout(page);

  await login(page, "guardian1");
  await page.goto("/dashboard/guardian/support");
  await expect(page.getByTestId("my-tickets").getByRole("listitem").filter({ hasText: q })).toContainText("উত্তর: ফেব্রুয়ারির প্রথম সপ্তাহে।");
});
