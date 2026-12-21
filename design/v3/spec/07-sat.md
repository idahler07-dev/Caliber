# 07 SAT: overview, question bank, Focus player, practice tests, Bluebook shell, reports

Two players exist and must never be confused:
- **Bluebook shell** (`/mock/[testId]`, `/sat/tests/[id]` when running, `/free-sat-test`): full-screen exam window that matches College Board's Bluebook app. Its own isolated `bb-` styles. Caliber's palette, fonts and rules do not apply inside it (except accessibility).
- **Focus player** (`/sat/practice`, launched from the question bank): Caliber's own calm practice player inside the app shell, sidebar collapsed to the rail, tools and navigation visible, explanations in a side drawer.

## 1. SAT overview (`/sat`)

### 1.1 Desktop
- Title "SAT". Right: primary M "Start practice" (opens the Focus setup sheet with the recommended drill preselected).
- Row 1 (12-col grid, 16 gap):
  - Score card (cols 1–5): ring 160 stroke 12; centre `num-l` "1450" + `caption` "Latest"; right of the ring, stacked: "Reading and Writing" `caption` muted + `num-s` "720"; "Math" + `num-s` "730"; "Target" + `num-s` "1550"; a delta chip (Ok) "+60 since Aug 30". Below the card's body, a 64 tall sparkline of the last 6 scores (`--viz-1` line 2 px, points 6 px on hover only, target as a dashed `--action` horizontal line labelled "Target" in `caption`).
  - Countdown card (cols 6–8): "Test day" label; `num-xl` "50" + "days"; "Sat, Dec 5" line; link S "Change date".
  - Recommended drill card (cols 9–12): bg `--surface`, border 1px `--action-line`; `title` "Your next drill"; `body` "20 questions from your 2 weakest skills"; 2 skill tags (neutral chips) "Inferences" "Nonlinear functions"; `caption` muted "About 25 minutes"; secondary M full width "Start drill".
- Row 2: "This week" planner card (cols 1–8): header `title` "This week" + segmented "This week"/"Next week". Rows (56), one per day with work: left a 44 wide day block (weekday `caption` 600 muted "Thu" + day `num-s` "16"), then task title `body` 500 "Drill: Inferences", subtitle `caption` muted "20 questions · 25 min", right: status (Ok chip "Done" with score "16/20", or secondary S "Start" for today, or `caption` muted for future). Today's row has bg `--action-tint`. Footer link "Edit plan".
- Row 2 right (cols 9–12): Skills card: header `title` "Weakest skills"; 5 rows: skill name `body-sm`, mini bar 80, accuracy `caption` tabular right; each row clickable (starts a 10-question set on that skill). Footer link "All skills".
- Row 3: "Practice tests" card (full width): 4 test tiles in a row (each 256 wide, radius 16, border, padding 20): "Practice test 1" `title`, status: "Score 1450 · Sep 14" (done) or "Not started" muted; button secondary S "Review" or "Start". Full-test tiles show "2 h 14 min" `caption`.
- Remove: the 3 icon cards row, any "Account" tags, any timer chips in tool pills.

### 1.2 Phone
- Large title "SAT" + tab row.
- Score card full width: ring 120 left, stats right (2 x 2), sparkline under.
- Recommended drill card, then countdown as a single row card ("Test day · Sat, Dec 5 · 50 days"), then This week (today + next 2 days), then Weakest skills (3 rows), then Practice tests as a horizontal carousel of tiles (240 wide).
- "Start practice" primary L full width, placed under the score card (not sticky).

## 2. Question bank (`/sat/bank`)

