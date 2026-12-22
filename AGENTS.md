# Start here

Caliber is a web app that helps international students get into US colleges, with SAT prep as one section and Cal, a round orange mascot, as the tutor. Daler owns it and decides every merge.

## The redesign comes first
The whole app is being redesigned page by page. Read these, in this order, before any design or page work:

1. `design/v3/HANDOFF.md`: where the work stands, what Daler approved, and the next job.
2. `design/v3/RULES.md`: Daler's rules, in his own words. Follow them exactly.
3. `design/v3/PLAN-v3.md`: the single plan for the rebuild (56 aspects, the build order in section 5).
4. `design/v3/spec/`: what each page does. PLAN-v3 decides how it looks and moves.
5. `design/v3/references/INDEX.md`: the screenshot library (OnePrep, 1609plus, Bluebook and others, laptop and phone), which files to open for each issue, and `MOTION.md` with motion clips. You can't browse those sites, so this is what you study.
6. `design/v3/work-orders/00-START.md`: the page-by-page work orders (Dec 22), who does what, and the order. Plan only until Daler says go.

For design, these files replace the design lines in `BRIEF.md`, `PLAN.md` and `design/README.md`. The old cyan and Plus Jakarta Sans look is gone. The palette is Graphite + Tangerine and the font is Geist, as `src/app/tokens.css` has them.

## Working rules
- Work on your own branch off `main`, e.g. `codex/sat-bank`, and open a pull request. Never push to `main`.
- One page at a time. Study the reference first. Then show Daler laptop and phone screenshots of the preview, and wait for his OK before the next page.
- Don't redo pages he approved (listed in HANDOFF.md).
- Never commit secrets, API keys or `.env` files.

## Commands
- `npm run typecheck` (ignore errors under `scripts/`)
- `npx eslint <changed files>`
- `npm test` (Vitest)
- Playwright page tests and the contrast check run in CI on each push.

How the AIs on this repo share work is in `COLLAB.md`.
