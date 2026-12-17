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

---

# Round 3 (Dec 17): showcase, wording, colour, full exam

Daler, Dec 17: our pages look cheap; random text, weak wording, odd structure,
no showcase. Then: drop the SAT planner bits (a proper planner comes later for
Pro), no long lists, rewrite the essay grader and every UI and error message,
fix the colours, and make the SAT mock a full exam in a Bluebook-style window.

References studied (his 20 screenshots, Dec 17): LumiSource landing (laptop and
phone), its signed-in Essays page; 1609plus landing, its Academics page;
OnePrep vocabulary; and our own landing, SAT prep and five tool pages.

## What the references do, page by page

- **Hero = the product.** LumiSource puts a working essay review form in the
  hero; 1609plus shows a profile score card. The first screen proves the
  product, it doesn't describe it.
- **One promise, short.** "Your edge for getting into your dream college."
  One line under it, one button.
- **Ribbon + one proof line.** Big, well-known marks in one style, then one
  sentence of proof. (We keep ours to facts we can stand behind.)
- **Overview row.** Three product cards, each a title, a 3-word line, a rich
  mock on a tinted canvas and one link.
- **One block per product area.** Kicker, headline, one line, a button, then
  2 to 4 wide panels. Each panel: a plain verb headline ("Review your essays",
  "Manage your college list"), one line, one large mock, one link at the
  bottom right. Panels sit on light tints (blue, peach, mint), not grey.
- **Colour that means something.** Bars are coloured by state (green high,
  blue mid, amber low), a single accent blue for buttons and links.
- **Copy.** Short, confident verbs. No hedging sentences, no fine print on
  the page body; legal text lives in the footer.
- **App pages.** A stat strip on top (GPA, SAT, English…), then cards with a
  title and rows; empty states with one action.

## Colour (replaces the all-grey look)

Graphite ink stays for text and the main button; tangerine stays Cal's and the
logo's. New, from Radix Colors light steps, for product areas and data only:

| Token | Value | Use |
|---|---|---|
| `--sky` / `--sky-bg` / `--sky-line` / `--sky-text` | #3e63dd / #f0f4ff / #c6d4f9 / #2f4eb8 | SAT area, links in mocks, mid-range bars |
| `--mint-bg` / `--mint-line` | #eaf8ef / #b6e5c6 | Essays area; high bars use `--ok` |
| `--peach-bg` / `--peach-line` | #fff3ea / #fdd5b6 | Colleges area |
| `--amber-bar` | #e8a317 | low bars |

Panels: tint background + a 1px line of the same hue. White cards inside
them keep the hairline and `--sh-md`. Never more than one tint per section.

## Landing, top to bottom

1. **Hero.** Pill "For students applying from outside the US". H1 "Get into
   the right US college." Lede: "Build your college list, see what each
   college would cost you after aid, and raise your SAT." Buttons: Start free,
   Explore colleges. Then the **showcase**: a wide app window (max 1040px)
   with a sidebar (laptop) and "My colleges": a stat strip (colleges, next
   deadline, lowest cost after aid) and 4 rows with real crests (Amherst,
   Williams, Grinnell, Purdue): fit tag, aid policy, cost a year, deadline.
   Two floating cards on laptop: "Essay review 82/100" and "SAT goal". Cal
   peeks over the window. The window header says "Example".
2. **Ribbon** (crests, PR 76) + "Aid rules, SAT ranges and deadlines for
   1,500+ US colleges, from each college's own pages."
3. **Overview**: "Everything for your application." College list and aid /
   SAT prep / Essays, each on its own tint with a richer mock (SAT: score
   trend bars).
4. **Colleges block** (peach): "Build a list you can get into and afford."
   Panels: "See which colleges fund international students", "Know what a
   year really costs", "Every deadline in your time zone".
5. **SAT block** (sky): "Raise your SAT, skill by skill." Button: Take the
   free SAT check. Mocks: Current to goal score card, and skill bars.
