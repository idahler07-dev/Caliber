import { expect, test } from "@playwright/test";
import { STORAGE } from "./routes";

test.use({ storageState: STORAGE });

test("a student's activities and awards keep their edited order and reject changes by another student", async ({ browser, request, baseURL }, info) => {
  const student = await browser.newContext({ baseURL, storageState: { cookies: [], origins: [] } });
  const api = student.request;
  const created: {kind: string; id: string}[] = [];
  try {
    const { csrfToken } = await (await api.get("/api/auth/csrf")).json();
    const email = `e2e-entries-${info.project.name}@caliber.example`;
    expect((await api.post("/api/auth/callback/demo", { form: { csrfToken, email, callbackUrl: "/home" } })).ok()).toBeTruthy();
    expect((await api.post("/api/onboarding", {
      data: { ageConfirmed: true, preferredName: "Sam", country: "Uzbekistan", timeZone: "Asia/Tashkent", onboardingStep: 7 },
    })).ok()).toBeTruthy();
    for (const kind of ["activity", "honor"]) {
      for (const title of ["Math circle", "Robotics"]) {
        const result = await api.post("/api/profile", { data: { kind, title } });
        expect(result.ok()).toBeTruthy();
        created.push({ kind, id: (await result.json()).id });
      }
      const { id } = created[created.length - 1];
      const title = "Updated " + kind;
      for (const data of [
        { section: "entry", id, entry: { kind, title } },
        { section: "move", id, kind, direction: "up" },
      ]) {
        expect((await request.patch("/api/profile", { data })).status()).toBe(404);
        expect((await api.patch("/api/profile", { data })).ok()).toBeTruthy();
      }
    }
    const page = await student.newPage();
    await page.goto("/profile");
    const sections = page.getByRole("navigation", { name: "Profile sections" });
    await expect(sections.locator('a[href="#activities"]')).toContainText("Updated activity");
    await expect(sections.locator('a[href="#honors"]')).toContainText("Updated honor");
    await sections.locator('a[href="#activities"]').click();
    await page.getByRole("button", { name: "More for Updated activity" }).click();
    await page.getByRole("button", { name: "Edit", exact: true }).click();
    await page.locator("#act-title").fill("Robotics team");
    await page.getByRole("button", { name: "Save activity" }).click();
    const renamed = page.getByRole("button", { name: "More for Robotics team" });
    await expect(renamed).toBeVisible();
    await expect(page).toHaveURL(/#activities$/);
    await page.reload();
    await expect(renamed).toBeVisible();
  } finally {
    for (const data of created) await api.delete("/api/profile", { data });
    await student.close();
  }
});
