import { expect, test } from "@playwright/test";
import { STORAGE } from "./routes";

test.use({ storageState: STORAGE });

test("existing topic notes stay local when starting an essay", async ({ page }) => {
  const marker = "private-note-437";
  await page.addInitScript((value) => {
    const key = "caliber:build-notes:v1";
    if (!localStorage.getItem(key)) localStorage.setItem(key, JSON.stringify({ "roots:0": value }));
  }, marker);
  await page.goto("/essays/build");
  const field = page.locator("textarea");
  await expect(field).toHaveValue(marker);
  const button = (name: string) => page.getByRole("button", { name, exact: true });
  for (let i = 1; i <= 3; i++) {
    await button("Next").click();
    await expect(field).toHaveValue("");
    await field.fill(marker + i);
  }
  await page.reload();
  await expect(field).toHaveValue(marker + "3");
  await button("See my topics").click();
  const starts = button("Start this essay");
  await expect(starts).toHaveCount(3);

  // Inspect the outgoing request without creating a draft on the shared CI account.
  await page.route("**/api/essays", route => route.fulfill({ status: 403, json: { error: "limit_reached" } }));
  const pending = page.waitForRequest(r => r.url().endsWith("/api/essays") && r.method() === "POST");
  await starts.first().click();
  const request = await pending;
  expect(request.postData()).not.toContain(marker);
  expect(request.postDataJSON()).toMatchObject({ title: expect.any(String), prompt: expect.any(String) });
  await expect(starts.first()).toBeEnabled();
});
