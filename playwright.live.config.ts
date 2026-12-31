// Smoke tests against the deployed site: LIVE_URL=https://… npx playwright test -c playwright.live.config.ts
// Signed-in checks also need LIVE_PASSWORD (the demo password); they are skipped without it.
import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "tests/live",
  workers: 1,
  timeout: 90_000,
  expect: { timeout: 45_000 }, // free Render services may need to wake up
  reporter: "list",
  use: {
    baseURL: process.env.LIVE_URL ?? "https://school-erp-frontend-lvyo.onrender.com",
    trace: "off",
    ...(process.env.PW_CHROMIUM ? { launchOptions: { executablePath: process.env.PW_CHROMIUM } } : {}),
  },
  projects: [{ name: "chromium", use: { ...devices["Desktop Chrome"] } }],
});