6. **Essays block** (mint): "Essays that sound like you." Mock: essay review
   with four coloured part bars and one question to answer; supplements
   tracker.
7. **Free tools** grid, then the dark closing band.

## SAT prep page

Keep the hero (player + score). "How it works" becomes three cards each with
a mini mock (check → score range, practise → skill bars, colleges → aim
scores). "Everything test day has" becomes three tinted cards with mini mocks
(module timer, mistake review days, calculator and reference sheet).

## Free tools: one frame for all six

- **ToolHero**: pill "Free tool · No sign-in", H1, one line, then 3 facts as
  chips (for example "24 questions · About 25 minutes · All 8 skills").
- **Two columns on laptop**: inputs left, the result right and sticky. On
  phone the result comes straight after the inputs.
- **Result card first in weight**: the big number, one line on what it means,
  one button. At most one caption line; no info boxes.
- **No long lists**: three rows at most, then a link ("See all in Explore").
- **No planner**: SAT target loses weeks, hours a week and questions a day.
  It shows the score each college asks for, and the one score that covers
  them all.
- Per tool: SAT check intro gets an example result beside the start card;
  GPA shows 3 colleges near your GPA; essay grader shows a clean empty state
  (the six parts and their points, one line to paste a draft) instead of the
  same tip six times; round checker keeps its plan and result side by side.

## Wording rules (every page, every error)

- Verb first, specific: "Check your score", "Add a college", "Save my result".
- Say the fact, not the hedge. One disclaimer per page, in one short line.
- Numbers in full words a student uses: "23 questions a day", never "23 q's".
- Errors say what happened and what to do: "That score isn't on the SAT
  scale. Enter a number from 400 to 1600."
- No internal words: "benchmark", "normalized", "impact", "fit transitions".

## SAT mock: full exam (second PR, signed-in app)

After Bluebook's layout, our own look:
- Takes the whole window: no app sidebar or tabs while a test runs.
- **Top bar**: section and module on the left; the timer in the middle with
  Hide; Annotate-style tools on the right (calculator and reference sheet on
  Math, Mark for review on every question).
- **Body**: Reading and Writing as two panes (passage left, question right)
  with a draggable divider; Math as one column.
- **Bottom bar**: student name, "Question 4 of 27" opening the navigator,
  Back and Next.
- **Flow**: directions screen → Module 1 → review screen (answered,
  unanswered, marked) → Module 2 → 10-minute break between sections with a
  countdown → Math modules → "You're done" → score report.
- Real timings: R&W 2 × 32 min, 27 questions each; Math 2 × 35 min, 22
  questions each.

## Checks for this round

Laptop 1440 and phone 500 screenshots of the landing, SAT prep and all six
tools on production after each merge; two rounds at least.

## Round 4 (Dec 17, evening)

- **SAT target tool retired.** Page, component, maths and tests removed;
  /tools/sat-target redirects to /sat-prep. SAT prep step 3 is now "Take full
  tests" (FullTestPreview) instead of per-college targets.
- **Cal sits, not peeks.** New CalSeat (src/components/ui/cal-seat.tsx): the
  whole of Cal rests on a card's top edge with a contact shadow and his hands
  on the ledge; drops in once, eyes follow the pointer, a tap makes him hop.
  Used on the hero app window (top left), the closing CTA (centre of the dark
  panel), SAT prep's player card and the GPA result. CalPeek stays for sign-in.
- **Hands in Cal's tangerine.** CalHand's gradient was cyan (#5AD2EC to
  #16A9CF); now #FF9A4D to #EE6A0E, the lower half of his ball.
- **Essay grader prompt picker.** Visible "Prompt · Optional" label, a
  segmented control (Common App, Coalition, UC, ApplyTexas, Colleges) that
  starts on Common App so the list holds one platform's prompts, and the
  picked prompt shown with its logo; the logo note shows only with a logo.
- **Free tools grid.** Five tools: the free SAT check leads as a tall card
  beside a 2 x 2 of the rest.
- **Wording.** Shorter ledes and errors; no repeated facts between a hero
  and the page below it.
