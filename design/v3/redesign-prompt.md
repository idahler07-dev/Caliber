# Caliber redesign brief (for a design + front-end AI with no prior context)

> Superseded by the pixel-level spec in `spec/` (start with `spec/00-README.md`). Keep this file as the short overview; where they differ, `spec/` wins.

You are a senior product designer and front-end engineer. Redesign the visual layer of **Caliber**, a live web app, to the standard of the best admissions and test-prep products on the market today (OnePrep, LumiSource, 1609plus, Collegize), with its own identity. You change how it looks, reads, moves and is laid out. You do **not** change business logic, data models, API routes, auth, or what a feature does.

Work on both **desktop (1440 px and 1280 px)** and **phone (390 px)**. Each must be designed for its own size, not just squeezed: different layouts, tap targets, navigation and type sizes where that serves the user.

---

## 1. Product and users

- Caliber is a US college admissions platform for **international students** (global, English only). SAT prep is one section of it, not the whole product.
- Main areas: Home, Colleges (explore, list, compare, college page), Applications, Deadlines, Money & aid, Essays, Cal (AI counsellor chat), Profile, SAT (overview, question bank practice, full mock tests, review, progress, vocab), free tools (score check, essay grader, GPA converter, English test converter, round checker), Plan (pricing), Sign-in, Onboarding, Terms, Privacy.
- Users are 15 to 18, ambitious, on phones most of the day, on laptops for practice tests. They compare us with OnePrep and Bluebook. They must feel: calm, in control, "this is serious and premium".
- Never theme the product around any one country or city. No hardcoded time zones, cities or local examples (remove "Tashkent", "UZT", bazaar examples). Use the user's own time zone from the browser.

## 2. Stack (do not change)

Next.js 15 (App Router), React 19, Tailwind CSS 4, shadcn/ui on Radix, Motion (motion/react) for animation, Lucide icons available, Prisma + Postgres, next-auth, Vercel. Design tokens live in `src/app/tokens.css`. Landing components are in `src/components/landing/`, SAT player in `src/components/sat/`.

## 3. Hard rules from the owner

1. **No AI-blue or purple, no neon, no glow, no gradients that shine.** No Duolingo-style childish states (no bouncing green buttons, no confetti, no cartoon checkmarks).
2. **Graphite base** (black, white, warm greys). **Tangerine** `#FF7A1A` (strong `#EE6A0E`) is the brand colour: logo, Cal the mascot, and the single primary accent. macOS window colours are allowed for status where it fits: red `#FF5F57`, yellow `#FEBC2E`, green `#28C840` (use darker text versions below).
3. Keep the **Geist** sans font. Remove Source Serif 4 everywhere except inside SAT passages (passages may use a book serif, like Bluebook).
4. Apple / Stripe / Linear level of finish. Proper charts. Icons yes, but not generic stock-looking ones and never emoji.
5. **Clean, concise, uncrowded.** Fewer words, no disclaimers in the UI, no "Beta", "Coming soon", "not switched on yet", "Sample figures" labels. One idea per section.
6. **No strikethrough anywhere** (`line-through` currently in deadlines-view, applications-view, question-player, sat/parts, bluebook-showcase, bluebook.css). Done = muted text + small filled check. Eliminated answer choice = dimmed to 35% with a small "×" badge; never a line through words.
7. Not "too techy": warm, human, editorial calm. Not a developer dashboard.

## 4. Design system

### 4.1 Colour (replace current tokens)

