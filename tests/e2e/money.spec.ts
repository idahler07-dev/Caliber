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
async function order(page: Page): Promise<string[]> {
  const texts = await page.locator('[data-testid="money-row"]').allInnerTexts();
  return Object.values(NAMES)
    .map((n) => ({ n, i: texts.findIndex((t) => t.includes(n)) }))
    .filter((x) => x.i >= 0)
    .sort((a, b) => a.i - b.i)
    .map((x) => x.n);
}

test("money answers at a glance, shows a receipt and lists colleges cheapest first at 320, 390 and 1440 wide", async ({ page }) => {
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
      // The answer in words comes first, with a receipt for the cheapest college
      await expect(page.getByTestId("money-answer")).toContainText(/costs you the least: about \$[\d,]+ a year/);
      await expect(page.getByTestId("money-receipt")).toContainText("You pay");

      const item = page.getByTestId("money-row");
      for (const n of Object.values(NAMES)) await expect(item.filter({ hasText: n }).first()).toBeVisible();

      const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow, `no sideways scroll at ${width}px`).toBeLessThanOrEqual(0);

      // Cheapest first: Berea leaves the least to pay, then Grinnell, then Illinois (no aid)
      expect(await order(page)).toEqual([NAMES.berea, NAMES.grinnell, NAMES.uiuc]);

      // One number per college, and the sum behind it in words
      const grinnell = item.filter({ hasText: NAMES.grinnell }).first();
      await expect(grinnell).toContainText("$25,700");
      await grinnell.getByRole("button", { name: "Show receipt for Grinnell College" }).click();
      const receipt = page.getByTestId("money-receipt");
      await expect(receipt).toContainText(NAMES.grinnell);
      await expect(receipt).toContainText(/Full cost\s*\$84,600/);
      await expect(receipt).toContainText(/You pay\s*\$25,700/);
      // The picture: the bar is the full cost, split into what aid covers and what's left
      await expect(grinnell.getByRole("img", { name: /\$58,900 of the \$84,600 cost is covered by average aid, leaving \$25,700 for you/ })).toBeVisible();
      await expect(grinnell).toContainText("Aid covers $58,900");
      await expect(grinnell).toContainText("You pay $25,700");

      // Links kept: the college's own calculator and College Board's CSS Profile site
      await expect(receipt.getByRole("link", { name: /net price calculator/i })).toHaveAttribute("href", /^https?:\/\//);
      await expect(receipt.getByRole("link", { name: /CSS Profile/ })).toHaveAttribute("href", CSS_PROFILE);
      await expect(page.getByTestId("money-receipt")).toHaveCount(1);
      await expect(item.filter({ hasText: NAMES.uiuc }).first()).toContainText(/No aid for international students/i);
      await shoot(page, String(width));
    }
  } finally {
    for (const id of added) await page.request.delete(`${LIST}?collegeId=${encodeURIComponent(id)}`);
  }
});
