import { createHmac } from "node:crypto";
import { expect, test } from "@playwright/test";
import { Client } from "pg";
import { ADMIN_STORAGE, STORAGE, TEST_ADMIN, TEST_STUDENT } from "./routes";

test.use({ storageState: STORAGE });
test.describe.configure({ mode: "serial" }); // tests share one database user
test.beforeEach(({}, info) => {
  test.skip(info.project.name !== "laptop", "laptop only (shared user data)");
});

async function db<T>(fn: (c: Client) => Promise<T>): Promise<T> {
  const c = new Client({ connectionString: process.env.DATABASE_URL });
  await c.connect();
  try { return await fn(c); } finally { await c.end(); }
}
// The billing test uses the admin account so a temporary Plus plan never affects other specs' Free-tier limits.
const adminId = () => db(async (c) => (await c.query(`select id from "User" where email=$1`, [TEST_ADMIN])).rows[0].id as string);

async function reset() {
  await db(async (c) => {
    await c.query(`delete from "RateLimit" where key like 'account:%' or key like 'parent-view:%'`);
    await c.query(`delete from "ParentAccess" where "studentId" in (select id from "User" where email=$1)`, [TEST_STUDENT]);
    await c.query(`delete from "Subscription" where "userId" in (select id from "User" where email in ($1,$2))`, [TEST_STUDENT, TEST_ADMIN]);
    await c.query(`delete from "Essay" where "userId" in (select id from "User" where email=$1)`, [TEST_STUDENT]);
    await c.query(`update "User" set "deletionRequestedAt"=null where email=$1`, [TEST_STUDENT]);
  });
}

test.describe("parent access", () => {
  test.beforeEach(reset);
  test.afterAll(reset);

  test("signed out is 401", async ({ playwright, baseURL }) => {
    const ctx = await playwright.request.newContext({ baseURL, storageState: { cookies: [], origins: [] } });
    for (const [m, u] of [["get", "/api/parent"], ["post", "/api/parent"], ["delete", "/api/parent"], ["get", "/api/account"], ["post", "/api/account"]] as const) {
      expect((await ctx[m](u, { data: m === "get" ? undefined : {} })).status(), `${m} ${u}`).toBe(401);
    }
    await ctx.dispose();
  });

  test("link shows progress, never essays; revoke, expiry and bad tokens give 404", async ({ request, browser, page }) => {
    await request.post("/api/essays", { data: { title: "Private", prompt: "p", wordLimit: 100 } }).then(async (r) => {
      const { id } = await r.json();
      await request.patch(`/api/essays/${id}`, { data: { content: "SECRETESSAYTEXT about my family" } });
    });
    const created = await request.post("/api/parent", { data: { label: "Mom" } });
    expect(created.status()).toBe(201);
    const { id, url } = await created.json();
    const token = url.split("/parent/")[1];

    // the raw token is not stored
    const rows = await db(async (c) => (await c.query(`select "tokenHash" from "ParentAccess" where id=$1`, [id])).rows);
    expect(rows[0].tokenHash).not.toBe(token);
    expect(rows[0].tokenHash).toMatch(/^[0-9a-f]{64}$/);

    const anon = await browser.newContext({ storageState: { cookies: [], origins: [] } });
    const p = await anon.newPage();
    const ok = await p.goto(`/parent/${token}`);
    expect(ok?.status()).toBe(200);
    const text = await p.locator("body").innerText();
    expect(text).toContain("progress");
    expect(text).not.toContain("SECRETESSAYTEXT");
    expect(text.toLowerCase()).not.toContain("budget:");

    // 3 active links max
    await request.post("/api/parent", { data: {} });
    await request.post("/api/parent", { data: {} });
    expect((await request.post("/api/parent", { data: {} })).status()).toBe(403);

    // expiry
    await db((c) => c.query(`update "ParentAccess" set "expiresAt"=now()-interval '1 day' where id=$1`, [id]));
    await p.goto(`/parent/${token}`);
    await expect(p.getByText("Page not found")).toBeVisible();
    await db((c) => c.query(`update "ParentAccess" set "expiresAt"=now()+interval '1 day' where id=$1`, [id]));
    await p.goto(`/parent/${token}`);
    await expect(p.getByText("progress").first()).toBeVisible();

    // revoke
    expect((await request.delete("/api/parent", { data: { id } })).status()).toBe(200);
    await p.goto(`/parent/${token}`);
    await expect(p.getByText("Page not found")).toBeVisible();
    await p.goto(`/parent/not-a-real-token`);
    await expect(p.getByText("Page not found")).toBeVisible();
    await anon.close();
    void page;
  });

  test("another student cannot revoke my link", async ({ request, browser }) => {
    const { id } = await (await request.post("/api/parent", { data: {} })).json();
    const other = await browser.newContext({ storageState: ADMIN_STORAGE });
    expect((await other.request.delete("/api/parent", { data: { id } })).status()).toBe(404);
    expect(((await (await other.request.get("/api/parent")).json()).links as { id: string }[]).map((l) => l.id)).not.toContain(id);
    await other.close();
  });
});

