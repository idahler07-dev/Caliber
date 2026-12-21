# 05 Colleges: Explore, My list, Compare, college page

Shared rules: logos per 02 section 11 (full colour, 100%). Every fact appears once per page. A college that does not admit international students, or has no data, never gets a fit chip. "Fit" chips appear only after the student's profile has grades and budget; before that, show nothing (not "Fit not scored yet").

## 1. Explore (`/colleges/explore`, public and signed-in)

### 1.1 Desktop
- Title `h1` "Explore colleges", description "Aid, admit rates and costs for every US college." Right of the title: nothing.
- 24 below: search field (02 section 3 search variant, but 44 tall, radius full, width 480) "Search by college or major". Right of it, 12 gap, the filter chip row (02 section 7.1): "Aid for international students", "Admit rate", "Cost", "SAT range", "State", "Size", "Test policy", "More filters" (opens a popover 360 wide with the rest). Right end: sort menu as a ghost S button "Sort: Best fit" (signed-in with profile) or "Sort: Most popular".
- 16 below: a results line `body-sm` `--ink-muted` "2,431 colleges" + when filters are active, link "Clear all".
- 16 below: the table (02 section 10), comfortable rows 56. Columns and widths at 1120:
  1. College (360): logo 28 + name 14/20 500 `--ink` + city/state `caption` muted below; sticky on horizontal scroll.
  2. Admit rate (96, right): "14%" tabular.
  3. International aid (140): status chip: "Meets full need" (Ok), "Need-aware" (Neutral), "Merit only" (Neutral), "Limited" (Warn), "None" (Neutral with `--ink-faint` text).
  4. SAT middle 50% (140, right): "1450–1540"; "Test-optional" in `--ink-muted` if no range.
  5. Full cost / yr (120, right): "$84,000".
  6. Your fit (100): signed-in with profile only: fit number tabular + ring 16; header tooltip explains. Otherwise the column is absent (not a "Sign in" cell in every row).
  7. Add (56): icon button S "plus" (tooltip "Add to my list"); added state shows check 16 `--action`, tooltip "In my list". Toggle animates icon cross-fade 120 ms; toast "Added Rice to your list" + "Undo".
- Clicking a row opens the college page. Row hover `--surface-2`; the add button stays clickable without opening the row.
- Signed-out users: above the table, a single slim banner card (height 64, radius 16, `--tint-sage`, padding 0 20): Cal 40 + `body` "Sign in to see your fit with each college." + secondary S "Sign in" right. Shows once, dismissible.
- Pagination: infinite scroll in pages of 50 with a skeleton of 5 rows; or a "Load 50 more" button if the user prefers (no page numbers).
- Empty search: empty state (02 section 20) "No colleges match these filters." + secondary "Clear filters".

### 1.2 Phone
- Large title "Explore". Search field full width 44. Filter chips scroll horizontally under it; "Filters" chip at the start opens a full sheet with all filters as sections (each a 52 row opening its own sub-sheet or an inline control) and a sticky footer "Show 312 colleges".
- Results as list cards: each card 1px `--line` bottom divider only (no box), padding 16 0: row 1 logo 40 + name 16/22 500 (2 lines max, then ellipsis) + city `caption`; add icon button 44 at the right, vertically centred. Row 2 (8 below, indented to the name): three inline facts separated by 16 gaps, each value `body-sm` 500 tabular + label `caption` muted under it: "14%" Admit, "$84k" Cost, "1450–1540" SAT. Row 3: aid chip (and fit chip if available).

## 2. My list (`/colleges/list`)

