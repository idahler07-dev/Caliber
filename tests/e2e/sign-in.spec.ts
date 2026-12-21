import fs from "node:fs/promises";
import path from "node:path";
import { expect, test, type Page } from "@playwright/test";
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

// Email codes. CI runs with MAIL_TRANSPORT=outbox, so the server writes each email to
// .data/outbox in the app folder instead of sending it; the tests read the code from there.
const OUTBOX = path.join(process.cwd(), ".data", "outbox");

type OutboxMail = { to: string; subject: string; text: string; html: string };

async function readCode(to: string): Promise<{ code: string; mail: OutboxMail }> {
  const box: { hit?: { code: string; mail: OutboxMail } } = {};
  await expect
    .poll(
      async () => {
        const files = (await fs.readdir(OUTBOX).catch(() => [] as string[])).sort().reverse();
        for (const file of files) {
          const mail = JSON.parse(await fs.readFile(path.join(OUTBOX, file), "utf8")) as OutboxMail;
          const code = mail.subject.match(/^(\d{6}) /)?.[1];
          if (mail.to === to && code) {
            box.hit = { code, mail };
            return true;
          }
        }
        return false;
      },
      { message: `an email with a code for ${to}`, timeout: 15_000 },
    )
    .toBe(true);
  return box.hit!;
}

const freshEmail = (tag: string) => `e2e-${tag}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@caliber.example`;

async function askForCode(page: Page, email: string) {
  await page.goto(signIn);
  await page.getByLabel("Email address").fill(email);
  await page.getByRole("button", { name: /continue with email/i }).click();
  await expect(page.getByRole("heading", { name: "Check your inbox" })).toBeVisible();
  await expect(page.getByText(email)).toBeVisible();
  await expect(page.getByText(/Resend in 0:\d\d/)).toBeVisible();
}

test("sign-up by email code: a new email gets a code, and the code creates the account and opens onboarding", async ({ page }) => {
  const email = freshEmail("signup");
  await askForCode(page, email);

  const { code, mail } = await readCode(email);
  expect(mail.subject).toBe(`${code} is your Caliber code`);
  expect(mail.html).toContain("Confirm your email");
  expect(mail.text).toContain("create your account");

  await page.getByLabel("6-digit code").fill(code);
  await expect(page).toHaveURL(/\/onboarding/, { timeout: 15_000 });
});

test("sign-in by email code: an existing account gets a sign-in email and goes past onboarding", async ({ page, browser }) => {
  test.setTimeout(90_000);
  const email = freshEmail("return");
  // First visit creates the account and finishes onboarding.
  await askForCode(page, email);
  await page.getByLabel("6-digit code").fill((await readCode(email)).code);
  await expect(page).toHaveURL(/\/onboarding/, { timeout: 15_000 });
  const done = await page.context().request.post("/api/onboarding", {
    data: { ageConfirmed: true, preferredName: "Return", country: "Uzbekistan", timeZone: "Asia/Tashkent", onboardingStep: 7 },
  });
  expect(done.ok(), "finish onboarding").toBeTruthy();

  // Second visit, signed out, in a new browser: the email says sign in, and the code opens Home.
  const second = await browser.newContext();
  const again = await second.newPage();
  // A new code for the same email needs the 30 s wait to pass first (and every ask counts toward the per-IP limit, so ask once).
  await again.waitForTimeout(31_000);
  const res = await again.request.post("/api/auth/otp/request", { data: { email, next: "/home" } });
  expect(res.status(), "second code").toBe(200);
  const { code, mail } = await readCode(email);
  expect(mail.html).toContain("Your sign-in code");
  await again.goto(`${signIn}?email=${encodeURIComponent(email)}`);
  await again.getByLabel("6-digit code").fill(code);
  await expect(again).toHaveURL(/\/home/, { timeout: 15_000 });
  await second.close();
});

test("a wrong code shows an error and keeps the student on the code step", async ({ page }) => {
  const email = freshEmail("wrong");
  await askForCode(page, email);
  const { code } = await readCode(email);
  const wrong = code === "000000" ? "111111" : "000000";
  await page.getByLabel("6-digit code").fill(wrong);
  await expect(page.getByText(/didn't match/)).toBeVisible();
  await expect(page).toHaveURL(/\/sign-in/);
});

test.fixme("expired code and too many tries", async () => {});
