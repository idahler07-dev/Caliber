import { expect, test } from "@playwright/test";

// College logos on the landing page: the dark band shows each college's seal, whole, with its name
// beside it (landing redesign, Dec 20), and logo tiles never crop a tall crest.
test.describe("college logos on the landing page", () => {
  test("the band shows each seal whole, at trust-strip size, with the college name", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto("/");
    const ribbon = page.getByRole("region", { name: "Colleges in Caliber" });
    const first = ribbon.locator("ul").first();
    const marks = first.locator("li");
    expect(await marks.count()).toBeGreaterThanOrEqual(6);
    for (const li of await marks.all()) {
      const img = li.locator("img");
      await expect(img).toHaveCount(1);
      const name = ((await img.getAttribute("alt")) ?? "").replace(/ logo$/, "");
      await expect(li).toHaveText(name); // the seal and the college's name, nothing else
      await img.scrollIntoViewIfNeeded();
      await expect.poll(() => img.evaluate((el) => (el as HTMLImageElement).naturalWidth)).toBeGreaterThan(0);
      const box = (await img.boundingBox())!;
      expect(box.height).toBeGreaterThanOrEqual(20);
      expect(box.height).toBeLessThanOrEqual(28);
      const liBox = (await li.boundingBox())!;
      expect(box.y).toBeGreaterThanOrEqual(liBox.y - 0.5);
      expect(box.y + box.height).toBeLessThanOrEqual(liBox.y + liBox.height + 0.5);
    }
  });

  test("a college logo stays inside its tile", async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" }); // the band scrolls by itself otherwise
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