### 2.1 Desktop
- Title "My list", description: the live summary "2 reach · 3 target · 1 likely". Right: secondary M "Compare" (enabled when 2+ selected) and primary M "Add colleges" (goes to Explore).
- Balance bar 24 below: a single horizontal bar 100% wide, height 8, radius full, split into three segments (Reach `--viz-1`, Target `--viz-2`, Likely `--viz-3`) proportional to counts, 2 px gaps; legend under it `caption` with 8 px dots. If unbalanced (no likely school, or more than half reach), a one-line note below in `body-sm` `--warn-ink` with a warn dot: "Add at least one likely college." (only that kind of note, no paragraphs).
- 24 below: three columns (Reach, Target, Likely), each a vertical stack, 16 gap between columns. Column header: `title` 15/22 600 + count `body-sm` muted. Cards (radius 16, border, padding 16, gap 12):
  - Row: logo 40 + name 15/22 500 + city `caption`; more-horizontal icon button S right (menu: Open, Move to Reach/Target/Likely, Compare, Remove).
  - Facts row: "Fit 72" `body-sm` 500 + ring 16; next deadline "EA · Nov 1" `body-sm` muted; cost after aid "$31,000/yr" `body-sm` tabular.
  - Drag between columns (dnd-kit): dragged card scales 1.02 with `--shadow-md`, rotate 1°; drop target column gets bg `--surface-2` radius 16.
  - Selection checkbox appears on hover at the top-left of the card (for Compare).
- Empty: empty state "Your saved colleges show up here." + primary "Explore colleges".

### 2.2 Phone
- Segmented control "Reach 2" / "Target 3" / "Likely 1" under the large title; list cards below for the selected group (same as Explore phone cards, with fit and deadline). Long-press a card opens the menu sheet (Move to…, Compare, Remove). Floating action: none; "Add colleges" is a secondary L full-width button at the end of the list.

## 3. Compare (`/colleges/compare`)

