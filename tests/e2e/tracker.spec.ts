import { expect, test, type APIRequestContext, type Page } from "@playwright/test";
import { ADMIN_STORAGE, STORAGE } from "./routes";

// Issue #56: one-click Add on Explore and Home, the applications list and checklist,
// the profile evaluation with Common App counters, the roadmap and the C7 weighting card.
test.use({ storageState: STORAGE });
test.describe.configure({ mode: "serial" });

const LIST = "/api/colleges/list";
const SLUG = "sample-grinnell";
const NOT_FOUND = "Page not found";

async function collegeId(slug = SLUG): Promise<string> {
  const { Client } = await import("pg");
  const db = new Client({ connectionString: process.env.DATABASE_URL });
  await db.connect();
  try {
    const { rows } = await db.query(`select id from "College" where slug = $1`, [slug]);
    expect(rows.length, `${slug} is seeded`).toBe(1);
    return rows[0].id as string;
  } finally {
    await db.end();
  }
}

test("Explore adds and removes a college in one click", async ({ page }) => {
  // One test student is shared, so change the list from one project only.
  test.skip(test.info().project.name !== "laptop", "runs once, on laptop");
  const id = await collegeId();
  await page.request.delete(`${LIST}?collegeId=${encodeURIComponent(id)}`);

  await page.goto("/colleges/explore");
  await page.getByLabel("Search colleges or majors").fill("Grinnell");
  const add = page.getByRole("button", { name: /^Add .*Grinnell.* to your list$/ });
  await expect(add).toBeVisible();
  await Promise.all([page.waitForResponse((r) => r.url().includes(LIST) && r.request().method() === "POST" && r.ok()), add.click()]);
  await expect(page.getByRole("button", { name: /Grinnell.* added to your list/ })).toBeVisible();

  // Undo leaves the list as it was for the other tests
  const res = await page.request.delete(`${LIST}?collegeId=${encodeURIComponent(id)}`);
  expect(res.ok()).toBe(true);
});

test("signed-out Explore shows no Add buttons and makes no list calls", async ({ browser }) => {
  const ctx = await browser.newContext({ storageState: { cookies: [], origins: [] } });
  const page = await ctx.newPage();
  const calls: string[] = [];
  page.on("request", (r) => {
    if (r.url().includes(LIST)) calls.push(r.url());
  });
  await page.goto("/colleges/explore");
  await expect(page.getByRole("heading", { name: "Explore US colleges" })).toBeVisible();
  await expect(page.getByRole("button", { name: /to your list$/ })).toHaveCount(0);
  expect(calls).toEqual([]);
  await ctx.close();
});

test("Home opens the six admissions steps", async ({ page }) => {
  await page.goto("/home");
  await page.getByRole("button", { name: "All steps" }).click();
  const roadmap = page.getByRole("dialog", { name: "Admissions roadmap" });
  await expect(roadmap.getByText(/of 6 stages/)).toBeVisible();
  await expect(roadmap.getByRole("listitem")).toHaveCount(6);
  await roadmap.getByRole("button", { name: "Close" }).click();
  await expect(roadmap).toBeHidden();
  await expect(page.getByRole("region", { name: "My colleges" })).toBeVisible();
});

test("Profile shows the four-part evaluation, the story check and Common App counters", async ({ page }) => {
  await page.goto("/profile");
  const evaluation = page.getByRole("region", { name: "Profile strength" });
  await expect(evaluation.getByText("/ 100")).toBeVisible();
  for (const part of ["Academics", "Testing", "Activities & Honors", "Application Readiness"]) {
    await expect(evaluation.getByText(part, { exact: true })).toBeVisible();
  }
  await expect(page.getByRole("region", { name: "Your application's story" })).toBeVisible();

  const role = page.getByLabel("Position / role", { exact: true });
  if (await role.isVisible()) {
    await role.fill("Captain");
    await expect(page.locator("#act-role-count")).toHaveText("7 / 50");
    await page.getByLabel("Description", { exact: true }).fill("Led 12 students to build a solar car");
    await expect(page.getByText("Starts with what you did")).toBeVisible();
    await expect(page.locator("#act-desc-count")).toHaveText("36 / 150");
    await expect(page.getByLabel("Organization", { exact: true })).toHaveAttribute("maxlength", "100");
  }
});

