import { expect, test } from "@playwright/test";
import { STORAGE } from "./routes";

test.use({ storageState: STORAGE, timezoneId: "Pacific/Honolulu" });

test("General settings validate the name, retry failed saves and keep time zone changes", async ({ page }) => {
  const updates: Array<{ name?: string; timeZone: string }> = [];
  await page.route("**/api/settings", route => {
    updates.push(route.request().postDataJSON());
    return route.fulfill({ status: updates.length === 1 ? 503 : 200, json: {} });
  });
  await page.goto("/settings");
  const device = page.getByRole("button", { name: /Use device time zone/ });
  await expect(device).toContainText("Pacific/Honolulu");
  const name = page.getByLabel("Display name");
  await name.fill("  ");
  await name.press("Enter");
  await expect(page.getByText("Enter a display name.")).toBeVisible();
  expect(updates).toHaveLength(0);

  await name.fill("Demo Taylor");
  await name.press("Enter");
  await page.getByRole("button", { name: "Retry" }).click();
  await expect.poll(() => updates.length).toBe(2);
  expect(updates[1]).toEqual(updates[0]);

  const zone = page.getByTestId("tz-select");
  await zone.click();
  await page.getByPlaceholder("City or UTC offset").fill("Tokyo");
  await page.getByRole("option", { name: /Tokyo/ }).click();
  await expect(zone).toContainText("Tokyo");
  await device.click();
  await name.fill("Taylor Lee");
  await name.press("Tab");
  await expect.poll(() => updates.at(-1)?.name).toBe("Taylor Lee");
  expect(updates.at(-2)).toEqual({ timeZone: "Pacific/Honolulu" });
  expect(updates.at(-1)).toEqual({ name: "Taylor Lee", timeZone: "Pacific/Honolulu" });
});

test("deletion requires a separate confirmation and clears the email on cancel", async ({ page }) => {
  await page.route("**/api/account", route => route.fulfill({ status: 400, json: { error: "confirm_mismatch" } }));
  await page.goto("/settings/data");
  const trigger = page.getByRole("button", { name: "Delete account" });
  await trigger.click();
  const dialog = page.getByRole("dialog", { name: "Delete account?" });
  const confirm = dialog.getByRole("textbox");
  const submit = dialog.getByRole("button", { name: "Delete account" });
  await expect(submit).toBeDisabled();
  await confirm.fill("wrong@example.invalid");
  await submit.click();
  await expect(confirm).toHaveAttribute("aria-invalid", "true");
  await expect(dialog).toContainText("Enter the email shown above.");
  await dialog.getByRole("button", { name: "Cancel" }).click();
  await expect(trigger).toBeFocused();
  await trigger.click();
  await expect(confirm).toHaveValue("");
});
