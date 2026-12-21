# 04 App shell, Home, onboarding

Signed-in area: every route under `(app)`. Viewports: 1440 x 900, 1280 x 800, 1024 x 768, 390 x 844.

## 1. Desktop shell (1280 and wider)

Overall: page bg `--paper`. Left sidebar 232 wide sits on the paper. The content is an inset panel: `margin: 8px 8px 8px 0`, radius 16, bg `--surface`, border 1px `--line`, height `calc(100vh - 16px)`, scrolls internally (the sidebar never scrolls with content). This window-in-window is the OnePrep pattern and is the main structural upgrade.

### 1.1 Sidebar (232 wide, padding 12)
- Top row, height 52: logo mark 24 + wordmark 17/22 600, padding-left 8. Right: collapse icon button S (panel-left glyph 16), tooltip "Collapse sidebar ⌘\\".
- Search button 8 below: full width, height 36, radius 10, bg `--surface`, border 1px `--line`, search icon 16 `--ink-muted` at x 10, text 14/20 `--ink-faint` "Search", kbd chips "⌘" "K" right 8. Opens command search.
- Nav 16 below. No group overlines. Two groups separated by a 1px `--line-subtle` line with 12 margin top and bottom:
  - Group 1: Home, Colleges (Explore, My list, Compare), Applications (Tracker, Deadlines), Essays, Money & aid.
  - Group 2: SAT (Overview, Question bank, Focus practice, Practice tests, Review, Progress), Cal.
- Item: height 36, padding 0 10, radius 10, gap 12, icon 20, label 14/20 500.
  - Rest: icon `--ink-muted`, label `--ink-2`, bg transparent.
  - Hover: bg `color-mix(in srgb, var(--ink) 5%, transparent)`.
  - Active (route matches): bg `--surface`, border 1px `--line` (inset via box-shadow `0 0 0 1px var(--line)`), `--shadow-xs`, icon and label `--ink`. Only one item is ever active: the deepest match.
  - Parent of an active child: label `--ink`, no background.
- Children: shown only for the active parent (accordion; height animates with gentle spring). Child item height 32, padding-left 42 (aligns with the parent label), label 13/18 500 `--ink-muted`; active child `--ink` with a 2 px x 16 `--action` bar at x 30, radius full. No background on children.
- Bottom area (pinned to the bottom, 12 padding):
  - Free users only: upgrade card 208 wide, radius 16, bg `--surface`, border 1px `--line`, padding 14: `title`-sized 14/20 600 "Get Plus", `caption` muted "Unlimited practice, essays and Cal.", 10 below secondary S full width "See plans". No discount chips, no colour.
  - Account row 8 below: height 48, radius 10, avatar 28, name 14/20 500 `--ink` and `caption` muted "Class of 2027" stacked, chevron-up-down 16 right. Opens a menu above it (width 208): Profile, Settings, Plan & billing, Your data, Parent access, separator, Sign out.
- Removed for good: the profile 10/100 bar, "CORE" and "PREP" labels, any Beta chip.

### 1.2 Collapsed rail (64 wide)
- Below 1280, and when collapsed by the user (remembered in localStorage), and automatically inside the Focus player.
- Logo mark 24 centred; search icon button 40; nav items as 40 x 40 icon buttons centred, radius 10, same active style; children hidden; hover shows a tooltip with the label (and a flyout menu of children for parents, 200 wide, appears 120 ms after hover). Account avatar 32 at the bottom.
- Expand/collapse animates the width with the gentle spring; labels fade out in the first 80 ms.

### 1.3 Panel header (inside the content panel)
- Sticky top bar, height 56, padding 0 32, bg `color-mix(in srgb, var(--surface) 88%, transparent)` with blur 12. Bottom border 1px `--line-subtle` appears only after the panel scrolls 4 px.
- Left: breadcrumb on depth-2 pages only (02 section 23); nothing on top-level pages.
- Right: "Ask Cal" secondary S with Cal 20 as the leading icon (opens the Cal side drawer, 08 file), and nothing else.
- Page title block below the bar, inside a centred content column of max 1120 with 40 side padding: title `h1` 36/44, optional one-line description `body` `--ink-muted` 8 below (max 640), optional actions right-aligned on the title baseline (max one primary + one secondary). 32 below the block before content. Never a kicker, never a breadcrumb repeating the title, never an icon before the title.

### 1.4 Content widths
- Default content column: max 1120.
- Reading pages (essay editor, Cal chat, settings): max 720 centred.
- Tables (Explore, Tracker): full panel width with 32 side padding.

## 2. Tablet (768 to 1279)
Rail (1.2) + inset panel. Panel side padding 24, title `h1` 32/40.

## 3. Phone shell (below 768)

