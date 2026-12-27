import { expect, test } from "@playwright/test";
import { publicPages } from "./routes";

// PLAN.md 5.1
const signIn = publicPages.find((p) => p.name === "sign-in")!.path;

test("offers email (and Google once it is on), with the age and terms lines", async ({ page }) => {
  await page.goto(signIn);
  // Google shows only when it is configured; a greyed-out button with a note is gone (polish round 7).
  const google = page.getByRole("button", { name: /continue with google/i });
  if (await google.count()) await expect(google).toBeEnabled();
  await expect(page.getByRole("button", { name: /continue with email/i })).toBeVisible();
  await expect(page.getByText(/By continuing, you agree to the Terms and Privacy Policy/)).toBeVisible();
  await expect(page.getByText(/For students 13 and older/)).toBeVisible();
});

test("every button has a 44 by 44 tap area", async ({ page }) => {
  await page.goto(signIn);
  for (const button of await page.getByRole("button").all()) {
    const box = await button.boundingBox();
    if (!box) continue;
    expect(box.width, await button.innerText()).toBeGreaterThanOrEqual(44);
    expect(box.height, await button.innerText()).toBeGreaterThanOrEqual(44);
  }
});

// Need a test mailbox or a test-only code in CI first (TESTING.md).
test.fixme("email code: sending, sent with 'Resend in 30 s', wrong code, expired code, too many tries", async () => {});
test.fixme("code box moves to the next digit by itself and accepts paste", async () => {});

test("the email step, code entry and return control fit small screens", async ({ page }) => {
  await page.route("**/api/auth/otp/request", route => route.fulfill({ json: { ok: true, resendAfterSeconds: 30 } }));
  // Exercise the layout without sending email or attempting a real sign-in.
  await page.route("**/api/auth/callback/email", route => route.abort());
  await page.goto("/login");
  await expect(page).toHaveURL(/\/sign-in$/);
  const email = page.getByLabel("Email address");
  await email.fill("demo@caliber.example");
  await page.getByRole("button", { name: /Continue with email/i }).click();
  const code = page.getByLabel("6-digit code");
  await expect(code).toBeVisible();
  await code.fill("12345");
  await expect(code).toHaveValue("12345");
  const viewport = page.viewportSize()!;
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(viewport.width);
  await page.getByRole("button", { name: /Use another email/i }).click();
  await expect(email).toBeVisible();
});
