import { expect, test } from "@playwright/test";
import { STORAGE } from "./routes";

test.use({ storageState: STORAGE });

test("Home keeps one SAT dial and edits only the goal", async ({ page }) => {
  await page.goto("/home");
  await expect(page.getByRole("region", { name: "Quick tools" })).toHaveCount(
    0,
  );
  await expect(
    page.getByRole("link", { name: "See progress" }),
  ).toHaveAttribute("href", "/sat/progress");
  const tools = page.getByRole("region", { name: "SAT", exact: true });

  // Exercise the error path without changing the shared student's settings.
  await page.route("**/api/profile", (route) =>
    route.fulfill({ status: 503, json: { ok: false } }),
  );
  const goal = tools.locator("#sat-goal");
  const before = await goal.innerText();
  await goal.click();
  const dialog = page.getByRole("dialog", { name: "SAT score goal" });
  const slider = dialog.getByRole("slider");
  await slider.press("End");
  await slider.press("ArrowLeft");
  await expect(slider).toHaveValue("1590");
  const patch = page.waitForRequest(
    (r) => r.url().endsWith("/api/profile") && r.method() === "PATCH",
  );
  await dialog.getByRole("button", { name: "Save goal" }).click();
  expect((await patch).postDataJSON()).toEqual({
    section: "academics",
    satTargetScore: 1590,
  });
  await expect(dialog.getByRole("alert")).toBeVisible();
  await dialog.getByRole("button", { name: "Cancel" }).click();
  await expect(dialog).toBeHidden();
  expect(await goal.innerText()).toBe(before);
});

test("Home saves a test date without changing the student's SAT scores", async ({
  page,
}) => {
  await page.route("**/api/profile", (route) =>
    route.fulfill({ json: { ok: true } }),
  );
  await page.goto("/home");
  const sat = page.getByRole("region", { name: "SAT", exact: true });
  await sat.getByRole("button", { name: /SAT date/i }).click();
  const dialog = page.getByRole("dialog");
  const date = dialog.locator('input[type="date"]');
  const year = new Date().getFullYear() + 1;
  const next =
    (await date.inputValue()) === year + "-08-14"
      ? year + "-09-11"
      : year + "-08-14";
  await date.fill(next);
  const patch = page.waitForRequest(
    (r) => r.url().endsWith("/api/profile") && r.method() === "PATCH",
  );
  await dialog.getByRole("button", { name: /save/i }).click();
  expect((await patch).postDataJSON()).toEqual({
    section: "academics",
    satTestDate: next,
  });
  await expect(dialog).toBeHidden();
});
