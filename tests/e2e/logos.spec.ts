import { expect, test, type Locator } from "@playwright/test";
import { ILLUSTRATIONS } from "../../src/lib/illustrations";
import { ORG_LOGOS } from "../../src/lib/org-logos";
import { STORAGE } from "./routes";

// Logos and illustrations (issue: proper logos and illustrations across Caliber).
async function expectLoaded(img: Locator) {
  await expect(img).toBeVisible();
  await expect.poll(() => img.evaluate((el) => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
}

test.describe("public", () => {
  test("every illustration and organisation logo file is served", async ({ request }) => {
    for (const name of ILLUSTRATIONS) {
      const res = await request.get(`/illustrations/${name}.svg`);
      expect(res.status(), name).toBe(200);
      expect(res.headers()["content-type"], name).toContain("image/svg+xml");
    }
    for (const [id, m] of Object.entries(ORG_LOGOS)) {
      const res = await request.get(m.src);
      expect(res.status(), id).toBe(200);
      expect(res.headers()["content-type"], id).toContain("image/png");
    }
  });

  test("a missing page shows the search illustration", async ({ page }) => {
    await page.goto("/no-such-page-here");
    await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
    await expectLoaded(page.locator('img[data-illustration="search"]'));
  });

  test("English converter shows each test maker's logo alone, named for screen readers", async ({ page }) => {
    await page.goto("/tools/english-converter");
    await page.getByRole("button", { name: /^Test:/ }).click();
    for (const id of ["toefl", "ielts", "duolingo-english-test"]) {
      await expectLoaded(page.locator(`img[data-org-logo="${id}"]`).first());
    }
    await expect(page.getByRole("menuitemradio", { name: "IELTS Academic" }).or(page.getByTestId("pick-sheet").getByRole("radio", { name: "IELTS Academic" }))).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator("footer")).toContainText("not affiliated with Caliber");
  });
});

test.describe("signed in", () => {
  test.use({ storageState: STORAGE });
  test.beforeEach(({}, info) => {
    test.skip(info.project.name !== "laptop", "laptop only");
  });

  test("official questions page shows the College Board logo", async ({ page }) => {
    await page.goto("/sat/official");
    await expectLoaded(page.getByRole("img", { name: "College Board logo" }));
  });

  test("practice filters mark the Bluebook switch with its logo", async ({ page }) => {
    await page.goto("/sat/practice");
    await expectLoaded(page.locator('img[data-org-logo="bluebook"]'));
    await expect(page.getByText("Skip Bluebook test questions")).toBeVisible();
  });
});