test.describe("account", () => {
  test.beforeEach(reset);
  test.afterAll(reset);

  test("export returns my data only", async ({ request }) => {
    const r = await request.post("/api/account", { data: { action: "export" } });
    expect(r.status()).toBe(200);
    expect(r.headers()["content-disposition"]).toContain("caliber-data.json");
    const j = await r.json();
    expect(j.data.email).toBe(TEST_STUDENT);
    expect(JSON.stringify(j)).not.toContain("tokenHash");
    expect(JSON.stringify(j)).not.toContain("e2e-admin@caliber.example");
  });

  test("delete needs the email, can be undone within 7 days", async ({ request }) => {
    expect((await request.post("/api/account", { data: { action: "delete", confirmEmail: "nope@x.com" } })).status()).toBe(400);
    const d = await request.post("/api/account", { data: { action: "delete", confirmEmail: TEST_STUDENT.toUpperCase() } });
    expect(d.status()).toBe(200);
    const st = await (await request.get("/api/account")).json();
    expect(st.deletionRequestedAt).not.toBeNull();
    const days = (new Date(st.purgeAt).getTime() - new Date(st.deletionRequestedAt).getTime()) / 86_400_000;
    expect(days).toBe(7);
    expect((await request.post("/api/account", { data: { action: "undo-delete" } })).status()).toBe(200);
    expect((await (await request.get("/api/account")).json()).deletionRequestedAt).toBeNull();
  });

  test("purge cron: needs the secret and only removes accounts past 7 days", async ({ request, playwright, baseURL }) => {
    const anon = await playwright.request.newContext({ baseURL, storageState: { cookies: [], origins: [] } });
    expect((await anon.get("/api/cron/purge")).status()).toBe(401);
    expect((await anon.get("/api/cron/purge", { headers: { authorization: "Bearer wrong" } })).status()).toBe(401);
    await db(async (c) => {
      await c.query(`delete from "User" where email like 'purge-%@caliber.example'`);
      await c.query(`insert into "User"(id,email,"updatedAt","deletionRequestedAt") values ('purge_old','purge-old@caliber.example',now(),now()-interval '8 days'),('purge_new','purge-new@caliber.example',now(),now()-interval '2 days')`);
    });
    const r = await anon.get("/api/cron/purge", { headers: { authorization: `Bearer ${process.env.CRON_SECRET}` } });
    expect(r.status()).toBe(200);
    const left = await db(async (c) => (await c.query(`select id from "User" where email like 'purge-%@caliber.example'`)).rows.map((x) => x.id));
    expect(left).toEqual(["purge_new"]);
    await db((c) => c.query(`delete from "User" where email like 'purge-%@caliber.example'`));
    void request;
    await anon.dispose();
  });
});

test.describe("billing webhook", () => {
  test.beforeEach(reset);
  test.afterAll(reset);

  const secret = "e2e-paddle-secret";
  const sign = (body: string, ts = Math.floor(Date.now() / 1000)) =>
    `ts=${ts};h1=${createHmac("sha256", secret).update(`${ts}:${body}`).digest("hex")}`;

  test("rejects missing, wrong and stale signatures", async ({ playwright, baseURL }) => {
    const anon = await playwright.request.newContext({ baseURL, storageState: { cookies: [], origins: [] } });
    const body = JSON.stringify({ event_type: "subscription.created", data: {} });
    const post = (headers: Record<string, string>) => anon.post("/api/webhooks/paddle", { data: body, headers: { "content-type": "application/json", ...headers } });
    expect((await post({})).status()).toBe(401);
    expect((await post({ "paddle-signature": "ts=1;h1=" + "0".repeat(64) })).status()).toBe(401);
    expect((await post({ "paddle-signature": sign(body, Math.floor(Date.now() / 1000) - 3600) })).status()).toBe(401);
    expect((await post({ "paddle-signature": sign(body + " ") })).status()).toBe(401);
    await anon.dispose();
  });

  test("a signed event upgrades the plan and a cancel downgrades it", async ({ playwright, baseURL, browser }) => {
    const uid = await adminId();
    const adminCtx = await browser.newContext({ storageState: ADMIN_STORAGE });
    const page = await adminCtx.newPage();
    const anon = await playwright.request.newContext({ baseURL, storageState: { cookies: [], origins: [] } });
    const ev = (type: string, status: string) =>
      JSON.stringify({ event_type: type, data: { id: "sub_e2e", status, customer_id: "ctm_e2e", custom_data: { userId: uid, tier: "PLUS" }, current_billing_period: { ends_at: new Date(Date.now() + 30 * 86_400_000).toISOString() } } });
    const send = (b: string) => anon.post("/api/webhooks/paddle", { data: b, headers: { "content-type": "application/json", "paddle-signature": sign(b) } });
    expect((await send(ev("subscription.created", "active"))).status()).toBe(200);
    await page.goto("/settings/plan");
    await expect(page.getByTestId("current-plan")).toContainText("Plus");
    // replaying the same event is harmless
    expect((await send(ev("subscription.created", "active"))).status()).toBe(200);
    expect(await db(async (c) => (await c.query(`select count(*)::int n from "Subscription" where "userId"=$1`, [uid])).rows[0].n)).toBe(1);
    expect((await send(ev("subscription.canceled", "canceled"))).status()).toBe(200);
    await page.goto("/settings/plan");
    await expect(page.getByTestId("current-plan")).toContainText("Free");
    // unknown user and unrelated events are ignored, not errors
    const ghost = JSON.stringify({ event_type: "subscription.created", data: { status: "active", custom_data: { userId: "nobody", tier: "PLUS" } } });
    expect((await send(ghost)).status()).toBe(200);
    await anon.dispose();
    await adminCtx.close();
  });
});

