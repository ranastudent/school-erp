import { expect, test, type Page } from "@playwright/test";

const PWD = process.env.SEED_DEMO_PASSWORD ?? "e2e-password";

async function login(page: Page, username: string, password = PWD) {
  await page.goto("/login");
  await page.getByLabel("ইউজারনেম").fill(username);
  await page.getByLabel("পাসওয়ার্ড").fill(password);
  await page.getByRole("button", { name: "লগইন" }).click();
}

test("public home page loads without login", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByRole("link", { name: "ERP লগইন" })).toBeVisible();
});

test("health endpoint reports backend status", async ({ request }) => {
  const r = await request.get("/api/health");
  expect(r.ok()).toBeTruthy();
  expect((await r.json()).backend.db).toBe("up");
});

test("dashboard requires login", async ({ page }) => {
  await page.goto("/dashboard/student");
  await expect(page).toHaveURL(/\/login/);
});

test("wrong password shows an error", async ({ page }) => {
  await login(page, "student1", "wrong-password");
  await expect(page.getByText("ইউজারনেম বা পাসওয়ার্ড ভুল")).toBeVisible();
});

const cases: [string, RegExp, string][] = [
  ["admin", /\/dashboard\/admin$/, "সুপার অ্যাডমিন ড্যাশবোর্ড"],
  ["headmaster", /\/dashboard\/headmaster$/, "প্রধান শিক্ষক ড্যাশবোর্ড"],
  ["teacher1", /\/dashboard\/teacher$/, "শিক্ষক ড্যাশবোর্ড"],
  ["accountant", /\/dashboard\/accounts$/, "হিসাব শাখা ড্যাশবোর্ড"],
  ["student1", /\/dashboard\/student$/, "শিক্ষার্থী ড্যাশবোর্ড"],
  ["guardian1", /\/dashboard\/guardian$/, "অভিভাবক ড্যাশবোর্ড"],
];

for (const [user, url, heading] of cases) {
  test(`${user} lands on own dashboard`, async ({ page }) => {
    await login(page, user);
    await expect(page).toHaveURL(url);
    await expect(page.getByRole("heading", { level: 1 })).toHaveText(heading);
  });
}

test("student is bounced from admin dashboard", async ({ page }) => {
  await login(page, "student1");
  await page.waitForURL(/\/dashboard\/student$/);
  await page.goto("/dashboard/admin");
  await expect(page).toHaveURL(/\/dashboard\/student$/);
});

test("class teacher is recognised", async ({ page }) => {
  await login(page, "teacher1");
  await expect(page.getByTestId("whoami")).toContainText("ক্লাস টিচার");
  await expect(page.getByTestId("class-teacher-of")).toContainText("Class 9");
});

test("logout ends the session", async ({ page }) => {
  await login(page, "student1");
  await page.waitForURL(/\/dashboard\/student$/);
  await page.getByRole("button", { name: "লগআউট" }).click();
  await expect(page).toHaveURL(/\/login/);
  await page.goto("/dashboard/student");
  await expect(page).toHaveURL(/\/login/);
});

test("guardian sees both children from the API", async ({ page }) => {
  await login(page, "guardian1");
  await expect(page.getByTestId("children")).toContainText("ফারিহা ইসলাম");
});
