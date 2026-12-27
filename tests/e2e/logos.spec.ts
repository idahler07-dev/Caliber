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

  test("a missing page shows a signpost and both recovery links", async ({ page }) => {
    await page.goto("/no-such-page-here");
    await expect(page.getByRole("heading", { name: "Page not found" })).toBeVisible();
    await expectLoaded(page.locator('img[data-illustration="signpost"]'));
    const main = page.getByRole("main");
    await expect(main.getByRole("link", { name: "Go home" })).toHaveAttribute("href", "/");
    await expect(main.getByRole("link", { name: "Explore colleges" })).toHaveAttribute("href", "/colleges/explore");
  });

  test("English converter names each scale in plain text, no maker logos", async ({ page }) => {
    await page.goto("/tools/english-converter");
    const tests = page.getByRole("radiogroup", { name: "Test" });
    for (const name of ["IELTS", "TOEFL", "Duolingo"]) await expect(tests.getByRole("radio", { name })).toBeVisible();
    await tests.getByRole("radio", { name: "TOEFL" }).click();
    await expect(page.getByRole("radiogroup", { name: "TOEFL scale" }).getByRole("radio", { name: "Band (1–6)" })).toBeVisible();
    await expect(page.locator("img[data-org-logo]")).toHaveCount(0);
    await expect(page.locator("footer")).toContainText("not affiliated with Caliber");
  });
});

test.describe("signed in", () => {
  test.use({ storageState: STORAGE });
  test.beforeEach(({}, info) => {
    test.skip(info.project.name !== "laptop", "laptop only");
  });

  test("official questions page has no College Board logo", async ({ page }) => {
    await page.goto("/sat/official");
    await expect(page.getByTestId("official-note")).toBeVisible();
    await expect(page.locator('img[data-org-logo="college-board"]')).toHaveCount(0);
  });

  test("practice filters keep the Bluebook switch plain, with no logo", async ({ page }) => {
    await page.goto("/sat/practice");
    await expect(page.getByText("Skip Bluebook test questions")).toBeVisible();
    await expect(page.locator('img[data-org-logo="bluebook"]')).toHaveCount(0);
  });
});
