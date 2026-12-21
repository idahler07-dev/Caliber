# Polish round 8: colour, contrast, muddy, empty and crowded spots (Dec 21, 2026)

Daler's ask: a deep check of colours and contrast, where pages look plain or muddy,
and where they are empty or crowded, then improve each page from a plan.
The palette stays (Graphite + Tangerine, RULES.md). Landing, Cal and Home stay as
approved; only shared parts they use changed, with no visible change to them.

## How it was checked
- Every text and surface pair in src/app/tokens.css measured with the WCAG formula.
- Live pages at 1440 wide: SAT overview, Essays, Money, My list, Applications,
  a college page, Explore, the tools, sign-in, Home.
- Compared with OnePrep (Daler's reference), Linear and Stripe: one icon tile style
  next to every title, data bars in one brand colour, logos on every college row.

## What the numbers say
| Pair | Ratio | Verdict |
|---|---|---|
| ink-2 on paper | 8.67 | good |
| ink-muted on paper | 5.27 | good |
| ink-muted on stone (surface-2) | 4.92 | good |
| brand-deep on white | 5.18 | good |
| ink-faint on white | 2.70 | fails as text |
| warn yellow on white | 1.7 | fails as text |
| paper vs white card | 1.05 | cards barely separate |
| stone tile vs white | 1.07 | stone chips melt into cards |

Text contrast is fine almost everywhere. Two places used failing colours as text:
skill scores between 50 and 74 percent (yellow text) and "Not verified" in Explore
(faint grey). The muddy look comes from surfaces, not text: grey glyphs on stone tiles
on white cards, stone bars for data, and grey heading icons, all within 1.07 of each other.

## Causes and fixes, shared
1. Muddy icon tiles. Card titles, college page tiles, "More ways", empty states and
   notices put a grey glyph on a stone tile. Now one IconChip everywhere: white with a
   hairline and soft shadow, ink glyph, accent part in tangerine, like the ToolIcon tiles
   on the landing and Home. (components/ui/icon-chip.tsx)
2. Plain section titles. Old pages used a bare 15px title; Home uses an icon tile and an
   18px grey title. That heading is now one shared SectionHead and used on SAT overview,
   Essays and Applications. (components/ui/section-head.tsx)
3. Failing text colours: yellow band text now uses warn-ink (5.5:1); "Not verified" in
   Explore uses ink-muted (5.3:1).
4. Data in stone: progress bars toward a goal use tangerine, as on the landing.
5. Double borders: empty states had a border plus a ring. Now one border, 16px radius
   like every other card.

## Page by page
- SAT overview: skill bars were 96px and red for anything under 50%, so a new student saw
  a wall of red. Bars are 160px and tangerine, the percent is ink. The Today card was half
  empty; it now shows today's questions as a bar. Skills gets the shared heading with a
  Progress link.
- My list: the balance bar was black, grey and stone while each row's tag used red, yellow
  and green dots. The bar and legend now use the same three colours as the tags.
- College page: "What families pay" showed aid in muddy stone beside a black "You". Aid is
  now light tangerine with dark orange text. Every tile title gets the icon chip.
- Money and aid: the table was the only list of colleges without crests. Each row now has
  the college's crest, on laptop and phone.
- Essays: the three section titles use the shared heading; the empty state loses its
  double border and gets the icon chip.
- Applications: "Start an application" uses the shared heading.
- Explore: "Not verified" readable (contrast fix above).

## Not changed on purpose
- Palette values, page layouts and copy.
- Landing and Home look: Home now imports the shared heading it already had.
- Red, yellow and green stay for answer states and Reach/Match/Safety, as RULES.md says.

## Tools used
Existing Caliber glyph set and ToolIcon tiles, shadcn-style components, Tailwind tokens,
a WCAG contrast script (Python) for the numbers above.
