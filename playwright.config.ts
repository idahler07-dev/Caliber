import { defineConfig, devices } from "@playwright/test";

// Page tests run against a production build (`npm run build` first), on a
// laptop and a phone screen, since Caliber is designed for both equally.
const PORT = Number(process.env.PORT ?? 3100);

const ADMIN = /admin\.spec\.ts/;

export default defineConfig({
  testDir: "tests/e2e",
  fullyParallel: true,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? [["github"], ["html", { open: "never" }]] : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
    screenshot: "only-on-failure",
  },
  projects: [
    // Signs in a test student once (demo provider, DEMO_MODE=true) for the signed-in pages.
    { name: "signed in", testMatch: /auth\.setup\.ts/ },
    {
      name: "laptop",
      testIgnore: ADMIN,
      use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 800 } },
      dependencies: ["signed in"],
    },
    { name: "phone", testIgnore: ADMIN, use: { ...devices["Pixel 7"] }, dependencies: ["signed in"] },
    // The admin tests add a real college for a few seconds. If Explore is opened in that window, the
    // server hides the sample colleges until it restarts (college-scope.ts), so these run last.
    {
      name: "admin laptop",
      testMatch: ADMIN,
      use: { ...devices["Desktop Chrome"], viewport: { width: 1280, height: 800 } },
      dependencies: ["laptop", "phone"],
    },
    { name: "admin phone", testMatch: ADMIN, use: { ...devices["Pixel 7"] }, dependencies: ["laptop", "phone"] },
  ],
  webServer: {
    command: `pnpm start --port ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
    // Test-only secret so the Paddle webhook signature path can be exercised.
    env: { PADDLE_WEBHOOK_SECRET: "e2e-paddle-secret" },
  },
});
