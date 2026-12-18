# Design rules (Dec 18, 2026, round 2)

Daler's brief: Apple-level, concise, purposeful, not plain. No filler, no bluff.
These rules apply to every page. If a change breaks one, say why in the PR.

## Colour: four signals, one meaning each
| Colour | Token | Means | Used for |
| --- | --- | --- | --- |
| Green | `--ok-dot`, `bg-ok-bg`, `bg-mint-bg` | good for you | safety, aid "Yes", grant, done, skill 75%+ |
| Yellow | `--warn-dot`, `bg-warn-bg`, `bg-sun-bg` | in between or soon | match, due within 14 days, skill 50-74% |
| Red | `--bad-dot`, `bg-bad-bg` | hard or urgent | reach, due within 3 days or late, skill under 50% |
| Blue | `--sky`, `bg-sky-bg` | you and your progress | your score and goal, your share, next step, SAT and essay areas |

- Repeat a colour only where its meaning repeats. Never colour for decoration alone.
- Landing sections take the tint of their meaning: aid green, deadlines yellow,
  SAT and essays blue. Icon tiles use the same tint.
- `bandTone(pct)` and `MeterBar tone="band"` give the skill colours.
- Tangerine stays Cal's and the logo's.

## Motion (src/components/landing/motion-bits.tsx, reveal.tsx)
- One easing (expo out), long soft durations, nothing bounces.
- Hero lines rise out of a blur; the product window tilts in 3D and straightens
  as you scroll; sections and rows rise in one after another; bars fill and
  numbers count up when seen.
- Everything respects reduced motion (MotionConfig `reducedMotion="user"`).

## Logos
- Logos stay and are large. A wordmark logo (Common App, College Board, IELTS,
  TOEFL, Duolingo) stands alone; its name goes to screen readers only.
- College crests sit beside the college name in lists (a crest alone is not
  recognisable). The landing ribbon shows crests alone.
- Each landing mock uses different colleges, so none repeats on the page.

## Copy
- Short labels, no obvious lines ("Parts", not "Hide the six parts").
- No "e.g." or "For example" placeholders, no range hints, no "Example" tags.
- No repeated affiliation notes on pages; the footer carries one.
- SAT® on the first mention in a page's main copy.

## Cal
- Cal lives in the app where he talks (onboarding, Cal chat). No small Cal
  perched on cards on public pages.

## Checks before merge
- Screenshot laptop (1440) and phone (390) for every page touched, after
  scrolling so reveals have run; `scrollWidth` must equal the viewport.
- `pnpm typecheck`, `pnpm lint`, `pnpm test`, and e2e.

## Round 3 (Dec 18)

- One colour per area, never two areas on one colour: green colleges and money, yellow time, blue SAT and you, violet essays (`--violet`, `--violet-bg`, `--violet-text`), red only for hard or urgent.
- No blurred colour blobs or blended gradients anywhere. Stages are flat tints; the closing card is solid ink.
- Essays use one scale: the total out of 100 with a band name (Exceptional 85+, Strong 70+, Solid 55+, Developing 40+, Needs work), modelled on published essay graders. Part bars are all violet; length carries the score.
- Application platforms show their logos, not names (essay grader prompt picker).
- Tools: one list in `src/lib/free-tools.ts` for the header Tools menu, the landing and the footer. Each tool has one Phosphor duotone icon on its area's tile; every line is one short phrase of about the same length.
- Calls to action in spotlights are real secondary buttons with an arrow, not text links.
- Do not repeat a word inside one block (the SAT block says SAT® once, in the overline).
- Section headings rise word by word out of masks as they scroll in (`WordReveal`).

## Round 4 (Dec 18)

- No two neighbours share a colour: each tool has its own (SAT blue, GPA green, English pink `--pink`, rounds yellow, essays violet); mocks avoid two equal bands or two Reach rows side by side.
- Tool icons say what the tool works on: a bubble answer sheet for the SAT check, an "EN" speech mark for English tests.
- Status chips follow Lumisource: white, hairline border, one coloured dot, a short label.
- Essay grader: the chosen application as one large card with its logo; tap to switch. "Supplements" is plain text, no icon.
- Copy: assume the reader knows the obvious. Labels, numbers and actions only.
- Text reveal is scroll-linked: each word rises out of its mask as the line moves up the screen, and reverses when scrolling back.

## Icon system (Dec 18, round 6)

- 12 core tool icons are inline SVG in `src/components/icons/CaliberIcons.tsx`: bulk duotone, no outlines, three colours (ink #181614, stone #E3DDD3, orange #EA580C). Never use the reference sheet image itself.
- They sit in one `ToolIcon` tile: warm stone #F2EFE9, and #FFF1E8 with orange on hover or active. Per-tool rainbow tiles are gone; area colours stay on chips, bars and text only.
- Every other icon is Solar Bold Duotone via `@iconify/react`, copied into `solar-data.ts` by `scripts/solar-icons.mjs` (no runtime fetch). Phosphor is removed.
- No hover zoom on tiles or cards.

## Round 7 (Dec 18): icons from the sheet, pickers

- The 12 core icons are now traced from Daler's sheet (scripts/trace-icons.py: one vector path per colour), so they match it shape for shape.
- ToolIcon tile is white with a warm hairline (#E6E0D6), not stone: a stone tile hid the stone parts of each icon. Hover/active: #FFF1E8 with an orange hairline.
- Icons sit in the same row as their label (spotlight label, part card title, tool rows). Never an icon alone on its own row.
- Close, menu, chevrons, plus and tick are plain bold rounded strokes; "Yes" checks are a solid disc with a white tick. Solar's duotone versions read as broken at small sizes.
- Choices with several fixed options use one dropdown (PickMenu): chosen value large, tap to switch. GPA scale (IB, A-level, 100%, 4.0, 5.0) sits beside the grade input with its unit; English test and essay application use the same menu.
