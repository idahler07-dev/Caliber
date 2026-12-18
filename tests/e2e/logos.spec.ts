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

  test("English converter names each test in words, with no test-maker logos", async ({ page }) => {
    await page.goto("/tools/english-converter");
    await expect(page.getByRole("button", { name: "IELTS Academic" })).toBeVisible();
    await expect(page.locator("img[data-org-logo]")).toHaveCount(0);
  });
});

test.describe("signed in", () => {
  test.use({ storageState: STORAGE });
  test.beforeEach(({}, info) => {
    test.skip(info.project.name !== "laptop", "laptop only");
  });

  test("SAT pages name College Board and Bluebook in words, with no logos", async ({ page }) => {
    await page.goto("/sat/official");
    await expect(page.getByTestId("official-note")).toBeVisible();
    await expect(page.locator("img[data-org-logo]")).toHaveCount(0);
    await page.goto("/sat/practice");
    await expect(page.getByText("Skip Bluebook test questions")).toBeVisible();
    await expect(page.locator("img[data-org-logo]")).toHaveCount(0);
  });
});
