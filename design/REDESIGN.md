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
