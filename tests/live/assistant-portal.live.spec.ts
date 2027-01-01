// Step 2 on the live site, signed in with the public demo accounts.
import { expect, test } from "@playwright/test";
import { ask, login } from "./demo-helpers";

test("demo accounts are listed and one click signs in", async ({ page }) => {
  await page.goto("/login");
  await expect(page.getByTestId("demo-password")).not.toBeEmpty();
  await page.getByRole("button", { name: "শিক্ষার্থী হিসেবে ডেমোতে ঢুকুন" }).click();
  await expect(page).toHaveURL(/\/dashboard\/student$/);
  await expect(page.getByRole("note")).toContainText("ডেমো অ্যাকাউন্ট");
});

test("student with dues: result and admit card are locked with the amount", async ({ page }) => {
  await login(page, "demo.student2");
  await expect(await ask(page, "আমার বকেয়া কত?")).toContainText("মোট বকেয়া");
  const r = await ask(page, "আমার রেজাল্ট কী?");
  await expect(r).toContainText("বকেয়া থাকায় ফলাফল এখন বন্ধ");
  await expect(r).not.toContainText("জিপিএ");
  await expect(await ask(page, "প্রবেশপত্র পাবো?")).toContainText("প্রবেশপত্র এখন বন্ধ");
});

test("student without dues sees the published result and class teacher", async ({ page }) => {
  await login(page, "demo.student");
  await expect(await ask(page, "আমার বকেয়া কত?")).toContainText("কোনো বকেয়া নেই");
  await expect(await ask(page, "রেজাল্ট")).toContainText("জিপিএ");
  await expect(await ask(page, "ক্লাস টিচার কে?")).toContainText("ডেমো শিক্ষক");
});

test("guardian: child picker, ticket handover and support page", async ({ page }) => {
  await login(page, "demo.guardian");
  await page.getByRole("button", { name: "সহায়তা চ্যাট খুলুন" }).click();
  await page.getByLabel("কোন সন্তানের তথ্য").selectOption({ label: "সুমাইয়া আক্তার" });
  const d = await ask(page, "বকেয়া কত?");
  await expect(d).toContainText("মোট বকেয়া");
  await expect(d).not.toContainText("রাহিম");
  const q = `ইউনিফর্মের মাপ নিয়ে প্রশ্ন ${Date.now()}`;
  await ask(page, q);
  await page.getByRole("form", { name: "শিক্ষক বা অফিসকে জিজ্ঞেস করুন" }).getByRole("button", { name: "প্রশ্ন পাঠান" }).click();
  await expect(page.getByText("আপনার প্রশ্ন পাঠানো হয়েছে")).toBeVisible();
  await page.getByRole("link", { name: "সহায়তা", exact: true }).click();
  await expect(page.getByTestId("my-tickets")).toContainText(q);
});
