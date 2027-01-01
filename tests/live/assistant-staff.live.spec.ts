// Step 3 on the live site, signed in with the public demo accounts.
import { expect, test } from "@playwright/test";
import { ask, login, logout } from "./demo-helpers";

test("teacher: classes, attendance, marks, approvals", async ({ page }) => {
  await login(page, "demo.teacher");
  await expect(await ask(page, "রবিবার আমার ক্লাস")).toContainText(/ক্লাস/);
  await expect(await ask(page, "কোন হাজিরা বাকি?")).toContainText(/হাজিরা|ছুটির দিন/);
  await expect(await ask(page, "কোন নম্বর বাকি?")).toContainText(/নম্বর/);
  await expect(await ask(page, "ক্লাস টিচার কে?")).toContainText("Class 8-A");
  await expect(await ask(page, "কী অনুমোদন বাকি?")).toContainText(/অপেক্ষমাণ|বাকি নেই/);
});

test("accountant and headmaster summaries", async ({ page }) => {
  await login(page, "demo.accountant");
  await expect(await ask(page, "আজকের আদায়")).toContainText("আজ আদায়");
  await expect(await ask(page, "মোট বকেয়া")).toContainText("মোট বকেয়া");
  await logout(page);
  await login(page, "demo.headmaster");
  await expect(await ask(page, "কী অনুমোদন বাকি?")).toContainText("অনুমোদন");
  await expect(await ask(page, "আজকের হাজিরা")).toContainText(/হাজিরা|ছুটির দিন|উপস্থিতি/);
  await logout(page);
  await login(page, "demo.admin");
  await expect(await ask(page, "নতুন জিজ্ঞাসা")).toContainText("জিজ্ঞাসা");
});

test("guardian question → class teacher reply → guardian sees it", async ({ page }) => {
  const q = `ইউনিফর্ম সেলাইয়ের দোকানের নাম জানতে চাই ${Date.now()}`;
  await login(page, "demo.guardian");
  await ask(page, q);
  await page.getByRole("form", { name: "শিক্ষক বা অফিসকে জিজ্ঞেস করুন" }).getByRole("button", { name: "প্রশ্ন পাঠান" }).click();
  await expect(page.getByText("আপনার প্রশ্ন পাঠানো হয়েছে")).toBeVisible();
  await logout(page);

  await login(page, "demo.teacher");
  await page.goto("/dashboard/teacher/support");
  const item = page.getByTestId("inbox").getByRole("listitem").filter({ hasText: q });
  await item.getByLabel("উত্তর", { exact: true }).fill("ফেব্রুয়ারির প্রথম সপ্তাহে।");
  await item.getByRole("button", { name: "উত্তর পাঠান" }).click();
  await expect(item).toContainText("উত্তর: ফেব্রুয়ারির প্রথম সপ্তাহে।");
  await logout(page);

  await login(page, "demo.guardian");
  await page.goto("/dashboard/guardian/support");
  await expect(page.getByTestId("my-tickets").getByRole("listitem").filter({ hasText: q })).toContainText("উত্তর: ফেব্রুয়ারির প্রথম সপ্তাহে।");
});
