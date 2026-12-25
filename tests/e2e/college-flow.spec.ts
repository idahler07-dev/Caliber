import { expect, test } from "@playwright/test";
import { STORAGE, TEST_STUDENT } from "./routes";

// PLAN 8 and 9.2: list, round, deadlines and applications, through the app's own API.
test.use({ storageState: STORAGE });
test.describe.configure({ mode: "serial" });

const API = "/api/colleges/list";

async function openFirstCollege(page: import("@playwright/test").Page) {
  await page.goto("/colleges/explore");
  const href = await page.locator('a[href^="/colleges/sample-"]').first().getAttribute("href");
  expect(href, "a sample college on Explore").toBeTruthy();
  const res = await page.goto(href!);
  expect(res?.status()).toBe(200);
}

test.describe("signed out", () => {
  test.use({ storageState: { cookies: [], origins: [] } });
  test("can't change a list", async ({ request }) => {
    const res = await request.post(API, { data: { collegeId: "x" } });
    expect(res.status()).toBe(401);
  });
  test("the back link on a college page leads to Explore", async ({ page }) => {
    await openFirstCollege(page);
    await page.locator("#main, main").first().getByRole("link", { name: "Colleges", exact: true }).click();
    await expect(page).toHaveURL(/\/colleges\/explore/);
  });
});

test("an unknown college shows not found with a 404", async ({ page }) => {
  const res = await page.goto("/colleges/no-such-college");
  expect(res?.status()).toBe(404);
});

test("a college page opens from Explore", async ({ page }) => {
  await openFirstCollege(page);
});

// Review on PR #19: the deadline and its reminders must exist as soon as a round is
// picked on My List, not only after the Deadlines page is opened. Read from the database
// so that opening /deadlines (which also syncs) can't hide the bug.
test("picking a round creates the deadline and reminders without opening /deadlines", async ({ page }) => {
  // One test student is shared, so run this once (laptop) to keep the counts exact.
  test.skip(test.info().project.name !== "laptop", "runs once, on laptop");
  const { Client } = await import("pg");
  const db = new Client({ connectionString: process.env.DATABASE_URL });
  await db.connect();
  const count = async () => {
    const { rows } = await db.query(
      `select (select count(*)::int from "Deadline" d join "User" u on u.id = d."userId"
                where u.email = $1 and d.category = 'application') as deadlines,
              (select count(*)::int from "Reminder" r join "User" u on u.id = r."userId"
                where u.email = $1) as reminders,
              (select count(*)::int from "Deadline" d join "User" u on u.id = d."userId"
                where u.email = $1 and d.category = 'application' and d."dueAt" > now() + interval '1 day') as upcoming`,
      [TEST_STUDENT],
    );
    return rows[0] as { deadlines: number; reminders: number; upcoming: number };
  };
  try {
    await page.goto("/colleges/sample-mit");
    const add = page.getByRole("button", { name: /add to list/i });
    if (await add.isVisible()) {
      await Promise.all([page.waitForResponse((r) => r.url().includes(API) && r.request().method() === "POST"), add.click()]);
    }

    await page.goto("/colleges/list");
    const picker = page.getByLabel("Application round").first();
    // Start from "Not chosen yet" so a rerun can't begin with a round already picked.
    if ((await picker.inputValue()) !== "") {
      await Promise.all([page.waitForResponse((r) => r.url().includes(API) && r.request().method() === "PATCH"), picker.selectOption("")]);
    }
    const before = await count();
    const options = await picker.locator("option").evaluateAll((os) => os.map((o) => (o as HTMLOptionElement).value).filter(Boolean));
    expect(options.length, "the college has rounds to pick").toBeGreaterThan(0);

    await Promise.all([page.waitForResponse((r) => r.url().includes(API) && r.request().method() === "PATCH"), picker.selectOption(options[options.length - 1])]);
    const picked = await count();
    expect(picked.deadlines, "deadline created right away").toBe(before.deadlines + 1);
    // A round whose date has passed gets no reminders; an upcoming one must get them.
    if (picked.upcoming > before.upcoming) {
      expect(picked.reminders, "reminders created right away").toBeGreaterThan(before.reminders);
    }

    await Promise.all([page.waitForResponse((r) => r.url().includes(API) && r.request().method() === "PATCH"), picker.selectOption("")]);
    expect((await count()).deadlines, "clearing the round removes the deadline").toBe(before.deadlines);
  } finally {
    await db.end();
  }
});
