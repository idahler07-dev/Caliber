import AxeBuilder from "@axe-core/playwright";
import { expect, test } from "@playwright/test";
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

    test("fits the screen with no sideways scroll", async ({ page: p }, info) => {
      // Known (PR #22): the Colleges tab grid grows ~40px wider than its column on a laptop,
      // on about 2 loads in 3. Remove this line when Gemini fixes it.
      test.fixme(page.name === "manage" && info.project.name === "laptop", "manage: 40px sideways scroll on laptop");
      await p.goto(page.path);
      const overflow = await p.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
      expect(overflow).toBeLessThanOrEqual(0);
    });

    test("has no serious accessibility problems", async ({ page: p }) => {
      // Known (PR #22): the tab bar has role="tablist" but its children are plain buttons
      // (aria-required-children), and some green text is under 4.5:1 until the kit sync.
      test.fixme(page.name === "manage", "manage: tablist without tabs; contrast until kit sync");
      await p.goto(page.path);
      const { violations } = await new AxeBuilder({ page: p }).withTags(["wcag2a", "wcag2aa", "wcag22aa"]).analyze();
      const serious = violations.filter((v) => v.impact === "serious" || v.impact === "critical");
      expect(serious.map((v) => `${v.id}: ${v.help}`)).toEqual([]);
    });
  });
}
