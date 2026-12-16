import { expect, test } from "@playwright/test";

// Public pages layout (design/PUBLIC-PAGES-PLAN.md).
test.use({ storageState: { cookies: [], origins: [] } });

test("SAT target lists colleges only while you type", async ({ page }) => {
  await page.goto("/tools/sat-target");
  const results = page.getByRole("list", { name: "Matching colleges" });
  await expect(results).toHaveCount(0);
  await page.getByLabel(/Colleges to compare/).fill("a");
  await expect(results).toBeVisible();
  await page.getByLabel(/Colleges to compare/).fill("");
  await expect(results).toHaveCount(0);
});

test("legal notes live once, in the footer", async ({ page }) => {
  for (const path of ["/sat-prep", "/tools/sat-target", "/tools/gpa-converter"]) {
    await page.goto(path);
    await expect(page.getByText(/trademark registered by the College Board/)).toHaveCount(1);
    await expect(page.locator("footer")).toContainText("trademark registered by the College Board");
  }
});

test("the header's Free tools menu lists every tool", async ({ page }, info) => {
  test.skip(info.project.name !== "laptop", "the menu is in the laptop header");
  await page.goto("/");
  await page.getByRole("button", { name: "Free tools" }).click();
  for (const name of ["Free SAT check", "SAT target calculator", "GPA converter", "English score converter", "Early round checker", "Essay rubric grader"]) {
    await expect(page.getByRole("menuitem", { name: new RegExp(name) })).toBeVisible();
  }
});
