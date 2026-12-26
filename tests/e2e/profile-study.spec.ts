import { expect, test } from "@playwright/test";
import { STORAGE } from "./routes";

test.use({ storageState: STORAGE });

test("profile sections preserve unsaved fields while moving between steps", async ({ page }) => {
  await page.goto("/profile");
  await page.getByRole("navigation", { name: "Profile sections" }).locator('a[href="#academics"]').click();
  await page.locator("#prof-school").fill("Example Academy");
  await page.getByRole("link", { name: "Skip", exact: true }).click();
  await expect(page.locator("#prof-sat-status")).toBeVisible();
  await page.goBack();
  await expect(page.locator("#prof-school")).toHaveValue("Example Academy");
  await page.getByRole("link", { name: "Back to profile" }).click();
  await page.getByRole("navigation", { name: "Profile sections" }).locator('a[href="#honors"]').click();
  await page.getByRole("button", { name: "Add award" }).click();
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

test("saving two consecutive profile steps keeps the new section after refresh", async ({ page }) => {
  await page.route("**/api/profile", (route) => route.fulfill({ json: { ok: true } }));
  await page.goto("/profile#academics");
  const save = page.getByRole("button", { name: "Save and continue" });
  await expect(page.locator("#prof-school")).toBeVisible();
  await save.click();
  await expect(page.locator("#prof-sat-status")).toBeVisible();
  await save.click();
  await expect(page).toHaveURL(/#activities$/);
  await page.reload();
  await expect(page.getByRole("heading", { name: /Extracurricular activities/ })).toBeVisible();
});
