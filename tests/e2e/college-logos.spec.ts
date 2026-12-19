import { expect, test } from "@playwright/test";

// College logos on the landing page: the ribbon shows each college's mark alone
// and whole (Daler, Dec 17), sized by optical area so a wide wordmark like MIT's
// never reads bigger than a crest (round 6 audit), and the logo tiles never crop a tall crest.
test.describe("college logos on the landing page", () => {
  test("the ribbon shows marks alone, whole and large, with no name text", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const ribbon = page.getByRole("region", { name: "Colleges in Caliber" });
    const first = ribbon.locator("ul").first();
    const marks = first.locator("li");
    expect(await marks.count()).toBeGreaterThanOrEqual(6);
    for (const li of await marks.all()) {
      const img = li.locator("img");
      await expect(img).toHaveCount(1);
      await expect(li).toHaveText(""); // the mark alone, no short name beside it
      await img.scrollIntoViewIfNeeded();
      await expect.poll(() => img.evaluate((el) => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
      const box = (await img.boundingBox())!;
      expect(box.height).toBeGreaterThanOrEqual(28);
      expect(box.width).toBeLessThanOrEqual(96.5);
      const liBox = (await li.boundingBox())!;
      expect(box.y).toBeGreaterThanOrEqual(liBox.y - 0.5);
      expect(box.y + box.height).toBeLessThanOrEqual(liBox.y + liBox.height + 0.5);
    }
  });

  test("a college logo stays inside its tile", async ({ page }) => {
    await page.goto("/");
    const logos = page.locator('main img[alt$=" logo"]');
    expect(await logos.count()).toBeGreaterThan(0);
    for (const img of (await logos.all()).slice(0, 4)) {
      await img.scrollIntoViewIfNeeded();
      const tile = img.locator("xpath=..");
      const [a, b] = [(await img.boundingBox())!, (await tile.boundingBox())!];
      expect(a.height).toBeLessThanOrEqual(b.height + 0.5);
      expect(a.width).toBeLessThanOrEqual(b.width + 0.5);
    }
  });
});
