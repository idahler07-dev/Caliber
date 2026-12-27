import { expect, test } from "@playwright/test";
import { readFile } from "node:fs/promises";

test("essay grader keeps the draft when sample replacement is declined and downloads a local copy", async ({ page }) => {
  await page.goto("/tools/essay-grader");
  const draft = page.getByLabel("Draft", { exact: true });
  const copy = "I kept my ticket.\n\nIt was my first trip to Montréal.";
  const download = page.getByRole("button", { name: "Download draft" });
  await expect(download).toBeDisabled();
  await draft.fill(copy);
  await expect(download).toBeEnabled();
  page.once("dialog", dialog => dialog.dismiss());
  await page.getByRole("button", { name: "Load sample" }).click();
  await expect(draft).toHaveValue(copy);
  const pending = page.waitForEvent("download");
  await download.click();
  const file = await pending;
  expect(file.suggestedFilename()).toBe("essay-draft.txt");
  expect(await readFile(await file.path(), "utf8")).toBe(copy);
});
