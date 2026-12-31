import { expect, test, type Page } from "@playwright/test";

async function ask(page: Page, q: string) {
  await page.getByLabel("আপনার প্রশ্ন").fill(q);
  await page.getByRole("button", { name: "পাঠান", exact: true }).click();
}

test.describe("public support assistant", () => {
  test("answers an admission question with a table and source", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "সহায়তা চ্যাট খুলুন" }).click();
    const chat = page.getByRole("dialog", { name: "সহায়তা চ্যাট" });
    await expect(chat).toContainText("সহায়ক");
    await ask(page, "ভর্তির ফি কত?");
    await expect(chat.getByTestId("chat-messages")).toContainText("আবেদন ফি ৫০০ টাকা");
    await expect(chat).toContainText("উৎস: ভর্তি বিজ্ঞপ্তি ২০২৭");
  });

  test("suggestion chips ask a question", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "সহায়তা চ্যাট খুলুন" }).click();
    await page.getByRole("button", { name: "পরবর্তী ছুটি কবে?" }).click();
    await expect(page.getByTestId("chat-messages")).toContainText("শহীদ দিবস");
  });

  test("unknown question offers the inquiry form, which submits", async ({ page }) => {
    await page.goto("/");
    await page.getByRole("button", { name: "সহায়তা চ্যাট খুলুন" }).click();
    await ask(page, "হোস্টেলের খাবার কেমন?");
    const form = page.getByRole("form", { name: "অফিসে প্রশ্ন পাঠান" });
    await expect(form).toBeVisible();
    await expect(form.getByLabel("প্রশ্ন")).toHaveValue("হোস্টেলের খাবার কেমন?");
    await form.getByLabel("আপনার নাম").fill("পরীক্ষা অভিভাবক");
    await form.getByLabel("ফোন নম্বর").fill("01711-111111");
    await form.getByRole("button", { name: "অফিসে পাঠান" }).click();
    await expect(page.getByText("আপনার প্রশ্ন অফিসে পাঠানো হয়েছে")).toBeVisible();
  });

  test("proxy rejects unknown actions and signed-out ticket/leave", async ({ request }) => {
    expect((await request.post("/api/assistant/nope", { data: {} })).status()).toBe(404);
    expect((await request.post("/api/assistant/ticket", { data: {} })).status()).toBe(401);
    expect((await request.post("/api/assistant/leave", { data: {} })).status()).toBe(401);
  });
});
