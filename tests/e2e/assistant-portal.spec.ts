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

test.describe("portal assistant (student & guardian)", () => {
  test("student asks about own dues", async ({ page }) => {
    await login(page, "student1");
    await ask(page, "আমার বকেয়া কত?");
    await expect(page.getByTestId("chat-messages")).toContainText("কোনো বকেয়া নেই");
  });

  test("guardian narrows to one child with the picker", async ({ page }) => {
    await login(page, "guardian1");
    await page.getByRole("button", { name: "সহায়তা চ্যাট খুলুন" }).click();
    await page.getByLabel("কোন সন্তানের তথ্য").selectOption({ label: "ফারিহা ইসলাম" });
    await page.getByLabel("আপনার প্রশ্ন").fill("বকেয়া কত?");
    await page.getByRole("button", { name: "পাঠান", exact: true }).click();
    const msgs = page.getByTestId("chat-messages");
    await expect(msgs).toContainText("ফারিহা ইসলাম");
    await expect(msgs.locator('[data-role="assistant"]').last()).not.toContainText("তানভীর");
  });

  test("unknown question becomes a ticket, shown on the support page", async ({ page }) => {
    await login(page, "guardian1");
    await ask(page, "ইউনিফর্মের মাপ নিয়ে প্রশ্ন আছে");
    const form = page.getByRole("form", { name: "শিক্ষক বা অফিসকে জিজ্ঞেস করুন" });
    await form.getByRole("button", { name: "প্রশ্ন পাঠান" }).click();
    await expect(page.getByText("আপনার প্রশ্ন পাঠানো হয়েছে")).toBeVisible();
    await page.getByRole("link", { name: "সহায়তা", exact: true }).click();
    await expect(page).toHaveURL(/\/dashboard\/guardian\/support$/);
    const list = page.getByTestId("my-tickets");
    await expect(list).toContainText("ইউনিফর্মের মাপ নিয়ে প্রশ্ন আছে");
    await expect(list).toContainText("উত্তর: হ্যাঁ, দুই কিস্তিতে দেওয়া যাবে।");
  });

  test("leave form from the chat submits", async ({ page }) => {
    await login(page, "student1");
    await ask(page, "ছুটির আবেদন করতে চাই");
    const form = page.getByRole("form", { name: "ছুটির আবেদন" });
    await form.getByLabel("কারণ").fill("জ্বর হয়েছে");
    await form.getByRole("button", { name: "আবেদন জমা দিন" }).click();
    await expect(page.getByText("ছুটির আবেদন জমা হয়েছে")).toBeVisible();
  });

  test("another role cannot open the student support page", async ({ page }) => {
    await login(page, "guardian1");
    await page.goto("/dashboard/student/support");
    await expect(page).not.toHaveURL(/\/dashboard\/student\/support/);
  });
});
