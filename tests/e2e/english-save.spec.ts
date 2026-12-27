import { expect, test } from "@playwright/test";
import { STORAGE } from "./routes";

test("English score survives the sign-in link", async ({ page }) => {
  await page.goto("/tools/english-converter?test=DET&score=125");
  await expect(page.getByTestId("english-result")).toContainText("93–97");
  const href = await page.getByRole("link", { name: "Save my score" }).getAttribute("href");
  const link = new URL(href!, page.url());
  expect(link.pathname).toBe("/sign-in");
  expect(link.searchParams.get("next")).toBe("/tools/english-converter?test=DET&score=125");
});

test.describe("English score in the student profile", () => {
  test.use({ storageState: STORAGE });
  test("saves the original score only on request and confirms replacements", async ({ page }) => {
    const writes: unknown[] = [];
    await page.route("**/api/profile", route => {
      writes.push(route.request().postDataJSON());
      return route.fulfill({ json: { ok: true } });
    });
    page.on("dialog", dialog => writes.length ? dialog.dismiss() : dialog.accept());
    await page.goto("/tools/english-converter?test=DET&score=125");
    await expect(page.getByTestId("english-result")).toContainText("93–97");
    expect(writes).toHaveLength(0);
    const save = page.getByRole("button", { name: "Save my score" });
    await save.click();
    await expect(page.getByRole("button", { name: "Score saved" })).toBeDisabled();
    expect(writes[0]).toMatchObject({ section: "academics", englishTestType: "DUOLINGO", englishTestScore: "125" });
    await page.getByLabel("Overall score").fill("130");
    await save.click();
    await expect(save).toBeEnabled();
    expect(writes).toHaveLength(1);
  });
});

test("score controls use test increments and remember each draft", async ({ page }) => {
  await page.goto("/tools/english-converter");
  const score = page.getByLabel("Overall score");
  const increase = page.getByRole("button", { name: "Increase score" });
  await score.fill("8,5");
  await increase.click();
  await expect(score).toHaveValue("9");
  await expect(increase).toBeDisabled();
  await score.press("ArrowDown");
  await expect(score).toHaveValue("8.5");

  await page.getByRole("radio", { name: "Duolingo" }).click();
  await score.fill("125");
  await increase.click();
  await expect(score).toHaveValue("130");
  await page.getByRole("radio", { name: "IELTS" }).click();
  await expect(score).toHaveValue("8.5");
});