### 2.1 Desktop (content column 880 centred)
- Title "Question bank". Right: none.
- Two subject cards in a row (each 432 x 160, radius 24, padding 24): Reading and Writing on `--tint-mist`, Math on `--tint-sage`. Inside: `h3` subject name, `body-sm` muted "1,820 questions", a linear progress (white track `--surface`, fill `--ink`) "412 done · 71% correct" `caption`, and a 120 x 120 illustration (image-prompts.md section 6) bottom-right, bleeding 8 px. Selected card: border 1px `--ink`. Selecting filters the table below.
- 24 below: filter chips row: "Difficulty", "Status" (Not tried, Missed, Correct, Marked), "Skill", "Order" (Recommended, Random, Hardest first). Right end: search field 240 "Search questions".
- 16 below: Recommended card (as in 1.1, compact, horizontal: text left, secondary S "Start drill" right).
- 24 below: skills table grouped by domain. Domain header row 48: `title` 17/24 600 + `caption` muted "4 skills · 640 questions"; then skill rows 52: checkbox (select several skills to practise together), skill name `body` 500, chip "Weak" (Bad variant) only when accuracy < 60% with at least 10 attempts, mini bar 96 with "41/160" tabular, accuracy `body-sm` tabular right 56 wide ("58%", or "—" if no attempts, never red for untried).
- Floating action bar when skills are selected (02 section 10 bulk bar but with a primary): "3 skills selected" + segmented "10 / 20 / 40" questions + primary S (on night: white) "Start".
- Domains: Reading and Writing: Information and Ideas; Craft and Structure; Expression of Ideas; Standard English Conventions. Math: Algebra; Advanced Math; Problem-Solving and Data Analysis; Geometry and Trigonometry. Skill names exactly as College Board names them.

### 2.2 Phone
- Subject cards as a segmented control "Reading and Writing" / "Math" with the progress line under it.
- Filter chips scroll; Recommended card full width; skills as list rows grouped by domain with sticky domain headers; tapping a row opens the Focus setup sheet preset to that skill.

## 3. Focus player (`/sat/practice`)

Calm, not full screen, keeps the app's navigation one click away. OnePrep's tool set, organised better.

### 3.1 Setup sheet (before the first question)
- Opens as a modal M (desktop) or full sheet (phone) from any "Start" button.
- Title `h3` "Practice set". Fields:
  - Skills: tags of the preselected skills with × to remove, "+ Add skill" link.
  - Questions: segmented "10" / "20" / "40".
  - Difficulty: segmented "Mixed" / "Easy" / "Medium" / "Hard".
  - Timer: segmented "Off" / "Count up" / "Pace (1:11 per question)" (Math 1:35).
  - Switch row "Show answer after each question" (on by default).
- Footer: secondary "Cancel", primary "Start set". Esc closes.

### 3.2 Desktop layout (1440 x 900)
- App sidebar collapses to the 64 rail automatically (restored after the set).
- Content panel keeps its inset frame. Inside it, the player fills the panel: top bar, body, bottom bar. No page title block.
- Top bar: height 56, padding 0 20, bottom border 1px `--line`.
  - Left: ghost S "End set" with chevron-left 16 (asks to confirm in a small popover if any question is answered: "End this set? Your answers so far are saved." buttons "Keep going" ghost / "End set" secondary).
  - Centre: segmented progress (02 section 16), width 480, with `caption` tabular "7 of 20" to its right, 12 gap.
  - Right (ghost buttons M 36, icon 16 + visible label 13/18 500, gap 6, padding 0 10): "Timer" shows the time itself `body-sm` 500 tabular "04:12" with a hide toggle (eye 16); "Calculator" (Math only, opens Desmos window); "Reference" (Math only); "Highlight" (Reading only, toggles highlight mode); "More" (menu: Line reader, Keyboard shortcuts, Report a problem).
- Body: two layouts.
  - Reading and Writing: split 50/50 with a 1px `--line` divider and a 24 x 40 drag handle centred on it (radius 8, bg `--surface`, border `--line`, six-dot glyph 12). Min pane 360. Passage pane: padding 40, `passage` style (serif 16/26) max 600 wide, `--ink`; highlights in `--warn-bg` with bottom border 2px `--warn`. Question pane: padding 40.
  - Math: single column 720 centred, padding 40 top; figures max 560 wide centred.
- Question pane contents:
  - Header row 40: number box 28 x 28 radius 8 bg `--ink`, number 14/20 600 white; 12 gap; skill tag (neutral chip) "Inferences"; difficulty dots `caption` muted (●●○ = Medium) right; mark-for-review icon toggle (flag 16, label "Mark", turns `--warn-ink` with filled flag when on); eliminate toggle "Cross out" (icon "ABC" with slash 16) right.
  - Stem `body-lg` 18/28 `--ink` 24 below; max 640.
  - Choices 24 below, 12 gap: each 56 min height, radius 10, border 1px `--line-strong`, bg `--surface`, padding 12 16, letter circle 28 (border 1.5 `--ink-2`, letter 14/20 600) + 16 gap + text `body` 16/24.
    - Hover: bg `--surface-2`.
    - Selected: border 2px `--ink` (no colour), letter circle filled `--ink` with white letter.
    - After checking (if "Show answer after each" is on): correct choice border 2px `--ok`, bg `--ok-bg`, letter circle `--ok` filled, check-circle 20 `--ok` at right; the student's wrong choice border 2px `--bad`, bg `--bad-bg`, x-circle 20 `--bad` at right. Others opacity 0.6. No shaking, no sounds, no confetti.
    - Crossed out (eliminate mode): text and letter `--ink-faint`, a "Restore" link S replaces the right side. (No strikethrough line in the Focus player; it is muted instead.)
  - Student-produced response (Math grid-ins): input 200 x 48 radius 10 `num-s` centred, with the answer preview below "Answer preview: 3/4" `caption`.
