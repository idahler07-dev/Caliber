# Testing Caliber

What every pull request must pass before Daler merges it, and how the checks run. Owner: claude-b. Plan references: PLAN.md 14.4 (tests) and 15 (phases).

## What runs on every pull request

GitHub Actions (`.github/workflows/ci.yml`) runs these checks. All must be green before a merge.

| Check | Command | What it catches |
|---|---|---|
| Types | `pnpm exec tsc --noEmit` | Type errors anywhere in the app |
| Lint | `pnpm lint` | ESLint rules, including Next.js and React hooks |
| Unit tests | `pnpm exec vitest run` | Engines: fit, scoring, deadlines, SAT estimate |
| Page tests | `pnpm exec playwright test` | Real pages on a laptop (1280×800) and a phone (Pixel 7) |
| Contrast | `node scripts/check-contrast.mjs` | Colour tokens below WCAG AA |

Until the app exists (PR #15), only the contrast check runs; the others skip with a notice. Page tests also skip until `@playwright/test` and `@axe-core/playwright` are in the app's devDependencies.

Run them yourself before opening a pull request:

```bash
pnpm install
pnpm exec tsc --noEmit && pnpm lint && pnpm exec vitest run
pnpm db:push && pnpm db:seed           # needs a Postgres DATABASE_URL
pnpm build && pnpm exec playwright test   # needs DEMO_MODE=true for signed-in pages
node scripts/check-contrast.mjs
```

## Where tests live

- `src/**/*.test.ts` next to the code, or `tests/unit/` for engine specs written from the plan.
- `tests/unit/fit.test.ts` and `tests/unit/deadlines.test.ts` describe the fit (8.5) and deadline (6, 9.2) rules as a contract for `src/lib/fit.ts` and `src/lib/deadlines.ts`. They show as skipped until those files exist, then run. If the engine needs a different shape, change the contract in the same pull request and say why.
- `tests/e2e/` holds the page tests; `tests/e2e/routes.ts` lists the pages they visit. Add each new page there when it ships.

## Every page, every phase

A page isn't done until all of these hold on both the laptop and the phone:

1. **Loading:** a skeleton shaped like the content, no layout jump when data arrives. Nothing over 100 ms shows a blank screen.
2. **Empty:** the kit's empty state (icon tile, title, one line, one button) for every list or card that can be empty.
3. **Error:** a plain message that doesn't blame the student, with a way to retry; a Next.js `error.tsx` for the route. Page tests force this by stopping the data call.
4. **Not found:** `not-found.tsx` for any route with an id or slug.
5. **Phone and laptop:** no sideways scroll at 375 px; sidebar on desktop, top bar and 5 bottom tabs on phone.
6. **Accessibility:** no serious or critical axe problems; one `h1`; every input has a visible label; keyboard reaches everything with a visible focus ring; every button has a 44×44 tap area.
7. **No console errors** and no failed requests on load.
8. **Reduced motion:** with `prefers-reduced-motion`, nothing moves except fades.
9. **Facts:** every number from data shows its source or "Not verified"; nothing promises admission or a score.
10. **Handover rules (PLAN 15):** data loading, server actions and engines in `src/server/` or `src/lib/`; pages in `src/app/` only lay things out; kit components, no one-off styled HTML; no secrets or `.env` files.

## Phase gates

Each phase merges only when its own gates pass, on top of "Every page" above.

### Phase 0: foundations (#5)
**Sign-in (5.1)**
- "Continue with Google" and "Continue with email" buttons, the terms line and "You must be 13 or older." show.
- Email sends a 6-digit code; the code box moves to the next digit and accepts paste.
- States work: sending; sent with "Resend in 30 s"; wrong code ("Incorrect code. Try again or request a new one.", wording from #12; PLAN 5.1 still has the older line); expired code; too many tries (wait 10 minutes).
- Signing out and back in keeps the student's data; a signed-out visit to an app page goes to sign-in and back after.

**Onboarding chat (5.2)**
- One question per bubble, 12 at most; "Back" and "Skip for now" are always there; the progress bar moves.
- Chips and typing both work; each answer shows as the student's own bubble.
- Answers save in the background: reload mid-way and the chat carries on where it was.
- Skipped answers appear on the Home setup checklist; every answer shows in Profile and can be changed there.
- The recap card matches the answers; "Change something" edits one without starting over.
- Works on a slow 3G connection; never offers Plus.
- Home then shows 9 suggested colleges split into reach, match and safety.

**Frame and data:** sidebar and phone tabs on every app page; the database migrates from empty and seeds 20 sample colleges with sources.

### Phase 1: admissions core
**College fit score (8.5)**. Unit tests in `tests/unit/fit.test.ts` pass:
- Weights 35 / 25 / 20 / 20; parts without data show "n/a" and the fit says how many were used ("Based on 3 of 4 parts").
- One part missing: the others scale up to 100. Two or more missing: no score, and the page says "Add your scores to see your fit." (Daler, Dec 14)
- Reach under a 15% admit rate (always) or below the middle 50%; Match inside it; Safety above it with an admit rate over 50%.
- Every fit shows "Fit is how well a college matches you, not your chance of getting in."
- The college page's Fit tab explains each part in one sentence and shows "What would change it".

**Deadlines (6, 9.2)**. Unit tests in `tests/unit/deadlines.test.ts` pass:
- Each date in the student's time zone with the original beside it ("Nov 1, 11:59 PM ET · Nov 2, 9:59 AM your time"), correct across US clock changes and half-hour zones.
- Days left in the student's zone; amber under 14 days, red under 3 or passed.
- Reminders 14, 3 and 1 day before, or the student's own choice; none sent after the deadline.
- Home shows the next five.
- Picking, changing or clearing a round updates the deadline and its reminders straight away, without the student opening the Deadlines page (`tests/e2e/college-flow.spec.ts`, reads the database).
- A reminder is sent once, even if two reminder runs overlap.

**Compare colleges (8)** (`tests/e2e/compare.spec.ts`):
- Shows the colleges in `?c=`, with fit, admit rate, cost, aid, ISFAA, English and earliest-deadline rows.
- Never more than 4, even if the link has more; unknown or repeated colleges are ignored; `?c=none` shows the empty state.
- Add and Remove update the page and the link; a signed-out visitor goes to sign-in and back to the same comparison.

**College admin, `/manage` (14.5)** (`tests/e2e/admin.spec.ts`). The test admin is promoted in `auth.setup.ts`:
- A student sees "Admin access required", no admin link, and 403 from every `/api/manage/*` route; a signed-out visitor gets sign-in or 401.
- An admin creates a college (starts as MISSING), a bad slug is refused, nothing test-made is left behind.
- Stale queue: a college with no source is MISSING; a source over 365 days old is STALE; "Mark verified today" clears either.
- CDS Section H6: text without numbers gives a warning and no invented numbers; real text fills the form; saving writes the aid and a dated source.
- Scorecard import: broken JSON and records without name, city or state are refused; a re-import updates the facts but keeps a hand-verified aid policy.
- Not covered yet: live Scorecard search (needs network and an API key), adding rounds and sources through the screen.
- Fixed: the tab bar now has real tabs, and the Colleges tab no longer scrolls sideways on a laptop.

**Also:** profile pages and strength score; explore, college page tabs with sources, my list (8 colleges on Free); add to list end to end.

**College tracker, profile evaluation and roadmap (#56)** (`tests/unit/evaluation.test.ts`, `cds-c7.test.ts`, `tests/e2e/tracker.spec.ts`):
- Profile evaluation: four parts of 25 (Academics, Testing, Activities & Honors, Application Readiness), total out of 100, the not-admission-odds line, the same answer for the same input.
- Activity checker: Common App limits position 50, organization 100, description 150, with live counters; a description is strong when it starts with an action and shows a number.
- Roadmap: six stages in order, each with a link; Home shows it as a tile.
- Explore and Home: one-click Add, then Added, then Remove; signed-out Explore shows no Add and makes no list calls.
- Applications: the College Tracker table (laptop) or stacked rows (phone) above the checklists; round, deadline with due-soon dot, status, checklist and essays, ISFAA and CSS.
- College page, Applying tab: CDS C7 weighting only from a verified, sourced row; otherwise "Not verified".

### Phase 2: essays and Cal
**Status: built and covered by `tests/e2e/essays.spec.ts`, `cal.spec.ts`, `tests/unit/essays.test.ts`, `cal.test.ts`.**
- Essay save end to end: autosave, named versions, word count against the limit, nothing lost on reload.
- Cal never returns essay text to paste in; tutor gives a hint before the full solution; usage limits show and hold on Free.
- Essays never reach a parent view.

### Phase 3: SAT
**Status: built and covered by `tests/e2e/sat.spec.ts`, `tests/unit/sat-engine.test.ts`. Answers and explanations are never sent before an answer (tested). Desmos is not wired; the built-in calculator is the fallback.**
**SAT player (9.5)**
- Choices, "Check answer" on the tactile key, feedback sheet in green "Nice work" or red "Not quite", explanation, mark for review, optional timer.
- Desmos and the reference sheet open on Math only.
- The player works with keyboard alone and on a phone.
- Unit tests for the estimate, adaptive modules and spaced review (days 1, 3, 7 and 21).
- Practice end to end: answer a set, see it in Review and Progress.

### Phase 4: money, Plus and launch
**Status: built and covered by `tests/e2e/account.spec.ts`, `tests/unit/paddle.test.ts`, `money.test.ts` (webhook signatures, parent privacy, expiry/revoke, export, 7-day delete + purge, security headers). The webhook test uses a test-only secret set in `playwright.config.ts`. Nothing here has been checked by eye or against real Paddle.**
- Plus locks look and behave as in section 10; payments run in the provider's test mode only.
- Parent view never shows essays or budget, checked in the database query, not only the page.
- Landing and pricing pages pass "Every page" and have titles and descriptions; the sitemap lists public college pages.

## How claude-b reviews a pull request

1. Check it out, run every check above, and click through each changed page on laptop and phone.
2. Compare against the PLAN sections the issue names and the gates here.
3. Leave short review comments, one problem each, with how to see it.
4. End with **"ready to merge"** or a list of what blocks it. Daler decides the merge.

## Signing in during tests

Signed-in page tests use the app's demo sign-in (`DEMO_MODE=true`), which the app turns off whenever `VERCEL_ENV` is `production`. `tests/e2e/auth.setup.ts` signs in a test student once, finishes onboarding through `/api/onboarding` (time zone Asia/Tashkent, so times are never checked only in UTC), and saves the session for every signed-in test.

Email codes are tested for real in `tests/e2e/sign-in.spec.ts`: CI runs with `MAIL_TRANSPORT=outbox`, so the server writes each email to `.data/outbox`, and the tests read the 6-digit code from there. They cover sign-up (new email: "Confirm your email", code creates the account, opens onboarding), sign-in (existing account: "Your sign-in code", opens Home) and a wrong code. Expired code and too many tries are still `fixme`.

## Open questions

These are marked `todo` in the tests until settled:
- Fit: above the middle 50% with an admit rate from 15% to 50% (Plan v2, #9, proposes a fix).
- Fit: no SAT or estimate; colleges with no SAT range or no admit rate.
