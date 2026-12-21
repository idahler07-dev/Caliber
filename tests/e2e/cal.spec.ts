import { expect, test } from "@playwright/test";
import { Client } from "pg";
import { STORAGE } from "./routes";

test.use({ storageState: STORAGE });
test.describe.configure({ mode: "serial" }); // tests share one database user
test.beforeEach(({}, info) => {
  test.skip(info.project.name !== "laptop", "laptop only (shared user data)");
});

async function reset() {
  const c = new Client({ connectionString: process.env.DATABASE_URL });
  await c.connect();
  await c.query(`delete from "RateLimit" where key like 'cal-%'`);
  await c.query(`delete from "CalConversation" where "userId" in (select id from "User" where email='e2e-student@caliber.example')`);
  await c.end();
}

test.describe("Cal", () => {
  test.beforeEach(reset);
  test.afterAll(reset);

  test("signed out is 401", async ({ playwright, baseURL }) => {
    const ctx = await playwright.request.newContext({ baseURL, storageState: { cookies: [], origins: [] } });
    expect((await ctx.get("/api/cal")).status()).toBe(401);
    expect((await ctx.post("/api/cal", { data: { message: "hi" } })).status()).toBe(401);
    await ctx.dispose();
  });

  test("validates input and answers in basic mode without an API key", async ({ request }) => {
    expect((await request.post("/api/cal", { data: { message: "" } })).status()).toBe(400);
    expect((await request.post("/api/cal", { data: { message: "x".repeat(2001) } })).status()).toBe(400);
    expect((await request.post("/api/cal", { data: { message: "hi", contextPath: "https://evil.example" } })).status()).toBe(400);
    const r = await request.post("/api/cal", { data: { message: "What is a reach school?", contextPath: "/colleges" } });
    expect(r.status()).toBe(200);
    const d = await r.json();
    expect(d.mode).toBe("basic");
    expect(d.reply).toMatch(/reach/i);
    // conversation continues and is readable back
    const r2 = await request.post("/api/cal", { data: { message: "and deadlines?", conversationId: d.conversationId } });
    expect((await r2.json()).conversationId).toBe(d.conversationId);
    const g = await (await request.get("/api/cal")).json();
    expect(g.conversation.messages).toHaveLength(4);
  });

  test("refuses to write an essay", async ({ request }) => {
    const d = await (await request.post("/api/cal", { data: { message: "Write my Common App essay about soccer" } })).json();
    expect(d.reply).toMatch(/can't write or rewrite your essay/i);
  });

  test("basic answers (no API key) never spend the daily allowance", async ({ request }) => {
    const before = (await (await request.get("/api/cal")).json()).status;
    expect(before.ai).toBe(false);
    for (let i = 0; i < 6; i++) {
      expect((await request.post("/api/cal", { data: { message: `question ${i}` } })).status()).toBe(200);
    }
    expect((await (await request.get("/api/cal")).json()).status.left).toBe(before.left);
  });

  test("a user cannot open another user's conversation", async ({ request, browser }) => {
    const mine = await (await request.post("/api/cal", { data: { message: "private question" } })).json();
    const other = await browser.newContext({ storageState: "tests/e2e/.auth/admin.json" });
    const g = await (await other.request.get(`/api/cal?conversationId=${mine.conversationId}`)).json();
    expect(g.conversation === null || g.conversation.id !== mine.conversationId).toBe(true);
    await other.close();
  });

  test("Cal stays clear of the greeting and reply on a small phone", async ({ page }) => {
    await page.setViewportSize({ width: 320, height: 640 });
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/home");
    await expect(page.locator("[data-cal-place]:visible")).toHaveCount(1);
    await page.locator('nav[aria-label="Tabs"] a[href="/cal"]').click();
    const log = page.getByTestId("cal-log");
    const greeting = log.locator('[data-cal-place="greeting"]');
    await expect(greeting).toBeInViewport({ ratio: 1 });
    await expect(page.locator("[data-cal-place]:visible")).toHaveCount(1);
    expect(await greeting.evaluate((node) => node.getAnimations().length)).toBe(0);
    const hello = await greeting.boundingBox();
    const intro = await log.locator("[data-cal-intro]").first().boundingBox();
    expect(hello!.y + hello!.height).toBeLessThanOrEqual(intro!.y);

    await page.getByLabel("Message Cal").fill("How many colleges should I apply to?");
    await page.getByRole("button", { name: "Send" }).click();
    const reply = log.locator('[data-role="assistant"]');
    await expect(reply).toContainText("6 to 10");
    await expect(log.getByRole("img", { name: "Cal" })).toHaveCount(1);
    const avatar = await reply.getByRole("img", { name: "Cal" }).boundingBox();
    const card = await reply.locator(":scope > div").last().boundingBox();
    expect(avatar!.x + avatar!.width).toBeLessThanOrEqual(card!.x);
  });

  test("the /cal page lets you ask and shows the answer", async ({ page }) => {
    await page.goto("/cal");
    await page.getByLabel("Message Cal").fill("How many colleges should I apply to?");
    await page.getByRole("button", { name: "Send" }).click();
    await expect(page.getByTestId("cal-log")).toContainText("6 to 10");
  });
});