- Bottom bar: height 64, padding 0 20, top border 1px `--line`.
  - Left: "Ask Cal" secondary M with Cal 20, and "Explanation" secondary M (enabled after the student answers; inside the free daily quota there is no paywall).
  - Right: ghost M "Back" (disabled on question 1), primary M "Check" (before answering it is disabled; after selecting a choice it becomes enabled; after checking it changes to "Next" with arrow-right; on the last question "Finish set").
  - Keyboard: A–D select, Enter check/next, ← → previous/next, M mark, E explanation, ? shortcuts.
- Explanation drawer (desktop): floating right drawer 440 wide (02 section 15), over the question pane, scrim at 16% (lighter than modals), "Pin" turns it into a 400 wide docked column that narrows the question area.
  - Header 64: `title` "Question 7" + close.
  - Tabs: "Explanation" (default), "Ask Cal".
  - Explanation tab: "Correct answer" block: radius 16, bg `--ok-bg`, border 1px `--ok-line`, padding 16: `caption` 600 `--ok-ink` "Correct answer" + `body` 500 "C. It suggests that the policy had limited effects." Then a step list (vertical rail 1px `--line`, 20 px numbered circles `caption` 600): 3–5 steps, each `body` 15/24, max 3 sentences. Quotes from the passage show as a block with a 2px `--line-strong` left border, `passage` 15/24, highlighted phrase in `--warn-bg`. Then "Why the others are wrong" as a 3-row list: letter + one sentence each. Total explanation never longer than about 180 words; longer source explanations are cut to this structure.
  - Ask Cal tab: chat (08 file section 4) scoped to this question, with 3 suggestion rows: "Explain it more simply", "Show a similar question", "Why is B wrong?".
- Set summary (after "Finish set"): replaces the body. Centred column 560: Cal 64 (happy if ≥ 70%, calm otherwise); `h2` "16 of 20 correct"; `body` muted "Inferences improved from 58% to 64%."; a row of 20 small squares (16 x 16 radius 4; correct `--ok`, wrong `--bad`, skipped `--surface-3`), clickable to review that question; buttons: secondary L "Review mistakes", primary L "Next drill".
- Calculator: the real Desmos calculator from the official Desmos API, in the floating window described in section 12. Math sets only.

### 3.3 Phone (390)
- Not split. Top bar 52: close icon (×) left, segmented progress (flex) centre with "7/20" `caption`, More icon right (menu has Timer, Calculator, Reference, Highlight, Report).
- Reading: passage first in a collapsible card (max height 40vh with a "Show full passage" link; expands to full), then the question below; a floating "Passage" chip at the top-right toggles back to it.
- Choices 56 min height, full width.
- Bottom bar 64 + safe area: "Explanation" ghost icon button left, "Ask Cal" Cal icon button, primary L "Check" filling the remaining width.
- Explanation opens as a bottom sheet at 70% height (draggable to 92%).

## 4. Practice tests (`/sat/tests`)

### 4.1 Desktop
- Title "Practice tests", description "Full-length, adaptive, timed like test day."
- Grid of test cards (3 per row, 16 gap; each 362 x 200): `title` "Practice test 3"; `caption` muted "Adaptive · 2 h 14 min · 98 questions"; status area: not started = secondary M "Start test" (no primaries in the grid); in progress = Warn chip "In progress · Module 2" + secondary "Resume"; done = `num-m` "1450" + `caption` "Oct 4" + link S "See report".
- Above the grid, a single info line in `body-sm` muted: "Tests open in a full-screen exam window. Have 2 h 30 min free." (one line, not a box).
- Starting a test goes through the Bluebook intro screens (section 5.6), never straight into a question.

