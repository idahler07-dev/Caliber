import { expect, test } from "@playwright/test";
import { STORAGE } from "./routes";

// Issue #56: one-click Add on Explore and Home, the College Tracker on /applications,
// the profile evaluation with Common App counters, the roadmap and the C7 weighting card.
test.use({ storageState: STORAGE });
test.describe.configure({ mode: "serial" });

const LIST = "/api/colleges/list";
const SLUG = "sample-grinnell";

async function collegeId(): Promise<string> {
  const { Client } = await import("pg");
  const db = new Client({ connectionString: process.env.DATABASE_URL });
  await db.connect();
  try {
    const { rows } = await db.query(`select id from "College" where slug = $1`, [SLUG]);
    expect(rows.length, `${SLUG} is seeded`).toBe(1);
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
  await expect(page.getByRole("heading", { name: "Explore colleges" })).toBeVisible();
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

test("Profile shows the four-part evaluation, the story check and Common App counters", async ({ browser, baseURL }, info) => {
  const context = await browser.newContext({ baseURL, storageState: { cookies: [], origins: [] } });
  const api = context.request;
  const created: {kind:string; id:string}[] = [];
  try {
    const { csrfToken } = await (await api.get("/api/auth/csrf")).json();
    const email = `e2e-story-${info.project.name}@caliber.example`;
    expect((await api.post("/api/auth/callback/demo", { form: { csrfToken, email, callbackUrl: "/home" } })).ok()).toBeTruthy();
    expect((await api.post("/api/onboarding", {
      data: { ageConfirmed: true, preferredName: "Sam", country: "Uzbekistan", timeZone: "Asia/Tashkent", onboardingStep: 7 },
    })).ok()).toBeTruthy();
    expect((await api.patch("/api/profile", {
      data:{ section:"academics", gpaScale:"GPA_4", gpaRaw:"3.8", intendedMajor:"Engineering", satStatus:"BOOKED" },
    })).ok()).toBeTruthy();
    const page = await context.newPage();
    await page.goto("/profile");
    const story = page.getByRole("region", { name: "Your application's story" });
    await expect(story).toHaveCount(0);
    for (const title of ["Engineering club", "Math team", "Solar car", "Regional recognition"]) {
      const kind = created.length === 3 ? "honor" : "activity";
      const res = await api.post("/api/profile", { data:{kind,title} });
      expect(res.ok()).toBeTruthy();
      created.push({kind,id:(await res.json()).id});
    }
    expect((await api.patch("/api/profile", { data: {section:"preferences", preferredSize:"SMALL"} })).ok()).toBeTruthy();
    await page.reload();
    await expect(page.getByText("Your profile is complete")).toBeVisible();
    await expect(page.getByRole("link", {name:"See your colleges"})).toHaveAttribute("href","/colleges/list");
    const evaluation = page.getByRole("region", { name: "Profile strength" });
    await expect(evaluation.getByText("/ 100")).toBeVisible();
    for (const part of ["Academics", "Testing", "Activities & Honors", "Application Readiness"]) {
      await expect(evaluation.getByText(part, { exact: true })).toBeVisible();
    }
    await expect(story).toBeVisible();
    await page.getByRole("navigation",{name:"Profile sections"}).locator('a[href="#activities"]').click();
    await page.getByRole("button",{name:"Add activity"}).click();
    const role = page.getByLabel("Position / role", { exact: true });
    await role.fill("Captain");
    await expect(page.locator("#act-role-count")).toHaveCount(0);
    await role.fill("A".repeat(40));
    await expect(page.locator("#act-role-count")).toHaveText("40 / 50");
    const description=page.getByLabel("Description", { exact: true });
    await expect(page.getByText("Starts with what you did")).toHaveCount(0);
    await description.fill("Led 12 students to build a solar car");
    await expect(page.getByText("Starts with what you did")).toBeVisible();
    await description.fill("A".repeat(120));
    await expect(page.locator("#act-desc-count")).toHaveText("120 / 150");
    await expect(page.getByLabel("Organization", { exact: true })).toHaveAttribute("maxlength", "100");
  } finally {
    for(const data of created) await api.delete("/api/profile",{data});
    await context.close();
  }
});

test("Applications keeps status, rounds, essays and aid in the linked college folder", async ({ page }) => {
  test.skip(test.info().project.name !== "laptop", "runs once, on laptop");
  const id = await collegeId();
  await page.request.post(LIST, { data: { collegeId: id } });
  const started = await page.request.post("/api/applications", { data: { collegeId: id } });
  expect(started.ok()).toBe(true);
  const { id: appId, created } = (await started.json()) as { id: string; created: boolean };

  try {
    await page.goto(`/applications#app-${appId}`);
    const folder = page.locator(`#app-${appId}`);
    const toggle = folder.getByRole("button", { name: /Checklist for .*Grinnell/ });
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
    await expect(folder.getByLabel(/Status for .*Grinnell/)).toBeVisible();
    await expect(folder.getByLabel(/Application round for .*Grinnell/)).toBeVisible();
    await expect(folder).toContainText(/No round yet|Closed|passed|Jan 15/i);
    await expect(folder.getByRole("checkbox", { name: /CSS Profile/i }).first()).toBeVisible();
    await expect(folder).toContainText(/essays? started|No essays yet/i);
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "false");
    await toggle.click();
    await expect(toggle).toHaveAttribute("aria-expanded", "true");
  } finally {
    if (created) await page.request.delete("/api/applications", { data: { applicationId: appId } });
    await page.request.delete(`${LIST}?collegeId=${encodeURIComponent(id)}`);
  }
});

test("a college page says how applications are weighed, from its own Common Data Set", async ({ page }) => {
  await page.goto(`/colleges/${SLUG}`);
  await page.getByRole("tab", { name: "Getting in" }).click();
  await expect(page.getByRole("heading", { name: "How applications are weighed" })).toBeVisible();
  await expect(page.getByRole("rowheader", { name: "Very important" })).toBeVisible();
  await page.getByRole("button", { name: "Sources for Getting in" }).click();
  await expect(page.getByRole("link", { name: "Common Data Set 2024-2025" })).toHaveAttribute("href", /grinnell\.edu/);
});

test("a college without a verified Common Data Set says Not verified", async ({ page }) => {
  await page.goto("/colleges/sample-berea");
  await page.getByRole("tab", { name: "Getting in" }).click();
  await expect(page.getByRole("heading", { name: "How applications are weighed" })).toBeVisible();
  await page.getByRole("button", { name: "Sources for Getting in" }).click();
  await expect(page.getByText(/Not verified\. We show this only when/)).toBeVisible();
});
