// Pages the page tests visit. Add each new page here when it ships.
// Public pages: anyone can open them.
export const publicPages = [
  { name: "landing", path: "/" },
  { name: "sign-in", path: "/sign-in" },
  { name: "sat-prep", path: "/sat-prep" },
  { name: "terms", path: "/terms" },
  { name: "privacy", path: "/privacy" },
  { name: "explore", path: "/colleges/explore" },
  { name: "GPA converter", path: "/tools/gpa-converter" },
  { name: "english converter", path: "/tools/english-converter" },
  { name: "round checker", path: "/tools/round-checker" },
  { name: "essay grader", path: "/tools/essay-grader" },
  { name: "free sat check", path: "/free-sat-test" },
];

// Signed-in pages. The "signed in" setup project signs in a test student with
// the app's demo provider (DEMO_MODE, never on in production) and finishes onboarding.
export const appPages = [
  { name: "home", path: "/home" },
  { name: "profile", path: "/profile" },
  { name: "my list", path: "/colleges/list" },
  { name: "applications", path: "/applications" },
  { name: "deadlines", path: "/deadlines" },
  { name: "essays", path: "/essays" },
  { name: "cal", path: "/cal" },
  { name: "build my essay", path: "/essays/build" },
  { name: "sat", path: "/sat" },
  { name: "sat practice", path: "/sat/practice" },
  { name: "sat review", path: "/sat/review" },
  { name: "sat tests", path: "/sat/tests" },
  { name: "sat progress", path: "/sat/progress" },
  { name: "settings", path: "/settings" },
  { name: "plan", path: "/settings/plan" },
  { name: "parent access", path: "/settings/parent" },
  { name: "your data", path: "/settings/data" },
  { name: "money", path: "/money" },
  { name: "compare", path: "/colleges/compare" },
];

// Admin-only pages (PLAN 14.5). The admin test account is promoted in auth.setup.ts.
export const adminPages = [{ name: "manage", path: "/manage" }];

export const TEST_STUDENT = "e2e-student@caliber.example";
export const STORAGE = "tests/e2e/.auth/student.json";
export const TEST_ADMIN = "e2e-admin@caliber.example";
export const ADMIN_STORAGE = "tests/e2e/.auth/admin.json";
