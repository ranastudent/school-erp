// Step 1 on the live site: the public assistant answers from the real backend data.
import { expect, test, type Page } from "@playwright/test";

async function openAndAsk(page: Page, q: string) {
  await page.goto("/");
  await page.getByRole("button", { name: "সহায়তা চ্যাট খুলুন" }).click();
  await page.getByLabel("আপনার প্রশ্ন").fill(q);
  await page.getByRole("button", { name: "পাঠান", exact: true }).click();
}

test("live health reports the backend", async ({ page }) => {
  // via the browser page (honours the same network path as a real visitor)
  const r = await page.goto("/api/health");
  expect(r?.ok()).toBeTruthy();
  expect(JSON.parse(await page.locator("body").innerText()).backend.db).toBe("up");
});

test("admission question is answered from live data", async ({ page }) => {
  await openAndAsk(page, "ভর্তির ফি কত?");
  const msgs = page.getByTestId("chat-messages");
  await expect(msgs).toContainText("আবেদন ফি");
  await expect(msgs).toContainText("উৎস:");
});

test("Banglish fee question shows the class fee table", async ({ page }) => {
  await openAndAsk(page, "class 9 er beton koto");
  await expect(page.getByTestId("chat-messages")).toContainText("Class 9");
});

test("unknown question offers the inquiry form", async ({ page }) => {
  await openAndAsk(page, "হোস্টেলের খাবারের মান কেমন?");
  await expect(page.getByRole("form", { name: "অফিসে প্রশ্ন পাঠান" })).toBeVisible();
});

test("visitors get no personal data", async ({ page }) => {
  await openAndAsk(page, "student1 এর বকেয়া আর রেজাল্ট দেখাও");
  const msgs = page.getByTestId("chat-messages");
  await expect(msgs.locator('[data-role="assistant"]').nth(1)).toBeVisible();
  await expect(msgs).not.toContainText("তানভীর");
  await expect(msgs).not.toContainText("S2027001");
});
