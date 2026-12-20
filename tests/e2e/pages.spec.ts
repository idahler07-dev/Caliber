import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { seriousViolations } from "./axe-report";
import { publicPages } from "./routes";

// Checks every public page passes on laptop and phone (TESTING.md, "Every page").
for (const page of publicPages) {
  test.describe(page.name, () => {
    test("loads without errors", async ({ page: p }) => {
      const errors: string[] = [];
      p.on("pageerror", (e) => errors.push(e.message));
      p.on("console", (m) => m.type() === "error" && errors.push(m.text()));
      const res = await p.goto(page.path);
      expect(res?.status(), "HTTP status").toBeLessThan(400);
      await expect(p.locator("h1")).toHaveCount(1);
      expect(errors, "console errors").toEqual([]);
    });

    test("fits the screen with no sideways scroll", async ({ page: p }) => {
      await p.goto(page.path);
      const overflow = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });

    test("has no serious accessibility problems", async ({ page: p }) => {
      // axe measures colour at one instant, so a fade caught halfway reads as low contrast.
      // Check the settled page: reduced motion, every reveal scrolled into view, then back to the top.
      await p.emulateMedia({ reducedMotion: "reduce" });
      await p.goto(page.path);
      await p.evaluate(async () => {
        for (let y = 0; y < document.body.scrollHeight; y += window.innerHeight / 2) {
          window.scrollTo(0, y);
          await new Promise((r) => setTimeout(r, 60));
        }
        window.scrollTo(0, 0);
      });
      await p.waitForTimeout(600);
      const results = await new AxeBuilder({ page: p }).withTags(["wcag2a", "wcag2aa", "wcag22aa"]).analyze();
      expect(seriousViolations(results)).toEqual([]);
    });
  });
}
