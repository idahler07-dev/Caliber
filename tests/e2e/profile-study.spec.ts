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
  await page.locator("#s-math").fill("700");
  await expect(card.locator("output")).toHaveText("1350");
  await expect(card.getByRole("button", { name: "Add score" })).toBeEnabled();
});
