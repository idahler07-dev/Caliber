import { expect, test, type Page } from "@playwright/test";
import { STORAGE } from "./routes";

// PLAN 8: compare up to 4 colleges side by side. The page reads ?c=slug1,slug2,...
test.use({ storageState: STORAGE });

const four = ["sample-mit", "sample-amherst", "sample-bowdoin", "sample-colby"];

async function slugs(page: Page, count: number) {
  await page.goto("/colleges/explore");
  const all = await page.locator('a[href^="/colleges/sample-"]').evaluateAll((as) => [...new Set(as.map((a) => (a as HTMLAnchorElement).getAttribute("href")!.split("/").pop()!))]);
  expect(all.length, "sample colleges on Explore").toBeGreaterThanOrEqual(count);
  return all.slice(0, count);
}

const summary = (page: Page) => page.getByText(/Comparing \d of 4 colleges/);

test("shows the colleges asked for, side by side, with the rows a student needs", async ({ page }) => {
  const [a, b] = await slugs(page, 2);
  await page.goto(`/colleges/compare?c=${a},${b}`);
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("Compare colleges");
  await expect(summary(page)).toHaveText("Comparing 2 of 4 colleges");
  // The four facts students decide on are always open. Laptop shows columns, phone a list.
  for (const row of ["Cost per year", "Admit rate", "SAT middle 50%", "Aid for you"]) {
    await expect(page.getByText(row, { exact: true }).locator("visible=true").first(), row).toBeVisible();
  }
  // Aid is one plain verdict; the old affordability notes under cost are gone.
  await expect(page.getByText(/^(Likely affordable|Depends on full aid|Budget stretch)$/)).toHaveCount(0);
  await expect(page.getByText(/^(Aid likely covers it|Only with full aid|Over budget)$/).locator("visible=true").first()).toBeVisible();
  // Each college says where it stands, or what is missing to judge it.
  await expect(page.locator('[data-slot="category-tag"], [data-slot="fit-prompt"]').locator("visible=true")).toHaveCount(2);
  // Admit rate is one whole percent, never "1 in N".
  await expect(page.getByText(/^1 in \d+$/)).toHaveCount(0);
  // The rest waits behind "More details".
  await expect(page.getByText("ISFAA accepted", { exact: true }).locator("visible=true")).toHaveCount(0);
  await page.getByText("More details").locator("visible=true").click();
  for (const row of ["ISFAA accepted", "CSS Profile", "English test", "Deadline"]) {
    await expect(page.getByText(row, { exact: true }).locator("visible=true").first(), row).toBeVisible();
  }
  await expect(page.getByRole("button", { name: /Remove .* from comparison/ })).toHaveCount(2);
});

test("never shows more than 4 colleges, even if the link asks for more", async ({ page }) => {
  const list = await slugs(page, 6);
  await page.goto(`/colleges/compare?c=${list.join(",")}`);
  await expect(summary(page)).toHaveText("Comparing 4 of 4 colleges");
  await expect(page.getByRole("button", { name: /Remove .* from comparison/ })).toHaveCount(4);
  await expect(page.getByLabel("Add college to compare")).toBeDisabled();
  await expect(page.getByRole("button", { name: "Add", exact: true })).toBeDisabled();
});

test("ignores unknown colleges and repeats in the link instead of failing", async ({ page }) => {
  const [a] = await slugs(page, 1);
  const res = await page.goto(`/colleges/compare?c=${a},no-such-college,${a},,`);
  expect(res?.status()).toBeLessThan(400);
  await expect(summary(page)).toHaveText("Comparing 1 of 4 colleges");
});

test("an empty comparison shows the empty state and still lets the student add", async ({ page }) => {
  await page.goto("/colleges/compare?c=none");
  await expect(summary(page)).toHaveText("Comparing 0 of 4 colleges");
  await expect(page.getByText("Pick colleges to compare")).toBeVisible();
  await expect(page.getByRole("button", { name: "Add", exact: true })).toBeDisabled();
});

