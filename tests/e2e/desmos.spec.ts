import { expect, test, type Page } from "@playwright/test";

/*
 * The Desmos calculator window on the SAT pages that had no calculator yet:
 * the test-day mock (/mock/math-mod-1) and the free SAT check's Math questions.
 * Desmos is mocked: the network never reaches desmos.com from these tests.
 *
 * CI builds with a throwaway NEXT_PUBLIC_DESMOS_API_KEY so the Desmos path is
 * exercised against the fake script below. Without a key (a local run), the
 * window shows the placeholder instead, and the Desmos-only checks are skipped.
 */
test.use({ storageState: { cookies: [], origins: [] } });

const HAS_KEY = Boolean(process.env.NEXT_PUBLIC_DESMOS_API_KEY);

const FAKE_DESMOS = `
  window.Desmos = {
    GraphingCalculator(el) { el.innerHTML = '<div data-testid="fake-desmos">graphing</div>'; return { destroy() { el.innerHTML = ''; } }; },
    ScientificCalculator(el) { el.innerHTML = '<div data-testid="fake-desmos">scientific</div>'; return { destroy() { el.innerHTML = ''; } }; },
  };
`;

async function mockDesmos(page: Page, mode: "ok" | "fail") {
  const hits: string[] = [];
  await page.route("https://www.desmos.com/**", (route) => {
    hits.push(route.request().url());
    return mode === "ok" ? route.fulfill({ contentType: "application/javascript", body: FAKE_DESMOS }) : route.abort();
  });
  return hits;
}

test("test-day mock: the Calculator button opens the Desmos window", async ({ page }) => {
  test.skip(!HAS_KEY, "Needs NEXT_PUBLIC_DESMOS_API_KEY at build time (CI sets a throwaway one).");
  const hits = await mockDesmos(page, "ok");
  await page.goto("/mock/math-mod-1");
  expect(hits, "Desmos loads only when the calculator opens").toHaveLength(0);

  await page.getByRole("button", { name: "Calculator", exact: true }).click();
  const win = page.getByTestId("calculator-window");
  await expect(win).toBeVisible();
  await expect(win.getByTestId("fake-desmos")).toHaveText("graphing");
  expect(hits[0]).toMatch(/\/api\/v1\.11\/calculator\.js\?apiKey=/);

  await win.getByRole("radio", { name: "scientific" }).click();
  await expect(win.getByTestId("fake-desmos")).toHaveText("scientific");

  await win.getByRole("button", { name: "Close calculator" }).click();
  await expect(win).toBeHidden();
});

test("test-day mock: the window can be resized and stays inside the screen", async ({ page }, info) => {
  test.skip(info.project.name === "phone", "On a phone the calculator is a bottom sheet.");
  await mockDesmos(page, "ok");
  await page.goto("/mock/math-mod-1");
  await page.getByRole("button", { name: "Calculator", exact: true }).click();
  const win = page.getByTestId("calculator-window");
  const before = await win.boundingBox();
  expect(before).not.toBeNull();

  const grip = win.getByTestId("calculator-resize");
  const g = await grip.boundingBox();
  await page.mouse.move(g!.x + g!.width / 2, g!.y + g!.height / 2);
  await page.mouse.down();
  await page.mouse.move(g!.x - 120, g!.y - 80, { steps: 5 });
  await page.mouse.up();
  const smaller = await win.boundingBox();
  expect(smaller!.width).toBeLessThan(before!.width);
  expect(smaller!.width).toBeGreaterThanOrEqual(360);
  expect(smaller!.height).toBeGreaterThanOrEqual(320);

  // keyboard resize from the grip
  await grip.focus();
  await page.keyboard.press("Shift+ArrowLeft");
  await expect.poll(async () => (await win.boundingBox())!.width).toBeLessThanOrEqual(smaller!.width);
});

test("when Desmos can't load, the window still offers a working calculator", async ({ page }) => {
  const hits = await mockDesmos(page, "fail");
  await page.goto("/mock/math-mod-1");
  await page.getByRole("button", { name: "Calculator", exact: true }).click();
  const win = page.getByTestId("calculator-window");
  await expect(win.getByTestId("desmos-placeholder")).toBeVisible();
  await expect(win.getByRole("button", { name: /Open Desmos SAT calculator/ })).toBeVisible();
  await win.getByLabel("Quick arithmetic").fill("6*7");
  await expect(win.getByText("= 42", { exact: true })).toBeVisible();
  if (!HAS_KEY) expect(hits, "no key: Desmos is never requested").toHaveLength(0);
  await page.keyboard.press("Escape");
  await expect(win).toBeHidden();
});

test("reading and writing modules have no calculator, as on test day", async ({ page }) => {
  await page.goto("/mock/rw-mod-1");
  await expect(page.getByRole("button", { name: "Highlights and Notes" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Calculator", exact: true })).toHaveCount(0);
});

test("free SAT check: Math questions have the calculator, Reading and Writing don't", async ({ page }) => {
  await mockDesmos(page, "ok");
  await page.goto("/free-sat-test");
  await page.getByRole("button", { name: "Start the free check" }).click();
  await expect(page.getByText(/Question 1 of \d+/)).toBeVisible();
  await expect(page.getByRole("button", { name: "Calculator", exact: true })).toHaveCount(0);

  const calc = page.getByRole("button", { name: "Calculator", exact: true });
  for (let i = 0; i < 24 && !(await calc.isVisible()); i++) {
    await page.getByRole("button", { name: /^(Skip|Next)$/ }).click();
    await expect(page.getByText(new RegExp(`Question ${i + 2} of \\d+`))).toBeVisible();
  }
  await expect(calc).toBeVisible();
  await calc.click();
  const win = page.getByTestId("calculator-window");
  await expect(win).toBeVisible();
  if (HAS_KEY) await expect(win.getByTestId("fake-desmos")).toHaveText("graphing");
  else await expect(win.getByTestId("desmos-placeholder")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(win).toBeHidden();
});
