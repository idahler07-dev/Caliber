import { expect, test } from "@playwright/test";
import { Client } from "pg";
import { ADMIN_STORAGE, STORAGE, TEST_STUDENT } from "./routes";

test.use({ storageState: STORAGE });
test.describe.configure({ mode: "serial" });
test.beforeEach(({}, info) => {
  test.skip(info.project.name !== "laptop", "laptop only (shared user data)");
});

async function db<T>(fn: (c: Client) => Promise<T>) {
  const c = new Client({ connectionString: process.env.DATABASE_URL });
  await c.connect();
  try { return await fn(c); } finally { await c.end(); }
}
async function reset() {
  await db(async (c) => {
    await c.query(`delete from "TestScore" where "userId" in (select id from "User" where email=$1)`, [TEST_STUDENT]);
    await c.query(`delete from "AidOutcome"`);
    await c.query(`delete from "RateLimit" where key like 'aid-outcome:%'`);
  });
}
test.beforeEach(reset);
test.afterAll(reset);

test("signed out is 401", async ({ playwright, baseURL }) => {
  const ctx = await playwright.request.newContext({ baseURL, storageState: { cookies: [], origins: [] } });
  for (const [m, u] of [["get", "/api/scores"], ["post", "/api/scores"], ["delete", "/api/scores"], ["get", "/api/aid-outcomes?collegeId=x"], ["post", "/api/aid-outcomes"], ["post", "/api/pay"]] as const) {
    expect((await ctx[m](u, { data: m === "get" ? undefined : {} })).status(), `${m} ${u}`).toBe(401);
  }
  await ctx.dispose();
});

test("official scores: validated, totalled, saved to the profile, owner-only", async ({ request, browser }) => {
  expect((await request.post("/api/scores", { data: { ebrw: 655, math: 700, takenAt: "2026-10-04" } })).status()).toBe(400);
  expect((await request.post("/api/scores", { data: { ebrw: 650, math: 700, takenAt: "2099-01-01" } })).status()).toBe(400);
  const ok = await request.post("/api/scores", { data: { ebrw: 650, math: 700, takenAt: "2026-10-04" } });
  expect(ok.status()).toBe(201);
  const { id, score } = await ok.json();
  expect(score).toBe(1350);
  const prof = await db(async (c) => (await c.query(`select p."satTakenScore" s from "StudentProfile" p join "User" u on u.id=p."userId" where u.email=$1`, [TEST_STUDENT])).rows[0].s);
  expect(prof).toBe(1350);
  const other = await browser.newContext({ storageState: ADMIN_STORAGE });
  expect((await other.request.delete("/api/scores", { data: { id } })).status()).toBe(404);
  expect(((await (await other.request.get("/api/scores")).json()).scores as { id: string }[]).map((s) => s.id)).not.toContain(id);
  await other.close();
  expect((await request.delete("/api/scores", { data: { id } })).status()).toBe(200);
});

test("score import form on the SAT page", async ({ page }) => {
  await page.goto("/sat");
  await page.locator("#scores summary").click();
  await page.getByRole("textbox", { name: "Reading and Writing", exact: true }).fill("600");
  await page.getByRole("textbox", { name: "Math", exact: true }).fill("650");
  await page.getByLabel("Test date").fill("2026-10-04");
  await page.getByRole("button", { name: "Add score" }).click();
  await expect(page.getByTestId("score-list")).toContainText("1250");
});

test("aid outcomes: anonymous, hidden below 5 reports, shown after", async ({ request }) => {
  const collegeId = await db(async (c) => (await c.query(`select id from "College" limit 1`)).rows[0].id as string);
  expect((await request.post("/api/aid-outcomes", { data: { collegeId, cohortYear: 2026, awardUsd: -5 } })).status()).toBe(400);
  expect((await request.post("/api/aid-outcomes", { data: { collegeId: "nope", cohortYear: 2026, awardUsd: 1000 } })).status()).toBe(404);
  for (let i = 0; i < 4; i++) expect((await request.post("/api/aid-outcomes", { data: { collegeId, cohortYear: 2026, awardUsd: 20000 + i * 1000 } })).status()).toBe(201);
  let s = await (await request.get(`/api/aid-outcomes?collegeId=${collegeId}`)).json();
  expect(s).toMatchObject({ count: 4, shown: false, median: null });
  await request.post("/api/aid-outcomes", { data: { collegeId, cohortYear: 2026, awardUsd: 30000 } });
  s = await (await request.get(`/api/aid-outcomes?collegeId=${collegeId}`)).json();
  expect(s.shown).toBe(true);
  // the table has no way to trace a row back to a person
  const cols = await db(async (c) => (await c.query(`select column_name from information_schema.columns where table_name='AidOutcome'`)).rows.map((r) => r.column_name));
  expect(cols.sort()).toEqual(["awardUsd", "cohortYear", "collegeId", "createdAt", "id"]);
});

test("parent pay link: made by a student, opens signed out, shows no private details, bad tokens 404", async ({ request, browser }) => {
  const r = await request.post("/api/pay");
  expect(r.status()).toBe(201);
  const { url } = await r.json();
  const anon = await browser.newContext({ storageState: { cookies: [], origins: [] } });
  const p = await anon.newPage();
  await p.goto(url);
  await expect(p.getByRole("heading", { name: /Season Pass/ })).toBeVisible();
  const text = await p.locator("body").innerText();
  expect(text).not.toContain(TEST_STUDENT);
  // checkout is unavailable until Paddle is configured, and says so
  await expect(p.getByRole("button", { name: /not open yet/ })).toBeDisabled();
  await p.goto(url.slice(0, -3) + "abc");
  await expect(p.getByText("Page not found")).toBeVisible();
  await p.goto("/pay/garbage");
  await expect(p.getByText("Page not found")).toBeVisible();
  await anon.close();
});

test("plan page shows checkout as not open without Paddle config", async ({ page }) => {
  await page.goto("/settings/plan");
  // No Paddle config: no checkout button, a real waitlist toggle instead.
  await expect(page.getByRole("button", { name: /Get Plus/ })).toHaveCount(0);
  const join = page.getByRole("button", { name: "Join the waitlist" });
  await join.click();
  await expect(page.getByRole("button", { name: /We.ll email you/ }).first()).toHaveAttribute("aria-pressed", "true");
  await page.reload();
  await expect(page.getByRole("button", { name: /We.ll email you/ }).first()).toBeVisible();
  await page.getByRole("button", { name: /We.ll email you/ }).first().click();
  await expect(page.getByRole("button", { name: "Join the waitlist" })).toBeVisible();
  await expect(page.getByTestId("checkout-note")).toContainText("not open yet");
});