test("adding and removing a college updates the page and the link", async ({ page }) => {
  const [a, b] = await slugs(page, 2);
  await page.goto(`/colleges/compare?c=${a}`);
  await page.waitForLoadState("networkidle"); // let the page finish loading its scripts before clicking
  await page.getByLabel("Add college to compare").selectOption(b);
  await page.getByRole("button", { name: "Add", exact: true }).click();
  await expect(summary(page)).toHaveText("Comparing 2 of 4 colleges", { timeout: 15_000 });
  await expect(page).toHaveURL(new RegExp(`${a}.*${b}`));
  await page.waitForLoadState("networkidle");

  // A click that lands in the same instant as the previous navigation can be dropped
  // when the machine is busy (seen about 1 run in 6 with parallel workers, never by hand),
  // so retry it until the link changes.
  const remove = page.getByRole("button", { name: /Remove .* from comparison/ }).first();
  await expect(async () => {
    await remove.click();
    await expect(summary(page)).toHaveText("Comparing 1 of 4 colleges", { timeout: 1500 });
  }).toPass({ timeout: 15_000 });
});

test.describe("signed out", () => {
  test.use({ storageState: { cookies: [], origins: [] } });
  test("a visitor is sent to sign in, and the link remembers the comparison", async ({ page }) => {
    await page.goto("/colleges/compare?c=sample-mit");
    await expect(page).toHaveURL(/\/sign-in\?next=%2Fcolleges%2Fcompare%3Fc%3Dsample-mit/);
  });
});

test("marks the cheapest college", async ({ page }) => {
  await page.goto(`/colleges/compare?c=${four.join(",")}`);
  await expect
    .poll(() => page.locator('[data-slot="best-tag"]', { hasText: "Lowest" }).locator("visible=true").count())
    .toBeGreaterThanOrEqual(1);
});

async function expectNoSidewaysScroll(page: Page) {
  const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
  expect(overflow).toBeLessThanOrEqual(0);
  const wide = await page.evaluate(() =>
    [...document.querySelectorAll("main *")].filter((el) => el.scrollWidth > el.clientWidth + 1 && ["auto", "scroll"].includes(getComputedStyle(el).overflowX)).length,
  );
  expect(wide, "no sideways-scrolling boxes").toBe(0);
}

test("on a phone nothing scrolls sideways, even with four colleges", async ({ page }, info) => {
  test.skip(info.project.name !== "phone", "phone only");
  await page.goto(`/colleges/compare?c=${four.join(",")}`);
  await expectNoSidewaysScroll(page);
});

test("on a phone the SAT row uses one shared axis", async ({ page }, info) => {
  test.skip(info.project.name !== "phone", "phone only");
  await page.goto(`/colleges/compare?c=${four.join(",")}`);
  await expect(page.getByTestId("sat-axis")).toHaveCount(1);
  await expect(page.getByText(/^1 in \d+$/)).toHaveCount(0);
  // The dashed "You" line only shows when the student has an SAT on their profile.
  expect(await page.getByTestId("sat-you-line").count()).toBeLessThanOrEqual(1);
  await page.getByText("More details").locator("visible=true").click();
  await expectNoSidewaysScroll(page);
});

test("on a laptop every SAT bar carries its own ruler", async ({ page }, info) => {
  test.skip(info.project.name !== "laptop", "laptop only");
  await page.goto(`/colleges/compare?c=${four.join(",")}`);
  const table = page.getByRole("table", { name: "College comparison" });
  const bars = table.locator('[data-slot="sat-bar"]').locator("visible=true");
  await expect(bars.first()).toBeVisible();
  const n = await bars.count();
  for (let i = 0; i < n; i++) {
    const ticks = bars.nth(i).locator('[data-slot="sat-ticks"]');
    await expect(ticks.getByText(/^(800|1000)$/)).toHaveCount(1);
    await expect(ticks.getByText("1600", { exact: true })).toBeVisible();
  }
  // The row label shows the student's score key, or a link to add one.
  await expect(table.getByText(/^You \d{3,4}$/).or(table.getByRole("link", { name: "Add your SAT" }))).toBeVisible();
});
