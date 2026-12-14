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
  await expect(page.getByLabel("First name or nickname")).toBeVisible();
  return email;
}

async function firstStep(page: Page) {
  await page.getByLabel("First name or nickname").fill("Dana");
  await page.locator("#age-gate-checkbox").click();
  await page.getByRole("button", { name: "Continue" }).click();
}

test.describe("Cal's onboarding chat", () => {
  test("the first step needs a name and the 13+ confirmation", async ({ page }) => {
    await freshStudent(page);
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(page.getByText("You must be 13 or older").first()).toBeVisible();
    await page.getByLabel("First name or nickname").fill("Dana");
    await page.getByRole("button", { name: "Continue" }).click();
    await expect(page.getByText("You must be 13 or older").first()).toBeVisible();
    await expect(page.getByLabel("First name or nickname")).toBeVisible(); // still on step one
    // no Skip on the first step
    await expect(page.getByRole("button", { name: "Skip for now" })).toHaveCount(0);
  });

  test("Back and Skip for now are there after step one, and never offer Plus", async ({ page }) => {
    await freshStudent(page);
    await firstStep(page);
    await expect(page.getByRole("button", { name: "Skip for now" })).toBeVisible();
    await expect(page.getByRole("button", { name: /Back/ })).toBeVisible();
    await expect(page.locator("body")).not.toContainText(/\bPlus\b/);
    await page.getByRole("button", { name: /Back/ }).click();
    await expect(page.getByLabel("First name or nickname")).toHaveValue("Dana");
  });

  test("skipping everything reaches a recap that says what was skipped, then Home", async ({ page }) => {
    await freshStudent(page);
    await firstStep(page);
    for (let i = 0; i < 6; i++) await page.getByRole("button", { name: "Skip for now" }).click();
    await expect(page.getByText("Skipped — add later in Profile").first()).toBeVisible();
    await page.getByRole("button", { name: /See my 9 matched colleges/ }).click();
    await page.waitForURL(/\/home/);
  });

  test("'Change' on the recap goes back to that step and keeps the other answers", async ({ page }) => {
    await freshStudent(page);
    await firstStep(page);
    for (let i = 0; i < 6; i++) await page.getByRole("button", { name: "Skip for now" }).click();
    await page.getByRole("button", { name: "Change" }).first().click();
    await expect(page.getByLabel("First name or nickname")).toHaveValue("Dana");
    await page.getByLabel("First name or nickname").fill("Dana K");
    await page.getByRole("button", { name: "Continue" }).click();
    for (let i = 0; i < 6; i++) await page.getByRole("button", { name: "Skip for now" }).click();
    await expect(page.getByText("Skipped — add later in Profile").first()).toBeVisible();
  });

  test("answers are saved in the background: reload mid-way and carry on", async ({ page }) => {
    const email = await freshStudent(page);
    await firstStep(page);
    await page.getByRole("button", { name: "Skip for now" }).click();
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
    // we are past the name step: Back is offered, the name box is not the active question
    await expect(page.getByRole("button", { name: /Back/ })).toBeVisible();
    await expect(page.getByLabel("First name or nickname")).toHaveCount(0);
  });

  test("an unfinished account is sent to onboarding from the app", async ({ page }) => {
    await freshStudent(page);
    await page.goto("/home");
    await expect(page).toHaveURL(/\/onboarding/);
  });
});
