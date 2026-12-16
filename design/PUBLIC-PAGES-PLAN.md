# Layout master plan: public pages and the app (Dec 15)

Daler, Dec 15: the public pages look crowded and sloppy (grey initials as
"logos", notes repeated on every page, lone cards, too much small grey text).
Fix by learning structure from the top sites he shared (LumiSource landing,
app, tracker; 1609plus). Keep the Quiet kit (tokens.css, PR 46/54): graphite
ink, one tangerine for Cal, Geist, hairlines, 12/20px radii. Learn the
structure, hierarchy and spacing; copy no text, branding or claims, and add
no testimonials, user counts or admission results.

## What the references do that we don't
1. One message per screen: centred hero, one headline, one line, one primary
   button, one quiet link. No third button, no source footnote under it.
2. A full-width ribbon of real college marks right after the hero, on its own
   tinted band. Crest + name, evenly spaced, slowly moving.
3. Product cards whose top half is a mini UI on a soft panel; text is one
   title and one short line.
4. One section per job (list, deadlines, SAT, essays), each a soft panel with
   a heading, two lines and one real-looking UI, alternating sides on laptop.
5. Legal and source notes live once, in the footer.
6. Grids are always full: 3 or 2 across, never 3 + 1 orphan.

## What the guides say (and what we take)
- Refactoring UI: one primary element per view; hierarchy by weight and
  colour before size; tertiary text smallest and lightest; 8px rhythm;
  generous space first, related things close, unrelated far apart.
- Apple HIG, Layout: most important content top and leading; align to scan;
  group with space and containers; progressive disclosure for the rest.
- NN/g, dashboards: one page, glanceable summary, linear bars over gauges,
  shape and grouping first, colour only as a second cue.
- NN/g and Carbon, empty states: never blank; say what will appear here and
  how to fill it; one action; the empty state replaces the table (no
  headers); decorative art gets empty alt text; no jokes.
- UX Planet, 250 SaaS landing pages: one main button in the hero, benefits
  right under the hero, a real logo strip (never invented proof), one
  visual style, a footer that carries navigation and the last call to action.
