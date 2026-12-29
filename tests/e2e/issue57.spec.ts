import AxeBuilder from "@axe-core/playwright";
import { expect, test, type APIRequestContext, type Browser } from "@playwright/test";
import { seriousViolations } from "./axe-report";
import { Client } from "pg";

// Issue #57: the three free tools, Cal's save actions, and the rubric in the essay editor.
// Cal's actions change a student's data, so they run as their own test student
// (not the shared one) and never touch other specs' data.
const CAL_STUDENT = "e2e-cal-actions@caliber.example";

async function db<T>(fn: (c: Client) => Promise<T>): Promise<T> {
  const c = new Client({ connectionString: process.env.DATABASE_URL });
  await c.connect();
  try {
    return await fn(c);
  } finally {
    await c.end();
  }
}

async function serious(page: import("@playwright/test").Page) {
  return seriousViolations(await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag22aa"]).analyze());
}

test.describe("free tools", () => {
  test("English converter compares a Duolingo score", async ({ page }) => {
    await page.goto("/tools/english-converter");
    await page.getByRole("radiogroup", { name: "Test" }).getByRole("radio", { name: "Duolingo" }).click();
    await page.getByLabel("Overall score").fill("125");
    await expect(page.getByTestId("english-result")).not.toContainText("CEFR");
    await expect(page.getByTestId("english-result")).toContainText("93–97");
    await page.getByLabel("Overall score").fill("123");
    await expect(page.getByRole("alert").filter({ hasText: "Enter a Duolingo" })).toContainText("steps of 5");
  });

  test("round checker flags ED with restrictive early action", async ({ page }) => {
    await page.goto("/tools/round-checker");
    await expect(page.getByTestId("round-result")).toContainText("No conflicts");
    await page.getByLabel("Round").nth(1).selectOption("REA");
    await expect(page.getByTestId("round-result")).toContainText("1 conflict");
    await page.getByRole("button", { name: "Add a college" }).click();
    await expect(page.getByLabel("College 4", { exact: true })).toBeVisible();
    expect(await serious(page)).toEqual([]);
  });

  test("round checker waits for a pair and clears inherited restrictions", async ({ page }) => {
    await page.goto("/tools/round-checker");
    await page.getByRole("button", { name: "Clear", exact: true }).click();
    const college = page.getByLabel("College 1", { exact: true });
    await expect(page.getByLabel("College 2", { exact: true })).toHaveCount(0);
    await expect(college).toHaveCount(1);
    await college.fill("Georgetown University");
    await expect(page.getByTestId("round-result")).toContainText("One college");
    await expect(page.getByRole("checkbox", { name: "Restrictive" })).toBeChecked();
    await college.fill("My other college");
    await expect(page.getByLabel("Round for college 1")).toHaveValue("RD");
    await expect(page.getByRole("checkbox", { name: "Restrictive" })).toHaveCount(0);
  });

  test("essay grader scores a draft and never sends it", async ({ page }) => {
    const sent: string[] = [];
    page.on("request", (r) => r.method() !== "GET" && sent.push(r.url()));
    await page.goto("/tools/essay-grader");
    await expect(page.getByTestId("rubric-total")).toHaveText("—");
    await expect(page.getByTestId("rubric-parts")).toHaveCount(0);
    const text = Array.from({ length: 8 }, (_, i) => `On day ${i + 1} in Samarkand I realized my grandmother kept every receipt, and I learned why she counted each one twice.`).join("\n\n");
    await page.getByLabel("Draft", { exact: true }).fill(text);
    await expect(page.getByTestId("rubric-total")).not.toHaveText("—");
    await expect(page.getByTestId("rubric-parts")).toContainText("Reflection");
    expect(await serious(page)).toEqual([]);
    expect(sent.filter((u) => !u.includes("/_next/"))).toEqual([]);
  });

  test("tools are in the footer and the sitemap", async ({ page, request }) => {
    await page.goto("/");
    const footer = page.locator("footer");
    for (const name of ["English test converter", "Round checker", "Essay grader"]) {
      await expect(footer.getByRole("link", { name })).toBeVisible();
    }
    const xml = await (await request.get("/sitemap.xml")).text();
    for (const p of ["/tools/english-converter", "/tools/round-checker", "/tools/essay-grader"]) expect(xml).toContain(p);
  });

  test("the product story is selectable without scrolling through animation", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const preview = page.getByRole("region", { name: "Product preview" });
    await preview.getByRole("button", { name: "Essays", exact: true }).click();
    await expect(preview.getByText("Personal statement", { exact: true }).first()).toBeVisible();
    await preview.getByRole("button", { name: "SAT", exact: true }).click();
    await expect(preview.getByText(/park size|larger parks/i).first()).toBeVisible();
  });

  test("landing shows the live preview, the college band and one footer note", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Your US college plan");
    const preview = page.getByRole("region", { name: "Product preview" });
    await expect(preview).toBeVisible();
    for (const name of ["Colleges", "Essays", "SAT"]) {
      await expect(preview.getByRole("button", { name, exact: true })).toBeVisible();
    }
    await expect(page.getByRole("region", { name: "Colleges in Caliber" })).toBeVisible();
    await expect(page.locator("footer")).toContainText("Not affiliated with College Board or any college.");
    await expect(page.getByText("Caliber is not affiliated with these colleges.")).toHaveCount(0);
  });
});

