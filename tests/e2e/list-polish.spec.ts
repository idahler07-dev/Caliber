import { expect, test } from "@playwright/test";
import { STORAGE } from "./routes";

test.use({ storageState: STORAGE });

test("My list offers a way to explore and shows saved colleges without horizontal scrolling", async ({ page }) => {
  await page.goto("/colleges/list");
  const main = page.getByRole("main");
  await expect(main.getByRole("heading", { name: "My college list", level: 1 })).toBeVisible();
  await expect(main.getByRole("link", { name: "Explore colleges", exact: true })).toHaveAttribute("href", "/colleges/explore");
  const controls = main.getByRole("button", { name: /^More for / });
  const count = await controls.count();
  if (count) {
    for (const label of ["Reach", "Match", "Safety"]) {
      await expect(main.getByRole("heading", { name: new RegExp("^" + label) })).toBeVisible();
    }
    if (count >= 2) {
      await expect(main.getByRole("link", { name: "Compare", exact: true })).toHaveAttribute("href", /^\/colleges\/compare\?c=/);
    }
    await controls.first().click();
    await expect(page.getByRole("menuitem", { name: "Remove" })).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(controls.first()).toBeFocused();
  } else {
    await expect(main.getByText("Start your college list")).toBeVisible();
  }
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth)).toBe(true);
});
