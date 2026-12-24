import AxeBuilder from "@axe-core/playwright";
import { expect, test, type Page } from "@playwright/test";
import { Client } from "pg";

/*
 * The SAT suite pages Gemini added in #58, as designed in the Quiet kit (design/SAT-SUITE-PLAN.md).
 * Each project signs in its own student, so the practice test here never shares data with
 * sat.spec.ts. Screens go to screens/<project>/sat-suite-*.png for design review.
 */
test.use({ storageState: { cookies: [], origins: [] } });
test.describe.configure({ mode: "serial" });

const who = () => `e2e-sat-suite-${test.info().project.name}@caliber.example`;

async function db<T>(fn: (c: Client) => Promise<T>) {
  const c = new Client({ connectionString: process.env.DATABASE_URL });
  await c.connect();
  try {
    return await fn(c);
  } finally {
    await c.end();
  }
}

async function signIn(page: Page) {
  const req = page.context().request;
  const { csrfToken } = await (await req.get("/api/auth/csrf")).json();
  const res = await req.post("/api/auth/callback/demo", { form: { csrfToken, email: who(), callbackUrl: "/home" } });
  expect(res.ok(), "demo sign-in (needs DEMO_MODE=true)").toBeTruthy();
  const done = await req.post("/api/onboarding", {
    data: { ageConfirmed: true, preferredName: "Sam", country: "Uzbekistan", timeZone: "Asia/Tashkent", onboardingStep: 7 },
  });
  expect(done.ok(), "finish onboarding").toBeTruthy();
}

async function reset() {
  const ids = `select id from "User" where email = $1`;
  await db(async (c) => {
    for (const t of ["SatAttempt", "SatReviewItem", "SatTest"]) await c.query(`delete from "${t}" where "userId" in (${ids})`, [who()]);
  });
}

async function shoot(page: Page, name: string) {
  await page.waitForLoadState("networkidle").catch(() => {});
  await page.waitForTimeout(800);
  await page.screenshot({ path: `screens/${test.info().project.name}/sat-suite-${name}.png`, fullPage: true, animations: "disabled" });
}

test.beforeEach(async ({ page }) => {
  await signIn(page);
  await reset();
});
test.afterAll(reset);

for (const path of ["/sat/practice", "/sat/review", "/sat/tests", "/sat/vocab", "/sat/bank", "/sat/bank/caliber", "/sat"]) {
  test(`${path} fits the screen and has no serious accessibility problems`, async ({ page }) => {
    const res = await page.goto(path);
    expect(res?.status(), "HTTP status").toBeLessThan(400);
    await expect(page.locator("h1")).toHaveCount(1);
    await page.waitForLoadState("networkidle").catch(() => {});
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow, "no sideways scroll").toBeLessThanOrEqual(0);
    const { violations } = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag22aa"]).analyze();
    const serious = violations.filter((v) => v.impact === "serious" || v.impact === "critical");
    expect(serious.map((v) => `${v.id}: ${v.help} (${v.nodes.map((n) => n.target.join(" ")).join(", ")})`)).toEqual([]);
    await shoot(page, path.replace(/\W+/g, "-").replace(/^-|-$/g, "") || "sat");
  });
}

test("question bank offers counted banks and full-row skill links", async ({ page }) => {
  await page.goto("/sat/bank");
  await expect(page.locator('a[href="/sat/bank/caliber"]')).toContainText(/Browse [\d,]+ questions?/);
  const practice = page.getByRole("region", { name: "Your practice" });
  const skills = practice.locator('a[href^="/sat/practice?skill="]');
  await expect(skills).toHaveCount(8);
  for (const link of await skills.all()) {
    await expect(link).toContainText(/[\d,]+ questions?/);
    expect((await link.boundingBox())?.height).toBeGreaterThanOrEqual(56);
  }
  await expect(practice.getByRole("link", { name: /^Algebra/ })).toHaveAttribute("href", "/sat/practice?skill=algebra&count=5");
  await expect(page.getByRole("link", { name: /Prefer a full test/ })).toHaveAttribute("href", "/sat/tests");
});

test("Caliber Bank offers both sections and keeps skill practice in this bank", async ({ page }) => {
  await page.goto("/sat/bank/caliber");
  for (const section of ["reading-writing", "math"]) {
    await expect(page.locator(`a[href="/sat/bank/caliber/${section}"]`)).toContainText(/Browse [\d,]+ questions?/);
  }
  const skills = page.getByRole("region", { name: "Practice by skill" }).getByRole("link");
  await expect(skills).toHaveCount(8);
  for (const link of await skills.all()) {
    await expect(link).toHaveAttribute("href", /^\/sat\/practice\?skill=[a-z-]+&count=5&source=caliber$/);
    expect((await link.boundingBox())?.height).toBeGreaterThanOrEqual(56);
  }
});

