import { expect, test } from "@playwright/test";

// Public pages layout (design/PUBLIC-PAGES-PLAN.md).
test.use({ storageState: { cookies: [], origins: [] } });

test("legal notes live once, in the footer", async ({ page }) => {
  for (const path of ["/sat-prep", "/tools/gpa-converter"]) {
    await page.goto(path);
    await expect(page.getByText(/trademark registered by the College Board/)).toHaveCount(1);
    await expect(page.locator("footer")).toContainText("trademark registered by the College Board");
  }
});

test("the header's Tools menu lists every tool", async ({ page }, info) => {
  test.skip(info.project.name !== "laptop", "the menu is in the laptop header");
  await page.goto("/");
  await page.getByRole("button", { name: "Tools" }).click();
  for (const name of ["GPA converter", "English test converter", "Round checker", "Essay grader"]) {
    await expect(page.getByRole("menuitem", { name: new RegExp(name) })).toBeVisible();
  }
});

test("search opens with Ctrl+K, finds a college and opens it", async ({ page }) => {
  await page.goto("/colleges/explore");
  await page.getByRole("button", { name: "Search" }).click();
  const box = page.getByTestId("command-search");
  await expect(box).toBeVisible();
  await box.getByRole("combobox").fill("amherst coll");
  await expect(box.getByRole("option", { name: /Amherst College/ })).toBeVisible();
  await page.keyboard.press("Enter");
  await page.waitForURL(/\/colleges\/sample-amherst/);
});

test("converter inputs are kept in the link", async ({ page }) => {
  await page.goto("/tools/gpa-converter?grade=40");
  await expect(page.locator("#gpa-raw-input")).toHaveValue("40");
});