test.describe("admin overview and headers", () => {
  test("students are blocked, admins see the overview", async ({ request, browser }) => {
    expect((await request.get("/api/manage/overview")).status()).toBe(403);
    const admin = await browser.newContext({ storageState: ADMIN_STORAGE });
    const r = await admin.request.get("/api/manage/overview");
    expect(r.status()).toBe(200);
    const d = await r.json();
    expect(d.users).toBeGreaterThanOrEqual(2);
    expect(d.cal.budgetUsd).toBeGreaterThan(0);
    await admin.close();
  });

  test("security headers are set and the framework banner is hidden", async ({ request }) => {
    const h = (await request.get("/")).headers();
    expect(h["x-content-type-options"]).toBe("nosniff");
    expect(h["x-frame-options"]).toBe("DENY");
    expect(h["content-security-policy"]).toContain("frame-ancestors 'none'");
    expect(h["referrer-policy"]).toBeTruthy();
    expect(h["x-powered-by"]).toBeUndefined();
  });

  test("robots and sitemap exist and hide private paths", async ({ request }) => {
    const robots = await (await request.get("/robots.txt")).text();
    expect(robots).toContain("Disallow: /api/");
    expect(robots).toContain("/parent/");
    const map = await request.get("/sitemap.xml");
    expect(map.status()).toBe(200);
    expect(await map.text()).not.toContain("/parent/");
  });
});

test.describe("parent weekly digest", () => {
  test.beforeEach(reset);
  test.afterAll(reset);

  test("cron needs the secret, sends once per week, never includes essay text, stops on revoke", async ({ request, playwright, baseURL }) => {
    const anon = await playwright.request.newContext({ baseURL, storageState: { cookies: [], origins: [] } });
    expect((await anon.get("/api/cron/digest")).status()).toBe(401);
    const auth = { authorization: `Bearer ${process.env.CRON_SECRET}` };

    await request.post("/api/essays", { data: { title: "Private", prompt: "p" } }).then(async (r) => {
      const { id } = await r.json();
      await request.patch(`/api/essays/${id}`, { data: { content: "DIGESTSECRET essay words" } });
    });
    expect((await request.post("/api/parent", { data: { parentEmail: "not-an-email" } })).status()).toBe(400);
    const created = await request.post("/api/parent", { data: { label: "Dad", parentEmail: "e2e-parent@caliber.example" } });
    const { id } = await created.json();

    const fs = await import("node:fs/promises");
    const outbox = `${process.cwd()}/.data/outbox`;
    const mails = async () => {
      const names = await fs.readdir(outbox).catch(() => [] as string[]);
      const out: { to: string; text: string }[] = [];
      for (const n of names) {
        const j = JSON.parse(await fs.readFile(`${outbox}/${n}`, "utf8"));
        if (j.to === "e2e-parent@caliber.example") out.push(j);
      }
      return out;
    };
    const before = (await mails()).length;
    const r1 = await (await anon.get("/api/cron/digest", { headers: auth })).json();
    expect(r1.sent).toBeGreaterThanOrEqual(1);
    const after = await mails();
    expect(after.length).toBe(before + 1);
    expect(after[after.length - 1].text).not.toContain("DIGESTSECRET");
    expect(after[after.length - 1].text).toContain("never includes essays or budget");
    // a second run the same week sends nothing more to this parent
    await anon.get("/api/cron/digest", { headers: auth });
    expect((await mails()).length).toBe(before + 1);
    // revoked links get no digest, even after a week
    await request.delete("/api/parent", { data: { id } });
    await db((c) => c.query(`update "ParentAccess" set "lastDigestAt"=now()-interval '8 days' where id=$1`, [id]));
    await anon.get("/api/cron/digest", { headers: auth });
    expect((await mails()).length).toBe(before + 1);
    await anon.dispose();
  });
});
