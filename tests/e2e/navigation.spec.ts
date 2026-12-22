import { expect, test } from "@playwright/test";
import { STORAGE } from "./routes";

test.use({ storageState: STORAGE });

test("SAT navigation keeps one current link and reachable practice tools", async ({ page, isMobile }) => {
  await page.goto("/sat");
  if (isMobile) {
    const tabs = page.getByRole("navigation", { name: "Tabs", exact: true });
    await expect(tabs.getByRole("link")).toHaveCount(5);
    await expect(tabs.locator('[aria-current="page"]')).toHaveText("SAT");
    return;
  }

  const sidebar = page.getByRole("navigation", { name: "Main", exact: true });
  await expect(sidebar.locator('[aria-current="page"]')).toHaveText("Overview");
  await page.setViewportSize({ width: 1024, height: 768 });
  const sat = sidebar.getByRole("link", { name: "SAT", exact: true });
  await expect(sat).toHaveAttribute("aria-label", "SAT");
  await sat.hover();
  await sidebar.getByRole("link", { name: "Question bank" }).click();
  await expect(page).toHaveURL(/\/sat\/bank/);
});
