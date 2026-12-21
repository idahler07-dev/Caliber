import { expect, test, type Page } from "@playwright/test";
import { STORAGE } from "./routes";

// Money & aid (design/MONEY-AID-PLAN.md): every college on one scale, the payment first,
// the calculator and CSS Profile links kept, and no sideways scroll at 320, 390 and 1440 wide.
test.use({ storageState: STORAGE });
test.describe.configure({ mode: "serial" });

const LIST = "/api/colleges/list";
const CSS_PROFILE = "https://cssprofile.collegeboard.org/international-students";
const SLUGS = ["sample-grinnell", "sample-berea", "sample-uiuc"];
const NAMES = { grinnell: "Grinnell College", berea: "Berea College", uiuc: "University of Illinois Urbana-Champaign" };

async function ids(): Promise<string[]> {
  const { Client } = await import("pg");
  const db = new Client({ connectionString: process.env.DATABASE_URL });
  await db.connect();
  try {
    const { rows } = await db.query(`select id, slug from "College" where slug = any($1)`, [SLUGS]);
    expect(rows.length, "sample colleges are seeded").toBe(SLUGS.length);
    return rows.map((r) => r.id as string);
  } finally {
    await db.end();
  }
}

async function shoot(page: Page, name: string) {
  await page.waitForLoadState("networkidle").catch(() => {});
  await page.waitForTimeout(500);
  await page.screenshot({ path: `screens/${test.info().project.name}/money-${name}.png`, fullPage: true, animations: "disabled" });
}

/* Where each of the three names sits in the page's current order. */
async function order(page: Page, cards: boolean): Promise<string[]> {
  const sel = cards ? '[data-testid="money-card"]' : '[data-testid="money-row"]';
  const texts = await page.locator(sel).allInnerTexts();
  return Object.values(NAMES)
    .map((n) => ({ n, i: texts.findIndex((t) => t.includes(n)) }))
    .filter((x) => x.i >= 0)
    .sort((a, b) => a.i - b.i)
    .map((x) => x.n);
}

test("money compares cost, aid and payment at 320, 390 and 1440 wide", async ({ page }) => {
  test.skip(test.info().project.name !== "laptop", "one shared student: runs once, sizes set below");
  const added: string[] = [];
  for (const id of await ids()) {
    const r = await page.request.post(LIST, { data: { collegeId: id } });
    if (r.ok()) added.push(id);
  }
  try {
    for (const width of [320, 390, 1440]) {
      await page.setViewportSize({ width, height: width < 800 ? 844 : 900 });
      await page.goto("/money");
      const cards = width < 1280;
      const item = page.locator(cards ? '[data-testid="money-card"]' : '[data-testid="money-row"]');
      for (const n of Object.values(NAMES)) await expect(item.filter({ hasText: n }).first()).toBeVisible();

      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, `no sideways scroll at ${width}px`).toBeLessThanOrEqual(0);

      // Links kept: the college's own calculator and College Board's CSS Profile site
      const grinnell = item.filter({ hasText: NAMES.grinnell }).first();
      await expect(grinnell.getByRole("link", { name: /net price calculator/ })).toHaveAttribute("href", /^https?:\/\//);
      await expect(grinnell.getByRole("link", { name: /CSS Profile/ })).toHaveAttribute("href", CSS_PROFILE);
      await expect(grinnell.getByRole("img", { name: /Grinnell College: cost \$84,600, average aid \$58,900, estimated payment \$25,700/ })).toBeVisible();

      // Sorting: Berea leaves the least to pay, Grinnell gives the most aid
      await page.getByRole("radio", { name: "Lowest payment" }).click();
      expect(await order(page, cards)).toEqual([NAMES.berea, NAMES.grinnell, NAMES.uiuc]);
      await page.getByRole("radio", { name: "Most aid" }).click();
      expect(await order(page, cards)).toEqual([NAMES.grinnell, NAMES.berea, NAMES.uiuc]);
      await page.getByRole("radio", { name: "Lowest payment" }).click();

      // Four years at a glance: Grinnell's yearly $84,600 becomes $338,400
      await page.getByRole("radio", { name: "4 years" }).click();
      await expect(grinnell).toContainText("$338,400");
      await page.getByRole("radio", { name: "Per year" }).click();
      await expect(grinnell).toContainText("$84,600");
      await shoot(page, String(width));
    }
  } finally {
    for (const id of added) await page.request.delete(`${LIST}?collegeId=${encodeURIComponent(id)}`);
  }
});