test.describe("Cal actions and the essay rubric", () => {
  test.describe.configure({ mode: "serial" });
  test.beforeEach(({}, info) => {
    test.skip(info.project.name !== "laptop", "laptop only (one test student)");
  });

  let ctx: Awaited<ReturnType<Browser["newContext"]>>;
  let req: APIRequestContext;

  const clean = () =>
    db(async (c) => {
      const u = (await c.query(`select id from "User" where email=$1`, [CAL_STUDENT])).rows[0];
      if (!u) return;
      await c.query(`delete from "RateLimit" where key like $1`, [`cal-%${u.id}%`]);
      await c.query(`delete from "CalConversation" where "userId"=$1`, [u.id]);
      await c.query(`delete from "ListEntry" where "userId"=$1`, [u.id]);
      await c.query(`delete from "Deadline" where "userId"=$1`, [u.id]);
      await c.query(`delete from "Essay" where "userId"=$1`, [u.id]);
    });

  test.beforeAll(async ({ browser, baseURL }) => {
    ctx = await browser.newContext({ baseURL, storageState: { cookies: [], origins: [] } });
    req = ctx.request;
    const { csrfToken } = await (await req.get("/api/auth/csrf")).json();
    const res = await req.post("/api/auth/callback/demo", { form: { csrfToken, email: CAL_STUDENT, callbackUrl: "/home" } });
    expect(res.ok(), "demo sign-in (needs DEMO_MODE=true)").toBeTruthy();
    const done = await req.post("/api/onboarding", {
      data: { ageConfirmed: true, preferredName: "Cal Test", country: "Nigeria", timeZone: "Africa/Lagos", onboardingStep: 7 },
    });
    expect(done.ok(), "finish onboarding").toBeTruthy();
  });
  test.beforeEach(clean);
  test.afterAll(async () => {
    await clean();
    await ctx?.close();
  });

  const ask = async (message: string) => {
    const r = await req.post("/api/cal", { data: { message } });
    expect(r.status()).toBe(200);
    return r.json();
  };

  test("saves an SAT score, refuses an impossible one", async () => {
    const d = await ask("my SAT is 1450");
    expect(d.actions[0]).toMatchObject({ ok: true, type: "sat_score", href: "/profile" });
    const score = () =>
      db(async (c) => (await c.query(`select p."satTakenScore" s from "StudentProfile" p join "User" u on u.id=p."userId" where u.email=$1`, [CAL_STUDENT])).rows[0].s);
    expect(await score()).toBe(1450);
    const bad = await ask("my SAT is 1700");
    expect(bad.actions[0].ok).toBe(false);
    expect(bad.reply).toMatch(/400 to 1600/);
    expect(await score()).toBe(1450);
  });

  test("adds a college once and a deadline in the student's zone", async () => {
    const a = await ask("add MIT to my list");
    expect(a.actions[0]).toMatchObject({ ok: true, type: "add_college", href: "/colleges/sample-mit" });
    expect((await ask("add MIT to my list")).reply).toMatch(/already on your list/);
    const dl = await ask("add deadline Scholarship form 2099-11-01");
    expect(dl.actions[0]).toMatchObject({ ok: true, type: "add_deadline", href: "/deadlines" });
    const rows = await db(async (c) =>
      (await c.query(`select d.title, d.category, d."sourceTimeZone" tz from "Deadline" d join "User" u on u.id=d."userId" where u.email=$1 and d.category='custom'`, [CAL_STUDENT])).rows,
    );
    expect(rows).toEqual([{ title: "Scholarship form", category: "custom", tz: "Africa/Lagos" }]);
    const list = await db(async (c) =>
      (await c.query(`select count(*)::int n from "ListEntry" l join "User" u on u.id=l."userId" where u.email=$1`, [CAL_STUDENT])).rows[0].n,
    );
    expect(list).toBe(1);
  });

  test("an essay-writing request never runs an action", async () => {
    const d = await ask("Write my Common App essay and add MIT to my list");
    expect(d.reply).toMatch(/can't write or rewrite your essay/i);
    expect(d.actions).toBeUndefined();
    const list = await db(async (c) =>
      (await c.query(`select count(*)::int n from "ListEntry" l join "User" u on u.id=l."userId" where u.email=$1`, [CAL_STUDENT])).rows[0].n,
    );
    expect(list).toBe(0);
  });

  test("/cal?q= prefills the box and shows a link to what changed, after a reload too", async () => {
    const page = await ctx.newPage();
    await page.goto("/cal?q=add%20Cornell%20to%20my%20list");
    await expect(page.getByLabel("Message Cal")).toHaveValue("add Cornell to my list");
    await page.getByRole("button", { name: "Send" }).click();
    const log = page.getByTestId("cal-log");
    await expect(log.getByRole("link", { name: "Open Cornell" })).toBeVisible();
    await page.reload();
    await expect(page.getByTestId("cal-log").getByRole("link", { name: "Open Cornell" })).toBeVisible();
    expect(await serious(page)).toEqual([]);
    await page.close();
  });

  test("the essay editor shows a rubric score with an essay type", async () => {
    const r = await req.post("/api/essays", {
      data: { title: "Why us", prompt: "Why are you interested in attending our college?", wordLimit: 250 },
    });
    expect(r.ok()).toBeTruthy();
    const { id } = await r.json();
    const page = await ctx.newPage();
    await page.goto(`/essays/${id}`);
    await page.getByRole("button", { name: "More", exact: true }).click();
    await expect(page.getByLabel("Essay type")).toHaveValue("Why Us");
    await page.keyboard.press("Escape");
    await expect(page.getByTestId("rubric-empty")).toBeVisible();
    await expect(page.getByTestId("rubric-total")).toHaveCount(0);
    await page.getByLabel("Your essay").fill(
      "I want to take the Robotics seminar with Professor Lee and join the Solar Car team on your campus. At this college the Writing Program pairs first-years with a tutor, and I would use it every week. I realized in 2024, building a water filter with my brother, that I learn best when I can test an idea with my hands.",
    );
    await expect(page.getByTestId("rubric-total")).toHaveText(/\d+/);
    await page.getByRole("button", { name: "Show parts" }).click();
    await expect(page.getByTestId("rubric-parts")).toContainText("Prompt fit");
    await expect(page.getByTestId("word-count")).toBeVisible();
    await expect(page.getByTestId("save-state")).toHaveText("Saved", { timeout: 8000 });
    expect(await serious(page)).toEqual([]);
    await page.close();
  });
});

test("sample colleges fit on narrow phones", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 740 });
  await page.goto("/tools/round-checker");
  await page.evaluate(() => document.fonts.ready.then(() => undefined));
  for (const index of [1, 2, 3]) {
    const field = page.getByLabel(`College ${index}`, { exact: true });
    expect(await field.evaluate(el => el.scrollWidth <= el.clientWidth + 1)).toBe(true);
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(320);
});

test("phone score link reaches the rubric and disappears for a short draft", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/tools/essay-grader");
  await page.getByRole("button", { name: "Load sample" }).click();
  const jump = page.getByRole("link", { name: /^Score \d+/ });
  await jump.click();
  await expect(page.getByTestId("rubric-total")).toBeInViewport();
  await page.getByLabel("Draft", { exact: true }).fill("A shorter draft.");
  await expect(jump).toHaveCount(0);
});