test("bank topics use the same filters for counts and practice", async ({ page }) => {
  await page.goto("/sat/bank/caliber/math");
  await page.getByRole("button", { name: "About Algebra", exact: true }).click();
  await expect(page.getByText("Linear equations, systems, and inequalities.")).toBeVisible();
  await page.getByText("Algebra", { exact: true }).click();
  const start = page.getByRole("link", { name: "Start", exact: true });
  await expect(start).toHaveCount(1);
  await page.getByRole("button", { name: "Easy", exact: true }).click();
  await page.getByRole("button", { name: "Medium", exact: true }).click();
  await page.getByRole("switch", { name: "Skip Bluebook questions" }).click();
  await expect(start).toHaveAttribute("href", "/sat/practice?skills=algebra&source=caliber&difficulty=1%2C2&excludeBluebook=1");
  const response = page.waitForResponse(r => r.url().includes("/api/sat/questions?matches=1") && r.url().includes("status=missed"));
  await page.getByRole("button", { name: "Missed", exact: true }).click();
  expect(await (await response).json()).toEqual({ matches: 0, bySkill: {} });
  await expect(page.getByRole("heading", { name: "No questions match" })).toBeVisible();
  await expect(start).toHaveCount(0);
  await page.getByRole("button", { name: "Clear filters" }).click();
  await expect(start).toHaveAttribute("href", "/sat/practice?skills=algebra&source=caliber");
  await page.getByRole("button", { name: "Clear", exact: true }).click();
  await expect(page.getByRole("link", { name: "Practice all topics" })).toBeVisible();
});

test("vocab: flip a card and mark it", async ({ page }) => {
  await page.goto("/sat/vocab");
  const card = page.getByTestId("vocab-card");
  await expect(card).toContainText("corroborate");
  await card.click();
  await expect(card).toContainText("confirm or give support");
  await shoot(page, "vocab-back");
  await page.getByRole("button", { name: "Got it" }).click();
  await expect(page.getByTestId("vocab-mastered")).toHaveText("1");
  await expect(card).not.toContainText("corroborate");
});

