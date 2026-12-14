import { expect, test as setup } from "@playwright/test";
import { Client } from "pg";
import { ADMIN_STORAGE, STORAGE, TEST_ADMIN, TEST_STUDENT } from "./routes";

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

// Signs in a second test account, makes it an admin in the test database, then signs in
// again so the new session carries the role. The app has no way to become admin from the
// browser, so the test promotes the account directly (same as `pnpm db:make-admin`).
setup("sign in a test admin", async ({ page }) => {
  const req = page.context().request;
  const signIn = async () => {
    const { csrfToken } = await (await req.get("/api/auth/csrf")).json();
    const res = await req.post("/api/auth/callback/demo", {
      form: { csrfToken, email: TEST_ADMIN, callbackUrl: "/home" },
    });
    expect(res.ok(), "demo sign-in (needs DEMO_MODE=true)").toBeTruthy();
  };
  await signIn();

  const db = new Client({ connectionString: process.env.DATABASE_URL });
  await db.connect();
  try {
    const res = await db.query(`update "User" set role = 'ADMIN' where email = $1`, [TEST_ADMIN]);
    expect(res.rowCount, "admin account exists").toBe(1);
  } finally {
    await db.end();
  }

  await signIn();
  const done = await req.post("/api/onboarding", {
    data: { ageConfirmed: true, preferredName: "Admin", country: "Uzbekistan", timeZone: "Asia/Tashkent", onboardingStep: 7 },
  });
  expect(done.ok(), "finish onboarding").toBeTruthy();
  await page.context().storageState({ path: ADMIN_STORAGE });
});
