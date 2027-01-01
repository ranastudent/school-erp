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

test("home page offers the Android app as a download", async ({ page, request }) => {
  await page.goto("/");
  const link = page.getByRole("link", { name: "Download for Android" });
  await expect(link).toHaveAttribute("href", "/downloads/school-erp.apk");
  const r = await request.get("/downloads/school-erp.apk");
  expect(r.status()).toBe(200);
  expect(r.headers()["content-type"]).toBe("application/vnd.android.package-archive");
  expect(r.headers()["content-disposition"]).toContain("attachment");
  const body = await r.body();
  expect(body.subarray(0, 2).toString()).toBe("PK"); // an APK is a zip
});

test("inside the Android app the download button is hidden", async ({ browser }) => {
  const ctx = await browser.newContext({ userAgent: "Mozilla/5.0 (Linux; Android 14) Chrome/130 Mobile SchoolERPApp/1.0.0" });
  const page = await ctx.newPage();
  await page.goto("/");
  await expect(page.getByRole("link", { name: "ERP লগইন" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Download for Android" })).toHaveCount(0);
  await ctx.close();
});

test("home page has the how-to-use video in Bangla and English", async ({ page, request }) => {
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "কীভাবে ব্যবহার করবেন" })).toBeVisible();
  const video = page.getByTestId("tutorial-video");
  await expect(video).toHaveAttribute("aria-label", "স্কুল ERP ব্যবহারের ভিডিও নির্দেশিকা");
  // Starts in the site's language.
  await expect(video).toHaveAttribute("src", "/videos/tutorial-bn.mp4");
  await expect(video).toHaveAttribute("poster", "/videos/tutorial-bn-poster.jpg");
  const voice = page.getByRole("group", { name: "ভিডিওর ভাষা" });
  await expect(voice.getByRole("button", { name: "🔊 বাংলা" })).toHaveAttribute("aria-pressed", "true");
  await voice.getByRole("button", { name: "🔊 English" }).click();
  await expect(video).toHaveAttribute("src", "/videos/tutorial-en.mp4");
  await expect(voice.getByRole("button", { name: "🔊 English" })).toHaveAttribute("aria-pressed", "true");
  for (const l of ["bn", "en"]) {
    const r = await request.get(`/videos/tutorial-${l}.mp4`, { headers: { Range: "bytes=0-15" } });
    expect([200, 206]).toContain(r.status());
    expect(r.headers()["content-type"]).toBe("video/mp4");
    expect((await r.body()).subarray(4, 8).toString()).toBe("ftyp"); // an MP4 file
  }
});

test("switching the video language keeps the place in the tour", async ({ page }) => {
  await page.goto("/");
  const video = page.getByTestId("tutorial-video");
  await video.evaluate(async (v: HTMLVideoElement) => {
    v.muted = true;
    v.load();
    await new Promise((ok) => v.addEventListener("loadedmetadata", ok, { once: true }));
    v.currentTime = 30; // inside the "light and dark mode" step
  });
  await page.getByRole("button", { name: "🔊 English" }).click();
  await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.currentTime)).toBeGreaterThan(31.5);
  const at = await video.evaluate((v: HTMLVideoElement) => v.currentTime);
  expect(at).toBeCloseTo(32.18, 0);
});

test("in English the video starts in English", async ({ page, context }) => {
  await context.addCookies([{ name: "erp_lang", value: "en", url: "http://localhost:3100" }]);
  await page.goto("/");
  await expect(page.getByTestId("tutorial-video")).toHaveAttribute("src", "/videos/tutorial-en.mp4");
  await expect(page.getByRole("group", { name: "Video language" }).getByRole("button", { name: "🔊 English" })).toHaveAttribute("aria-pressed", "true");
});

test("language switch turns the site into English and back", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "ERP লগইন" })).toBeVisible();
  await page.getByRole("button", { name: "EN", exact: true }).click();
  await expect(page.getByRole("heading", { name: "Welcome to Adarsha High School" })).toBeVisible();
  await expect(page.locator("html")).toHaveAttribute("lang", "en");
  await page.getByRole("link", { name: "ERP sign in" }).click();
  await expect(page.getByRole("heading", { name: "ERP sign in" })).toBeVisible();
  await page.getByRole("button", { name: "বাং", exact: true }).click();
  await expect(page.getByRole("heading", { name: "ERP লগইন" })).toBeVisible();
});

test("theme switch goes dark, is remembered, and goes back to light", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/");
  const html = page.locator("html");
  await expect(html).not.toHaveClass(/dark/);
  await page.getByTestId("theme-toggle").click();
  await expect(html).toHaveClass(/dark/);
  await page.reload();
  await expect(html).toHaveClass(/dark/);
  await page.getByTestId("theme-toggle").click();
  await expect(html).not.toHaveClass(/dark/);
});

test("with no choice saved, the theme follows the device", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "dark" });
  await page.goto("/login");
  await expect(page.locator("html")).toHaveClass(/dark/);
});

test("in English the assistant is asked for English answers", async ({ page, context }) => {
  await context.addCookies([{ name: "erp_lang", value: "en", url: "http://localhost:3100" }]);
  await page.goto("/");
  await page.getByRole("button", { name: "Open support chat" }).click();
  await page.getByPlaceholder("Type a question…").fill("hello");
  await page.getByRole("button", { name: "Send", exact: true }).click();
  await expect(page.getByTestId("chat-messages")).toContainText("English answer to: hello");
});