- No inset panel: content sits on `--surface` full width; page bg is `--surface`.
- Top bar: height 56, padding 0 16, sticky, bg surface 90% + blur, hairline after scroll. Left: page title `title` 17/24 600 (on top-level pages), or back link (depth 2). Right: search icon button 44 and avatar 32 (opens the account sheet).
- Large title: on top-level pages the first screen also shows the title as `h1` phone 28/34 at 8 top padding; when it scrolls under the bar, the small title in the bar fades in (iOS large-title pattern).
- Bottom tab bar: height 56 + `env(safe-area-inset-bottom)`, bg `--surface` 94% + blur 16, top border 1px `--line-subtle`. Five tabs, equal width: Home, Colleges, Apply, SAT, Cal. Each: icon 24 (outline at rest `--ink-muted`; active uses the filled variant in `--ink`), label 12/16 500 below 2 px gap, active label `--ink`. Press: icon scale 0.9, 80 ms. Hit area full cell height.
- "Apply" tab covers Applications, Deadlines, Essays and Money & aid; those pages show a horizontally scrolling tab row (02 section 6) under the large title: "Tracker", "Deadlines", "Essays", "Money".
- SAT pages show a tab row: "Overview", "Bank", "Focus", "Tests", "Review", "Progress".
- Content padding 20 sides; bottom padding = tab bar height + 24.
- The account sheet (from the avatar): 02 section 15 sheet listing Profile, Settings, Plan & billing, Your data, Parent access, Sign out, each a 52 row with a 20 icon.

## 4. Command search
As 02 section 13. Contents: Pages, Colleges (search by name, shows logo 28 + name + city), Tools. Recent items when empty (up to 5). ⌘K / Ctrl K anywhere; "/" when no input is focused.

## 5. Home (`/home`)

Purpose: one look tells Alex what to do next. One hero per card, no repeated meters.

### 5.1 Desktop
- Title block replaced by a greeting: `h1` 36/44 "Good morning, Alex" (morning before 12:00, afternoon until 18:00, evening after; browser time), 6 below `body` `--ink-muted` date "Friday, October 16". Right on the baseline: primary M button that names the single next action, for example "Continue Rice supplement". The label comes from the top task in Next steps.
- 32 below: Getting-started checklist (only until all 5 are done, then it never shows again). Card, padding 20 24, flex row: left `title` 15/22 600 "Finish setting up" + `caption` muted "3 of 5 done"; right five step pills in a row, each height 32, radius full, padding 0 12, 13/18 500: done = bg `--ok-bg`, text `--ok-ink`, 14 check; next = bg `--surface`, border `--action-line`, text `--ink`; later = bg `--surface-2`, text `--ink-muted`. Steps: "Profile", "College list", "Deadlines", "SAT target", "First essay". Clicking a pill goes to that step. Dismiss icon button S at the far right ("Hide").
- 24 below: 12-column grid, 16 gap.
  - Row A: Countdown card (cols 1–4, 02 section 17); SAT card (cols 5–8); Next steps card (cols 9–12, spans rows A and B).
  - Row B: My list card (cols 1–8).
  - Row C: Cal tip card (cols 1–8) only when Cal has a concrete tip; otherwise row C is empty.

SAT card
- Header `title` "SAT" + link button S "Open SAT" right.
- Body flex: ring 120 (02 section 16) with `num-l` "1450" and `caption` "Latest"; right of it, 24 gap: "Target" `caption` muted + `num-m` "1550"; "Test date" `caption` muted + `body` 500 "Sat, Dec 5 · in 50 days". 
- Footer 20 below: "Today: 20 questions on Inferences" `body-sm` left, secondary S "Start" right (the page already has its one primary).
- No score yet: ring empty with "—", text "Add a score or take a free check" and secondary S "Take the score check".

Next steps card
- Header `title` "Next steps" + `caption` muted "5 left".
- Up to 6 rows (02 section 9, 56 each): checkbox, title, subtitle with college logo 16 + name + due relative ("Rice · due in 16 days"). Checking a row: check draws (120 ms), row text turns `--ink-muted`, after 1.2 s the row collapses (height to 0, 240 ms) and the next task slides in. Undo toast "Marked done" + "Undo".
- Footer link "See all tasks".

My list card
- Header `title` "My list" + summary right `body-sm` `--ink-muted` "2 reach · 3 target · 1 likely" + link "Open list".
- Rows (6 max), 56 each: logo 32, name 15/22 500 + city `caption`, round chip of the round you're using, next date `body-sm` tabular right-aligned 72 wide ("Nov 1"), fit status chip (Neutral variant) 72 wide. 
- Recommendations live only on the Explore page; Home never recommends colleges that don't admit international students and never shows community colleges as targets.

Cal tip card
- Tinted panel `--tint-sage`, radius 16, padding 20, flex: Cal 64 (calm) left; 16 gap; text `body` `--ink` one sentence ("Rice's supplement asks about community. Your robotics club story fits there."), 12 below Ask Cal inline bar (02 section 25) prefilled placeholder "Ask Cal about this".

Empty Home (new account): only the checklist and a 3-card row of starting actions, each card = empty-state art 96 + title + one line + secondary S: "Build your list" / "Find colleges that fit your grades and budget." / "Explore colleges"; "Set your SAT target" / "Get a plan to reach it." / "Set target"; "Add a deadline" / "We'll count down for you." / "Open deadlines".

