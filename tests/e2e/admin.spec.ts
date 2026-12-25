import { expect, test, type Page } from "@playwright/test";
import { Client } from "pg";
import { ADMIN_STORAGE, STORAGE, TEST_ADMIN, TEST_STUDENT } from "./routes";

// PLAN 14.5: /manage is for administrators only. Covers the lock, the college editor,
// the stale-facts queue, the CDS Section H6 extractor and the Scorecard import.
// Anything the tests create is named "E2E ..." and removed at the end.
const RUN = Date.now().toString(36);
const NAME = `E2E Admin College ${RUN}`;
const SC_NAME = `E2E Scorecard College ${RUN}`;

async function withDb<T>(fn: (db: Client) => Promise<T>): Promise<T> {
  const db = new Client({ connectionString: process.env.DATABASE_URL });
  await db.connect();
  try {
    return await fn(db);
  } finally {
    await db.end();
  }
}

// The account button is "Account menu" in the sidebar (laptop) and the top bar (phone).
async function openAccountMenu(page: Page, email: string) {
  const button = page.getByRole("button", { name: new RegExp(`Account menu|${email.replace(/[.]/g, "\\.")}`) }).first();
  await button.click();
}

// Account items: menu items in the laptop menu, links in the phone sheet.
const accountItem = (page: Page, name: string) =>
  page.getByRole("menuitem", { name }).or(page.getByRole("dialog").getByRole("link", { name }));
const tab = (page: Page, name: RegExp | string) => page.getByRole("tab", { name });
const toast = (page: Page, text: string | RegExp) => page.locator("[data-sonner-toast]").filter({ hasText: text }).first();

test.describe("who can open /manage", () => {
  test.describe("a student", () => {
    test.use({ storageState: STORAGE });

    test("is told admin access is required and sees no admin link", async ({ page }) => {
      await page.goto("/manage");
      await expect(page.getByText("Admin access required")).toBeVisible();
      await expect(tab(page, /Colleges & editor/)).toHaveCount(0);
      await openAccountMenu(page, TEST_STUDENT);
      await expect(accountItem(page, "Settings")).toBeVisible();
      await expect(accountItem(page, "College admin")).toHaveCount(0);
    });

    test("is refused by every admin API, read and write", async ({ request }) => {
      const calls: Array<[string, string]> = [
        ["get", "/api/manage/colleges"], ["post", "/api/manage/colleges"],
        ["post", "/api/manage/rounds"], ["delete", "/api/manage/rounds"],
        ["post", "/api/manage/sources"], ["delete", "/api/manage/sources"],
        ["post", "/api/manage/cds-h6"], ["get", "/api/manage/scorecard"], ["post", "/api/manage/scorecard"],
      ];
      for (const [method, url] of calls) {
        const res = await request.fetch(url, { method, data: {} });
        expect(res.status(), `${method} ${url}`).toBe(403);
      }
    });
  });

  test.describe("a signed-out visitor", () => {
    test.use({ storageState: { cookies: [], origins: [] } });

    test("is sent to sign in, and the APIs say 401", async ({ page, request }) => {
      await page.goto("/manage");
      await expect(page).toHaveURL(/\/sign-in\?next=%2Fmanage/);
      expect((await request.post("/api/manage/colleges", { data: {} })).status()).toBe(401);
      expect((await request.post("/api/manage/scorecard", { data: {} })).status()).toBe(401);
    });
  });
});

