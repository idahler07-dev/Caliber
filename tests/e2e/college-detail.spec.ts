import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";
import { seriousViolations } from "./axe-report";
import { STORAGE } from "./routes";

test.use({ storageState: STORAGE });

test("College facts stay readable and the sources are accessible in each tab", async ({ page }) => {
  await page.goto("/colleges/sample-amherst");
  const main = page.getByRole("main");
  await expect(main.getByRole("heading", { level: 1 })).toContainText("Amherst");
  const tabs = ["Getting in", "Cost & aid", "Studying", "Students", "After"];
  await expect(main.getByRole("tab")).toHaveCount(tabs.length);
  for (const name of tabs) {
    const tab = main.getByRole("tab", { name, exact: true });
    await tab.click();
    await expect(tab).toHaveAttribute("aria-selected", "true");
    await expect(main.getByRole("tabpanel")).toBeVisible();
    const info = main.getByRole("button", { name: "Sources for " + name });
    await info.click();
    await expect(page.getByText("Report a mistake", { exact: true }).first()).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(info).toBeFocused();
    expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
  }
  await main.getByRole("tab", { name: tabs[0] }).click();
  const results = await new AxeBuilder({ page }).withTags(["wcag2a", "wcag2aa", "wcag22aa"]).analyze();
  expect(seriousViolations(results)).toEqual([]);
});
