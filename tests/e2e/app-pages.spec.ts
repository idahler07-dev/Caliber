import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
import { seriousViolations } from "./axe-report";
import { adminPages, appPages, ADMIN_STORAGE, STORAGE } from "./routes";

// Same "Every page" checks as pages.spec.ts, for signed-in pages (TESTING.md).
const groups = [
  { who: "student", storage: STORAGE, pages: appPages },
  { who: "admin", storage: ADMIN_STORAGE, pages: adminPages },
];

for (const { who, storage, pages } of groups)
for (const page of pages) {
  test.describe(`${page.name} (${who})`, () => {
    test.use({ storageState: storage });

    test("loads without errors", async ({ page: p }) => {
      const errors: string[] = [];
      p.on("pageerror", (e) => errors.push(e.message));
      p.on("console", (m) => m.type() === "error" && errors.push(m.text()));
      const res = await p.goto(page.path);
      expect(res?.status(), "HTTP status").toBeLessThan(400);
      await expect(p, "stays on the page (not sent to sign-in)").toHaveURL(new RegExp(page.path));
      await expect(p.locator("h1")).toHaveCount(1);
      expect(errors, "console errors").toEqual([]);
    });

    test("fits the screen with no sideways scroll", async ({ page: p }) => {
      await p.goto(page.path);
      const overflow = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });

    test("has no serious accessibility problems", async ({ page: p }) => {
      await p.goto(page.path);
      // A label still fading in measures paler than its real colour, so let entrances finish first.
      await p.waitForFunction(() =>
        document.getAnimations().every((a) => a.playState !== "running" || a.effect?.getComputedTiming().endTime === Infinity),
      );
      const results = await new AxeBuilder({ page: p }).withTags(["wcag2a", "wcag2aa", "wcag22aa"]).analyze();
      expect(seriousViolations(results)).toEqual([]);
    });
  });
}