### 4.2 Phone
- Cards stacked. Starting a test on a phone shows a sheet: "Practice tests work best on a laptop, like the real test." with secondary "Start anyway" and primary "Remind me on my laptop" (adds a task). No warning colours.

## 5. Bluebook shell (full-length tests and the free score check)

Goal: a student who practises here must feel no difference on test day. Match College Board's Bluebook app 1:1 at 1440 x 900 and 1280 x 800. Before building, collect reference screenshots from College Board's official Bluebook practice (in the Bluebook app and the public Bluebook tour) and overlay them at 50% opacity to check every element. Where this spec and the real Bluebook differ, the real Bluebook wins.

### 5.1 Isolation
- Everything under `.bb-root`, `position: fixed; inset: 0; z-index: 100`. No Caliber sidebar, no Caliber fonts, no Caliber colours. The Caliber logo appears nowhere in the exam window.
- Tokens (keep or correct against the reference): `--bb-bg #FFFFFF`, `--bb-chrome #F4F6FA`, `--bb-ink #1E1E1E`, `--bb-muted #525866`, `--bb-border #D0D5DD`, `--bb-border-strong #4B5563`, `--bb-blue #2F5BEA`, `--bb-blue-hover #2448BD`, `--bb-blue-tint #EEF2FF`, `--bb-red #C41E3A`. UI font: system UI stack; passage font: the serif Bluebook uses (verify; Georgia-like fallback).

### 5.2 Header (64 tall, padding 0 24, three columns 1fr auto 1fr)
- Left: section title 16 600 "Section 1, Module 1: Reading and Writing"; under it "Directions ▾" 13 link that opens the directions panel (dropdown panel 640 wide under the header, radius 0 0 10 10, padding 24 28, body 15/24, yellow "Close" pill button bottom-right as in Bluebook).
- Centre: timer 20 600 tabular "31:52"; under it a "Hide" pill (12, border 1px `#9CA3AF`, radius full, padding 2 12). Hidden state shows a clock icon and "Show". In the last 5 minutes the timer cannot be hidden and a toast-like banner appears once ("5 minutes remaining") as in Bluebook.
- Right: tool buttons, icon (20) over label (11), padding 4 6, radius 6: Reading and Writing: "Highlights & Notes", "More". Math: "Calculator", "Reference", "More". More menu: "Help", "Shortcuts", "Assistive technology", "Line reader", "Unscheduled break".
- Calculator (Math): the real Desmos graphing calculator from the official Desmos API in a Bluebook-style panel, see section 12.2. Reference: the Bluebook reference sheet in a draggable panel with the formulas image, exactly as Bluebook (already in `BluebookReferenceModal.tsx`).
- Under the header: the Bluebook dashed multicolour rule, 2 px tall, repeating-linear-gradient exactly as in the reference.

### 5.3 Body
- Reading and Writing: split panes with a vertical divider and the Bluebook drag handle; expand buttons ("Expand passage", "Expand question") at the top-right of each pane. Passage pane padding 28 36 48, passage 17/29 serif. Question pane same padding.
- Math: single centred column for most questions; split only where Bluebook splits (questions with long data).
- Question header bar: grey bar (`--bb-chrome`) 32 tall, radius 6 (check against the reference): black square with white question number at left, "Mark for Review" with bookmark outline icon (filled red-ish when marked), right side "ABC" option-eliminator toggle (strike icon).
- Answer choices: rounded rectangles, 1px `--bb-border-strong`, radius 8, min height 50, letter in a 26 px circle at left; selected: 3px `--bb-blue` border and filled blue letter circle; eliminator mode shows a circled letter button to the right of each choice, and an eliminated choice gets a horizontal line through the text and is greyed (Bluebook parity: this strikethrough is allowed only inside the Bluebook shell).
- Student-produced response: the Bluebook input box with "Answer Preview" exactly as Bluebook.

