import { expect, test } from "@playwright/test";
import { STORAGE } from "./routes";

test.use({ storageState: STORAGE });
test.beforeEach(({}, info) => {
  test.skip(info.project.name !== "laptop", "laptop only");
});

test("official questions page lists codes only and links out", async ({ page }) => {
  await page.goto("/sat/official");
  await expect(page.getByTestId("official-note")).toContainText("codes only");
  await expect(page.getByRole("link", { name: "Open the College Board question bank" })).toHaveAttribute("href", /collegeboard/);
  await page.getByTestId("pick-algebra-EASY").click();
  await expect(page.getByTestId("official-codes")).toContainText("codes");
  await expect(page.getByTestId("official-codes").locator("li").first()).toHaveText(/^[0-9a-f]{8}$/);
});
