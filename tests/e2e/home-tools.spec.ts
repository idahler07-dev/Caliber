import { expect, test } from "@playwright/test";
import { STORAGE } from "./routes";

test.use({ storageState: STORAGE });

test("Home tools link to full pages and the dial edits only the goal", async ({
  page,
}) => {
  await page.goto("/home");
  const tools = page.getByRole("region", { name: "Quick tools" });
  const links = tools.getByRole("link");
  await expect(links).toHaveCount(5);
  for (const href of [
    "/colleges/explore",
    "/sat/bank/caliber/reading-writing",
    "/essays",
    "/deadlines",
    "/money",
  ]) {
    const link = tools.locator(`a[href="${href}"]`);
    await expect(link).toHaveAttribute("target", "_blank");
    await expect(link).toHaveAttribute("rel", /noopener/);
  }

  // Exercise the error path without changing the shared student's settings.
  await page.route("**/api/profile", (route) =>
    route.fulfill({ status: 503, json: { ok: false } }),
  );
  const goal = tools.getByRole("button");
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
