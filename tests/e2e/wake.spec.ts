import { expect, test } from "@playwright/test";

const MOCK = `http://localhost:${process.env.MOCK_API_PORT ?? 4100}`;

test.describe("wake screen for the sleeping free API", () => {
  test.skip(!!process.env.E2E_API_URL, "needs the mock API's sleep hook");

  test("asleep → bear screen with timer → page opens by itself", async ({ page, request, context }) => {
    await context.clearCookies();
    await request.get(`${MOCK}/__sleep?ms=5000`);
    await page.goto("/");
    await expect(page).toHaveURL(/\/wake\?next=%2F$/);
    await expect(page.getByRole("img", { name: /bear sleeping/ })).toBeVisible();
    await expect(page.getByTestId("wake-title")).toHaveText("The server is waking up…");
    await expect(page.getByText("free plan, which puts the server to sleep")).toBeVisible();
    await expect(page.getByTestId("wake-timer")).not.toHaveText("0:00");
    await expect(page.getByRole("img", { name: /awake and standing/ })).toBeVisible({ timeout: 20_000 });
    await expect(page).toHaveURL(/\/$/, { timeout: 10_000 });
    await expect(page.getByRole("link", { name: "ERP লগইন" })).toBeVisible();
  });

  test("returns to the page that was asked for", async ({ page, request, context }) => {
    await context.clearCookies();
    await request.get(`${MOCK}/__sleep?ms=3000`);
    await page.goto("/login");
    await expect(page).toHaveURL(/\/wake\?next=%2Flogin$/);
    await expect(page).toHaveURL(/\/login$/, { timeout: 25_000 });
    await expect(page.getByRole("heading", { name: "ERP লগইন" })).toBeVisible();
  });

  test("awake API: no wake screen, and outside destinations are ignored", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/$/);
    await page.goto("/wake?next=//evil.example");
    await expect(page).toHaveURL(/\/$/, { timeout: 20_000 });
  });
});
