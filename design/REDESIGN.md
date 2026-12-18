# Redesign rules (Dec 18, 2026)

Daler's brief: Apple-level, concise, purposeful. No filler, no bluff. These rules
apply to every page. If a change breaks one, it needs a reason in the PR.

## Layout
- One neutral stage. Sections sit on white or `bg-subtle`. No tinted panels
  (peach, sky, mint) and no more than one product mock per section.
- Text and picture side by side (`Spotlight` on the landing page), alternating
  sides. Copy column first on phone.
- App pages: one main column plus a narrow side column (`2fr / 1fr`). Never a
  bento of equal tiles that repeat the same ask.
- Lists are rows in one card with hairline dividers, not a grid of cards.
- Grids that hold inputs or scroll strips use `grid-cols-[minmax(0,1fr)]` on
  phone so nothing pushes the page wider than the screen.

## Colour
- Ink for data: bars, meters, charts, selected states, the next date.
- Green, red and amber are for status only (right/wrong answer, done, overdue).
  Never decoration, never a check icon on a marketing fact.
- Cal (orange) appears once per page at most.

## Copy
- Headings are short claims, no eyebrow-plus-heading-plus-lede stacks repeated
  down the page.
- No "Example" tags, no "For example ..." or "e.g." placeholders, no range hints
  ("From 0 to 9"). Show a hint only when input is invalid.
- No trust claims we cannot prove and no "Free tool · No sign-in" badges.
- Admit rates are always percents.

## Logos
- No logo next to the same name (colleges, Common App, College Board, IELTS,
  TOEFL, Duolingo). The name in text is enough. No crest strips.
- The college page header is the only place a college logo may appear.

## Checks before merge
- Screenshot laptop (1440) and phone (390) for every page touched;
  `scrollWidth` must equal the viewport.
- `pnpm typecheck`, `pnpm lint`, `pnpm test`, and the e2e specs for touched pages.
