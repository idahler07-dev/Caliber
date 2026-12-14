# Caliber plan

Status: **being drafted.** The full plan comes after the reference study (issue #1). This file holds what is already decided.

## Product
- Audience: international high-school students applying to US colleges, English first.
- Main product: admissions (profile, college list with reach/match/safety and fit, applications with checklists, essays, deadlines, financial aid for internationals).
- SAT prep is a separate section (practice, tests, review, progress).
- Cal, the tutor, appears in the AI counselor, empty states and answer feedback.

## Decisions
- 2026-12-14: Fresh start in this repo. The old PREPSITE repo stays until the new site runs.
- 2026-12-14: Design = the Caliber design kit in `design/` (UI kit colours, components, layout and Cal; brand-kit logo). Light theme only.
- 2026-12-14: Plan first, build after Daler approves the plan.
- Data: Daler has his own SAT question bank and college database (not added yet). Payments: not set up (the old site had a test-only checkout).

## Worth reusing from PREPSITE (copy, don't import)
- Google and email sign-in (`src/lib/auth.ts`).
- SAT engine rules: test assembly, scoring, grading (`src/lib/mock`, `src/lib/practice`, `src/lib/questions`, `src/lib/scoreEstimate.ts`, `src/lib/srs`, `src/lib/taxonomy.ts`). The test screen gets written fresh.
- Admissions logic (`src/lib/admissions`, `src/server/admissions`).

## Stack (proposed, confirm in the plan)
Next.js (App Router) + React 19, Tailwind CSS v4, shadcn/ui on Radix, Motion, Lucide, Postgres via Prisma, Vercel.

## References
`research/references/`: LumiSource, 1609plus and Collegize screenshots with notes. More coming from Daler.
