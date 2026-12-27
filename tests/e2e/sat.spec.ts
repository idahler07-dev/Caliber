import { expect, test } from "@playwright/test";
import { Client } from "pg";
import { ADMIN_STORAGE, STORAGE } from "./routes";

test.use({ storageState: STORAGE });
test.describe.configure({ mode: "serial" }); // tests share one database user
test.beforeEach(({}, info) => {
  test.skip(info.project.name !== "laptop", "laptop only (shared user data)");
});

async function reset() {
  const c = new Client({ connectionString: process.env.DATABASE_URL });
  await c.connect();
  const ids = `select id from "User" where email in ('e2e-student@caliber.example','e2e-admin@caliber.example')`;
  await c.query(`delete from "SatAttempt" where "userId" in (${ids})`);
  await c.query(`delete from "SatReviewItem" where "userId" in (${ids})`);
  await c.query(`delete from "SatTest" where "userId" in (${ids})`);
  await c.query(`delete from "SatQuestion" where ref like 'e2e-%'`);
  await c.end();
}

test.describe("SAT", () => {
  test.beforeEach(reset);
  test.afterAll(reset);

  test("signed out is 401 on every SAT route", async ({ playwright, baseURL }) => {
    const ctx = await playwright.request.newContext({ baseURL, storageState: { cookies: [], origins: [] } });
    for (const [m, u] of [
      ["get", "/api/sat/questions"], ["post", "/api/sat/answer"], ["get", "/api/sat/hint?questionId=x"],
      ["get", "/api/sat/review"], ["post", "/api/sat/review"], ["post", "/api/sat/error-cause"], ["post", "/api/sat/report"],
      ["get", "/api/sat/tests"], ["post", "/api/sat/tests"], ["get", "/api/sat/tests/x"], ["post", "/api/sat/tests/x"],
    ] as const) {
      const r = await ctx[m](u, { data: m === "get" ? undefined : {} });
      expect(r.status(), `${m} ${u}`).toBe(401);
    }
    await ctx.dispose();
  });

  test("questions never include the answer or explanation", async ({ request }) => {
    const r = await request.get("/api/sat/questions?count=5");
    expect(r.status()).toBe(200);
    const d = await r.json();
    expect(d.questions.length).toBeGreaterThan(0);
    for (const q of d.questions) {
      expect(q).not.toHaveProperty("answer");
      expect(q).not.toHaveProperty("explanation");
      expect(q).not.toHaveProperty("hint");
      expect(q.choices).toHaveLength(4);
    }
    expect((await request.get("/api/sat/questions?skill=bogus")).status()).toBe(400);
  });

  test("answer, review queue, error cause and daily limit", async ({ request }) => {
    const { questions } = await (await request.get("/api/sat/questions?count=5&skill=algebra")).json();
    const q = questions[0];
    expect((await request.post("/api/sat/answer", { data: { questionId: q.id, chosen: "Z" } })).status()).toBe(400);
    expect((await request.post("/api/sat/answer", { data: { questionId: "nope", chosen: "A" } })).status()).toBe(404);

    // Answer wrongly on purpose: try each letter until one is wrong
    let wrong: { attemptId: string; answer: string } | null = null;
    for (const letter of ["A", "B", "C", "D"]) {
      const r = await request.post("/api/sat/answer", { data: { questionId: q.id, chosen: letter } });
      const d = await r.json();
      if (!d.correct) { wrong = d; break; }
    }
    expect(wrong).not.toBeNull();
    const missed = await request.get("/api/sat/questions?matches=1&skill=algebra&status=missed");
    expect(await missed.json()).toEqual({ matches: 1 });
    expect((await request.post("/api/sat/error-cause", { data: { attemptId: wrong!.attemptId, cause: "careless" } })).status()).toBe(200);
    expect((await request.post("/api/sat/error-cause", { data: { attemptId: wrong!.attemptId, cause: "nonsense" } })).status()).toBe(400);
    // a missed question is queued for review in 1 day, so not due yet
    const rev = await (await request.get("/api/sat/review")).json();
    expect(rev.counts.total).toBeGreaterThanOrEqual(1);
    expect(rev.counts.due).toBe(0);
    const hint = await (await request.get(`/api/sat/hint?questionId=${q.id}`)).json();
    expect(hint.hint.length).toBeGreaterThan(3);
  });

  test("due reviews hide old answers, show the reason and allow a fresh retry", async ({ request, page }) => {
    const { questions } = await (await request.get("/api/sat/questions?count=1&skill=algebra")).json();
    const id = questions[0].id;
    for (const chosen of ["A", "B"]) {
      const result = await (await request.post("/api/sat/answer", { data: { questionId: id, chosen } })).json();
      if (result.correct) continue;
      await request.post("/api/sat/error-cause", { data: { attemptId: result.attemptId, cause: "careless" } });
      break;
    }
    const c = new Client({ connectionString: process.env.DATABASE_URL });
    await c.connect();
    try {
      await c.query(`update "SatReviewItem" set "dueAt" = now() - interval '1 day'
        where "questionId" = $1 and "userId" in (select id from "User" where email = 'e2e-student@caliber.example')`, [id]);
    } finally {
      await c.end();
    }
    const inbox = await (await request.post("/api/sat/review", { data: { marks: [id] } })).json();
    expect(inbox.rows).toHaveLength(1);
    expect(inbox.rows[0]).toMatchObject({ cause: "careless", marked: true });
    expect(inbox.marked).toHaveLength(0);
    expect(inbox.rows[0].question).not.toHaveProperty("answer");
    expect(inbox.rows[0].question).not.toHaveProperty("explanation");
    await page.goto("/sat/review");
    await page.getByRole("combobox", { name: "Reason" }).selectOption("Careless mistake");
    await page.getByRole("button", { name: /^Algebra/ }).click();
    await expect(page.getByRole("button", { name: "Try again", exact: true })).toBeDisabled();
    await expect(page.getByTestId("result")).toHaveCount(0);
    await page.getByRole("radio").first().click();
    await page.getByRole("button", { name: "Try again", exact: true }).click();
    await expect(page.getByTestId("result")).toBeVisible();
  });

  test("Free plan: 20 practice answers a day, then 402", async ({ request, page }) => {
    const { questions } = await (await request.get("/api/sat/questions?count=10")).json();
    const q = questions[0];
    for (let i = 0; i < 20; i++) {
      const r = await request.post("/api/sat/answer", { data: { questionId: q.id, chosen: "A" } });
      expect(r.status(), `answer ${i + 1}`).toBe(200);
    }
    expect((await request.post("/api/sat/answer", { data: { questionId: q.id, chosen: "A" } })).status()).toBe(402);
    expect((await request.get("/api/sat/questions")).status()).toBe(402);
    await page.goto("/sat");
    await expect(page.getByTestId("today-left")).toHaveText("0 left today");
    await expect(page.getByRole("link", { name: "Review questions", exact: true })).toBeVisible();
  });

  test("adaptive test: routes, scores, hides answers until done, limits Free to one", async ({ request }) => {
    const s = await request.post("/api/sat/tests", { data: { section: "MATH" } });
    expect(s.status()).toBe(201);
    const { id } = await s.json();
    const again = await request.post("/api/sat/tests", { data: { section: "MATH" } });
    expect((await again.json()).id).toBe(id); // resumes the open test

    let t = (await (await request.get(`/api/sat/tests/${id}`)).json()).test;
    expect(t.module).toBe(1);
    expect(t.questions).toHaveLength(4);
    for (const q of t.questions) expect(q).not.toHaveProperty("answer");
    // answering a question that is not in the module is rejected
    expect((await request.post(`/api/sat/tests/${id}`, { data: { action: "answer", questionId: "x", chosen: "A" } })).status()).toBe(400);
    for (const q of t.questions) await request.post(`/api/sat/tests/${id}`, { data: { action: "answer", questionId: q.id, chosen: "A" } });
    const m1 = await (await request.post(`/api/sat/tests/${id}`, { data: { action: "submitModule" } })).json();
    expect(m1.done).toBe(false);
    expect(["HARD", "EASY"]).toContain(m1.route);
    t = (await (await request.get(`/api/sat/tests/${id}`)).json()).test;
    expect(t.module).toBe(2);
    for (const q of t.questions) expect(q).not.toHaveProperty("answer");
    const m2 = await (await request.post(`/api/sat/tests/${id}`, { data: { action: "submitModule" } })).json();
    expect(m2.done).toBe(true);
    expect(m2.scoreEstimate).toBeGreaterThanOrEqual(200);
    expect(m2.scoreEstimate).toBeLessThanOrEqual(800);
    t = (await (await request.get(`/api/sat/tests/${id}`)).json()).test;
    expect(t.status).toBe("DONE");
    expect(t.questions[0]).toHaveProperty("answer");
    // Free: only one practice test
    expect((await request.post("/api/sat/tests", { data: { section: "RW" } })).status()).toBe(402);
  });

  test("free SAT check: signed out, one question at a time, ranges, saved after sign-in", async ({ playwright, baseURL, request, page }) => {
    const anon = await playwright.request.newContext({ baseURL, storageState: { cookies: [], origins: [] } });
    const start = await anon.post("/api/sat/diagnostic");
    expect(start.status()).toBe(200);
    const { token, count } = await start.json();
    expect(count).toBeGreaterThan(8);
    expect((await anon.get(`/api/sat/diagnostic?t=bad.token&i=0`)).status()).toBe(400);
    expect((await anon.get(`/api/sat/diagnostic?t=${encodeURIComponent(token)}&i=${count}`)).status()).toBe(400);
    const answers: Record<string, string> = {};
    for (let i = 0; i < count; i++) {
      const r = await anon.get(`/api/sat/diagnostic?t=${encodeURIComponent(token)}&i=${i}`);
      expect(r.status(), `question ${i}`).toBe(200);
      const { question } = await r.json();
      expect(question).not.toHaveProperty("answer");
      expect(question).not.toHaveProperty("explanation");
      expect(question).not.toHaveProperty("hint");
      answers[question.id] = "A";
    }
    const g = await anon.post("/api/sat/diagnostic/grade", { data: { token, answers } });
    expect(g.status()).toBe(200);
    const { result, resultToken } = await g.json();
    expect(JSON.stringify(result)).not.toContain('"answer"');
    for (const s of result.sections) {
      expect(s.range.low).toBeLessThan(s.range.high);
      expect(s.label).toMatch(/^\d{3} to \d{3}$/);
    }
    expect(result.total.label).toMatch(/^\d{3,4} to \d{3,4}$/);
    expect(result.domains.length).toBeGreaterThan(0);
    // saving needs an account
    expect((await anon.post("/api/sat/diagnostic/claim", { data: { resultToken } })).status()).toBe(401);
    await anon.dispose();

    expect((await request.post("/api/sat/diagnostic/claim", { data: { resultToken: "x".repeat(20) } })).status()).toBe(400);
    const c1 = await (await request.post("/api/sat/diagnostic/claim", { data: { resultToken } })).json();
    expect(c1.claimed).toBe(true);
    const c2 = await (await request.post("/api/sat/diagnostic/claim", { data: { resultToken } })).json();
    expect(c2.claimed).toBe(false);

    await page.goto("/sat");
    await expect(page.getByText("Current estimate, from your free check")).toBeVisible();
    await expect(page.getByTestId("week-plan")).toHaveCount(0);
    // the free check never uses up the Free plan's practice test
    expect((await request.post("/api/sat/tests", { data: { section: "MATH" } })).status()).toBe(201);
  });

  test("free SAT check page: starts without signing in", async ({ browser }) => {
    const ctx = await browser.newContext({ storageState: { cookies: [], origins: [] } });
    const p = await ctx.newPage();
    await p.goto("/free-sat-test");
    await p.getByRole("button", { name: "Start the free check" }).click();
    await expect(p.getByText(/Question 1 of \d+/)).toBeVisible();
    await p.getByRole("radio").first().click();
    await p.getByRole("button", { name: "Next", exact: true }).click();
    await expect(p.getByText(/Question 2 of \d+/)).toBeVisible();
    await p.getByRole("button", { name: "Leave the check" }).click();
    p.once("dialog", dialog => dialog.dismiss());
    await p.getByRole("button", { name: "Start over" }).click();
    await p.getByRole("button", { name: "Resume" }).click();
    await expect(p.getByText(/Question 2 of \d+/)).toBeVisible();
    await ctx.close();
  });

  test("another user cannot read or change my test", async ({ request, browser }) => {
    const { id } = await (await request.post("/api/sat/tests", { data: { section: "RW" } })).json();
    const other = await browser.newContext({ storageState: ADMIN_STORAGE });
    expect((await other.request.get(`/api/sat/tests/${id}`)).status()).toBe(404);
    expect((await other.request.post(`/api/sat/tests/${id}`, { data: { action: "submitModule" } })).status()).toBe(404);
    await other.close();
  });

  test("admin bank import: blocked for students, validated, then usable", async ({ request, browser }) => {
    const good = {
      ref: "e2e-001", skill: "algebra", difficulty: 1, stem: "What is 1 + 1?", choices: ["1", "2", "3", "4"],
      answer: "B", hint: "Count.", explanation: "1 + 1 = 2.",
    };
    expect((await request.post("/api/manage/sat-questions", { data: { questions: [good] } })).status()).toBe(403);
    expect((await request.get("/api/manage/sat-questions")).status()).toBe(403);
    const admin = await browser.newContext({ storageState: ADMIN_STORAGE });
    const a = admin.request;
    expect((await a.post("/api/manage/sat-questions", { data: { questions: [{ ...good, answer: "E" }] } })).status()).toBe(400);
    expect((await a.post("/api/manage/sat-questions", { data: { questions: [{ ...good, choices: ["1"] }] } })).status()).toBe(400);
    expect((await a.post("/api/manage/sat-questions", { data: { questions: [good, good] } })).status()).toBe(400);
    const ok = await a.post("/api/manage/sat-questions", { data: { questions: [good] } });
    expect(ok.status()).toBe(200);
    expect((await ok.json()).created).toBe(1);
    const again = await (await a.post("/api/manage/sat-questions", { data: { questions: [good] } })).json();
    expect(again.updated).toBe(1);
    await admin.close();
  });
});

