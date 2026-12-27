import { expect, test } from "@playwright/test";
import { STORAGE } from "./routes";

test("GPA results can return through sign-in with the original grade", async ({ page }) => {
  await page.goto("/tools/gpa-converter?scale=GPA_5&grade=4.5");
  const result = page.getByTestId("gpa-result");
  await expect(result).toContainText("3.60");
  const href = await page.getByRole("link", { name: "Save my GPA" }).getAttribute("href");
  const link = new URL(href!, page.url());
  expect(link.pathname).toBe("/sign-in");
  expect(link.searchParams.get("next")).toEqual("/tools/gpa-converter?scale=GPA_5&grade=4.5");
  const field = page.locator("#gpa-raw-input");
  await field.fill("6");
  await expect(field).toHaveAttribute("aria-invalid", "true");
  await expect(page.getByRole("button", { name: "Save my GPA" })).toBeDisabled();
  await field.fill("0");
  await expect(result).toContainText("0.00");
});

test.describe("student GPA", () => {
  test.use({ storageState: STORAGE });

  test("only saves on request, can retry and clears saved status on edit", async ({ page }) => {
    const writes: unknown[] = [];
    await page.route("**/api/profile", route => {
      writes.push(route.request().postDataJSON());
      return route.fulfill({ status: writes.length === 1 ? 503 : 200, json: { ok: writes.length > 1 } });
    });
    await page.goto("/tools/gpa-converter?grade=40");
    await expect(page.getByTestId("gpa-result")).toContainText("3.56");
    expect(writes).toHaveLength(0);
    const save = page.getByRole("button", { name: "Save my GPA" });
    await save.click();
    await expect.poll(() => writes.length).toBe(1);
    await save.click();
    await expect(page.getByRole("button", { name: "GPA saved" })).toBeDisabled();
    expect(writes[1]).toEqual({ section: "academics", gpaScale: "IB_45", gpaRaw: "40" });
    await page.locator("#gpa-raw-input").fill("41");
    await expect(save).toBeEnabled();
  });
});
