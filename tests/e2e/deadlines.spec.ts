import { expect, test } from "@playwright/test";
import { STORAGE } from "./routes";

test.use({ storageState: STORAGE });

test("personal deadlines validate edits and keep the updated task after reload", async ({ page }) => {
  const api = "/api/deadlines";
  const title = "Scholarship draft " + test.info().project.name;
  const data = { title, date: "2099-02-28", time: "17:00" };
  const response = await page.request.post(api, { data });
  expect(response.ok()).toBe(true);
  const { id } = await response.json();
  try {
    const invalid = await page.request.patch(api, { data: { ...data, id, date: "2099-02-29" } });
    expect(invalid.status()).toBe(400);
    const updated = { ...data, id, title: title + " revised", time: "15:15" };
    expect((await page.request.patch(api, { data: updated })).ok()).toBe(true);
    await page.goto("/deadlines");
    await expect(page.getByText(updated.title, { exact: true }).first()).toBeVisible();
  } finally {
    expect((await page.request.delete(api, { data: { id } })).ok()).toBe(true);
  }
});