test.describe("SAT pages", () => {
  test.beforeEach(reset);
  test.afterAll(reset);

  test("mixed practice topics and match count survive a setup reload", async ({ page }) => {
    await page.goto("/sat/practice");
    await expect(page.getByRole("button", { name: "Start practice" })).toBeEnabled();
    const topics = page.locator("summary").filter({ hasText: "Topics" });
    await topics.click();
    for (const name of ["Craft and Structure", "Algebra"]) {
      await page.getByRole("checkbox", { name, exact: true }).check();
    }
    await expect(page).toHaveURL(/skills=craft-structure%2Calgebra.*setup=1/);
    await page.reload();
    await expect(page.getByTestId("player")).toHaveCount(0);
    await expect(topics).toContainText("2 selected");
    const count = async (skill: string) => {
      const response = await page.request.get("/api/sat/questions?matches=1&skill=" + skill);
      return (await response.json()).matches as number;
    };
    const total = await count("craft-structure") + await count("algebra");
    await expect(page.getByText(total.toLocaleString("en-US") + " questions match", { exact: true })).toBeVisible();
  });

  test("practice flow: start, hint, check, explanation", async ({ page }) => {
    await page.goto("/sat/practice");
    await page.getByRole("button", { name: "Start practice" }).click();
    await expect(page.getByTestId("player")).toBeVisible();
    await expect(page.getByRole("timer")).toBeVisible();
    const check = page.getByRole("button", { name: "Check", exact: true });
    await expect(check).toBeDisabled();
    await page.getByRole("button", { name: "Pause timer" }).click();
    await expect(page.getByTestId("stem")).toBeHidden();
    await page.getByRole("button", { name: "Resume", exact: true }).click();
    await page.getByRole("button", { name: "Hint" }).click();
    await expect(page.getByTestId("hint")).toBeVisible();
    await page.getByRole("radio").first().click();
    await check.click();
    await expect(page.getByTestId("result")).toBeVisible();
    await expect(page.getByTestId("result")).toContainText(/Correct|Not quite/);
    await page.getByRole("button", { name: "See why", exact: true }).click();
    await expect(page.getByRole("dialog", { name: "Explanation" })).toContainText("Correct answer");
  });

  test("focus results distinguish skipped questions and reopen them", async ({ page }) => {
    await page.route("**/api/sat/questions?**", (route) => {
      const questions = [1, 2].map((n) => ({
        id: `practice-${n}`, skill: "algebra", difficulty: 1, passage: null,
        stem: `What is ${n} plus one?`, choices: ["2", "3", "4", "5"],
      }));
      return route.fulfill({ json: { questions } });
    });
    await page.route("**/api/sat/answer", (route) =>
      route.fulfill({ json: { correct: true, answer: "B", explanation: "Two plus one is three.", attemptId: "example" } }),
    );
    await page.goto("/sat/practice?skill=algebra");
    await page.getByTestId("question-nav-trigger").click();
    await page.getByRole("button", { name: "Question 2", exact: true }).click();
    await page.getByRole("radio").nth(1).click();
    await page.getByRole("button", { name: "Check", exact: true }).click();
    await page.getByRole("button", { name: "See results" }).click();
    const summary = page.getByRole("region", { name: "Practice results", exact: true });
    await expect(summary).toContainText("1 correct · 0 incorrect · 1 skipped");
    await summary.getByRole("button", { name: "Question 1, Skipped" }).click();
    await expect(page.getByTestId("stem")).toContainText("What is 1 plus one?");
  });

  test("math skill opens the calculator window with a working placeholder", async ({ page }) => {
    // CI builds with a throwaway Desmos key; block desmos.com so this checks the fallback (desmos.spec.ts covers Desmos itself)
    await page.route("https://www.desmos.com/**", (route) => route.abort());
    await page.goto("/sat/practice?skill=algebra");
    await page.getByRole("button", { name: "Calculator", exact: true }).click();
    const win = page.getByTestId("calculator-window");
    await expect(win).toBeVisible();
    // no key, or Desmos didn't load: the placeholder offers Desmos's SAT calculator and quick arithmetic
    await expect(win.getByRole("button", { name: /Open Desmos SAT calculator/ })).toBeVisible();
    await win.getByLabel("Quick arithmetic").fill("2+3*4");
    await expect(win.getByText("= 14", { exact: true })).toBeVisible();
    await win.getByRole("radio", { name: "scientific" }).click();
    await expect(win.getByRole("radio", { name: "scientific" })).toHaveAttribute("aria-checked", "true");
    await page.keyboard.press("Escape");
    await expect(win).toBeHidden();
  });

  test("review is empty for a new student and overview shows skills", async ({ page }) => {
    await page.goto("/sat/review");
    await expect(page.getByTestId("review-empty")).toBeVisible();
    await expect(page.getByRole("link", { name: "Start 5 questions" })).toHaveAttribute("href", "/sat/practice?start=1&count=5");
    await page.goto("/sat");
    await expect(page.getByTestId("skills").locator("li")).toHaveCount(8);
    await expect(page.getByTestId("skills").getByRole("link")).toHaveCount(8);
    await expect(page.getByTestId("today-left")).toHaveCount(0);
    await page.getByRole("link", { name: "Start 5 questions" }).click();
    await expect(page.getByTestId("player")).toBeVisible();
    await expect(page.getByRole("timer")).toBeVisible();
  });
});