### 5.2 Phone
- Greeting `h1` 28/34, date below; primary button full width L below the date.
- Checklist: a horizontally scrolling row of the five pills under "Finish setting up · 3 of 5".
- Cards stacked, 12 gap, in this order: Countdown, Next steps (4 rows + "See all"), SAT, My list (4 rows), Cal tip.
- Countdown card on phone: number `num-xl` phone 52.

### 5.3 Home acceptance
- [ ] Exactly one primary button.
- [ ] No progress meter appears twice; no "Profile 10/100".
- [ ] All numbers tabular; no icons beside numbers.

## 6. Onboarding (`/onboarding`)

A calm, full-screen flow led by Cal. One question per screen. Takes under 5 minutes. Everything is editable later in Profile.

### 6.1 Frame (desktop)
- bg `--paper`. Top bar 64: logo lockup left (28 mark), centred segmented progress 280 wide (8 segments, height 4, gap 4, done `--ink`, current `--action`, later `--surface-3`), right link button "Skip for now" 14/20 `--ink-muted`.
- Centred column 560, top padding 96. Cal 64 (pose varies per step) left-aligned, 20 below the question `h2` 28/36 `--ink`, 8 below one helper line `body` `--ink-muted`. 32 below the controls. 40 below the controls: primary L "Continue" (disabled until valid) and, left of it, ghost L "Back" (from step 2). Enter submits.
- Transition between steps: old content x 0 → -16 and fades (160 ms), new content x 16 → 0 (240 ms `--ease-out`). Progress segment fills with width animation 240 ms. Cal changes pose with a 120 ms cross-fade.

### 6.2 Steps
1. "When do you start college?" / "We'll build your timeline from this." Controls: four option cards in a 2 x 2 grid (each 272 x 72, radius 16, border 1px `--line`, padding 16, title 15/22 500 + `caption` muted): "Fall 2027" / "Applying this year"; "Fall 2028" / "Applying next year"; "Fall 2029" / "Two years out"; "I'm already in college" / "Transfer". Selected card: border `--action`, bg `--action-tint`, a 20 check-circle top right.
2. "Where do you go to school?" / "So we can read your grades correctly." Control: country select with search (02 section 3, 44 tall), flags as 20 x 15 SVGs with radius 2. Below it, school name input (optional).
3. "What are your grades?" / "Enter them your school's way. We'll convert." Controls: grading-system select (prefilled from step 2), grade input; a live result row below: "US GPA" `body-sm` muted + `num-m` "3.8" with `caption` "on a 4.0 scale". The number animates on change (200 ms).
4. "Do you have an SAT score?" / "A practice score is fine." Segmented control "Yes" / "Not yet". Yes: a score picker: large number `num-xl` 64 centred, a slider below (track 6, thumb 24 white with `--shadow-md`, range 400–1600, step 10), minus/plus icon buttons 40 each side. Then "Target score" picker the same, defaulting to current + 100. Not yet: the target picker only and a link "Take a free 20-minute check later".
5. "English test" / "Skip if English is your first language." Option cards: IELTS, TOEFL, Duolingo, "Not yet", "Not needed"; choosing a test shows a score input with the valid range in the helper ("0 to 9 in 0.5 steps").
6. "What can your family pay per year?" / "Including tuition, housing and food." Slider $0 to $90,000+ in $5,000 steps, value shown `num-l` 40 tabular "$35,000"; under it a switch row "I'll apply for financial aid". 
7. "What might you study?" / "Pick up to three. You can change this anytime." Filter-chip grid (02 section 7.1, 36 tall on this screen) with 24 common majors and a search field; selected chips use the active style.
8. Summary. Cal 120 (happy). `h2` "Your plan is ready." `body` muted "Here's what the next months look like." A vertical timeline (left rail 1px `--line`, nodes 10 px circles): "Now" Build your list; "Oct" SAT practice toward 1550; "Nov 1" Early deadlines; "Jan 1" Regular deadlines; "Mar–Apr" Decisions. Node for "Now" filled `--action`, others outline. Primary L "Go to my plan".

Time zone: read from the browser (`Intl.DateTimeFormat().resolvedOptions().timeZone`), stored silently, editable in Settings. Never ask for it and never show a city list.

### 6.3 Phone
- Top bar 56: back chevron (from step 2) left, progress segments centred (160 wide), "Skip" right.
- Column full width, 20 side padding, top padding 32. Cal 48. Question `h2` phone 22/28.
- Option cards full width, stacked, 64 tall.
- Footer sticky: primary L "Continue" full width with safe-area padding, bg surface with top hairline.
- Pickers: the slider thumb is 28; plus/minus buttons 44.

### 6.4 Onboarding acceptance
- [ ] No time-zone list, no country names as defaults or examples in copy.
- [ ] Every step works with keyboard only (arrow keys move the slider by one step, shift+arrow by ten).
- [ ] Leaving mid-way and returning resumes at the same step.
