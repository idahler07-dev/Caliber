import { expect, test } from "@playwright/test";

// Redesign (Dec 18): college names stand alone. No crest strip on the landing
// page and no logo next to a college name in lists (Daler: logo plus name is bluff).
test.describe("college names without logos", () => {
  test("the landing page shows no college crests", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator('main img[alt$=" logo"]')).toHaveCount(0);
  });

  test("the college list shows names without logos", async ({ page }) => {
    await page.goto("/colleges/explore");
    await expect(page.getByRole("link", { name: "Amherst College" }).first()).toBeVisible();
    await expect(page.locator('main img[alt$=" logo"]')).toHaveCount(0);
  });
});
