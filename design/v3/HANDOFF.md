# Redesign handoff (Dec 21, 2026)

For whoever picks up the Caliber redesign next (ChatGPT Codex, or a new Claude session). Read `AGENTS.md` at the repo root first, then this file, then `RULES.md` and `PLAN-v3.md`.

## Where things stand
- The redesign (PR #106, branch `claude-a/ivy-redesign`) is merged into `main`. Start your work from `main`. The branch name says "ivy" but that palette was dropped; ignore it.
- Daler has approved these pages. Don't redo them:
  1. **Landing** (`/`): approved Dec 21.
  2. **Cal page** (`/cal`): built on 1609plus's "Plusy" chat pattern. Approved Dec 21.
  3. **Home** (`/home`): OnePrep home layout. Greeting and SAT countdown; Cal on his stage with a speech bubble and next steps; this week's practice; scores and a 2x2 analytics grid; colleges with logos and fit tags; deadline date tiles; Ask Cal questions; 6-stage admissions roadmap. Approved Dec 21 ("Looks good").
- Everything else in the app still has the old look and gets redone, page by page.

## Your queue
Before each issue, open `design/v3/references/INDEX.md`: it lists the screenshots and motion clips to study for that issue.

GitHub issues #108 to #121, labelled `owner:codex`, one per page, in build order. Take them in number order, one at a time, and wait for Daler's OK on each before the next.

## Next job: SAT pages, in this order
1. **Question bank** (`/sat/bank`, `/sat/bank/math`, `/sat/bank/reading-writing`): built by Claude on Dec 21 from OnePrep's question bank. Daler approved it ("Looks good") and it is merged into `main` (PR #107). Don't redo it.
   - `/sat/bank`: two cards, Caliber Bank (our C mark on a tile over a ruler) and College Board Bank (a certificate with a seal, not their logo), then a 4-cell stats strip, accuracy by domain, and a "more ways to practice" row. Daler asked for this split on Dec 21.
   - `/sat/bank/[bank]` (`caliber` or `college-board`): a Reading and Writing card and a Math card for that bank (`components/sat/bank-card.tsx`, art in `bank-art.tsx`). Banks are defined in `src/lib/sat/banks.ts`.
   - `/sat/bank/[bank]/[section]`: filter chips, a "Practice all topics" card, a topic list with checkboxes and progress, and a dark Start bar that appears when topics are ticked (`components/sat/bank-topics.tsx`). Practice stays inside that bank.
   - Practice takes several skills and levels: `/sat/practice?skills=algebra,geometry&difficulty=1,3`. `bankProgress(userId)` in `src/server/sat.ts` gives done and right per skill.
   - Our bank has only 8 skills (the domains) for now. Daler's own question bank, with finer skills, isn't in the repo yet, so keep the list ready for groups and sub-skills.
2. **Practice player** (`/sat/practice`): OnePrep quality for simple practice (`references/oneprep/player-1440.png`, `player-phone.png`). Bluebook-accurate only for full mocks (`references/bluebook/`).
3. **Answer explanation** (`references/oneprep/player-explanation-1440.png`).
4. **Progress and analytics** (`/sat/progress`; `references/oneprep/analytics-*.png`).

Then Colleges (Explore, My list, Compare, the college page), then Essays, Deadlines, Money, Profile, Settings and Tools, following PLAN-v3 section 5.

Known bug: on SAT questions, "Ask Cal about this question" sends garbled table text to Cal. Fix it during the SAT pages.

## Building blocks to reuse
- `IconArt` (`src/components/icons/icon-art.tsx`): the one icon family: solid sage, sand and orange shapes from the campus scene's palette (`art-data.ts`), clear from 24px. No tile or box behind an icon: Daler finds that emoji-like. `ToolIcon` and `SectionHead` draw from it by their old names, and `Tile` takes `art`. Empty states use `Illustration`, drawn to match by `design/illustrations/build.mjs`. Add new icons there; do not mix in other sets.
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
