# Redesign handoff (Dec 21, 2026)

For whoever picks up the Caliber redesign next (ChatGPT Codex, or a new Claude session). Read `AGENTS.md` at the repo root first, then this file, then `RULES.md` and `PLAN-v3.md`.

## Where things stand
- The redesign (PR #106, branch `claude-a/ivy-redesign`) is merged into `main`. Start your work from `main`. The branch name says "ivy" but that palette was dropped; ignore it.
- Daler has approved these pages. Don't redo them:
  1. **Landing** (`/`): approved Dec 21.
  2. **Cal page** (`/cal`): built on 1609plus's "Plusy" chat pattern. Approved Dec 21.
  3. **Home** (`/home`): OnePrep home layout. Greeting and SAT countdown; Cal on his stage with a speech bubble and next steps; this week's practice; scores and a 2x2 analytics grid; colleges with logos and fit tags; deadline date tiles; Ask Cal questions; 6-stage admissions roadmap. Approved Dec 21 ("Looks good").
- Everything else in the app still has the old look and gets redone, page by page.

## Next job: SAT pages, in this order
1. **Question bank** (`/sat/bank`). Started, not finished. The unfinished work is on branch `claude-a/sat-bank-wip` (not reviewed, not merged):
   - The practice API and page take several skills and levels: `/sat/practice?skills=algebra,geometry&difficulty=1,3`.
   - `bankProgress(userId)` in `src/server/sat.ts` gives questions done and right per skill.
   - `src/components/sat/bank-art.tsx` has drawn card art (a page of text for Reading and Writing, a plotted curve for Math).
   - Planned layout, from OnePrep's question bank (`references/oneprep/question-bank-1440.png`, `math-topic-list-1440.png`):
     - `/sat/bank`: title, two big dark section cards with that art, "X of N solved", a progress bar and an Open pill. Under them, a 4-cell stats strip (answered, accuracy, to review, day streak), accuracy by domain for each section, and a short "more ways to practice" row.
     - `/sat/bank/[section]`: back link, title, filter chips (Difficulty with checkboxes, Questions: all / not seen / missed, Source), a "Practice all topics" card, and a topic table (checkbox, name, progress bar, done/total; phone shows the count only). Ticking topics shows a floating dark pill at the bottom: "N topics selected · M questions · Shuffle · Start".
   - Our bank has only 8 skills (the domains) for now. Daler's own question bank, with finer skills, isn't in the repo yet, so keep the table ready for groups and sub-skills.
2. **Practice player** (`/sat/practice`): OnePrep quality for simple practice (`references/oneprep/player-1440.png`, `player-phone.png`). Bluebook-accurate only for full mocks (`references/bluebook/`).
3. **Answer explanation** (`references/oneprep/player-explanation-1440.png`).
4. **Progress and analytics** (`/sat/progress`; `references/oneprep/analytics-*.png`).

Then Colleges (Explore, My list, Compare, the college page), then Essays, Deadlines, Money, Profile, Settings and Tools, following PLAN-v3 section 5.

Known bug: on SAT questions, "Ask Cal about this question" sends garbled table text to Cal. Fix it during the SAT pages.

## Building blocks to reuse
- `ToolIcon` (`src/components/icons/CaliberIcons.tsx`): Daler's icon set. Names: sat-check, gpa, compare, deadlines, english, rounds, essay, explore, aid, college, interviews, recommendations, activities, timed, desmos, reference, review, shortlist.
- `Cal` (`ui/cal.tsx`) and `useCalStage(size)` + `CalStage` (`ui/cal-stage.tsx`) with `play("hop")`, `setLoading`, `wave(side)` and `setMood`. These functions change every render, so call them through refs inside effects. Only one Cal on screen at a time.
- `CountUp` (`ui/kit`), `CollegeLogo` (`ui/data`).
- The Home page (`src/app/(app)/home/page.tsx`) shows the current card style: `rounded-[16px] border border-line bg-surface`, section headings outside the cards (an icon tile plus an 18px ink-2 title), and pill links.

## Checks before every commit
- `npx tsc --noEmit -p .` (ignore errors under `scripts/`)
- `npx eslint <changed files>`
- `npx vitest run`
- Don't run prettier on whole files; it rewrites them.
- CI runs Playwright page tests on laptop and phone, plus an axe contrast check. A failed contrast check prints each element with its colours.
- Each push gets a Vercel preview. Sign in there with "Sign in as demo student".

## How to show Daler a page
Take laptop (1440 wide) and phone (390 wide) screenshots of the preview, send them, and wait for his OK before the next page.
