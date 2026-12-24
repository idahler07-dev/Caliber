import { expect, test } from "@playwright/test";
import { STORAGE } from "./routes";

test.use({ storageState: STORAGE });

test("SAT navigation keeps one current link and reachable practice tools", async ({ page, isMobile }) => {
  await page.goto("/sat");
  if (isMobile) {
    const tabs = page.getByRole("navigation", { name: "Tabs", exact: true });
    await expect(tabs.getByRole("link")).toHaveCount(5);
    await expect(tabs.locator('[aria-current="page"]')).toHaveText("SAT");
    const section = page.getByRole("navigation", { name: "Section", exact: true });
    await expect(section.getByRole("link")).toHaveText(["Overview", "Bank", "Tests", "Progress"]);
    await section.getByRole("link", { name: "Bank" }).click();
    await expect(page).toHaveURL(/\/sat\/bank/);
    await expect(section.locator('[aria-current="page"]')).toHaveText("Bank");
    return;
  }

  const sidebar = page.getByRole("navigation", { name: "Main", exact: true });
  await expect(sidebar.locator('[aria-current="page"]')).toHaveText("Overview");
  await page.setViewportSize({ width: 1024, height: 768 });
  const sat = sidebar.getByRole("link", { name: "SAT", exact: true });
  await expect(sat).toHaveAttribute("aria-label", "SAT");
  await sat.hover();
  await sidebar.getByRole("link", { name: "Bank", exact: true }).click();
  await expect(page).toHaveURL(/\/sat\/bank/);
});

test("pages outside the navigation keep a way in and light their place", async ({ page, isMobile }) => {
  const nav = page.getByRole("navigation", { name: isMobile ? "Tabs" : "Main", exact: true });
  for (const [name, path] of [
    ["Review", "/sat/review"],
    ["Vocab", "/sat/vocab"],
  ]) {
    await page.goto("/sat");
    await page.locator("#main").getByRole("link", { name: new RegExp(`^${name}`) }).first().click();
    await expect(page).toHaveURL(new RegExp(path));
    await expect(nav.locator("[aria-current]")).toHaveText("SAT");
  }
  await page.goto("/colleges/compare");
  await expect(nav.locator("[aria-current]")).toHaveText("Colleges");
});
