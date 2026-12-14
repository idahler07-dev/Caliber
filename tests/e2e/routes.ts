// Pages the page tests visit. Update the paths here when the app's real
// routes land (Phase 0, issue #5), and add each new page as its phase ships.
export const publicPages = [
  { name: "landing", path: "/" },
  { name: "sign-in", path: "/sign-in" },
];

// Signed-in pages need a test sign-in in CI (see TESTING.md, "Signing in during tests").
export const appPages = [
  { name: "home", path: "/home" },
  { name: "onboarding", path: "/onboarding" },
];
