# Caliber • My List handoff for a separate Codex

Take ownership of **My List only** at `/colleges/list`. Daler asked the current designer to stay exclusively on college detail. You own a separate branch and a separate review. This is a handoff, not an approval to merge.

## Start from Claude’s source

Repository [idahler07-dev/Caliber](https://github.com/idahler07-dev/Caliber). Use this exact commit so your PR won’t include the college detail work. From an existing clone run the following in a shell.

```sh
git fetch origin claude-b/colleges
git worktree add -b codex/my-list-polish ../caliber-my-list 5dc1fb521d6e7f005d76b2ef1354f9a5cdb29da4
cd ../caliber-my-list
git status -sb
```

If that worktree already exists, inspect its branch and resume it. Preserve local edits. Read AGENTS.md, then design/v3/HANDOFF.md, RULES.md and PLAN-v3.md in that order. Read design/v3/spec/05-colleges.md §2, references/INDEX.md #114, references/MOTION.md, work-orders/00-START.md and work-orders/06-COLLEGES.md. Inspect the 1609 suggested list, motion clips and LumiSource tracker referenced there before drawing.

Start at src/app/(app)/colleges/list/page.tsx and src/components/colleges/my-list-view.tsx. Inspect college-tiles.tsx and sat-range.tsx for geometry. Mark and satScale are shared with college detail. Keep shared interfaces and rendering intact. Scope styles locally. Leave global tokens, navigation, Cal, the college detail route and all other pages alone.

## Daler’s direction

Daler rejected the reinterpretation in PR #202. Use Claude’s original design at the pinned commit. Preserve the colored fit tiles, real school identities, restrained depth and clear grouping. The [college detail review](https://github.com/idahler07-dev/Caliber/tree/codex/college-page-review/design/review/college-page) provides a companion reference, still awaiting approval.

- Aim for Apple-like clarity and Duolingo’s subtle tactile depth. Strong Instrument Sans headings, Geist body copy, charcoal ink, warm whites and decisive tangerine accents. Use neutral bevels and soft shadows sparingly. Avoid muddy browns, washed-out colors, glows and glossy 3D.
- Make each visual earn its place. A real school mark identifies the college. A SAT range plot explains a comparison. Skip emoji-like icons, tiny boxed drawings, dotted sheets, arbitrary geometry and repeated landscape art. At small sizes favor bold, legible silhouettes. Preserve Cal exactly and the existing clock and growth motion elsewhere.
- Use short, literal language. Separate college admission rate from personal fit. Reach, Match and Safety are estimates. Never guarantee admission or affordability. Label price basis and time period. Respect unknown values, zero values and test-blind policies.
- Motion should clarify a change once. Respect reduced motion, keyboard navigation, focus and touch. Avoid layout jumps.

## Critique and verification

Use one independent critic to compare actual renders before and after each round. Ask which concrete elements look cheap, unclear or crowded, what task suffers, and what precise change would fix it. Keep your own design judgment. The previous critic found overlarge badges, muddy borders, misleading price language, a lost application destination and hidden tabs on detail. Check for equivalent problems on My List.

1. Capture the untouched version with demo data. Inspect empty, single-school, mixed-fit, missing-data and long-list states. Check 320, 390, 768, 1024 and 1440 px.
2. Inspect the fixed table columns near the desktop breakpoint and the truncated school name and price on mobile. Check logo size, line breaks, SAT axis honesty, unknown scores and the spacing between the date and round control. Treat these as leads to test.
3. Exercise Add, Edit, remove and undo where available, round selection, deadline conflicts, compare selection up to four, clear, cancel and return from a school. Ensure no sticky element covers the last row. Test touch, keyboard and reduced motion. Keep data writes in a disposable local demo account.
4. Check text contrast, target sizes, accessible names and visible focus in all states. Run typecheck, ESLint for changed files, Vitest, the contrast script and relevant browser tests. Record what actually passed and anything untested.
5. Push your own branch only. Include the design rationale, remaining issues, screenshots at 390 and 1440, and a before/after gallery with a Previous button. Give Daler previews before merging. Never push main, Claude’s branch or codex/college-page-review. No production deployment.
