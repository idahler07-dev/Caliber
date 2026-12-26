import { expect, test, type Page } from "@playwright/test";
import { Client } from "pg";

// Onboarding runs on brand-new accounts, so it never touches the shared test student.
test.use({ storageState: { cookies: [], origins: [] } });
test.describe.configure({ mode: "serial" }); // one worker, so cleanup cannot delete another test's account
test.beforeEach(({}, info) => {
  test.skip(info.project.name !== "laptop", "laptop only; phone layout is covered by page specs");
});

async function cleanup() {
  const c = new Client({ connectionString: process.env.DATABASE_URL });
  await c.connect();
  await c.query(`delete from "User" where email like 'e2e-onb-%@caliber.example'`);
  await c.end();
}
test.beforeAll(cleanup);
test.afterAll(cleanup);

let n = 0;
async function freshStudent(page: Page) {
  const email = `e2e-onb-${Date.now()}-${n++}@caliber.example`;
  const req = page.context().request;
  const { csrfToken } = await (await req.get("/api/auth/csrf")).json();
  const res = await req.post("/api/auth/callback/demo", { form: { csrfToken, email, callbackUrl: "/onboarding" } });
  expect(res.ok(), "demo sign-in (needs DEMO_MODE=true)").toBeTruthy();
  await page.goto("/onboarding");
  await expect(page.getByLabel("Your first name")).toBeVisible();
  return email;
}

async function firstStep(page: Page) {
  await page.getByLabel("Your first name").fill("Dana");
  await page.locator("#age-gate-checkbox").click();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByRole("heading", { name: /What grade are you in/ })).toBeVisible();
}

// each Skip moves to the next question once the page has changed
async function skipQuestions(page: Page, count: number) {
  for (let i = 0; i < count; i++) {
    const h = await page.getByRole("heading", { level: 1 }).innerText();
    await page.getByRole("button", { name: "Skip", exact: true }).click();
    await expect(page.getByRole("heading", { level: 1 })).not.toHaveText(h);
  }
}

async function skipAll(page: Page) {
  await skipQuestions(page, 6);
  await expect(page.getByRole("heading", { name: /You're all set/ })).toBeVisible({ timeout: 10_000 });
}

test.describe("Cal's onboarding", () => {
  test("the first step needs a name and the 13+ confirmation", async ({ page }) => {
    await freshStudent(page);
    await page.getByLabel("Your first name").fill("");
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(page.getByText("Tell Cal what to call you.")).toBeVisible();
    await page.getByLabel("Your first name").fill("Dana");
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(page.getByText("Tick the box to continue").first()).toBeVisible();
    await expect(page.getByLabel("Your first name")).toBeVisible(); // still on step one
    // Skip and Back are off on the first step
    await expect(page.getByRole("button", { name: "Skip", exact: true })).toBeHidden();
    await expect(page.getByRole("button", { name: /Back/ })).toBeHidden();
  });

  test("Back and Skip work after step one, and never offer Plus", async ({ page }) => {
    await freshStudent(page);
    await firstStep(page);
    await expect(page.getByRole("button", { name: "Skip", exact: true })).toBeEnabled();
    await expect(page.locator("body")).not.toContainText(/\bPlus\b/);
    await page.getByRole("button", { name: /Back/ }).click();
    await expect(page.getByLabel("Your first name")).toHaveValue("Dana");
  });

  test("tapping an answer moves on by itself", async ({ page }) => {
    await freshStudent(page);
    await firstStep(page);
    await page.getByRole("radio", { name: "Grade 11" }).click();
    await expect(page.getByRole("heading", { name: /When do you want to start college/ })).toBeVisible();
  });

  test("skipping everything reaches a recap that says what was skipped, then Home", async ({ page }) => {
    await freshStudent(page);
    await firstStep(page);
    await skipAll(page);
    await expect(page.getByText(/^Skipped: grade, start year, country, budget, subject, SAT/)).toBeVisible();
    await page.getByRole("button", { name: /Go to my plan/ }).click();
    await page.waitForURL(/\/home/);
  });

  test("'Change answers' on the recap goes back and keeps the answers", async ({ page }) => {
    await freshStudent(page);
    await firstStep(page);
    await skipAll(page);
    await page.getByRole("button", { name: "Change answers" }).click();
    await expect(page.getByLabel("Your first name")).toHaveValue("Dana");
    await page.getByLabel("Your first name").fill("Dana K");
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(page.getByRole("heading", { name: /What grade are you in/ })).toBeVisible();
    await skipAll(page);
    await expect(page.getByRole("heading", { name: "You're all set, Dana K" })).toBeVisible();
  });

  test("a booked SAT date survives resume and completion", async ({ page }) => {
    const email = await freshStudent(page);
    await firstStep(page);
    await skipQuestions(page, 5);
    await page.getByRole("radio", { name: /It's booked/ }).click();
    const date = "2028-03-04";
    await page.getByLabel("Test date").fill(date);
    const saved = page.waitForResponse((res) => res.url().endsWith("/api/onboarding") &&
      res.request().method() === "PATCH" && res.request().postDataJSON().satTestDate === date);
    await page.getByRole("button", { name: "Continue" }).click();
    expect((await saved).ok()).toBeTruthy();
    await page.reload();
    await expect(page.getByRole("heading", { name: /You're all set/ })).toBeVisible({ timeout: 15_000 });
    await expect(page.getByLabel("Your student card")).toContainText(date);
    await page.getByRole("button", { name: "Go to my plan" }).click();
    await page.waitForURL(/\/home/);
    const c = new Client({ connectionString: process.env.DATABASE_URL });
    await c.connect();
    try {
      const r = await c.query(`select to_char(p."satTestDate", 'YYYY-MM-DD') as booked_date from "StudentProfile" p join "User" u on u.id=p."userId" where u.email=$1`, [email]);
      expect(r.rows[0].booked_date).toBe(date);
    } finally {
      await c.end();
    }
  });

  test("answers are saved in the background: reload mid-way and carry on", async ({ page }) => {
    const email = await freshStudent(page);
    await firstStep(page);
    await page.getByRole("button", { name: "Skip", exact: true }).click();
    await expect(page.getByRole("heading", { name: /When do you want to start college/ })).toBeVisible();
    // wait for the background save of the step
    await expect
      .poll(async () => {
        const c = new Client({ connectionString: process.env.DATABASE_URL });
        await c.connect();
        const r = await c.query(`select p."onboardingStep" s from "StudentProfile" p join "User" u on u.id=p."userId" where u.email=$1`, [email]);
        await c.end();
        return r.rows[0]?.s ?? -1;
      }, { timeout: 8000 })
      .toBeGreaterThanOrEqual(2);
    await page.reload();
    // we are past the name step
    await expect(page.getByRole("heading", { name: /When do you want to start college/ })).toBeVisible();
    await expect(page.getByLabel("Your first name")).toHaveCount(0);
  });

  test("an unfinished account is sent to onboarding from the app", async ({ page }) => {
    await freshStudent(page);
    await page.goto("/home");
    await expect(page).toHaveURL(/\/onboarding/);
  });
});
