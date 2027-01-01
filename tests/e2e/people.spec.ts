// Students, guardians and teachers: add, import, first sign-in. Needs the real backend
// (E2E_API_URL with a seeded test database); the mock API does not implement /api/people.
import { expect, test, type Page } from "@playwright/test";

test.skip(!process.env.E2E_API_URL, "needs a real backend (E2E_API_URL)");
test.describe.configure({ mode: "serial" });

const PWD = process.env.SEED_DEMO_PASSWORD ?? "e2e-password";
const tag = Date.now().toString().slice(-6);
const phone = (n: number) => `0198${tag}${n}`.slice(0, 11);

async function login(page: Page, username: string, password = PWD) {
  await page.goto("/login");
  await page.getByLabel("ইউজারনেম").fill(username);
  await page.getByLabel("পাসওয়ার্ড", { exact: true }).fill(password);
  await page.getByRole("button", { name: "লগইন" }).click();
  await page.waitForURL(/\/dashboard/);
}

let student = { username: "", password: "" };

test("headmaster enrols a student with a guardian and gets one-time passwords", async ({ page }) => {
  await login(page, "headmaster");
  await page.getByRole("navigation", { name: "শিক্ষার্থী ও শিক্ষক" }).getByRole("link", { name: "নতুন ভর্তি" }).click();
  await expect(page.getByRole("heading", { name: "নতুন শিক্ষার্থী ভর্তি" })).toBeVisible();
  const form = page.getByRole("form", { name: "নতুন শিক্ষার্থী ভর্তি" });
  await form.getByLabel("নাম", { exact: true }).fill(`E2E ছাত্র ${tag}`);
  await form.getByLabel("শাখা").selectOption({ label: "Class 9 · A" });
  await form.getByLabel("অভিভাবকের নাম").fill(`E2E অভিভাবক ${tag}`);
  await form.getByLabel("অভিভাবকের ফোন").fill(phone(1));
  await form.getByRole("button", { name: "ভর্তি করুন" }).click();
  await expect(page.getByRole("status")).toContainText(`E2E ছাত্র ${tag}`);
  const creds = page.getByRole("region", { name: "নতুন অ্যাকাউন্টের লগইন তথ্য" });
  await expect(creds.getByTestId("cred-username")).toHaveCount(2);
  student = {
    username: (await creds.getByTestId("cred-username").nth(1).textContent())!,
    password: (await creds.getByTestId("cred-password").nth(1).textContent())!,
  };
  expect(student.username).toMatch(/^s\d{7,}$/);
});

test("a class list is checked row by row, then imported", async ({ page }) => {
  await login(page, "headmaster");
  await page.goto("/dashboard/people/import");
  const csv = (rows: string[]) => ({ name: "list.csv", mimeType: "text/csv", buffer: Buffer.from("\uFEFF" + rows.join("\r\n")) });
  const head = "নাম,শ্রেণি,শাখা,রোল,অভিভাবকের ফোন";
  await page.getByLabel("CSV ফাইল").setInputFiles(csv([head, `E2E Import A ${tag},9,A,,${phone(2)}`, `E2E Import B ${tag},42,A,,`]));
  await page.getByRole("button", { name: /যাচাই করুন/ }).click();
  await expect(page.getByText("ঠিক আছে: ১ জন · ভুল আছে: ১টি সারি")).toBeVisible();
  await expect(page.getByText("শ্রেণি বা শাখা মেলেনি")).toBeVisible();
  await expect(page.getByRole("button", { name: /জনকে ভর্তি করুন/ })).toHaveCount(0);

  await page.getByLabel("CSV ফাইল").setInputFiles(csv([head, `E2E Import A ${tag},9,A,,${phone(2)}`, `E2E Import B ${tag},8,A,,${phone(2)}`]));
  await page.getByRole("button", { name: /যাচাই করুন/ }).click();
  await page.getByRole("button", { name: "২ জনকে ভর্তি করুন" }).click();
  await expect(page.getByText("২ জন শিক্ষার্থী ভর্তি হয়েছে।")).toBeVisible();
  // two students, one shared guardian
  await expect(page.getByTestId("cred-username")).toHaveCount(3);

  await page.goto(`/dashboard/people?q=${encodeURIComponent(`E2E Import A ${tag}`)}`);
  await expect(page.getByRole("link", { name: `E2E Import A ${tag}` })).toBeVisible();
  await expect(page.getByText("প্রথম লগইন বাকি")).toBeVisible();
});

test("headmaster adds a teacher", async ({ page }) => {
  await login(page, "headmaster");
  await page.goto("/dashboard/people/teachers");
  const form = page.getByRole("form", { name: "নতুন শিক্ষক" });
  await form.getByLabel("নাম", { exact: true }).fill(`E2E শিক্ষক ${tag}`);
  await form.getByLabel("পদবি").fill("সহকারী শিক্ষক");
  await form.getByLabel("শিক্ষাগত যোগ্যতা").fill("বিএসসি");
  await form.getByRole("button", { name: "যোগ করুন" }).click();
  await expect(page.getByTestId("cred-username")).toHaveText(/^t\d{7,}$/);
  await expect(page.getByRole("button", { name: `নিষ্ক্রিয়: E2E শিক্ষক ${tag}` })).toBeVisible();
});

test("the new student must set their own password at first sign-in", async ({ page }) => {
  await login(page, student.username, student.password);
  await expect(page).toHaveURL(/\/dashboard\/profile\/password\?first=1/);
  await expect(page.getByText("প্রথমবার লগইন করেছেন")).toBeVisible();
  await page.getByLabel("বর্তমান পাসওয়ার্ড").fill(student.password);
  await page.getByLabel("নতুন পাসওয়ার্ড", { exact: true }).fill("my-own-pass-1");
  await page.getByLabel("নতুন পাসওয়ার্ড আবার").fill("my-own-pass-1");
  await page.getByRole("button", { name: "পাসওয়ার্ড বদলান" }).click();
  await expect(page.getByText("পাসওয়ার্ড বদলানো হয়েছে।")).toBeVisible();

  await page.getByRole("button", { name: "লগআউট" }).click();
  await page.waitForURL(/\/login/);
  await login(page, student.username, "my-own-pass-1");
  await expect(page).toHaveURL(/\/dashboard\/student/);
});

test("other roles cannot open people management", async ({ page }) => {
  await login(page, "teacher1");
  await page.goto("/dashboard/people");
  await expect(page).toHaveURL(/\/dashboard\/teacher/);
});
