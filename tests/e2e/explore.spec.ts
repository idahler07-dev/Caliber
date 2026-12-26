import { expect, test } from "@playwright/test";

test("Explore keeps the yearly budget across a reload and clears it from empty results", async ({ page }) => {
  await page.goto("/colleges/explore?cost=20000&q=NoSuchSchoolXYZ");
  const search = page.getByLabel("Search colleges or majors");
  await expect(search).toHaveValue("NoSuchSchoolXYZ");
  await expect(page.getByText("No colleges match", { exact: true })).toBeVisible();
  await page.reload();
  await expect(search).toHaveValue("NoSuchSchoolXYZ");
  await expect(page).toHaveURL(/[?&]cost=20000(?:&|$)/);
  await page.getByRole("button", { name: "Clear filters", exact: true }).last().click();
  await expect(search).toHaveValue("");
  await expect(page).not.toHaveURL(/[?&](cost|q)=/);
  await expect(page.locator('main a[href^="/colleges/"]').first()).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
