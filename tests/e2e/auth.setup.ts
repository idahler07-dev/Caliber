import { expect, test as setup } from "@playwright/test";
import { STORAGE, TEST_STUDENT } from "./routes";

// Signs in a test student once and saves the session for the signed-in tests.
setup("sign in a test student", async ({ page }) => {
  const req = page.context().request;
  const { csrfToken } = await (await req.get("/api/auth/csrf")).json();
  const res = await req.post("/api/auth/callback/demo", {
    form: { csrfToken, email: TEST_STUDENT, callbackUrl: "/home" },
  });
  expect(res.ok(), "demo sign-in (needs DEMO_MODE=true)").toBeTruthy();

  const done = await req.post("/api/onboarding", {
    data: { ageConfirmed: true, preferredName: "Test", country: "Uzbekistan", timeZone: "Asia/Tashkent", onboardingStep: 7 },
  });
  expect(done.ok(), "finish onboarding").toBeTruthy();

  await page.goto("/home");
  await expect(page).toHaveURL(/\/home/);
  await page.context().storageState({ path: STORAGE });
});