test("practice: filters, mark for review and cross out", async ({ page }) => {
  await page.goto("/sat/practice?skill=craft-structure");
  await expect(page.getByTestId("player")).toBeVisible();
  await page.getByRole("button", { name: "Mark for review", exact: true }).click();
  await expect(page.getByRole("button", { name: "Marked for review", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Cross out answers" }).click();
  await page.getByRole("button", { name: "Cross out choice A" }).click();
  await expect(page.getByRole("button", { name: "Restore choice A" })).toBeVisible();
  await shoot(page, "practice-tools");
  // Exit goes back to the setup; a new level starts a fresh full-screen set
  await page.getByRole("button", { name: "Exit" }).click();
  await expect(page.getByTestId("player")).toBeHidden();
  await page.getByRole("button", { name: "Hard", exact: true }).click();
  await expect(page.getByRole("button", { name: "Hard", exact: true })).toHaveAttribute("aria-pressed", "true");
  await page.getByRole("button", { name: "Start practice" }).click();
  await expect(page.getByTestId("player")).toBeVisible();
});

test("practice test: a full test resumes on this device without duplicating its history", async ({ page }) => {
  await page.goto("/sat/tests");
  const start = page.getByRole("button", { name: "Start test", exact: true });
  await expect(start).toBeEnabled();
  await expect(page.getByText("2 hours 14 minutes, plus a 10-minute break")).toBeVisible();
  await page.getByText("One section", { exact: true }).click();
  await expect(page.getByText("2 modules, 64 minutes")).toBeVisible();
  await page.getByText("Math", { exact: true }).click();
  await expect(page.getByText("2 modules, 70 minutes")).toBeVisible();
  await page.getByText("Full test", { exact: true }).click();
  await start.click();
  await expect(page).toHaveURL(/\/sat\/tests\/[^/?]+\?exam=1$/);
  const url = page.url();
  await expect(page.getByTestId("bb-intro")).toContainText("Reading and Writing");
  await page.goto("/sat/tests");
  await expect(page.getByTestId("test-list")).toHaveCount(0);
  await expect(page.getByText(/0 of \d+ answered/)).toBeVisible();
  await page.getByRole("link", { name: "Resume", exact: true }).click();
  await expect(page).toHaveURL(url);
});

test("practice test: Bluebook screens, timer hide, check page, then results", async ({ page }) => {
  await page.goto("/sat/tests");
  await page.waitForLoadState("networkidle");
  await page.getByText("Quick", { exact: true }).click();
  await expect(page.getByText("8 questions, 20 minutes")).toBeVisible();
  await page.getByRole("button", { name: "Start test", exact: true }).click();
  await expect(page).toHaveURL(/\/sat\/tests\/[^/]+$/);
  const run = page.getByTestId("test-run");
  await expect(run).toBeVisible();
  // directions first; the timer starts on Start
  await expect(page.getByTestId("bb-intro")).toContainText("Section 1, Module 1: Reading and Writing");
  await shoot(page, "test-directions");
  await run.getByRole("button", { name: "Start module" }).click();
  await expect(run.getByText("THIS IS A PRACTICE TEST")).toBeVisible();
  await run.getByRole("button", { name: "More", exact: true }).click();
  await run.getByRole("menuitem", { name: "Save and Exit" }).click();
  const stay = page.getByRole("button", { name: "Stay", exact: true });
  await expect(stay).toBeFocused();
  await stay.click();
  // the timer can be hidden and shown again
  await expect(run.locator("time.bb-timer-readout")).toBeVisible();
  await run.getByRole("button", { name: "Hide", exact: true }).click();
  await expect(run.locator("time.bb-timer-readout")).toHaveCount(0);
  await run.getByRole("button", { name: "Show", exact: true }).click();
  await expect(run.locator("time.bb-timer-readout")).toBeVisible();
  // A dropped answer must be retried when connectivity returns.
  const testPath = new URL(page.url()).pathname;
  await page.route("/api" + testPath, (route) => route.abort(), { times: 1 });
  await run.getByRole("radio").first().click();
  await expect(run.getByRole("alert")).toContainText("Answers are waiting");
  const saved = page.waitForResponse((r) => r.url().endsWith("/api" + testPath) && r.request().method() === "POST" && r.ok());
  await page.evaluate(() => window.dispatchEvent(new Event("online")));
  await saved;
  await expect(run.getByRole("alert")).toHaveCount(0);
  await shoot(page, "test-question");
  // as in Bluebook, Next on the last question opens the review page
  for (let k = 0; k < 4; k++) await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(page.getByTestId("bb-review")).toBeVisible();
  await shoot(page, "test-review");
  await page.getByRole("button", { name: "Submit with blanks" }).click();
  // second module: its directions, then the navigator and the check page
  await expect(page.getByTestId("bb-intro")).toContainText("Module 2");
  // module 2 runs without a timer
  await page.getByLabel("Practice without a timer").check();
  await page.getByRole("button", { name: "Start module" }).click();
  await expect(run.getByText("Untimed")).toBeVisible();
  await expect(run.locator("time.bb-timer-readout")).toHaveCount(0);
  await page.getByRole("button", { name: /Question 1 of \d+/ }).click();
  await page.getByRole("button", { name: "Go to Review Page" }).click();
  await page.getByRole("button", { name: "Submit with blanks" }).click();
  await expect(page.getByTestId("test-done")).toBeVisible();
  await expect(page.getByTestId("test-done")).toContainText("of 800");
  await shoot(page, "test-done");
  await page.goto("/sat/tests");
  await expect(page.getByTestId("test-locked")).toBeVisible();
  await expect(page.getByRole("link", { name: "Practice questions instead" })).toHaveAttribute("href", "/sat/practice");
  await expect(page.getByTestId("test-list").getByRole("link")).toHaveCount(1);
});

test("vocab: finish a filtered round, return to skipped words and retry only misses", async ({ page }) => {
  await page.goto("/sat/vocab");
  await page.evaluate(() => localStorage.setItem("caliber:sat:vocab", JSON.stringify({ v01: "learning", v02: "learning" })));
  await page.reload();
  const card = page.getByTestId("vocab-card");
  await page.getByRole("button", { name: /Learning\s*2/ }).click();
  await page.getByRole("button", { name: "Next card" }).click();
  await expect(card).toHaveAccessibleName(/^refute/);
  await card.focus();
  await page.keyboard.press("Space");
  await expect(card).toHaveAccessibleName(/prove a statement/);
  await page.keyboard.press("ArrowRight");
  await expect(card).toHaveAccessibleName(/^corroborate/);
  await expect(page.getByText("1 of 2 reviewed")).toBeVisible();
  await card.focus();
  await page.keyboard.press("ArrowLeft");
  await expect(page.getByText("1 known, 1 to learn")).toBeVisible();
  await page.getByRole("button", { name: "Practice this word" }).click();
  await expect(card).toHaveAccessibleName(/^corroborate/);
  await page.getByRole("button", { name: "Got it" }).click();
  await expect(page.getByText("1 known, 0 to learn")).toBeVisible();
  await expect(page.getByRole("link", { name: "Practice Craft and Structure" })).toHaveAttribute("href", "/sat/practice?skill=craft-structure");
  await page.reload();
  await expect(page.getByTestId("vocab-mastered")).toHaveText("2");
});
