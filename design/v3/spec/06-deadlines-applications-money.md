# 06 Deadlines, Applications, Money & aid

## 1. Deadlines (`/deadlines`)

The old horizontal Sep-to-Mar strip is removed completely. Deadlines are shown as a countdown plus an agenda grouped by month, with an optional month calendar.

### 1.1 Desktop
- Title "Deadlines", description none. Right: segmented control "List" / "Month" (02 section 5), then primary M "Add deadline".
- 32 below, a row of two cards (cols 1–5 and 6–12):
  - Next deadline countdown card (02 section 17): label "Next: Early Action at Rice"; `num-xl` "16" + "days"; date line "Sun, Nov 1 · 11:59 PM your time"; progress "2 of 3 parts ready" with a linear bar; link button S "Open checklist" (opens the college drawer, section 2.3).
  - "This month" card: header `title` "October" + `caption` muted "4 deadlines"; then 3 stats in a row (value `num-m` + label `caption`): "4" Due this month, "1" Due this week, "0" Late. A "Late" value above 0 uses `--bad-ink` for the number only.
- 32 below: the agenda (List view).
  - Month header: `h3` 20/28 "November 2026", sticky under the panel bar while its group is in view (bg `--surface`, 12 padding top/bottom, hairline below).
  - Rows (64 tall, 02 section 9, inside one card per month): date tile 48 x 52 (02 section 17), 16 gap, title 15/22 500 "Rice University · Early Action" with the round chip after the name, subtitle `body-sm` muted "Application, 2 supplements, SAT report"; right side: parts progress "2 of 3" `body-sm` tabular + mini bar 64, then status chip: "Ready" (Ok), "Due in 3 days" (Warn, within 7 days), "3 days late" (Bad), else Neutral relative ("in 16 days"). Chevron-right.
  - Types of deadline and their glyph in the subtitle start (16, `--ink-muted`): application (applications glyph), financial aid form (money), test registration (sat), test date (timer), scholarship (money), housing deposit (calendar-flag). These are the only icons, and they sit in the subtitle, not by numbers.
  - Past deadlines collapse into a "Past" group at the bottom, collapsed by default ("Show 6 past deadlines"), rows in `--ink-muted` with a check-circle `--ok` in the tile's place if done.
