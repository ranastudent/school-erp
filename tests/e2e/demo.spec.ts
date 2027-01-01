import { expect, test } from "@playwright/test";

test("home page links to the demo accounts", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "ডেমো দেখুন" }).click();
  await expect(page).toHaveURL(/\/login#demo$/);
  await expect(page.getByRole("heading", { name: "ডেমো অ্যাকাউন্টে ঘুরে দেখুন" })).toBeVisible();
  await expect(page.getByTestId("demo-password")).toHaveText("demo1234");
});

test("one click logs in as a demo role and shows the demo banner", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: "শিক্ষার্থী হিসেবে ডেমোতে ঢুকুন" }).click();
  await expect(page).toHaveURL(/\/dashboard\/student$/);
  await expect(page.getByRole("note")).toContainText("এটি একটি ডেমো অ্যাকাউন্ট");
  await expect(page.getByTestId("whoami")).toContainText("রাহিম হাসান");
});

test("normal users see no demo banner", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("ইউজারনেম").fill("student1");
  await page.getByLabel("পাসওয়ার্ড").fill(process.env.SEED_DEMO_PASSWORD ?? "e2e-password");
  await page.getByRole("button", { name: "লগইন" }).click();
  await expect(page).toHaveURL(/\/dashboard\/student$/);
  await expect(page.getByRole("note")).toHaveCount(0);
});
