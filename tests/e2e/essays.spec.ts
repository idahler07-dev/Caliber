import { expect, test } from "@playwright/test";
import { ADMIN_STORAGE, STORAGE } from "./routes";

test.use({ storageState: STORAGE });
test.describe.configure({ mode: "serial" }); // tests share one database user
// These tests share one database user, so run them on one project only.
// Phone layout of /essays and /essays/build is covered by app-pages.spec.
test.beforeEach(({}, info) => {
  test.skip(info.project.name !== "laptop", "laptop only (shared user data)");
});
import { Client } from "pg";

async function cleanup() {
  const c = new Client({ connectionString: process.env.DATABASE_URL });
  await c.connect();
  await c.query(`delete from "RateLimit" where key like 'essay-feedback:%'`);
  await c.query(`delete from "Essay" where "userId" in (select id from "User" where email in ('e2e-student@caliber.example','e2e-admin@caliber.example'))`);
  await c.end();
}

test.describe("essays API", () => {
  test.beforeAll(cleanup);
  test.afterAll(cleanup);

  test("signed out is 401 on every essay route", async ({ playwright, baseURL }) => {
    const ctx = await playwright.request.newContext({ baseURL, storageState: { cookies: [], origins: [] } });
    for (const [m, u] of [
      ["get", "/api/essays"], ["post", "/api/essays"], ["get", "/api/essays/x"],
      ["patch", "/api/essays/x"], ["delete", "/api/essays/x"], ["post", "/api/essays/x/versions"],
      ["post", "/api/essays/x/feedback"],
    ] as const) {
      const r = await ctx[m](u, { data: m === "get" || m === "delete" ? undefined : {} });
      expect(r.status(), `${m} ${u}`).toBe(401);
    }
    await ctx.dispose();
  });

  test("create, autosave, versions, restore, feedback quota, delete", async ({ request }) => {
    const bad = await request.post("/api/essays", { data: { catalogKey: "zzz" } });
    expect(bad.status()).toBe(404);
    expect((await request.post("/api/essays", { data: { nope: 1 } })).status()).toBe(400);

    const created = await request.post("/api/essays", { data: { catalogKey: "ca-2" } });
    expect(created.status()).toBe(201);
    const { id } = await created.json();
    // same prompt again returns the same essay
    const again = await request.post("/api/essays", { data: { catalogKey: "ca-2" } });
    expect((await again.json()).id).toBe(id);

    const text = "My grandmother taught me to fix radios in Samarkand. ".repeat(10);
    const p = await request.patch(`/api/essays/${id}`, { data: { content: text } });
    expect(p.status()).toBe(200);
    const body = await p.json();
    expect(body.essay.wordCount).toBe(90);
    expect(body.essay.status).toBe("DRAFTING");
    expect((await request.patch(`/api/essays/${id}`, { data: { content: "x".repeat(20001) } })).status()).toBe(400);
    expect((await request.patch(`/api/essays/${id}`, { data: { bogus: 1 } })).status()).toBe(400);

    const v = await request.post(`/api/essays/${id}/versions`, { data: { label: "First draft" } });
    expect(v.status()).toBe(201);
    const vid = (await v.json()).version.id;
    await request.patch(`/api/essays/${id}`, { data: { content: "Totally different." } });
    const r = await request.put(`/api/essays/${id}/versions`, { data: { versionId: vid } });
    expect((await r.json()).content).toBe(text);
    const got = await (await request.get(`/api/essays/${id}`)).json();
    expect(got.essay.content).toBe(text);
    // restore snapshotted the text it replaced
    expect(got.essay.versions.map((x: { label: string }) => x.label)).toContain("Before restore");

    // Free tier: exactly one feedback per month
    const f1 = await request.post(`/api/essays/${id}/feedback`);
    expect(f1.status()).toBe(201);
    const fb = await f1.json();
    expect(fb.feedback.model).toBe("local-checks");
    expect(fb.quota.left).toBe(0);
    const f2 = await request.post(`/api/essays/${id}/feedback`);
    expect(f2.status()).toBe(402);

    expect((await request.delete(`/api/essays/${id}`)).status()).toBe(200);
    expect((await request.get(`/api/essays/${id}`)).status()).toBe(404);
  });

  test("another user cannot read, edit, snapshot or delete my essay", async ({ request, browser }) => {
    const created = await request.post("/api/essays", { data: { catalogKey: "uc-1" } });
    const { id } = await created.json();
    const other = await browser.newContext({ storageState: ADMIN_STORAGE });
    const o = other.request;
    expect((await o.get(`/api/essays/${id}`)).status()).toBe(404);
    expect((await o.patch(`/api/essays/${id}`, { data: { content: "hijack" } })).status()).toBe(404);
    expect((await o.post(`/api/essays/${id}/versions`, { data: { label: "x" } })).status()).toBe(404);
    expect((await o.post(`/api/essays/${id}/feedback`)).status()).toBe(404);
    expect((await o.delete(`/api/essays/${id}`)).status()).toBe(404);
    const list = await (await o.get("/api/essays")).json();
    expect(list.essays.map((e: { id: string }) => e.id)).not.toContain(id);
    await other.close();
    // still intact for the owner
    expect((await request.get(`/api/essays/${id}`)).status()).toBe(200);
  });
});

