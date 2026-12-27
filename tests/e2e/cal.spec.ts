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
  test("Cal keeps the draft when stopped or when a request fails", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    const stop = page.getByRole("button", { name: "Stop", exact: true });
    let count = 0;
    let release!: () => void;
    const stopped = new Promise<void>(resolve => { release = resolve; });
    await page.route("**/api/cal", async (route) => {
      if (++count === 1) {
        await stopped;
        return route.fulfill({ json: { reply: "Late reply", left: 1 } });
      }
      return route.fulfill({ status: 429, json: {} });
    });
    await page.goto("/cal");
    const box = page.getByLabel("Message Cal");
    const send = page.getByRole("button", { name: "Send", exact: true });
    await expect(send).toBeDisabled();
    await box.fill("How should I study?");
    await send.click();
    await stop.click();
    release();
    await expect(box).toHaveValue("How should I study?");
    await send.click();
    await expect(page.getByText("Slow down a little and try again.")).toBeVisible();
    await expect(box).toHaveValue("How should I study?");
    await expect(page.locator("[data-role=assistant]")).toHaveCount(0);
  });

  test("the last free reply stays visible when the composer reaches its limit", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.route("**/api/cal?*", route => route.fulfill({ json: { status: { ai: true, left: 1 } } }));
    await page.route("**/api/cal", route => route.fulfill({ json: { reply: "Review algebra.", left: 0 } }));
    await page.goto("/cal");
    await expect(page.getByText("1 message left today")).toBeVisible();
    await page.getByLabel("Message Cal").fill("What next?");
    await page.getByRole("button", { name: "Send", exact: true }).click();
    await expect(page.getByTestId("cal-log")).toContainText("Review algebra.");
    await expect(page.getByTestId("cal-capped")).toContainText("Back tomorrow");
    await expect(page.getByRole("link", { name: "See plans" })).toHaveAttribute("href", "/settings/plan");
  });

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

  test("a follow-up starts Cal at the previous answer and keeps the old text visible", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.emulateMedia({ reducedMotion: "no-preference" });
    await page.route("**/api/cal", (route) => route.fulfill({ json: { reply: "Start with algebra.", left: 10 } }));
    await page.goto("/cal");
    const input = page.getByLabel("Message Cal");
    await input.fill("What should I study?");
    await input.press("Enter");
    const log = page.getByTestId("cal-log");
    const replies = log.locator('[data-role="assistant"]');
    await expect(replies.first()).toContainText("Start with algebra.");
    await input.fill("What comes next?");
    // Observe the first layout after send, without relying on a timed screenshot.
    await log.evaluate((root) => {
      const previous = root.querySelector("svg")!.getBoundingClientRect();
      const observer = new MutationObserver(() => {
        const cal = root.querySelector('[data-role="thinking"] svg');
        if (!cal) return;
        observer.disconnect();
        root.dataset.startDelta = String(Math.abs(cal.getBoundingClientRect().top - previous.top));
        root.dataset.oldOpacity = getComputedStyle(root.querySelector('[data-role="user"]')!).opacity;
      });
      observer.observe(root, { childList: true, subtree: true });
    });
    await input.press("Enter");
    await expect(replies).toHaveCount(2);
    expect(Number(await log.getAttribute("data-start-delta") ?? "Infinity")).toBeLessThan(8);
    await expect(log).toHaveAttribute("data-old-opacity", "1");
    await expect(log.getByRole("img", { name: "Cal" })).toHaveCount(1);
    await page.getByRole("button", { name: "New chat" }).click();
    await expect(log.locator("[data-cal-intro] button")).toHaveCount(4);
  });

  test("interrupting Cal's move before the response doesn't block the answer", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "no-preference" });
    const log = page.getByTestId("cal-log");
    await page.route("**/api/cal", async (route) => {
      await log.locator("[data-cal-thinking]").waitFor({ state: "attached" });
      await log.dispatchEvent("wheel");
      await route.fulfill({ json: { reply: "Ready to review.", left: 10 } });
    });
    await page.goto("/cal");
    await page.getByLabel("Message Cal").fill("Ready?");
    await page.getByRole("button", { name: "Send" }).click();
    await expect(log).toContainText("Ready to review.");
    await expect(log.locator("[data-cal-thinking]")).toHaveCount(0);
  });

  test("the /cal page lets you ask and shows the answer", async ({ page }) => {
    await page.goto("/cal");
    await page.getByLabel("Message Cal").fill("How many colleges should I apply to?");
    await page.getByRole("button", { name: "Send" }).click();
    await expect(page.getByTestId("cal-log")).toContainText("6 to 10");
  });
});