test.describe("an administrator", () => {
  test.use({ storageState: ADMIN_STORAGE });
  test.describe.configure({ mode: "serial" });

  test.afterAll(async () => {
    await withDb(async (db) => {
      // Only this run's colleges: the laptop and phone copies of this file can run side by side.
      await db.query(`delete from "College" where name like $1`, [`E2E %${RUN}`]);
    });
  });

  test("sees the console, the four tabs and the admin link", async ({ page }) => {
    await page.goto("/manage");
    await expect(page.getByRole("heading", { level: 1, name: "College admin" })).toBeVisible();
    for (const name of [/Colleges & editor/, /Stale & missing \(\d+\)/, /CDS Section H6 extractor/, /College Scorecard import/]) {
      await expect(tab(page, name), String(name)).toBeVisible();
    }
    // The summary cards (the sidebar also has a "Colleges" link, so name the card-only ones).
    for (const label of ["Missing sources", "Stale (>1 yr)"]) {
      await expect(page.getByText(label, { exact: true }), label).toBeVisible();
    }
    // The link to /manage sits in the account menu, for admins only.
    await openAccountMenu(page, TEST_ADMIN);
    await expect(accountItem(page, "College admin")).toBeVisible();
  });

  test("creates a college, which starts as missing its sources", async ({ page }, info) => {
    test.skip(info.project.name !== "admin laptop", "writes data: runs once");
    await page.goto("/manage");
    await page.getByRole("button", { name: "New" }).click();
    await expect(page.getByRole("heading", { name: "Create college" })).toBeVisible();
    await page.getByLabel("College name").fill(NAME);
    await page.getByLabel("Slug").fill(`e2e-admin-${RUN}`);
    await page.getByLabel("City").fill("Testville");
    await page.getByLabel("State (2-letter)").fill("MA");
    await page.getByRole("button", { name: "Save college" }).click();
    await expect(toast(page, "College facts saved.")).toBeVisible();

    await page.reload();
    await page.getByPlaceholder("Search colleges...").fill(NAME);
    const row = page.getByRole("button", { name: new RegExp(NAME) });
    await expect(row).toBeVisible();
    await expect(row).toContainText("MISSING");
  });

  test("rejects a college with a bad slug instead of saving it", async ({ request }, info) => {
    test.skip(info.project.name !== "admin laptop", "writes data: runs once");
    const res = await request.post("/api/manage/colleges", {
      data: { name: `E2E Bad Slug ${RUN}`, slug: "Not A Slug!", city: "X", state: "MA" },
    });
    expect(res.status()).toBe(400);
    const count = await withDb(async (db) => (await db.query(`select count(*)::int n from "College" where name = $1`, [`E2E Bad Slug ${RUN}`])).rows[0].n);
    expect(count).toBe(0);
  });

  test("lists the missing college in the stale queue and clears it with 'Mark verified today'", async ({ page }, info) => {
    test.skip(info.project.name !== "admin laptop", "writes data: runs once");
    await page.goto("/manage");
    await tab(page, /Stale & missing/).click();
    const item = page.getByRole("listitem").filter({ hasText: NAME });
    await expect(item).toContainText("MISSING");
    await expect(item).toContainText("No DataSource records logged yet.");

    await item.getByRole("button", { name: "Mark verified today" }).click();
    await expect(toast(page, "Marked verified today.")).toBeVisible();
    await expect(page.getByRole("listitem").filter({ hasText: NAME })).toHaveCount(0);

    const sources = await withDb(async (db) =>
      (await db.query(`select count(*)::int n from "DataSource" s join "College" c on c.id = s."collegeId" where c.name = $1 and s."checkedAt" > now() - interval '1 day'`, [NAME])).rows[0].n);
    expect(sources, "a source dated today is logged").toBeGreaterThan(0);
  });

  test("flags facts older than a year as stale, and verifying them again clears the flag", async ({ page }, info) => {
    test.skip(info.project.name !== "admin laptop", "writes data: runs once");
    await withDb((db) =>
      db.query(`update "DataSource" set "checkedAt" = now() - interval '400 days' where "collegeId" = (select id from "College" where name = $1)`, [NAME]));

    await page.goto("/manage");
    await tab(page, /Stale & missing/).click();
    const item = page.getByRole("listitem").filter({ hasText: NAME });
    await expect(item).toContainText("STALE");
    await expect(item).toContainText("Stale categories:");

    await item.getByRole("button", { name: "Mark verified today" }).click();
    await expect(toast(page, "Marked verified today.")).toBeVisible();
    await expect(page.getByRole("listitem").filter({ hasText: NAME })).toHaveCount(0);
  });

  test("CDS H6: extracts the numbers, warns on junk, and saves aid with a dated source", async ({ page }, info) => {
    test.skip(info.project.name !== "admin laptop", "writes data: runs once");
    await page.goto("/manage");
    await tab(page, /CDS Section H6 extractor/).click();
    const value = await page.locator("#h6-col option", { hasText: NAME }).getAttribute("value");
    await page.locator("#h6-col").selectOption(value!);

    // Text with no H6 numbers: the extractor must not invent any.
    await page.locator("#h6-text").fill("This page has nothing from the Common Data Set in it.");
    await page.getByRole("button", { name: "Extract Section H6" }).click();
    await expect(page.locator("li.text-warn, ul.text-warn li").first()).toBeVisible();

    await page.locator("#h6-text").fill(`
      H6. Aid to Undergraduate Degree-Seeking Nonresidents
      [X] Institutional need-based scholarship or grant aid is available
      Need-blind admissions and meets 100% of demonstrated financial need; CSS Profile or ISFAA accepted.
      Number of undergraduate degree-seeking nonresidents who were awarded need-based or non-need-based aid: 542
      Average dollar amount of institutional financial aid awarded to undergraduate degree-seeking nonresidents: $61,420
      Total dollar amount of institutional financial aid awarded to undergraduate degree-seeking nonresidents: $33,289,640
    `);
    await page.getByRole("button", { name: "Extract Section H6" }).click();
    await expect(toast(page, "Extracted H6 fields")).toBeVisible();
    await expect(page.locator("#h6-policy")).toHaveValue("NEED_BLIND");

    await page.getByRole("button", { name: /Save to CollegeAid/ }).click();
    await expect(toast(page, "Saved Section H6 aid data")).toBeVisible();

    const saved = await withDb(async (db) => (await db.query(
      `select a."intlRecipientsCount" n, a."avgIntlAwardUsd" avg, a."intlAidPolicy" policy,
              (select count(*)::int from "DataSource" s where s."collegeId" = c.id and s."sourceName" ilike '%Common Data Set%') sources
         from "College" c join "CollegeAid" a on a."collegeId" = c.id where c.name = $1`, [NAME])).rows[0]);
    expect(saved).toMatchObject({ n: 542, avg: 61420, policy: "NEED_BLIND" });
    expect(saved.sources).toBeGreaterThan(0);
  });

  test("Scorecard: imports a pasted record, refuses broken ones, and keeps verified aid on re-import", async ({ page }, info) => {
    test.skip(info.project.name !== "admin laptop", "writes data: runs once");
    const record = (rate: number) => JSON.stringify({
      "school.name": SC_NAME, "school.city": "Testville", "school.state": "MA", "school.ownership": 2,
      "latest.student.size": 4100, "latest.admissions.admission_rate.overall": rate,
      "latest.admissions.sat_scores.25th_percentile.critical_reading": 690, "latest.admissions.sat_scores.75th_percentile.critical_reading": 760,
      "latest.admissions.sat_scores.25th_percentile.math": 710, "latest.admissions.sat_scores.75th_percentile.math": 790,
    });
    await page.goto("/manage");
    await tab(page, /College Scorecard import/).click();
    const box = page.getByPlaceholder(/school\.name/);
    const importBtn = page.getByRole("button", { name: "Import JSON record" });

    await box.fill("{ not json");
    await importBtn.click();
    await expect(toast(page, "Paste valid JSON")).toBeVisible();

    await box.fill(JSON.stringify({ "school.name": "E2E No City" }));
    await importBtn.click();
    await expect(toast(page, "must include school.name, school.city, and school.state")).toBeVisible();

    await box.fill(record(0.12));
    await importBtn.click();
    await expect(toast(page, "Imported Scorecard JSON record")).toBeVisible();

    const get = () => withDb(async (db) => (await db.query(
      `select c."admitRate" rate, c.sat25, c.sat75, c.control, a."intlAidPolicy" policy,
              (select count(*)::int from "DataSource" s where s."collegeId" = c.id) sources
         from "College" c left join "CollegeAid" a on a."collegeId" = c.id where c.name = $1`, [SC_NAME])).rows[0]);
    let row = await get();
    expect(Number(row.rate)).toBeCloseTo(0.12, 5);
    expect(row.sat25).toBe(1400);
    expect(row.sat75).toBe(1550);
    expect(row.control).toBe("PRIVATE");
    expect(row.sources, "the import logs its source").toBeGreaterThan(0);

    // An admin verifies aid by hand, then Scorecard runs again with a new admit rate.
    await withDb(async (db) => {
      await db.query(`insert into "CollegeAid" ("id","collegeId","intlAidPolicy","updatedAt")
        select 'e2e-aid-${RUN}', id, 'NEED_BLIND', now() from "College" where name = $1
        on conflict ("collegeId") do update set "intlAidPolicy" = 'NEED_BLIND'`, [SC_NAME]);
    });
    await page.reload();
    await tab(page, /College Scorecard import/).click();
    await page.getByPlaceholder(/school\.name/).fill(record(0.2));
    await page.getByRole("button", { name: "Import JSON record" }).click();
    await expect(toast(page, "Imported Scorecard JSON record")).toBeVisible();

    row = await get();
    expect(Number(row.rate), "admit rate updated").toBeCloseTo(0.2, 5);
    expect(row.policy, "hand-verified aid policy kept").toBe("NEED_BLIND");
  });

  test("refuses a round with an invalid time zone", async ({ request }, info) => {
    test.skip(info.project.name !== "admin laptop", "writes data: runs once");
    const collegeId = await withDb(async (db) => (await db.query(`select id from "College" where name = $1`, [NAME])).rows[0]?.id);
    expect(collegeId).toBeTruthy();
    const res = await request.post("/api/manage/rounds", {
      data: { collegeId, name: "Regular", roundType: "RD", deadlineAt: "2027-01-05T23:59:00Z", collegeTimeZone: "Mars/Olympus", timeRule: "COLLEGE_LOCAL" },
    });
    expect(res.status()).toBe(400);
  });
});
