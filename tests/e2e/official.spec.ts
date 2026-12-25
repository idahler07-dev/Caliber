import { expect, test } from "@playwright/test";
import { STORAGE } from "./routes";

test.use({ storageState: STORAGE });
test.beforeEach(({}, info) => {
  test.skip(info.project.name !== "laptop", "laptop only");
});

test("official questions page lists codes only and links out", async ({ page }) => {
  await page.goto("/sat/official");
  await expect(page.getByTestId("official-note")).toContainText("codes only");
  await expect(page.getByRole("link", { name: "Open the official site" })).toHaveAttribute("href", /collegeboard/);
  await expect(page.getByTestId("pick-algebra-EASY")).toBeHidden();
  await page.getByTestId("official-topics").getByText("Algebra", { exact: true }).click();
  // A click that lands while the page is still hydrating can be dropped by the router, so click until the
  // URL and the list follow (this raced on CI since PR 61).
  await expect(async () => {
    await page.getByTestId("pick-algebra-EASY").click();
    await expect(page).toHaveURL(/skill=algebra&level=EASY/, { timeout: 3000 });
    await expect(page.getByTestId("official-codes")).toContainText("codes", { timeout: 5000 });
  }).toPass({ timeout: 30_000 });
  await expect(page.getByTestId("official-codes").locator("li").first()).toHaveText(/^[0-9a-f]{8}$/);
});