test("a college page says how applications are weighed, from its own Common Data Set", async ({ page }) => {
  await page.goto(`/colleges/${SLUG}`);
  await page.getByRole("tab", { name: "Applying" }).click();
  await expect(page.getByRole("heading", { name: "How applications are weighed" })).toBeVisible();
  await expect(page.getByRole("rowheader", { name: "Very important" })).toBeVisible();
  await expect(page.getByRole("link", { name: "Common Data Set 2024-2025" })).toHaveAttribute("href", /grinnell\.edu/);
});

test("a college without a verified Common Data Set shows no weighing table", async ({ page }) => {
  await page.goto("/colleges/sample-berea");
  await page.getByRole("tab", { name: "Applying" }).click();
  await expect(page.getByRole("tabpanel", { name: "Applying" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "How applications are weighed" })).toHaveCount(0);
});

/* ---------- Applications: one list, one checklist (side panel on laptop, page on phone) ---------- */

const APPS = "/api/applications";

/** A fresh application for one college: nothing ticked, status Planning. */
async function freshApplication(request: APIRequestContext, college: string) {
  const start = async () => {
    const res = await request.post(APPS, { data: { collegeId: college } });
    expect(res.ok()).toBe(true);
    return (await res.json()) as { id: string; created: boolean };
  };
  expect((await request.post(LIST, { data: { collegeId: college } })).ok()).toBe(true);
  let app = await start();
  if (!app.created) {
    await request.delete(APPS, { data: { applicationId: app.id } });
    app = await start();
  }
  return app.id;
}

async function removeApplication(request: APIRequestContext, id: string, college: string) {
  await request.delete(APPS, { data: { applicationId: id } });
  await request.delete(`${LIST}?collegeId=${encodeURIComponent(college)}`);
}

const saved = (page: Page) => page.waitForResponse((r) => r.url().includes(APPS) && r.request().method() === "PATCH" && r.ok());

async function chooseStatus(page: Page, name: string) {
  await page.getByRole("button", { name: /^Status for .*Grinnell|^Status for .*Colby/ }).click();
  await page.getByRole("option", { name, exact: true }).click();
}

