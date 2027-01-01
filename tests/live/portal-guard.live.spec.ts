// Signed-out checks that need no password: portal assistant pages and APIs stay closed.
import { expect, test } from "@playwright/test";

for (const path of ["/dashboard/student/support", "/dashboard/guardian/support", "/dashboard/teacher/support", "/dashboard/headmaster/support"]) {
  test(`${path} needs login`, async ({ page }) => {
    await page.goto(path);
    await expect(page).toHaveURL(/\/login/);
  });
}

test("proxy refuses signed-out ticket and leave submits", async ({ page }) => {
  await page.goto("/");
  const codes = await page.evaluate(async () => {
    const post = (a: string) => fetch(`/api/assistant/${a}`, { method: "POST", headers: { "Content-Type": "application/json" }, body: "{}" }).then((r) => r.status);
    return [await post("ticket"), await post("leave"), await post("nope")];
  });
  expect(codes).toEqual([401, 401, 404]);
});

test("signed-out chat uses the public assistant (no personal answers)", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "সহায়তা চ্যাট খুলুন" }).click();
  await page.getByLabel("আপনার প্রশ্ন").fill("আমার বকেয়া কত?");
  await page.getByRole("button", { name: "পাঠান", exact: true }).click();
  const last = page.locator('[data-role="assistant"]').nth(1);
  await expect(last).toBeVisible();
  await expect(last).not.toContainText("মোট বকেয়া");
});