test.describe("essays UI", () => {
  test.beforeAll(cleanup);
  test.afterAll(cleanup);

  test("start a prompt, type, autosave and see the word count", async ({ page }) => {
    await page.goto("/essays");
    await page.getByRole("button", { name: "Lessons from a setback", exact: true }).click();
    await page.getByRole("button", { name: "Start essay: Lessons from a setback" }).click();
    await page.waitForURL(/\/essays\/.+/);
    const box = page.getByLabel("Your essay");
    await box.fill("one two three four five");
    await expect(page.getByTestId("word-count")).toContainText("5 of 650");
    await expect(page.getByTestId("save-state")).toHaveText("Saved", { timeout: 8000 });
    await page.reload();
    await expect(page.getByLabel("Your essay")).toHaveValue("one two three four five");
    await page.goto("/essays");
    await expect(page.getByTestId("essay-list")).toContainText("Lessons from a setback");
    await expect(page.getByTestId("essay-list")).toContainText("one two three four five");
    const { essays } = await (await page.request.get("/api/essays")).json();
    expect(essays[0]).not.toHaveProperty("content");
    expect(essays[0]).not.toHaveProperty("excerpt");
  });

  test("official prompts by platform and college supplements set the limit and type", async ({ page, request }) => {
    await page.goto("/essays");
    const picker = page.getByTestId("prompt-picker");
    await expect(picker.getByRole("img", { name: "Common App logo" })).toBeVisible();
    await picker.getByRole("button", { name: "Lessons from a setback", exact: true }).click();
    await expect(picker.getByText(/Official wording from/).first()).toBeVisible();
    await picker.getByRole("radio", { name: "Coalition", exact: true }).click();
    await picker.getByRole("button", { name: "Your own topic", exact: true }).click();
    await expect(picker.getByText("Submit an essay on a topic of your choice.")).toBeVisible();
    await picker.getByRole("radio", { name: "UC", exact: true }).click();
    await picker.getByRole("button", { name: "Improving your community", exact: true }).click();
    await expect(picker.getByText("What have you done to make your school or your community a better place?")).toBeVisible();

    await picker.getByRole("searchbox", { name: "Search college prompts" }).fill("Dartmouth");
    await picker.getByRole("button", { name: /Dartmouth College/ }).click();
    await picker.getByRole("button", { name: "Why Dartmouth", exact: true }).click();
    await picker.getByRole("button", { name: "Start essay: Why Dartmouth" }).click();
    await page.waitForURL(/\/essays\/.+/);
    await expect(page.getByText(/As you seek admission to Dartmouth's Class of 2031/)).toBeVisible();
    await expect(page.getByTestId("word-count")).toContainText("0 of 100");
    await page.getByRole("button", { name: "More", exact: true }).click();
    await expect(page.getByLabel("Essay type").first()).toHaveValue("Why Us");

    // The same prompt again opens the same essay, stored as a college supplement.
    const again = await request.post("/api/essays", { data: { catalogKey: "dart-1" } });
    expect(again.status()).toBe(200);
    const list = await (await request.get("/api/essays")).json();
    const row = list.essays.find((e: { title: string }) => e.title === "Why Dartmouth");
    expect(row.platform).toBe("DIRECT");
    expect(row.wordLimit).toBe(100);
  });

  test("a pasted prompt can be tagged with its application and shows that logo", async ({ page }) => {
    await page.goto("/essays");
    await page.getByRole("button", { name: /^(New essay|Start with a prompt)$/ }).click();
    await page.getByRole("button", { name: "Own prompt" }).click();
    await page.getByRole("button", { name: "Coalition on Scoir", exact: true }).click();
    await page.getByLabel("Title").fill("My Coalition draft");
    await page.getByLabel("Prompt (paste the exact wording)").fill("A prompt my counselor gave me about community.");
    await page.getByRole("button", { name: "Start writing" }).click();
    await page.waitForURL(/\/essays\/.+/);
    await expect(page.getByTestId("essay-platform")).toContainText("Coalition on Scoir");
    await page.goto("/essays");
    const card = page.getByTestId("essay-list").locator("li", { hasText: "My Coalition draft" });
    await expect(card).toContainText("Coalition on Scoir");
  });

  test("the free grader can score against an official prompt", async ({ page }) => {
    await page.goto("/tools/essay-grader");
    await page.getByLabel("Application", { exact: true }).selectOption({ label: "UC" });
    await page.getByLabel("Prompt", { exact: true }).selectOption("uc-6");
    await expect(page.getByTestId("grader-prompt-text")).toContainText("Think about an academic subject that inspires you.");
    await expect(page.getByTestId("grader-words")).toContainText("/ 350");
  });

  test("build tracks keep notes on the device", async ({ page }) => {
    await page.goto("/essays/build");
    await page.getByRole("tab", { name: "Drive" }).click();
    const first = page.locator("textarea").first();
    await first.fill("I keep asking why tides exist.");
    await page.reload();
    await page.getByRole("tab", { name: "Drive" }).click();
    await expect(page.locator("textarea").first()).toHaveValue("I keep asking why tides exist.");
  });

  test("saving a version protects the captured text even after closing More", async ({ page }) => {
    const created = await page.request.post("/api/essays", {
      data: { title: "Version test", prompt: "A personal story", wordLimit: 650 },
    });
    expect(created.status()).toBe(201);
    const { id } = await created.json();
    const url = `/essays/${id}`;
    const versions = `/api${url}/versions`;
    let resume!: () => void;
    const paused = new Promise<void>(resolve => { resume = resolve; });
    try {
      await page.route(versions, async route => {
        if (route.request().method() === "POST") await paused;
        await route.continue();
      });
      await page.goto(url);
      const body = page.getByLabel("Your essay", { exact: true });
      const button = (name: string) => page.getByRole("button", { name, exact: true });
      await body.fill("First draft");
      await button("More").click();
      const pending = page.waitForRequest(r => r.url().endsWith(versions) && r.method() === "POST");
      await button("Save a version").click();
      await pending;
      await page.keyboard.press("Escape");
      await expect(page.getByRole("dialog")).toHaveCount(0);
      await expect(body).not.toBeEditable();
      resume();
      await expect(body).toBeEditable();
      await body.fill("Later draft");
      await button("More").click();
      await button("Version history").click();
      await button("Restore").click();
      await expect(body).toHaveValue("First draft");
      await page.reload();
      await expect(body).toHaveValue("First draft");
    } finally {
      resume();
      await page.request.delete(`/api${url}`);
    }
  });

  test("unknown essay is a 404", async ({ page }) => {
    await page.goto("/essays/does-not-exist");
    await expect(page.getByText("Page not found")).toBeVisible();
  });
});
