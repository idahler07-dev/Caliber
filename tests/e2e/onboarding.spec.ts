import { test } from "@playwright/test";

// PLAN.md 5.2. Switched on once a test sign-in exists in CI (TESTING.md).
// Plan v2 (#9) may shorten onboarding to 5 core questions; these checks hold either way.
test.describe("Cal's onboarding chat", () => {
  test.fixme("asks one question per bubble, at most 12, with Back and Skip for now always there", async () => {});
  test.fixme("answers by chip or typing, and each answer shows as the student's own bubble", async () => {});
  test.fixme("skipped answers land on the Home setup checklist", async () => {});
  test.fixme("the recap card matches the answers, and 'Change something' edits one", async () => {});
  test.fixme("answers save in the background: reload mid-way and carry on where you left", async () => {});
  test.fixme("works on a slow 3G connection", async () => {});
  test.fixme("never offers Plus inside onboarding", async () => {});
  test.fixme("Home opens with 9 suggested colleges: reach, match and safety", async () => {});
});