Brand note: the owner may switch the brand colour from Tangerine to "Ivy" (#1E4D3A brand, #C8A24A brass accent for wins, paper #FAF8F3), because Collegize already owns orange + an orange mascot in this niche. Build every brand use on `--brand`, `--brand-ink`, `--brand-tint` only, so the swap is one edit. Never hard-code the orange.


Base (light mode):
| Token | Hex | Use |
|---|---|---|
| `--bg` | `#FAFAF8` | page (warm paper, not pure white) |
| `--surface` | `#FFFFFF` | cards |
| `--surface-2` | `#F4F3F0` | inset panels, table header, inputs |
| `--line` | `#E8E6E1` | hairlines 1 px |
| `--line-strong` | `#D6D3CC` | input borders, dividers that must be seen |
| `--ink` | `#111111` | headings, primary text, primary buttons |
| `--ink-2` | `#4A4843` | body text |
| `--ink-3` | `#8A877F` | meta, captions |
| `--brand` | `#FF7A1A` | logo, Cal, one accent per screen |
| `--brand-ink` | `#C2530A` | brand text on light bg (AA) |
| `--brand-tint` | `#FFF1E6` | brand tinted panel |

Status (text-safe versions of the macOS colours):
| Token | Fill | Text | Tint bg |
|---|---|---|---|
| success | `#28C840` | `#16803A` | `#E9F8EC` |
| warning | `#FEBC2E` | `#A86A00` | `#FFF6DF` |
| danger | `#FF5F57` | `#C9302A` | `#FFECEA` |

Feature tints (for preview panels and section bands, the thing that makes LumiSource feel alive; use one per panel, never mixed inside one card): peach `#FFF1E6`, sand `#F6F0E4`, sage `#EEF3EC`, stone `#F1F1EE`, graphite band `#111113` (dark sections, white text).

Data viz palette (charts only, in this order): ink `#111111`, tangerine `#FF7A1A`, sage `#5E8B6B`, sand `#C9A66B`, slate `#7A8794`. Accuracy bars: one hue (ink) with value labels, never rainbow. A skill at 0% shows an empty track and "Not started" in `--ink-3`, never red.

Rules: one tangerine element per viewport (primary CTA or Cal or one highlighted number). Status colours only for real status (admitted, overdue, correct/incorrect after checking). Fit chips (Reach/Target/Likely) are neutral outline chips until the user's fit is actually scored; after scoring: Reach = `--ink`, Target = sage text, Likely = success text. Never show a fit chip when fit is not scored.

Dark mode: provide it with `#0E0E10` bg, `#17171A` surface, `#26262B` line, text `#F2F1EE`/`#A9A7A1`, same tangerine.

### 4.2 Type (Geist)

| Role | Desktop | Phone | Weight / tracking |
|---|---|---|---|
| Display (landing hero) | 64/68 | 40/44 | 600, -0.03em |
| H1 page title | 32/38 | 26/32 | 600, -0.02em |
| H2 section | 40/46 landing, 22/28 app | 28/34 landing, 20/26 app | 600, -0.02em |
| H3 card title | 17/24 | 16/22 | 600 |
| Body | 15/24 | 15/22 | 400 |
| Small / meta | 13/18 | 13/18 | 400, `--ink-3` |
| Overline | 12/16 | 12/16 | 500, +0.04em, sentence case (no ALL CAPS) |
| Big number | 44/48 tabular | 36/40 | 600, tabular-nums |

Max line length 64 ch for body. Numbers always `tabular-nums`.

### 4.3 Spacing, grid, radius, shadow

- 4 px base. Allowed steps: 4, 8, 12, 16, 20, 24, 32, 40, 48, 64, 96, 128.
- Landing: container 1200 px, 12 columns, 24 px gutter. Section vertical padding 128 px desktop, 80 px phone. Heading block to content: 48 px. Between cards in a grid: 24 px desktop, 16 px phone. Side padding phone: 20 px.
- App: sidebar 232 px desktop; content max 1120 px, padding 40 px desktop / 20 px phone. Page title block to content 32 px. Card padding 24 px desktop / 20 px phone. Table row 52 px desktop / list row 64 px phone. Minimum tap target 44 px.
- Radius: 8 inputs/chips, 12 cards, 16 large panels, 24 landing preview frames, full for avatars only.
- Shadow: cards have no shadow, only 1 px `--line`. Floating things (menus, sheets, preview frames on landing) use `0 1px 2px rgba(17,17,17,.04), 0 8px 24px rgba(17,17,17,.06)`.
- **No boxes inside boxes inside boxes.** Max nesting: page > card > rows. Use dividers, not nested cards.

### 4.4 Icons

- One family only: Caliber's own glyph set (`src/components/icons/glyphs.ts`, imported only via `src/components/ui/icons.tsx`), redrawn at **1.5 px stroke** on a 24 grid, 20 px in navigation, 16 px inline. Delete duplicates (CheckCircle/CircleCheck, AlertCircle/CircleAlert, two Trash). Give each glyph one accent part that fills with `--brand` when active, so the set stops reading as stock Lucide. Colour `--ink-2`, active `--ink`.
- Do **not** put an icon on every card or stat. Icons are for navigation, actions and tools. Stats get no icon (remove the funnel on Admit rate etc.).
- Feature icons on the landing: custom 40 px tiles, `--brand-tint` or the section tint background, 12 px radius, the glyph in `--brand-ink` 1.5 px stroke. Draw 6 to 8 bespoke glyphs (score gauge, college crest, calendar page, essay page with pen, compass, chat bubble with Cal's ear) instead of stock ones.
- College logos: real crests at full colour on light surfaces, 28 px in lists, 40 px in headers, 64 px on the college page. Never greyscale, never below 100% opacity. When no logo exists, a 1-letter monogram in a `--surface-2` square with `--ink-2` text, same size; never mix 2-letter tiles.

### 4.5 Motion (Motion library)

- Durations: 150 ms hover/press, 240 ms small UI, 400 ms section reveals, 600 to 900 ms for landing story transitions. Easing `cubic-bezier(0.22, 1, 0.36, 1)` (ease-out-quint) for enters, `cubic-bezier(0.4, 0, 1, 1)` for exits.
- Reveal on scroll: fade + 12 px rise, stagger 60 ms, once only.
- Numbers count up once when first seen (600 ms).
- Charts draw in (bars grow from 0, rings sweep) when first seen.
- Page transitions in the app: none beyond a 120 ms content fade. Replace the full-page "Loading page" skeleton with instant navigation + inline skeletons only for data blocks that are actually loading.
- Respect `prefers-reduced-motion`: no movement, only opacity.
- Cal the mascot: idle blink every 4 to 6 s, a 2 px breathing scale, ears/eyes follow the cursor within 3 px on desktop, a small happy bounce (scale 1 → 1.06 → 1, 300 ms) when the user gets something right. Never constant bouncing.

## 5. Copy rules

- Headlines: 3 to 7 words, benefit first, plain ("Know where you stand", "Never miss a deadline", "Practice that feels like test day").
- Under a headline: one sentence, max 20 words.
- Buttons: verb + object, 1 to 3 words ("Start practice", "Add college").
- Delete everywhere: "Sample figures", "Beta", "(Basic mode: ...)", "Google sign-in isn't on yet", "Paid plans are not open yet", "Each college's own rules come first", "One form. Every page reads it.", repeated fit/accuracy disclaimers, the long legal paragraph in every footer (keep one line: © year Caliber · Terms · Privacy), the "Your time zone · ..." line.
- Jargon: write "net price calculator" not "NPC"; "Can you afford it" not "Affordability Risk badge".
- Names must match across sidebar, breadcrumb and page title (e.g. "Applications" everywhere, not Apply / Applications; "SAT" everywhere, not SAT Prep / Prepare · SAT / SAT overview). No breadcrumb + eyebrow + title saying the same thing: keep only the title (and a breadcrumb only on depth 2+ pages like a college page).
- Unfinished features are hidden, not labelled. If a button would be disabled because the feature isn't built, remove the button.

## 6. Landing page (highest priority)

### 6.1 Structure (desktop)
1. **Nav** 64 px, sticky, white with 1 px bottom line after 8 px scroll (backdrop-blur 12). Logo left, 4 links centre (Colleges, SAT, Essays, Pricing), "Log in" text + "Start free" ink button right.
2. **Hero**: left 6 columns: overline chip ("For international applicants"), Display headline (2 lines max), one sentence, two buttons (ink primary "Start free", ghost "Take a free SAT check"). Right 6 columns: a single **live product frame** (24 px radius, floating shadow) showing a real-looking Caliber home: next deadline countdown, predicted SAT, 3 colleges with crests. Behind it a soft tangerine-to-peach organic shape (not a gradient glow; a flat `#FFF1E6` blob with one `#FFD9BD` inner shape) that slowly morphs (8 s loop). 2 or 3 small floating tiles around the frame (score "1480 ↑", a crest, an essay score) that drift 4 px on scroll (parallax).
3. **Logo marquee** "Where our students apply": full-bleed `#111113` band, 88 px tall, real crests + wordmarks in **white single colour** (SVG with `fill: currentColor`), 32 px tall, 64 px apart, infinite marquee 40 s per loop, pauses on hover, 80 px edge fades. Phone: same, 24 px logos.
4. **Scroll story (replaces the tabbed demo entirely)**: one pinned section 400 vh tall. Left column: 4 numbered steps (e.g. 1 "Build your list", 2 "Know your chances", 3 "Raise your SAT", 4 "Submit on time"). Right column: ONE product card, sticky, that **morphs** as each step becomes active: step 1 shows a college list filling in row by row; step 2 the same card grows a fit meter per college; step 3 a score card counts 1320 → 1480 with section bars; step 4 a deadline countdown and a "Submitted" stamp per college. Active step text at 100% opacity, others 30%, transitions 600 ms. A thin progress line on the far left fills as you scroll. Reference: 1609plus.com "It starts as data" section. No tabs, no pause button, no autoplay.
   - Phone: no pinning taller than 300 vh; show the active step's title + sentence above the card, card full width, same morph, swipe also advances.
5. **Feature rows** (3 to 4): each = small icon tile + overline, H2 left (5 cols) and one sentence right (5 cols, aligned to H2 baseline), then a large interactive mini-UI below in a tinted panel (peach / sage / sand / stone, 24 px radius, 48 px padding). Mini-UIs must be real components rendered with fake data, interactive where cheap (hover rows, toggle a filter, click an answer). Content: Colleges explorer table; SAT practice question with answer check; Essay feedback (score + 3 bars + one specific comment); Money (net price vs sticker bar).
6. **Proof**: 3 short testimonials with name, country flag (SVG), target school crest, and a score jump; carousel on phone.
7. **Pricing teaser**: 2 cards (Free / Plus), price visible, 5 bullet lines max each.
8. **Final CTA** band with Cal mascot waving once on reveal.
9. **Footer**: 4 link columns + one line legal.

### 6.2 Acceptance
- No section has more than: 1 headline, 1 sentence, 1 visual, 1 CTA.
- The hero communicates "admissions platform with SAT inside" within 3 seconds.
- Lighthouse performance ≥ 90 on desktop; animations use transform/opacity only.

## 7. App shell

- Desktop: left sidebar 232 px, `--bg`, no section overlines (drop "CORE", "PREP"); group with 16 px gaps instead. Items 36 px tall, 20 px icon + label, active = `--surface` bg + `--ink` text + 1 px line (no extra orange edge bar). Bottom: user avatar + name, opens menu (Profile, Plan, Settings, Sign out). Remove the profile 10/100 bar from the sidebar; show profile completeness only on Home and Profile.
- Phone: bottom tab bar 64 px + safe area with 5 tabs (Home, Colleges, SAT, Essays, Cal); everything else under "More" in a sheet. Top bar 52 px with page title only. Sticky page actions sit above the tab bar only when the page has one primary action; never stack two sticky bars.
- One page-header template everywhere: H1 + optional one-line description + actions on the right (desktop) / below (phone).

## 7b. Patterns to copy from the best apps (signed-in study, Dec 2026)

- **Inset content panel** (OnePrep): sidebar on a tinted background, content in a white panel with 8 px margin and 16 px radius, so the app feels like one calm window.
- **Greeting header** (1609plus, OnePrep): "Good morning, Daler" with the name in `--ink-3`, the date and a "Class of '27" chip under it, one primary action on the right.
- **2x2 dashboard grid** (1609plus): 20 px-radius cards, each with a title row, one hero element and one action. Empty states: small pattern illustration, one line, one button.
- **Filter chips, not forms** (OnePrep question bank): Difficulty / Completed / Order / More filters as 36 px grey pill dropdowns in one row.
- **Recommended action card** (OnePrep): "Practice 20 questions from your 2 weakest topics" + "Start drill (14 min)".
- **Skills table** (OnePrep): domain headers, rows with checkbox, skill name, "Weak" chip, thin progress bar + "1/55", accuracy dot + %.
- **Applications tracker table** (LumiSource): drag handle, crest + name + city, deadline date + relative ("in 12 days" / "3 days ago" in danger), tinted round chips (ED/EA/REA/RD), status dropdown chip, essays mini bar "0/4", decision, portal, notes, "+ Add college" row, Columns toggle.
- **Explanation drawer** (OnePrep): floating right panel 440 px, tabs Ask Cal / Explanation / Info, option tabs A to D, green "Correct answer" card, numbered step timeline that quotes the passage with a highlight, "Pin to side" toggle.
- **AI mascot page** (1609plus Plusy): mascot 120 px centred, "Hi Daler, I'm Cal.", one line, 4 suggested questions in one rounded list with arrow icons, input pinned at the bottom with remaining messages shown quietly.
- **Contextual sidebar** (LumiSource): entering a hub (SAT) swaps the sidebar to that hub's pages with "Back" at the top.

## 8. Home

Desktop 12-col: left 8 cols, right 4 cols.
- Top: greeting line (small) + **one** "Next up" card: the single most urgent thing with countdown and one button.
- "Your colleges" list: 5 rows, crest + name (single line, truncate) + fit chip (only if scored) + next deadline.
- SAT card: predicted range as big number + 2 section bars + "Continue practice".
- Right column: deadline countdown (see 10), profile completeness as one ring with "3 steps left" and a list of those steps.
- Only one progress meter type on screen (currently there are three: Setup, Roadmap, Profile; merge into one "Getting started" checklist that disappears when done).
- Never recommend community colleges or schools that do not admit international students; only show recommendations once profile data exists, otherwise show an empty state that asks for 3 inputs.
- Phone: single column in this order: Next up, SAT, Colleges, Getting started.

## 9. Colleges

### 9.1 Explore / list (desktop table, phone list)
Table columns: crest + name + city/state (2 lines), Admit rate, SAT middle 50% (as a small range bar 400 to 1600 with the user's score as a dot), Cost after aid for internationals, Fit (only if scored), Add button. Row 56 px, hover `--surface-2`. Filters in one horizontal bar of dropdown chips above the table; "More filters" opens a sheet. Phone: cards 72 px tall with crest, name, admit rate and one fit chip; filters in a sheet.

### 9.2 College page
- Header: 64 px crest, name, city, 1 line ("Private · 7,100 undergrads"), actions "Add to list" (primary) + "Compare".
- **One** key-facts strip of 4 numbers (Admit rate, SAT range, Cost for internationals, Need-blind? Yes/No). No icons on these.
- Tabs: Overview, Admissions, Cost & aid, Academics, Deadlines. Each fact appears once on the page. Remove the duplicated "The numbers" block.
- Fit: a ring only when scored; otherwise a quiet card "See your chances" with one button. Never show "Reach" when fit is not scored.
- Fix contradictions: if internationals pay full cost, do not show "What families pay $18,279" without labelling it as US families' average; show the international figure first.
- Source notes: one small "Sources" link at the bottom of each tab opening a popover. No inline footnotes.
- Phone: crest + name, 2×2 facts grid, tabs as a horizontally scrolling segmented control, one sticky bottom bar with "Add to list" only.

## 10. Deadlines (the owner says the current horizontal Sep to Mar strip is unreadable; replace it)

Design a better metaphor. Requirements:
- At a glance: what is next, how many days left, and what is late.
- Desktop page: left 8 cols = agenda grouped by month; each row = **date tile** (small month on top in `--ink-3`, large day number, like a tear-off calendar page, 48×52 px, 1 px line, 10 px radius) + college crest + round (ED, EA, RD) + what is due ("Common App + 2 supplements") + relative time ("in 12 days", warning colour under 7 days, danger when overdue). Right 4 cols = a **countdown card** for the next deadline (big number of days, hours below, the date in words) and a small month calendar with dots on deadline days (tap a day to filter).
- College page "Deadlines" tab: 3 to 4 rows in the same date-tile format, no strip.
- Home: the countdown card only.
- Phone: countdown card on top, agenda below; month headers sticky while scrolling.
- Empty state: an illustration of a blank calendar page with Cal, one sentence ("Add colleges and your deadlines appear here"), one button "Add colleges". No form shown first.
- Done: muted row + small green filled check; no strikethrough.

## 11. Applications

- Desktop: table/board toggle. Table: crest, college, round, status pill (Not started, In progress, Submitted, Decision: Admitted/Deferred/Waitlisted/Denied), checklist progress as "4 of 7" with a thin bar, next deadline date tile mini.
- Stats row max 3 numbers and never "0" stats that mean nothing (hide "Due in 3 days: 0").
- Remove the duplicate "Start an application" list; adding comes from the college list.
- Make statuses consistent (a college cannot be "Submitted" in one place and "Planning" in another).
- Phone: cards grouped by status.

## 12. Money & aid

Table of colleges: sticker cost, estimated cost after aid for internationals, aid policy (need-blind / need-aware / no aid) as text, a single horizontal bar comparing sticker vs after-aid. One colour family (ink + sage for savings). Replace "NPC" with "net price calculator" link per college.

## 13. SAT

### 13.1 SAT overview
- Predicted score as big number + range, two section bars (R&W, Math), trend sparkline of the last 6 practice sessions.
- Skills list: 8 domains, each with an ink accuracy bar and attempts count. 0% attempts → "Not started", grey. No red for untouched skills.
- Three entry points as large plain cards (no icons needed): "Practice by skill", "Full practice test", "Review mistakes".

### 13.2 Question bank short practice: the **Focus player** (inside the app, not full screen)
Reference quality: OnePrep's question player. Goal: calm, few distractions, but sidebar/navigation still reachable.
- **Setup first, then play.** Filters (section, domain, skill, difficulty, count, timed or not) live in a setup sheet/modal or a setup step, never above the question while playing. "Start" begins the set.
- Desktop layout: the app sidebar collapses to a 64 px icon rail (still clickable). Player area:
  - Top bar 56 px: back arrow + set name ("Algebra · 10 questions"), centre a segmented progress bar (10 segments, filled as answered, current outlined), right: timer (can hide), tool buttons with icons **and** text labels or tooltips: Calculator (Desmos), Reference, Mark, Eliminate (A×), More.
  - Body: Reading & Writing = 2 panes 50/50 with a draggable divider (passage left in a book serif 17/28, question right). Math = single centred column max 720 px. 32 px padding.
  - Answer choices: 56 px rows, letter in a 28 px circle, 12 px radius rows, 1 px line; selected = ink border 1.5 px + `--surface-2`; after checking: correct row green tint + small check, chosen wrong row red tint + small ×. No strikethrough for eliminated choices (dim to 35% + "×" chip).
  - Bottom bar 64 px: left "Question 3 of 10" pill opening a grid navigator, right "Check" (ink) then "Next".
  - After "Check": an explanation **drawer** slides in from the right (400 px): answer, 3 short steps, an optional "Ask Cal" input at the bottom. Max 120 words visible, "Full explanation" expands. Miss-reason chips go here, as one optional row.
  - Keyboard: A to D select, Enter check/next, M mark, E eliminate; show shortcuts in a "?" popover, not as a line of tiny text.
- Phone: full width, top bar 52 px (back, progress, timer, overflow for tools), passage above question with a "Passage / Question" toggle for long texts, bottom sticky bar with navigator + Check; explanation as a bottom sheet (snap 50% / 90%).
- Fix the broken hard line breaks inside question text (render paragraphs, not manual breaks).
- End of set: summary card with accuracy ring, time per question, list of questions with result dots, "Review mistakes" and "New set".

### 13.3 Full mock test: **Bluebook-identical shell**
Make it feel exactly like the real Digital SAT app so students practise in the real interface:
- Full screen (hide app chrome). White background.
- Header 64 px: left section title ("Section 1, Module 1: Reading and Writing") + "Directions" dropdown; centre timer (mm:ss) with "Hide"; right "Highlights & Notes" and "More" (with Help, Break). A dashed multicolour line under the header like Bluebook.
- Body: R&W split pane with draggable divider; Math single pane with the Desmos calculator button and Reference sheet in the header.
- Question header bar: black number box, "Mark for Review" bookmark, "ABC" eliminator toggle on the right.
- Footer 64 px with a dashed line above: left the student's name, centre a black pill "Question 3 of 27 ∧" that opens the question navigator popup (grid, current pin, marked flags, unanswered dashed), right "Back" and "Next" (blue-ish pill like Bluebook is acceptable here only, as it is the real exam look; or ink if you avoid blue).
- Module transitions, review page before submit, timed break screen, all like Bluebook.
- Fix: when a question has a passage, it must show in the left pane (currently the passage pane is empty and the passage sits in the stem).
- Phone: Bluebook does not run on phones; show "Full tests work best on a laptop or tablet" with "Email me a link" and allow a stacked layout anyway.

### 13.4 Free SAT score check (public tool)
Use the same Bluebook shell, shorter (e.g. 2 adaptive mini-modules). The primary button is never "Skip"; Skip is a text link. Result page: one big estimated score range, 2 section bars in ink, 3 skills to focus on, "Create free account to save" CTA. One colour family on the results (no amber/green/red mix).

## 14. Essays

- List of essays (Common App + supplements) as rows: college crest, prompt title, word count / limit as a thin bar, status.
- Empty state: one card, one sentence, one button (not two "Build my essay" buttons).
- Editor: centred writing column 680 px, serif optional for the draft text, feedback panel on the right 360 px with score + 3 bars + specific comments anchored to paragraphs (like LumiSource's "Paragraph three explains what happened but not what it changed for you").
- Logos: the Common App logo in single colour.

## 15. Cal (AI counsellor)

- Chat page: Cal mascot (tangerine) avatar 32 px next to its messages, 72 px animated mascot in the empty state with 3 suggested prompts as chips.
- Message bubbles: user = `--ink` bg white text, right aligned, 16 px radius; Cal = no bubble, plain text on page with avatar, max 640 px.
- Input: 56 px, sticky bottom, attach + send.
- Remove the "Beta" badge and the "(Basic mode ...)" line on every reply. If the full AI is off, Cal still answers with what it has, without apologising in every message.
- In the SAT player and college pages, Cal appears as a side panel ("Ask Cal") like OnePrep's "Ask Preppy" panel: tabs "Ask Cal | Explanation".

## 16. Profile, Plan, Sign-in, Tools

- Profile: sections as a single long form with a sticky section index on the left (desktop) / collapsible sections (phone). No empty "story" card with a giant blank area; collapse empty sections to one row "Add your story".
- Plan: show prices (Free / Plus monthly / yearly / test-date pass). One primary button per card. No "not open yet" text; if payments are not live, the button says "Join waitlist" and that is the only hint.
- Sign-in: centred 400 px card, email field + Continue, social buttons only if they work (hide Google until it works). Right half on desktop: a calm illustration of Cal at a desk (like OnePrep's illustrated sign-in).
- Tools (essay grader, GPA converter, English converter, round checker): one template: H1, one sentence, the tool in a 720 px card, result below. No disclaimers.

## 17. Phone specifics (390 px)

- Base font 15/22, inputs 16 px (no iOS zoom).
- Bottom tab bar, sheets instead of popovers and dropdown menus, 44 px tap targets, 20 px side padding.
- Tables become lists. Charts get simpler (bars instead of multi-series lines).
- Sticky actions above the tab bar, one at a time.
- Landing: hero image below the text, scroll story as described in 6.1 (4).

## 18. Process and deliverables

1. Start by updating `tokens.css` (colour, type, spacing, radius, shadow, motion) and the shadcn theme. Remove Source Serif from layout except the passage font.
2. Build shared pieces: PageHeader, DateTile, CountdownCard, CollegeCrest (with monogram fallback), FitChip (hidden when unscored), StatNumber, ProgressBar, EmptyState (illustration + 1 line + 1 button), FocusPlayer, BluebookShell, LogoMarquee, ScrollStory.
3. Then pages in this order: Landing, App shell, SAT Focus player, Bluebook mock + score check, College page, Deadlines, Home, Colleges list, Applications, Money, Essays, Cal, Profile, Plan, Sign-in, Tools.
4. Remove every `line-through`.
5. For each page deliver screenshots at 1440×900 and 390×844, light and dark.

## 19. Acceptance checklist (every page)

- [ ] One H1, one primary action, at most one tangerine element in view.
- [ ] No disclaimers, beta labels, "coming soon" or "not on yet" text.
- [ ] No strikethrough.
- [ ] No greyscale or semi-transparent logos.
- [ ] No icon on a stat; icons only on nav, actions, tools.
- [ ] No duplicated facts on the same page.
- [ ] Names match sidebar, breadcrumb and title.
- [ ] Every number uses tabular figures.
- [ ] Phone layout designed (not just stacked): tab bar, sheets, 44 px targets.
- [ ] Empty states have an illustration, one line and one button.
- [ ] Animations only transform/opacity, reduced-motion respected.
- [ ] Spacing only from the scale; card padding 24/20; section padding 128/80.
- [ ] No country- or city-specific text.