- Month view: a calendar grid in a card. Header: month `h3` + previous/next icon buttons + "Today" ghost S. Weekday row `caption` 600 `--ink-muted`, cells 1/7 width x 112 tall, date number `body-sm` tabular top-left (today: 24 circle `--ink` with white number). Inside cells up to 2 event pills (height 22, radius 8, text 12/16 500, bg by status: Neutral `--surface-2`, Warn `--warn-bg`, Bad `--bad-bg`, Ok `--ok-bg`; text `--ink-2`), then "+2 more" link `caption`. Clicking a pill opens the college drawer. Weekends get bg `color-mix(in srgb, var(--paper) 50%, white)`.
- Add deadline: modal M with fields College (search select with logos), Type (select), Round (segmented: ED, EA, REA, RD, Rolling, Other), Date (date picker), Time (optional, defaults 11:59 PM in the college's time zone, shown converted), Notes. Primary "Add deadline".
- Empty: countdown card replaced by empty state "Add a college to see its deadlines here." + primary "Explore colleges"; the agenda shows nothing (no empty form).

### 1.2 Phone
- Large title "Deadlines"; tab row (Apply group) under it.
- Countdown card full width; "This month" stats as a 3-cell strip under it.
- Agenda: month headers sticky under the top bar; rows 72 tall: date tile 44 x 48, title (2 lines max) + subtitle (1 line), status chip under the subtitle instead of at the right; parts progress hidden on phone.
- Month view on phone: a compact month grid (cells 48 tall, dots instead of pills: up to 3 dots 6 px coloured by status) above the agenda filtered to the selected day.
- "Add deadline" is a secondary L full-width button at the end of the list; the form opens as a full sheet.

### 1.3 Acceptance
- [ ] A student who has never seen the app can tell, in 3 seconds, what is due next and when.
- [ ] Every date shows in the student's own time zone with the time when it matters.
- [ ] No timeline strip, no horizontal month ribbon, no strikethrough.

## 2. Applications (`/applications`)

A Notion-like tracker table (LumiSource's tracker is the reference), plus a college drawer.

### 2.1 Desktop
- Title "Applications". Right: ghost M "Columns" (menu of toggles) and primary M "Add college".
- Summary strip 24 below (no card, inline): four values with `caption` labels, 40 gap: "6" Colleges; "2" Submitted; "3" In progress; "Nov 1" Next deadline. Values `num-m`. Hide a value that is 0 except Colleges.
- Table 24 below (02 section 10), comfortable rows 56, full panel width:
  1. Drag handle (24, hover only).
  2. College (300): logo 28 + name 14/20 500 + city `caption`.
  3. Round (96): round chip; click opens a small menu to change it.
  4. Deadline (140): "Nov 1" `body-sm` 500 tabular + relative `caption` below: "in 16 days" muted, "in 3 days" `--warn-ink`, "3 days late" `--bad-ink`.
  5. Status (160): inline select styled as a status chip with a chevron on hover: "Not started" (Neutral), "Researching" (Neutral), "Writing essays" (Warn), "Ready to submit" (Action), "Submitted" (Ok), "Decision" (Neutral). 
  6. Essays (120): mini bar 64 + "1/3".
  7. Letters (100): "2/3" tabular `body-sm`.
  8. Decision (140): select: "—", "Admitted" (Win chip), "Waitlisted" (Warn), "Deferred" (Neutral), "Denied" (Neutral, `--ink-muted`). Admitted shows the Win chip, the only orange on the page.
  9. Portal (100): "Set up" link button S, or "Open" with arrow-up-right 14.
- Last row: "+ Add college" (02 section 10).
- Clicking a row (outside inline controls) opens the college drawer.
- Bulk: checkbox column appears on hover; selecting rows shows a floating action bar (bottom centre, height 48, radius full, bg `--ink`, white 14/20, gap 16): "2 selected", "Change status", "Remove", close ×.

### 2.2 College drawer (desktop 520 wide, phone full sheet)
- Header 72: logo 40 + name `title` + round chip + deadline relative; close icon right; "Open college page" link button S under the name.
- Tabs inside: "Checklist", "Essays", "Notes".
- Checklist: grouped list (group title `body-sm` 600 muted): "Application" (Common App sent, Fee paid or waiver, Supplements 1/2), "Testing" (SAT report sent, English test report sent), "Letters" (Counselor letter, Teacher letter 1, Teacher letter 2), "Aid" (CSS Profile, ISFAA). Each item 48 row: checkbox, label `body` 15/24, optional due date `caption` right. Done: check + `--ink-muted`, never strikethrough. Progress at the top: "7 of 11 done" + linear bar.
- Essays tab: list of the college's essay prompts, each with status chip and word count, row click opens the editor.
- Notes tab: a textarea that autosaves (caption "Saved" fades in for 1.2 s).

### 2.3 Phone
- Large title "Applications" + tab row. Summary as a 2 x 2 strip.
- List cards instead of the table: logo 40 + name + round chip; second line deadline relative + status chip; third line "Essays 1/3 · Letters 2/3" `caption` muted. Tap opens the drawer as a sheet.
- "Add college" secondary L at the end.

### 2.4 Removed
- The "Start an application" list that duplicated My list. Applications are created from My list or Explore ("Add college" here opens a search sheet of colleges in My list first, then all colleges).

## 3. Money & aid (`/money`)

### 3.1 Desktop
- Title "Money & aid", description "What each college on your list is likely to cost you."
- Budget card 32 below (full width, padding 24): left `body-sm` muted "Your budget" + `num-l` "$35,000" + "/ year" `body` muted + edit icon button S; right: "Within budget" `num-m` "4" + `caption` "of 6 colleges", and "Lowest estimate" `num-m` "$22,000" + `caption` "Purdue University". Values only, no icons.
- Chart card 16 below: horizontal bar chart (02 section 16) of estimated cost per year for each college on the list, sorted low to high. Each row: logo 20 + short name (160 column), bar (track to the max cost), value right `body-sm` 500 tabular. Bar colour `--viz-1`; bars above budget use `--viz-5` and their value text shows `--bad-ink`. A vertical 1px dashed `--action` line marks the budget with a label on top `caption` 500 "Budget $35k". Bars grow on view (600 ms, stagger 60).
- Table 16 below: College (logo + name); Full cost; Average aid for internationals; Your estimate (bold 600); Aid policy (status chip); Forms (neutral tags). Row click opens the college page's "Cost & aid" section.
- "Net price calculator" link per college sits in the row's more menu ("Open the college's net price calculator ↗"), never the abbreviation "NPC".
- Below the table: "How we estimate" link button S opening a popover with 3 short sentences. No paragraph under the table.
- Empty (no colleges): empty state "Add colleges to compare their real cost." + primary "Explore colleges". No budget: the budget card becomes a single row with a slider (as onboarding step 6) and primary S "Save budget".

### 3.2 Phone
- Budget card stacked: budget value, then two stats side by side.
- Chart becomes a list of cards: logo + name, estimate `num-s` right, a 6 px bar under it (full width) with the budget tick.
- Table hidden on phone; each chart card taps through to the college page.

### 3.3 Acceptance
- [ ] Every estimate states its basis once (the popover), not on every row.
- [ ] No abbreviations a student wouldn't know (NPC, COA, EFC) appear in UI text.