test("Applications lists each college once, and the laptop panel changes it", async ({ page, context }) => {
  test.skip(test.info().project.name !== "laptop", "the side panel is for laptops");
  const college = await collegeId();
  const appId = await freshApplication(page.request, college);

  try {
    await page.goto("/applications");
    await expect(page.getByRole("heading", { level: 1, name: "Applications" })).toBeVisible();
    await expect(page.getByRole("table")).toHaveCount(0);
    await expect(page.locator("section[aria-labelledby=next-title]")).toHaveCount(1);
    const list = page.getByRole("list", { name: "Your applications" });
    const row = list.getByRole("link", { name: /Grinnell/ });
    await expect(row).toHaveCount(1);
    await expect(row).toHaveAttribute("href", `/applications/${appId}`);
    await expect(row.getByRole("img", { name: /^0 of \d+ steps done$/ })).toBeVisible();
    await expect(page.getByRole("button", { name: /Start application for .*Grinnell/ })).toHaveCount(0);

    // a modified click follows the link into a new tab
    const [tab] = await Promise.all([context.waitForEvent("page"), row.click({ modifiers: ["ControlOrMeta"] })]);
    await tab.waitForURL(`**/applications/${appId}`);
    await tab.close();
    await expect(page.getByRole("dialog")).toHaveCount(0);

    await row.click();
    const panel = page.getByRole("dialog", { name: /Grinnell/ });
    await expect(panel).toBeVisible();
    await expect(page).toHaveURL(/\/applications$/);

    const status = panel.getByRole("button", { name: /^Status for .*Grinnell/ });
    await expect(status).toHaveAccessibleName(/: Planning$/);
    await status.click();
    // a decision only exists after submitting
    await expect(page.getByRole("option")).toHaveText(["Planning", "In progress", "Submitted"]);
    await Promise.all([saved(page), page.getByRole("option", { name: "In progress", exact: true }).click()]);
    await expect(status).toHaveAccessibleName(/: In progress$/);

    // submitting with open steps asks first, and ticks nothing
    await chooseStatus(page, "Submitted");
    await expect(panel.getByText(/still open\. Mark as submitted\?/)).toBeVisible();
    await panel.getByRole("button", { name: "Cancel" }).click();
    await expect(status).toHaveAccessibleName(/: In progress$/);
    await chooseStatus(page, "Submitted");
    await Promise.all([saved(page), panel.getByRole("button", { name: "Mark submitted" }).click()]);
    await expect(status).toHaveAccessibleName(/: Submitted$/);
    await expect(panel.getByRole("checkbox", { checked: true })).toHaveCount(0);

    await page.keyboard.press("Escape");
    await expect(panel).toBeHidden();
    await expect(row).toBeFocused();
    await expect(row).toContainText("Submitted");
    await expect(row.getByRole("img", { name: "Submitted" })).toBeVisible();

    await row.click();
    await Promise.all([saved(page), chooseStatus(page, "In progress")]);
    // the panel shows the saved tick
    await Promise.all([saved(page), panel.getByRole("checkbox").first().check()]);
    await expect(panel.getByText(/^1 of \d+ steps done$/)).toBeVisible();
    await panel.getByRole("button", { name: "Close" }).click();
    await expect(row.getByRole("img", { name: /^1 of \d+ steps done$/ })).toBeVisible();

    await row.click();
    await expect(panel.getByRole("checkbox").first()).toBeChecked();
    await panel.getByRole("button", { name: /^Delete application for/ }).click();
    const ask = page.getByRole("dialog", { name: /^Delete .*Grinnell/ });
    await ask.getByRole("button", { name: "Cancel" }).click();
    await expect(ask).toBeHidden();
    await panel.getByRole("button", { name: /^Delete application for/ }).click();
    await ask.getByRole("button", { name: "Delete", exact: true }).click();
    await expect(page.getByRole("dialog")).toHaveCount(0);
    await expect(row).toHaveCount(0);

    // back on the list, ready to start again
    await Promise.all([
      page.waitForResponse((r) => r.url().includes(APPS) && r.request().method() === "POST" && r.ok()),
      page.getByRole("button", { name: /^Start application( for .*Grinnell.*)?$/ }).first().click(),
    ]);
    await expect(row).toHaveCount(1);
  } finally {
    const res = await page.request.post(APPS, { data: { collegeId: college } });
    if (res.ok()) await removeApplication(page.request, (await res.json()).id, college);
  }
});

test("on a phone a row opens the application's own page", async ({ page }) => {
  test.skip(test.info().project.name !== "phone", "laptops open the side panel");
  // a different college from the laptop test: the two projects share one student
  const college = await collegeId("sample-colby");
  const appId = await freshApplication(page.request, college);

  try {
    await page.goto("/applications");
    const row = page.getByRole("list", { name: "Your applications" }).getByRole("link", { name: /Colby/ });
    await row.click();
    await expect(page).toHaveURL(new RegExp(`/applications/${appId}$`));
    await expect(page.getByRole("heading", { level: 1, name: /Colby/ })).toBeVisible();
    await expect(page.getByRole("dialog")).toHaveCount(0);

    await chooseStatus(page, "Submitted");
    await Promise.all([saved(page), page.getByRole("button", { name: "Mark submitted" }).click()]);
    await page.reload();
    await expect(page.getByRole("button", { name: /^Status for .*Colby.*: Submitted$/ })).toBeVisible();

    const box = page.getByRole("checkbox").first();
    await Promise.all([saved(page), box.check()]);
    await page.reload();
    await expect(box).toBeChecked();

    await page.getByRole("link", { name: "Applications", exact: true }).filter({ visible: true }).first().click();
    await expect(page).toHaveURL(/\/applications$/);
  } finally {
    await removeApplication(page.request, appId, college);
  }
});

test("another student's application is not found", async ({ page, browser }) => {
  test.skip(test.info().project.name !== "laptop", "runs once, on laptop");
  const college = await collegeId();
  const other = await browser.newContext({ storageState: ADMIN_STORAGE });
  const appId = await freshApplication(other.request, college);
  try {
    await page.goto(`/applications/${appId}`);
    await expect(page.getByRole("heading", { name: NOT_FOUND })).toBeVisible();
    await expect(page.getByRole("button", { name: /^Status for/ })).toHaveCount(0);
  } finally {
    await removeApplication(other.request, appId, college);
    await other.close();
  }
});