### 3.1 Desktop
- Title "Compare". Up to 4 colleges as columns; an empty column slot shows a dashed card "Add a college" with a search field.
- Sticky header row (sticky under the panel bar): each column 240 wide: logo 48, name `title` 17/24 (2 lines max), city `caption`, remove icon button S top-right of the column.
- Below: groups of rows. Group title `body-sm` 600 `--ink-muted` with 32 top padding: "Getting in", "Cost", "Academics", "Deadlines". Each row: label column 200 (`body-sm` `--ink-muted`), then one cell per college (`body` tabular `--ink`, centred). Row height 48, dividers `--line-subtle`.
  - Getting in: Admit rate; International admit rate; SAT middle 50% (with a 160 wide range bar and the student's dot); Test policy.
  - Cost: Full cost / yr; Your estimated cost / yr; Aid for international students (chip).
  - Academics: Student-faculty ratio; Graduation rate; Top majors (3, comma-separated, `body-sm`).
  - Deadlines: one row per round the college offers (ED, EA, RD) with the date or "—".
- The best value in a numeric row (lowest cost, highest grad rate) gets `font-weight: 600` only. No colours, no crowns, no icons.
- Toggle top-right: switch "Show only differences".

### 3.2 Phone
- Two colleges at a time: a header with two column cards (logo 32 + short name) and a swap/pick control; rows as label above, two values side by side below (50/50). A horizontal pager shows other pairs.

## 4. College page (`/colleges/[slug]`)

Public page (good for search), signed-in extras on the right rail.

### 4.1 Desktop layout
- Breadcrumb "Colleges › Boston University" (only breadcrumb on the page).
- Header block (24 below): logo 64; 20 gap; name `h1` 36/44; under it `body` `--ink-muted` "Boston, MA · Private · 18,000 undergraduates". Right side of the header: secondary M "Compare" and primary M "Add to my list" (toggles to secondary "In my list" with check). One primary per screen.
- Key facts strip 32 below: one card, padding 0, 5 equal cells with 1px `--line-subtle` vertical dividers, each cell padding 20: value `num-m` 28/32 tabular, label `caption` `--ink-muted` 4 below. Cells: "14%" Admit rate; "8%" International admit rate (if known, else omit the cell); "1450–1540" SAT middle 50%; "$84,000" Full cost per year; status chip in place of a number for "International aid" ("Need-aware"). No icons in any cell.
- Sticky tabs 32 below (02 section 6), stick under the panel header (top 56): "Overview", "Admissions", "Cost & aid", "Deadlines", "Academics". Selecting a tab scrolls to that section (all sections are on one page; tabs act as anchors and highlight on scroll with an IntersectionObserver).
- Two-column body: main column 720, right rail 320, gap 48. The rail is sticky (top 112) and holds the fit card and the deadline card.

Main column sections (48 apart, each starts with an `h2` 28/36):

1. Overview: 2–3 sentence summary `body-lg` 18/28 `--ink-2` (from data, never padded); then a 2 x 2 "at a glance" grid of small facts (label `caption` muted + value `body` 500): Setting "Urban"; Calendar "Semesters"; Size "18,000 undergraduates"; Religious affiliation "None". 
2. Admissions: SAT range bar (02 section 16) full width with the student's dot when known; below a 3-row table: "Test policy" / "Test-optional for 2027"; "English tests" / "TOEFL 100 · IELTS 7.0 · Duolingo 125"; "Interview" / "Optional". Then "What they ask for" as a checklist (not tasks, just facts) with 16 check glyphs `--ink-muted`: Common App, 2 supplements, 1 teacher letter, counselor letter, mid-year report.
3. Cost & aid: a stacked horizontal bar (height 12, radius full) splitting full cost into Tuition / Housing & food / Other (`--viz-1`, `--viz-3`, `--viz-5`) with a legend row (dot + label + amount right-aligned tabular). Below: "Your estimated cost" row (signed-in with budget): `num-m` "$31,000 / yr" with `caption` "after average aid for international students", and a comparison line "Your budget $35,000" with a check (Ok chip "Within budget") or Warn chip "Over budget by $6,000". Aid policy as one sentence ("Considers need for international students; meets 100% of demonstrated need for admitted students."). Forms row: round chips styled as neutral tags "CSS Profile", "ISFAA".
4. Deadlines: date tiles in a row, one per round, each with the round chip under it and binding note `caption` ("Binding" only for ED): "Nov 1 ED", "Jan 4 RD". Below: "Financial aid deadline Nov 15" as a list row.
5. Academics: "Top majors" as up to 8 neutral tags (only if data exists; the whole sub-block is hidden when it doesn't, never "Not reported"); "Student-faculty ratio 10:1"; "4-year graduation rate 82%".

Sources: one link button S at the bottom of the main column "Sources and last updated", opens a popover listing each source with date. No inline footnote numbers.

Right rail
- Fit card (signed-in with profile): header `title` "Your fit"; ring 120 with `num-l` "72" and `caption` "out of 100"; status chip below "Target"; then "What moves it" `body-sm` 600 and 2–3 rows each `body-sm`: "SAT 1450 is in their range" (Ok dot), "Cost is within your budget" (Ok dot), "International admit rate is 8%" (Warn dot). Link "How fit works" opens a popover.
- Signed-out: same card size, tinted `--tint-sage`, Cal 64, `body` "See your fit with Boston University.", secondary M full width "Sign in" (the page's one primary stays "Add to my list").
- Deadline card 16 below: countdown for the next round (02 section 17) with "Add to deadlines" secondary S (or "In your deadlines" with check).
- Ask Cal inline bar 16 below: placeholder "Ask Cal about Boston University".

### 4.2 Phone
- Back link "Colleges". Header: logo 48 left of name `h1` phone 24/30 (2 lines max), meta `body-sm` muted below. Buttons row: primary L "Add to my list" (flex 1) + secondary icon button 44 "Compare".
- Key facts: horizontal scrolling cards (each 140 x 88, radius 16, border) instead of the 5-cell strip; snap start; 20 side padding.
- Tabs: sticky under the top bar (top 56), scroll horizontally.
- Fit card and deadline card move into the main flow right after the key facts (fit first). Only one sticky element: the tabs (the top bar hides on scroll down, reappears on scroll up).
- Cost bar full width; legend stacked.

### 4.3 College page acceptance
- [ ] No fact repeats between the strip, the sections and the rail.
- [ ] No "Not reported", "Fit not scored yet" or contradictory cost lines; missing data hides its row.
- [ ] Logos crisp at 64 on a 2x screen.
