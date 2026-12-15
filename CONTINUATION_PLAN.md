# Caliber Top-Sites Continuation & 40/60 Split Plan

**Live coordination issue (source of truth):** https://github.com/idahler07-dev/Caliber/issues/55 (#55)

> **40% Gemini / 60% Claude Division (requested by Daler):**
> - **Gemini (40% — #55 Digital SAT Suite):** Branch `gemini/top-sites-sat-tracker` (`1A–1D` SAT player, Bluebook filter + bank UI, full-length timed adaptive tests + navigator, 60-card `/sat/vocab`). Strictly owns `src/lib/sat/*`, `src/server/sat.ts`, `src/app/api/sat/*`, `src/app/(app)/sat/*`, `src/components/sat/*`, `tests/unit/sat-bluebook.test.ts`.
> - **Claude Part 1/2 (30% — #56):** One-click `+ Add` on Explore & Home, Unified College Tracker on `/applications`, 1609plus Profile Evaluation + Activity Optimizer + Narrative Check + Admissions Roadmap + CDS C7.
> - **Claude Part 2/2 (30% — #57):** LumiSource Essay Type + 0–100 Rubric Grader, Collegize Actionable Cal (`?q=` prefill after `isEssayWritingRequest`), 3 Free Public SEO Tools + Sitemap + Footer + Landing Showcase.
>
> **How to resume if `@gemini` stops:**
> 1. Run `gh pr list --state open`, `gh issue view 55`, `gh issue view 56`, `gh issue view 57`, and `git fetch --all`.
> 2. Pick up the first unchecked `- [ ]` step on #55, #56, or #57. **Zero Prisma schema migrations** across all tracks.

---

## Disjoint Ownership Matrix (Zero Merge Conflicts)

| Track | Issue | Share | Owned Paths |
|---|---|---|---|
| Gemini | #55 | 40% | `src/lib/sat/*`, `src/server/sat.ts`, `src/app/api/sat/*`, `src/app/(app)/sat/*`, `src/components/sat/*`, `tests/unit/sat-bluebook.test.ts` |
| Claude Part 1 | #56 | 30% | `src/components/colleges/*`, `src/app/colleges/explore/page.tsx`, `src/app/(app)/home/page.tsx`, `src/server/applications.ts`, `src/app/(app)/applications/*`, `src/components/applications-view.tsx`, `src/lib/admissions/evaluation.ts`, `src/lib/admissions/cds-c7.ts`, `src/app/(app)/profile/*`, `src/components/profile/*`, `tests/unit/evaluation.test.ts`, `tests/unit/cds-c7.test.ts` |
| Claude Part 2 | #57 | 30% | `src/lib/essays/*`, `src/components/essays/*`, `src/lib/cal-actions.ts`, `src/server/cal/*`, `src/app/(app)/cal/*`, `src/components/cal-chat.tsx`, `src/lib/admissions/english-converter.ts`, `src/app/tools/*`, `src/components/tools/*`, `src/app/sitemap.ts`, `src/components/public-footer.tsx`, `src/app/page.tsx`, `tests/e2e/routes.ts`, `tests/unit/{cal-actions,english-converter,essays}.test.ts` |

---

## Hard Rules & CI / E2E Traps

- **Design & Copy:** Light theme only (`design/tokens.css`), Quiet Geist typography (`font-semibold` max — never `font-extrabold`), Phosphor icons ONLY via `@/components/ui/icons` (never `Sparkles` or Lucide), no `rgba(11,27,43,...)`, `<= 1` visible `<Cal>`/`<CalHero>` per screen, `tabular-nums`, `"Not verified"` for missing data, fit is never admission odds, English-only global audience (`UTC` default, no Uzbekistan default), equal laptop & phone layouts (`no horizontal overflow`).
- **Protected Files & DB:** Zero `prisma/schema.prisma` changes/migrations. Do NOT edit `PLAN.md`, `BRIEF.md`, `COLLAB.md`, `README.md`, `research/`, or `prisma/seed.ts`.
- **CI / E2E Traps:**
  1. Never render `role="meter"` with `aria-label` colliding on `/sat` inputs (`tests/e2e/final.spec.ts`).
  2. Never put `aria-label` on a bare roleless `<span>` (axe `aria-prohibited-attr`).
  3. Keep `<AnswerChoice>` `role="radio"` clean (`getByRole("radio").first().click()`); put choice strikethrough toggle buttons outside `RadioGroupPrimitive.Item`.
  4. Keep `POST /api/sat/tests` default `length = "short"` (`MODULE_SIZE = 4`) so `tests/e2e/sat.spec.ts` passes.
  5. Keep `isEssayWritingRequest(message)` check FIRST in `src/server/cal/cal.ts` before action parsing (`cal.spec.ts`).
  6. Preserve tested strings/constraints: `"Comparing X of 4"`, `"Add to list"`, `"Application round"`, `"Word count"`, `"Saved"`, and `>= 44×44` tap targets on `/sign-in`.
  7. Never commit `design/preview/pnpm-lock.yaml` if generated locally.
- **Required Checks Before Any Merge:**
  - Local: `node scripts/check-contrast.mjs design/tokens.css`, `rg -n "Sparkles|font-extrabold|rgba\(11,27,43" src/app/ src/components/ --glob '!src/components/ui/*'`, `pnpm typecheck`, `pnpm lint`, `pnpm test`, `pnpm build`.
  - GitHub CI (all 6 green): `Contrast check`, `Design kit builds`, `Types, lint and unit tests`, `Page tests (laptop and phone)`, `Vercel`, `Vercel Preview Comments`.

---

## Wave 0 — Finish & Merge PR #53 / PR #54 (Complete)
- [x] **0A–0D.** PR #53 (`1450573`) & PR #54 (`7b3a806`) merged to `main`; Draft PR #52 closed.

---

## Gemini's 40% Track (#55 — Branch `gemini/top-sites-sat-tracker`)
- [x] **1A. OnePrep SAT Question Player** (`src/components/sat/question-player.tsx`): Elapsed timer + Pause/Hide, Flag toggle (`caliber:sat:flags`), Passage note scratchpad (`caliber:sat:notes`), sibling strikethrough eliminator buttons outside `<AnswerChoice>`, `"Ask Cal about this question"` link in `data-testid="result"`.
- [x] **1B. Exclude Active Bluebook + Interactive Bank Filters** (`src/lib/sat/qb-structure.ts`, `src/server/sat.ts`, `src/app/api/sat/questions/route.ts`, `src/components/sat/practice-client.tsx`, `src/app/(app)/sat/practice/page.tsx`, `src/app/(app)/sat/bank/page.tsx`): `isActiveBluebookRef`, `excludeBluebook` filter, interactive Status chips (`All`, `Unseen`, `Missed`) + Exclude Bluebook toggle.
- [x] **1C. Full-Length Timed Adaptive Tests + Navigator** (`src/server/sat.ts`, `src/app/api/sat/tests/route.ts`, `src/components/sat/test-runner.tsx`): Optional `length: "short" | "full" = "short"` (default `"short"` = 4q preserved), dynamic `submitModule` routing/scoring, countdown timer + Hide/Show, question navigator strip, Flag & sibling Strike toggles, unanswered warning, `Quick (8 q)` vs `Full section (timed)` start controls.
- [x] **1D. Digital SAT Vocab Flashcards** (`src/lib/sat/vocab.ts`, `src/components/sat/vocab-deck.tsx`, `src/app/(app)/sat/vocab/page.tsx`, links in `/sat` & `/sat/bank`): 60 Words-in-Context cards, flip UI, keyboard shortcuts, `localStorage` mastery, filter & shuffle.
- [x] **1E-Sat. SAT Unit Tests, Verification, PR & Merge:** Add `tests/unit/sat-bluebook.test.ts`, run all local checks, push `gemini/top-sites-sat-tracker`, wait for 6/6 CI checks, squash-merge into `main`, update #55.

---

## Claude's 60% Track (#56 & #57 — Concurrent, Zero Overlap)
- [ ] **Part 1/2 (#56 — 30%):** One-click `+ Add` on Explore & Home, Unified College Tracker on `/applications`, 1609plus Profile Evaluation + Activity Optimizer + Narrative Check + Admissions Roadmap + CDS C7. See https://github.com/idahler07-dev/Caliber/issues/56.
- [ ] **Part 2/2 (#57 — 30%):** LumiSource Essay Type + Rubric Grader, Actionable Cal (`?q=` prefill), 3 Free Public SEO Tools (`/tools/english-converter`, `/tools/round-checker`, `/tools/essay-grader`) + Sitemap + Footer + Landing Showcase. See https://github.com/idahler07-dev/Caliber/issues/57.
