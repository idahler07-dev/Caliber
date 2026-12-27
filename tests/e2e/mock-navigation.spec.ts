import { expect, test } from "@playwright/test";

test("the mock accepts the last choice and starts the next passage at the top", async ({ page }) => {
  await page.goto("/mock/full");
  const lastChoice = page.getByRole("radio").nth(3);
  await lastChoice.click();
  await expect(lastChoice).toHaveAttribute("aria-checked", "true");
  const previous = await lastChoice.innerText();
  await page.getByRole("button", { name: "Next", exact: true }).click();
  await expect(lastChoice).not.toHaveText(previous);
  await expect.poll(() => page.locator(".bb-workspace").evaluate(el => el.scrollTop)).toBe(0);
  expect(await page.evaluate(() => document.documentElement.scrollWidth - innerWidth)).toBeLessThanOrEqual(0);
});
