import { expect, test } from "@playwright/test";
import { STORAGE } from "./routes";

test.use({ storageState: STORAGE });

test("profile sections preserve unsaved fields while moving between steps", async ({ page }) => {
  await page.goto("/profile");
  await page.locator('a[href="#academics"]').first().click();
  await page.locator("#prof-school").fill("Example Academy");
  await page.getByRole("link", { name: "Next section" }).click();
  await expect(page.locator("#prof-sat-status")).toBeVisible();
  await page.goBack();
  await expect(page.locator("#prof-school")).toHaveValue("Example Academy");
  await page.getByRole("link", { name: "All sections" }).click();
  await page.locator('a[href="#honors"]').first().click();
  await expect(page.locator("#honor-title")).toBeVisible();
});

test("official section scores preview a valid total without submitting", async ({ page }) => {
  await page.goto("/sat#scores");
  const card = page.getByTestId("score-import");
  await expect(card).toBeVisible();
  await page.locator("#s-date").fill("2025-10-04");
  await page.locator("#s-ebrw").fill("650");
  await page.locator("#s-math").fill("705");
  await expect(card.getByRole("button", { name: "Add score" })).toBeDisabled();
  await page.locator("#s-math").blur();
  await expect(card.getByRole("alert")).toContainText("Math");
  await page.locator("#s-math").fill("700");
  await expect(card.getByRole("alert")).toHaveCount(0);
  await expect(card.locator("output")).toHaveText("1350");
  await expect(card.getByRole("button", { name: "Add score" })).toBeEnabled();
});

test("saving two consecutive profile steps keeps the new section after refresh", async ({ page }) => {
  await page.route("**/api/profile", (route) => route.fulfill({ json: { ok: true } }));
  await page.goto("/profile#academics");
  const save = page.getByRole("button", { name: "Save & continue" });
  await expect(page.locator("#prof-school")).toBeVisible();
  await save.click();
  await expect(page.locator("#prof-sat-status")).toBeVisible();
  await save.click();
  await expect(page).toHaveURL(/#activities$/);
  await page.reload();
  await expect(page.getByRole("heading", { name: /Extracurricular activities/ })).toBeVisible();
});