- 1609plus app (Daler's screenshots): grouped sidebar; big page title with
  one short line and one primary action top right; list rows with real
  crest, tier word, one-line reason, Add; a Reach/Match/Safety count strip;
  college page with a four-stat header (fit, admit rate, SAT middle 50%,
  cost), pill tabs and plain label/value rows with "Not verified" in grey.

## Spacing system (Daler: "learn how to space")
Sources: Refactoring UI (start with too much space, then remove; related
things close, unrelated far apart), Laws of UX (proximity, common region),
the 8pt grid. Every gap is one of these steps, nothing in between:
4, 8, 12, 16, 24, 32, 48, 64, 96.
- Inside a component (label to value, icon to text): 4 to 8.
- Rows in a list: 16 above and below, 12 between crest and text, rows at
  least 56 tall.
- Card padding: 24 on laptop, 20 on phone. Gap between cards: 16.
- Section heading to its content: 48. Kicker to heading: 12. Heading to
  lede: 16. Lede to buttons: 32.
- Between page sections: 96 on laptop, 64 on phone. Hero top: 96 / 64.
- App pages: title to first card 32, between cards 24.
- Line length: body copy at most 65 characters, ledes 52, centred headings
  about 20 words wide.
- Alignment: one left edge per column; numbers right-aligned and tabular;
  icons centred on the text's cap height.

## Where Cal and the logos go
Cal, once per page at most, never floating on his own:
- Landing: peeks over the top edge of the hero list card (CalPeek) and sits
  in the dark closing band.
- SAT prep: peeks over the SAT player preview in the hero.
- Tools: peeks over the result card (SAT target, GPA, English, essay grader).
- App: the Ask Cal button and the Home greeting card. Empty screens use the
  illustration set from PR 68, not Cal.
College logos (CollegeLogo, real files only):
- Landing: ribbon of crests and short names right under the hero; crests on
  every preview row.
- Explore, college list, tools: crest left of every college name (32 to 40).
- College page: large crest beside the name in the header (56).
- Never initials as decoration; a college without a file is left out of the
  ribbon.
Test and platform logos (OrgLogo, PR 68; essay platforms, PR 66):
- College Board / Bluebook beside score import; TOEFL, IELTS, Duolingo on the
  English converter; Common App and UC on essays.
- Their "not affiliated" notes fold into the one footer line where a footer
  shows; inside the app they stay as one short line.

## Rules for every public page
- Header: logo, Colleges, SAT prep, Free tools (menu of all six), Sign in,
  Start free. Same on every public page.
- Footer: one legal paragraph (SAT trademark, college names and logos belong
  to their colleges, fit is not a chance of admission, copyright). Remove the
  same notes from page bodies.
- Page head: kicker, H1, one lede line, at most one action. No heavy rule
  under it on tool pages; content starts on a tinted canvas.
- College marks: `CollegeLogo` everywhere a college is named in a list (the
  1,520-logo set from the "Real university logos" work); a ribbon shows only
  colleges that have a real file, never initials as decoration.
- Copy: cut filler adjectives and internal terms ("Applicant Local", "45-second
  matching", "dynamically"). One idea per line.

## Pages
- Landing: hero (centred) → product preview card with Cal peeking over it →
  logo ribbon band → "Everything in one place" 3 product cards (Colleges and
  aid, SAT prep, Essays) → 4 alternating feature panels (list, deadlines,
  SAT, essays) → free tools 3×2 grid → closing CTA. Remove "Why Caliber
  exists", the 4 pillar cards and all "Sample" badges (one quiet "Example"
  caption on the hero card).
- /sat-prep: two-column hero with the SAT player preview, 3-step "how it
  works", 3 feature cards with mini UIs, free-check CTA band. No disclaimer
  card.
- /colleges/explore: default order puts colleges with verified aid and SAT
  data first (then size), so the table no longer opens on obscure A-names;
  logos in rows; sources line kept short; no repeated disclaimer.
- Tools (SAT target, GPA, English, round checker, essay grader, free SAT
  check): shared tool header; inputs card + sticky result card; SAT target's
  college picker shows a search result list (with logos) only while typing,
  not eight A-named chips; GPA context list gets logos; no inline legal notes.

## The signed-in app (second PR)
- Page frame: title 32px + one line, one primary action top right, content
  in cards with 24px gaps; no stacked notes under the title.
- Home: greeting + date; next step card; Reach/Match/Safety strip;
  upcoming deadlines; SAT and essays tiles in a balanced 2-column grid.
- College list: suggested colleges as rows (crest, tier word, one-line
  reason, Add); count strip; the list grouped by tier.
- College page: crest + name + place, four-stat header grid, pill tabs, two
  column fact rows, "Not verified" in grey, sources folded into one
  disclosure at the bottom.
- Empty states keep the shared EmptyState (its art belongs to the
  illustrations work); layout only here.

## Tools and assets used
Tailwind v4 + the kit's shadcn/Radix components (Card, Badge, Chip, Button,
DropdownMenu from radix-ui), Phosphor icons through `ui/icons`, Motion for the
ribbon and section reveals (reduced-motion safe), college logos from
Wikimedia Commons via `src/lib/college-logos.ts`, Cal and CalPeek from the kit.

## Sources read
- https://cdn.jsdelivr.net/npm/claude-code-skills@0.5.0/data/skills/ux-ui-design-system/references/refactoring-ui.md
- https://developer.apple.com/design/human-interface-guidelines/layout
- https://www.nngroup.com/articles/dashboards-preattentive/
- https://www.nngroup.com/articles/empty-state-interface-design/
- https://carbondesignsystem.com/patterns/empty-states-pattern/
- https://uxplanet.org/i-reviewed-250-saas-landing-pages-avoid-these-10-common-design-mistakes-a1a8499e6ee8
- Daler's screenshots of lumisource.io (landing, app, tracker) and 1609plus.com (app)

## Checks
Laptop 1440 and phone 390 screenshots of each page on the Vercel preview,
compared with the references; at least two fix rounds. Page tests updated
and green.
