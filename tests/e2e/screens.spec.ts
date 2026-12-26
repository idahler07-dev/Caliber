import { test, type Page } from "@playwright/test";
import { Client } from "pg";
import { ADMIN_STORAGE, STORAGE, adminPages, appPages, publicPages } from "./routes";

/*
 * Screenshots of every page, laptop and phone, for design review (TESTING.md: before/after
 * shots on design pull requests). They are saved to screens/<laptop|phone>/ and CI keeps them
 * as the "screens" artifact. Nothing is compared: these never fail a build on a pixel.
 */
const dir = (p: Page, name: string) =>
  `screens/${test.info().project.name}/${name.replace(/[^a-z0-9]+/gi, "-")}.png`;
async function shoot(page: Page, name: string) {
  await page.waitForLoadState("networkidle").catch(() => {});
  await page.waitForTimeout(1400); // let entrance motion settle
  await page.screenshot({
    path: dir(page, name),
    fullPage: true,
    animations: "disabled",
  });
}

test.describe("screens, signed out", () => {
  test.use({ storageState: { cookies: [], origins: [] } });

  test("public pages", async ({ page }) => {
    // About 2 seconds a page; the list grows as pages ship (three tools added in #57).
    test.setTimeout(30_000 + publicPages.length * 4_000);
    for (const p of publicPages) {
      await page.goto(p.path);
      await shoot(page, "public-" + p.name);
    }
    for (const path of ["/tools/gpa-converter", "/tools/essay-grader"]) {
      await page.goto(path);
      await shoot(page, "public" + path);
    }
    await page.goto("/colleges/explore");
    const first = page
      .locator(
        'a[href^="/colleges/"]:not([href*="explore"]):not([href*="list"]):not([href*="compare"])',
      )
      .first();
    const href = await first.getAttribute("href").catch(() => null);
    if (href) {
      await page.goto(href);
      await shoot(page, "public-college-detail");
    }
    await page.goto("/this-page-does-not-exist");
    await shoot(page, "public-not-found");
  });

  test("onboarding, page by page", ONBOARDING);
});

test.describe("screens, signed in", () => {
  test.use({ storageState: STORAGE });
  test("signed-in pages", async ({ page }) => {
    test.setTimeout(180_000);
    for (const p of [
      ...appPages,
      { name: "sat bank", path: "/sat/bank" },
      { name: "sat official", path: "/sat/official" },
    ]) {
      await page.goto(p.path);
      await shoot(page, "app-" + p.name);
    }
  });
});

test.describe("screens, admin", () => {
  test.use({ storageState: ADMIN_STORAGE });
  test("admin pages", async ({ page }) => {
    for (const p of adminPages) {
      await page.goto(p.path);
      await shoot(page, "admin-" + p.name);
    }
  });
});

async function ONBOARDING({ page }: { page: Page }) {
  test.setTimeout(120_000);
  const email = `e2e-screens-${test.info().project.name}-${Date.now()}@caliber.example`;
  const req = page.context().request;
  const { csrfToken } = await (await req.get("/api/auth/csrf")).json();
  await req.post("/api/auth/callback/demo", {
    form: { csrfToken, email, callbackUrl: "/onboarding" },
  });
  await page.goto("/onboarding");
  await shoot(page, "onboarding-1-name");
  await page.getByLabel("Your first name").fill("Priya");
  await page.locator("#age-gate-checkbox").click();
  await page.getByRole("button", { name: "Continue" }).click();
  const next = async (name: string, pick: () => Promise<void>) => {
    await shoot(page, name);
    const h = await page.getByRole("heading", { level: 1 }).innerText();
    await pick();
    await page
      .waitForFunction(
        (t) => document.querySelector("h1")?.textContent !== t,
        h,
        { timeout: 8000 },
      )
      .catch(() => {});
  };
  await next("onboarding-2-grade", () =>
    page.getByRole("radio", { name: "Grade 12" }).click(),
  );
  await next("onboarding-3-start", () =>
    page.getByRole("radio").first().click(),
  );
  await next("onboarding-4-country", () =>
    page.getByRole("radio").first().click(),
  );
  await next("onboarding-5-budget", () =>
    page.getByRole("radio", { name: /\$20,000 to \$35,000/ }).click(),
  );
  await next("onboarding-6-major", () =>
    page.getByRole("radio", { name: /Computer science/ }).click(),
  );
  await next("onboarding-7-sat", () =>
    page.getByRole("radio", { name: /^Yes/ }).click(),
  );
  await next("onboarding-8-score", () =>
    page.getByRole("button", { name: "Continue" }).click(),
  );
  await page
    .getByRole("heading", { name: /You're all set/ })
    .waitFor({ timeout: 12_000 })
    .catch(() => {});
  await shoot(page, "onboarding-9-recap");
  // This student has an SAT score, so Compare shows the "You" pin on each college's range.
  await page.getByRole("button", { name: /Go to my plan/ }).click({ timeout: 5000 }).catch(() => {});
  await page.waitForLoadState("networkidle").catch(() => {});
  // Fresh accounts have no saved colleges. Use the two seeded schools for the SAT comparison.
  await page.goto("/colleges/compare?c=sample-mit,sample-amherst");
  await shoot(page, "app-compare-with-sat");
  // The lower comparison groups for design review.
  await page.getByText("Life after", { exact: true }).first().scrollIntoViewIfNeeded({ timeout: 15000 });
  await page.waitForTimeout(400);
  await page.screenshot({ path: dir(page, "app-compare-with-sat-lower"), animations: "disabled" });
  const c = new Client({ connectionString: process.env.DATABASE_URL });
  await c.connect();
  await c.query(`delete from "User" where email = $1`, [email]);
  await c.end();
}