### 5.4 Footer (64 tall, top border 1px `--bb-border`, three columns)
- Left: candidate name 14 600 (the student's real name; "Practice Candidate" only if unknown).
- Centre: black pill button "Question 7 of 27 ▴" (bg `#1E1E1E`, white 14 600, radius full, padding 8 16). Opens the question navigator popover above it (560 wide): title "Section 1, Module 1: Reading and Writing Questions", legend row (Current: location pin; Unanswered: dashed box; For Review: red bookmark), grid of question boxes 36 x 36 (answered = solid blue-outlined box with number; unanswered = dashed border; current = pin above), and "Go to Review Page" pill button at the bottom.
- Right: "Back" and "Next" buttons: pill, bg `--bb-blue`, white 14 600, padding 10 24, radius full; hover `--bb-blue-hover`. On the last question "Next" goes to the review page.

### 5.5 Review page ("Check Your Work")
- Title "Check Your Work" centred 28 600, short instruction 15/24, the same grid of question boxes as the navigator but larger (48 x 48) in a centred card, and the "Next" button that submits the module. Exactly as Bluebook.

### 5.6 Intro, break and end screens
- Before the test: Bluebook-style "Practice Test" intro (title, "Timing", "Scores", "Assistive technology", "No device lock" sections as Bluebook shows), then "Ready" with "Next".
- Between sections: the 10-minute break screen: large timer "9:58" centred, "Remaining Break Time", "Practice Test Break" heading, instructions list, and a "Resume Testing" button (enabled at any time in practice). Background `--bb-bg`.
- After the last module: "You're All Finished!" screen, then a "Return to Home" button that lands on the Caliber score report (section 6).

### 5.7 Phone
- The Bluebook shell is laptop-only on test day; on a phone show the sheet from 4.2. If the student continues, render the shell at a min width of 1024 with pinch zoom and a notice bar at the top (32 tall, `--bb-chrome`): "Rotate your phone or use a laptop for the real layout."

## 6. Score report (after a test or score check)

### 6.1 Desktop (content column 960)
- Breadcrumb "Practice tests › Practice test 3".
- Hero card: left `caption` muted "Total score" + `num-xl` "1450" + `body` muted "out of 1600"; right a 400 wide range bar showing the score on 400–1600 with the target dot and the student's previous score as a hollow dot; delta chip "+40" (Ok).
- Section scores row: two cards side by side: "Reading and Writing 720" and "Math 730", each with `num-l` + a range bar 200–800.
- "By skill" card: table: skill, questions "8/10", accuracy bar, time per question; sorted weakest first; rows link to a drill on that skill (secondary S "Practice").
- "Questions" card: grid of numbered squares per module (as in Bluebook review) coloured by result; click opens the question in review mode (section 7).
- Primary M "Practise weakest skills" in the title row; secondary M "Review all questions".
- Only two bar colours: correct `--ink` and missed `--viz-5`.

### 6.2 Phone
Hero stacked, section cards stacked, by-skill as list rows, question grid wraps.

## 7. Review (`/sat/review`)
- Title "Review". Filter chips: "Missed", "Marked", "All"; "Source" (Practice tests, Focus sets, Score check); "Skill".
- List rows (64): question number + source `caption`, skill tag, result dot (`--ok` / `--bad`), time spent `caption` tabular, "Reviewed" check when opened. Clicking opens the question in the Focus player layout (read-only), explanation drawer open by default, with "Previous mistake" / "Next mistake" in the bottom bar.

## 8. Progress (`/sat/progress`)
- Title "Progress". Row of 4 stat cards: "Questions done 1,204"; "Accuracy 71%"; "Time per question 1:18"; "Study streak 6 days" (no flame icon; plain number).
- Score history chart card: line chart (02 section 16), x = dates, y = 400–1600 (or 200–800 per section via segmented "Total / R&W / Math"), target dashed line.
- Accuracy by domain card: horizontal bars per domain, with question counts `caption`.
- Pacing card: for each difficulty (Easy, Medium, Hard), a range band showing the typical pace (`--viz-5` band) and the student's average (dot `--action`) with seconds labels.
- Activity card: a 26-week heatmap (cells 12 x 12, gap 3, radius 3), 5 steps from `--surface-3` to `--ink`; legend "Less ▢▢▢▢▢ More" `caption`.

## 9. Vocab (`/sat/vocab`)
- Title "Vocabulary". Deck card centred 560 x 340: word `h1` 36/44 centred, part of speech `caption` muted, tap/space to flip (rotateY 180°, 320 ms, perspective 1200; reduced motion: cross-fade). Back: definition `body-lg`, example sentence `body` `--ink-muted` (no italics anywhere in the UI). Buttons below: "Didn't know" secondary, "Knew it" primary. Progress "12 of 30" `caption` above the card.
- Phone: card full width 4:3; swipe left/right as the two answers with a 24° max tilt and the label fading in.

## 10. Official scores (`/sat/official`)
- Title "Official scores". Table of entered scores (date, total, R&W, Math, source). Primary M "Add score" opens modal: date picker, three number inputs with ranges, optional upload of the score report PDF (drop zone 120 tall dashed).

## 11. Free SAT score check (`/free-sat-test`, public)
- Landing step (Caliber styling, public header/footer): centred column 640, `display` 56/60 phone 34/40 "Find your SAT score in 20 minutes."; `body-lg` muted "20 adaptive questions. Scored like the real test."; primary XL pill "Start the check"; under it 3 inline facts `body-sm` muted with dots between: "20 questions · 20 minutes · No sign-up to start".
- The check runs in the Bluebook shell (section 5) with a single 20-question module.
- Result: Caliber styling. Score card as section 6.1 hero (range "1380–1460" estimate, `num-xl` midpoint), two lines of what it means, and a sign-up card: `h3` "Save your score and get a plan", primary L "Create free account". "Skip" is a link button S, never a primary.

## 12. Calculator: the real Desmos, through the official API

Already built and merged in PR #104 (`src/lib/sat/desmos.ts`, `src/components/sat/desmos-window.tsx`). Keep its logic; restyle only as below. Never replace it with a fake or home-made calculator when the key is present.

### 12.1 How it loads
- Script: `https://www.desmos.com/api/v1.11/calculator.js?apiKey=<key>`, key read from `NEXT_PUBLIC_DESMOS_API_KEY` (Vercel environment variables). Loaded once, lazily, the first time the student opens the calculator; show a 240 ms skeleton of the calculator area while it loads.
- Modes: segmented "Graphing" / "Scientific" in the window header. Graphing uses the digital SAT setup Bluebook uses: keypad and expression list on, settings menu and zoom buttons on, no folders, images, notes or links. Scientific uses the QWERTY keyboard option.
- The "powered by desmos" mark stays visible (Desmos API terms). Do not hide or cover it.
- The calculator state (expressions) persists for the whole test or set, also when the window is closed and reopened, and resets for the next module, as in Bluebook.
- No key, or the script fails: the built-in quick-arithmetic calculator opens instead, plus a link button S "Open Desmos in a new tab" (opens desmos.com's SAT calculator in a 540 x 640 popup). No error text beyond that link.

### 12.2 In the Bluebook shell (full tests, score check)
- Match Bluebook's calculator panel: opens from the header "Calculator" button; a floating panel with a dark title bar (40 tall, bg `#1F242D`, white 14 600 "Calculator" at left, Graphing/Scientific switch, then "Expand" and close icon buttons 32 at right), the Desmos calculator filling the panel.
- Default size 480 x 600 (graphing) or 360 x 520 (scientific), first position: left 24, top 88 (below the header), so it covers the passage pane, not the question.
- Drag by the title bar; the title bar can never leave the viewport. Resize from the bottom-right handle (min 320 x 400, max 80% of the viewport); arrow keys resize when the handle has focus.
- "Expand" docks it as a full-height left column at 45% width that pushes the question to the right (Bluebook's expanded mode); pressing it again restores the floating panel at its last position and size.
- Uses `bb-` styles only; no Caliber colours, radius 8, shadow `0 8px 24px rgba(0,0,0,0.18)`.

### 12.3 In the Focus player
- Same component in Caliber styling: header 40 tall, bg `--surface-2`, title `label` 13/18 600 `--ink`, segmented control S, icon buttons S (dock, close); window radius 16, border 1px `--line`, `--shadow-lg`. Default 400 x 560 at the right edge of the question pane (right 24, top 80). Dock puts it in a 400 wide right column (the explanation drawer and the docked calculator never show at the same time; opening one closes the other).
- Shortcut: C toggles the calculator.

### 12.4 Phone
- Opens as a bottom sheet at 70% height (draggable to 92%), Desmos fills the sheet, mode switch in the sheet header. No floating window, no docking.

### 12.5 Acceptance
- [ ] With the key set, the calculator is the real Desmos graphing and scientific calculator, with the "powered by desmos" mark visible.
- [ ] Expressions survive closing and reopening within a module.
- [ ] Without the key, the fallback appears with the new-tab link and nothing breaks.
