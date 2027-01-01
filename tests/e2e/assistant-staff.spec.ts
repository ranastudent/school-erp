import { expect, test, type Page } from "@playwright/test";

const PWD = process.env.SEED_DEMO_PASSWORD ?? "e2e-password";

async function login(page: Page, username: string) {
  await page.goto("/login");
  await page.getByLabel("ইউজারনেম").fill(username);
  await page.getByLabel("পাসওয়ার্ড").fill(PWD);
  await page.getByRole("button", { name: "লগইন" }).click();
  await expect(page).toHaveURL(/\/dashboard\//);
}
async function ask(page: Page, q: string) {
  await page.getByRole("button", { name: "সহায়তা চ্যাট খুলুন" }).click();
  await page.getByLabel("আপনার প্রশ্ন").fill(q);
  await page.getByRole("button", { name: "পাঠান", exact: true }).click();
}

test.describe("staff assistant and inbox", () => {
  test("teacher sees today's classes", async ({ page }) => {
    await login(page, "teacher1");
    await ask(page, "আজ আমার ক্লাস");
    await expect(page.getByTestId("chat-messages")).toContainText("Class 9-A · বাংলা");
  });

  test("headmaster sees pending approvals", async ({ page }) => {
    await login(page, "headmaster");
    await ask(page, "কী অনুমোদন বাকি?");
    await expect(page.getByTestId("chat-messages")).toContainText("অনুমোদনের অপেক্ষায়");
  });

  test("accountant sees collection", async ({ page }) => {
    await login(page, "accountant");
    await ask(page, "আজকের আদায়");
    await expect(page.getByTestId("chat-messages")).toContainText("আজ আদায় ১,২০০ টাকা");
  });

  test("class teacher answers a guardian question from the inbox", async ({ page }) => {
    // a guardian asks first
    await login(page, "guardian1");
    await ask(page, "বার্ষিক ক্রীড়া কবে হবে জানতে চাই");
    await page.getByRole("form", { name: "শিক্ষক বা অফিসকে জিজ্ঞেস করুন" }).getByRole("button", { name: "প্রশ্ন পাঠান" }).click();
    await expect(page.getByText("আপনার প্রশ্ন পাঠানো হয়েছে")).toBeVisible();
    await page.getByRole("button", { name: "লগআউট" }).click();
    await expect(page).not.toHaveURL(/\/dashboard/);

    await login(page, "teacher1");
    await page.getByRole("link", { name: "সহায়তা", exact: true }).click();
    await expect(page).toHaveURL(/\/dashboard\/teacher\/support$/);
    const item = page.getByTestId("inbox").getByRole("listitem").filter({ hasText: "বার্ষিক ক্রীড়া কবে হবে জানতে চাই" });
    await expect(item).toContainText("আবুল কালাম");
    await item.getByLabel("উত্তর", { exact: true }).fill("ফেব্রুয়ারির প্রথম সপ্তাহে।");
    await item.getByRole("button", { name: "উত্তর পাঠান" }).click();
    await expect(item).toContainText("উত্তর: ফেব্রুয়ারির প্রথম সপ্তাহে।");
    await page.getByRole("button", { name: "লগআউট" }).click();
    await expect(page).not.toHaveURL(/\/dashboard/);

    await login(page, "guardian1");
    await page.goto("/dashboard/guardian/support");
    await expect(page.getByTestId("my-tickets")).toContainText("উত্তর: ফেব্রুয়ারির প্রথম সপ্তাহে।");
  });

  test("accountant inbox only shows fee questions", async ({ page }) => {
    await login(page, "accountant");
    await page.goto("/dashboard/accounts/support");
    await expect(page.getByTestId("inbox")).toContainText("ভর্তি ফি কিস্তিতে");
    await expect(page.getByTestId("inbox")).not.toContainText("বার্ষিক ক্রীড়া");
  });

  test("student cannot open a staff inbox", async ({ page }) => {
    await login(page, "student1");
    await page.goto("/dashboard/headmaster/support");
    await expect(page).not.toHaveURL(/headmaster\/support/);
  });
});
