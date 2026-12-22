# 05 SAT: every page and control

Two different feels, on purpose. **Practice** is calm and ours, at OnePrep quality. **Tests** match Bluebook exactly. Files are in `src/components/sat/` and `src/components/bluebook/`.

## A. Overview `/sat` (#111)

**Seen:** a peach box with a book and sunrise, "0 of 20 answered", native ▶ arrows, a date field, a score form, five links in two columns with a hole, a trademark line. "Start 5 questions" opens a form, not questions.

**Idea: today's answer sheet.** Aside frame.

**SAT-01 Today box.** `surface-2`, 240 high, `answers` bold side. "Today" in `small`, "5 questions, about 7 minutes" in `section`. Under it, a row of bubbles, 20px each, one per question in today's set; answered ones fill in ink. Main button **"Start 5 questions" goes straight to the first question** at `/sat/practice` with a mixed default set (weakest skills first, or mixed when there's no data). Beside it, quiet "Customize" opens PRAC-01. When done: "Done for today", button "Do 5 more". On the free plan, "15 left today" shows only when 5 or fewer are left. Files: `app/(app)/sat/page.tsx`, `sat/practice-client.tsx`.

**SAT-02 Goal box.** Aside. No date: "When's your SAT?", button "Set date", `flag` quiet tile. With a date: days left in `number`, the date, and quiet "Change". "Change" opens a sheet with one date field and one target score field (400 to 1600, steps of 10). No native date input on the page.

**SAT-03 Score box.** Aside. Hidden until there's a score. Then: total in `number`, two rows (Reading and Writing, Math) with bars, link "See progress". Without a score, one row: "Take a test to see your score", `ChevronRight`.

**SAT-04 Skills.** Section "Skills". Two groups of four rows: name, bar and "62%" once there are at least 5 answers; before that just the name and "Practice". Rows 56 high, whole row links to that skill. The weakest has the word "Weakest" in `meta`, not a colour.

**SAT-05 More ways.** Remove the five links; the menu has them.

**SAT-06 Official scores.** Move to Progress as "Add an official score". Remove the trademark line here; it stays in the footer.

**Art from GPT:** `answers`, `flag`.

## B. Question bank `/sat/bank` (approved: before and after, then OK)

**BANK-01 Bank cards.** The dark cards stay. `night` flat, no gradient. Title in `section`, "12 of 32 solved" in `small`, bar only after the first answer. White button "Browse 32 questions" with the real count, never "Open". Art: `layers` in tone night, side, replacing the tilted logo. If only one bank is on, the card takes the full width, 200 high.

**BANK-02 Skills list.** Eight equal "Not started" rows become two lists, Reading and Writing, and Math. Each row 56 high: name, "4 questions", then solved and accuracy only when they exist. Whole row is the link; today the target is 24px high. Remove "• –".

**BANK-03 Progress pill.** Remove it; Progress is in the menu.

**BANK-04 More ways.** Four tiles whose text is cut off on phone ("Timed, like…") are removed. Keep one row at the end: "Prefer a full test? Practice tests", `ChevronRight`.

**BANK-05 Bank page `/sat/bank/[bank]`.** Two dark cards, 712 wide in total: Reading and Writing with `layers`, Math with `graph`, both `night` side. Same button rule. Below them, the domain list from BANK-02, so the page isn't empty.

**BANK-06 Section page: filters.** Chips (SYS-16): Difficulty (Easy, Medium, Hard, more than one), Status (All, Unseen, Missed), and a switch chip "Skip Bluebook questions" with an `Info` that says "Saves questions that also appear in practice tests". Only the last one needs explaining.

**BANK-07 Section page: topics.** Domain heads with a checkbox, then topic rows, 56 high: checkbox, name, "3 of 14", bar on laptop only. The row toggles the checkbox. A chevron opens its skills.

**BANK-08 Start bar.** Appears when a topic is chosen, as in `oneprep/app/question-bank-rw-selected-pill-bar-1440.png`. A graphite pill, 56 high, 24 above the bottom, centred on the content: "2 topics, 18 questions", quiet "Clear", white button "Start". On phone it sits 12 above the tabs, 350 wide, and the list gets 96 extra bottom padding so the last row isn't hidden. Remove the second Start button, "Practice all topics" stays as the head's secondary button when nothing is chosen.

**BANK-09 No match.** `lens` open, "No questions match", button "Clear filters".

**Art from GPT:** `layers`, `graph` in tone night. `lens`.

## C. Practice `/sat/practice` (#108) and explanation (#109)

**PRAC-01 Setup is a sheet**, not a page of four selects. Title "Customize". Section (Mixed, Reading and Writing, Math: segmented). Topics (multi-select). Difficulty (three chips). Status (All, Unseen, Missed: segmented). Number of questions (5, 10, 20: segmented). Bottom: "18 questions match", main button "Start". Remember the last choice. The plain page `/sat/practice` opens with this sheet's content in the page, 640 wide, left-aligned.

**PRAC-02 One layer.** The setup form is still in the page behind the player. Remove it from the DOM while playing.

### Player, top

**PRAC-03 Exit.** `Close` 44 circle at the left, not a back arrow. Goes back to where the student came from. Answers are already saved, so no warning.

**PRAC-04 Timer.** Centred, one line: "1:24" in tabular `ui`, `Pause` 40 circle, `EyeSlash` 40 circle. Today it's stacked over a "Hide" pill. Hidden: just the `Eye` button. Paused: the question is covered by a plain panel, "Paused", button "Resume".

**PRAC-05 Tools.** Right side: Reference, Calculator (Math), Notes (when there's a passage), Hint. 20px icon over a 12px label on laptop, icon only on phone, 44 targets. Open tool: `surface-2` circle and ink icon. Reference and Calculator also close with Esc.

**PRAC-06 Calculator.** Desmos in a movable panel, 400×520, opening at the right so it doesn't cover the choices. If the window is under 1100, the question moves left to make room. Phone: bottom sheet at 60% height, with the question scrolling above it. Check the live API key: locally a "Trial Key" message shows.

**PRAC-07 Reference.** Panel 420 wide, right side; sheet on phone.

### Player, question

**PRAC-08 Question bar.** Number in a 32px ink square, radius 8. Then "Mark for review" with `Bookmark` (on phone, icon only). Right: the cross-out button, 40 circle, pressed state filled. Bar has no blue fill; a hairline under it.

**PRAC-09 Text.** Passage and question in the serif `font-passage`, 17/28, measure 620. Math in KaTeX. Two columns with a draggable divider at 1024 and up when there's a passage; one column otherwise, 640 wide and centred in the player. On phone the passage comes first, then the question.

**PRAC-10 Choice row.** At least 56 high, radius 12, 1px line, 16 padding, letter in a 28px circle, text in serif.

| State | Row | Letter | Extra |
|---|---|---|---|
| Rest | white, `line` | outline, `ink-2` | |
| Hover | `surface-2` | same | |
| Chosen | 2px ink border | ink fill, white letter | |
| Crossed out | text at `ink-faint` with one line through | outline | "Undo" at the right |
| Checking | same as chosen, letter must not turn grey | spinner ring | 150ms delay |
| Right | `ok-bg`, 2px `ok` border | green fill, white check | "Correct" for screen readers |
| Your wrong answer | `bad-bg`, 2px `bad` border | red fill, white x | "Your answer" |
| Skipped ones | rest at 60% | | |

Today a wrong answer stays dark with a small red x. Border width must not move the text.

**PRAC-11 Typed answers.** Field 160 wide, 56 high, 20px numbers. Under it: "Your answer: 7/2" drawn as math. Accepts 3.5, 7/2 and -4.

### Player, bottom

**PRAC-12 Bar.** 72 high, hairline above. Left: "3 of 5" in `ui`, opens the question list. Right: one button.

**PRAC-13 Main button.** "Check" (disabled until there's an answer), then "Next question", then on the last one "See results". 48 high; on phone it fills the width left. Enter presses it.

**PRAC-14 After checking.** Remove the red banner and the two repeated Explanation buttons. In the page, right under the choices: "Not quite. It's A." or "Correct." in `card`, one sentence on why, and the button "See why". Yellow is for "Marked for review" and low time, never for an answer.

**PRAC-15 Why did you miss it?** One line of chips under it: "Careless", "Didn't know it", "Ran out of time", "Misread". 36 high, 44 on phone. One tap saves and shows a check.

**PRAC-16 Ask Cal.** Quiet button beside "See why", `chat` icon and "Ask Cal". On phone it's inside the explanation. **Bug:** it sends garbled text when the question has a table. Send the table as rows of "column: value".

**PRAC-17 Hint.** Opens under the question as a `surface-2` strip with the text. Button is off after use, not hidden.

**PRAC-18 Keyboard.** 1 to 4 or A to D choose, X crosses out, M marks, H hint, Enter checks and moves on.

**PRAC-19 Results.** After the last question: "4 of 5" in `number`, a row of five bubbles filled green or red, skills with their result, then "Practice 5 more" (main) and "Back to SAT". `trophy` only for 5 of 5.

### Explanation

**PRAC-20 Panel.** Laptop: 480 wide at the right, the page stays bright and usable, question shifts left. Not a dimmed sheet. Phone: full sheet with a handle.

**PRAC-21 Contents, in order.** Right answer line. "Why it works": 2 to 4 numbered steps, one idea each, math on its own line. "Why the others don't": one short line per letter, yours first. "Remember": one rule in a `surface-2` strip. Then buttons: "Similar question" and "Ask Cal". Reference: `oneprep/player-explanation-1440.png`.

**PRAC-22 Report.** Inside `More`: "Report a mistake", opens a small form with four reasons.

**Art from GPT:** none in the player. UI icons at 20px: Calculator, Formula, Strikethrough, Lightbulb, Highlighter, Bookmark. `trophy` for results.

## D. Practice tests `/sat/tests` (#111)

**TEST-01 Start box.** 712 wide, `surface-2`, `stopwatch` bold side. "Full practice test", "2 hours 14 minutes, with a break". Segmented: "Full test", "One section", "Quick". The line under it changes: "One section, about 64 minutes", "8 questions, 20 minutes". If One section: a second segmented for the section. Main button "Start test". Today the controls are 30 to 34px high and stacked.

**TEST-02 Unfinished test.** If one exists, it replaces the start box: "Math, module 1", "12 of 22 answered, 18 min left", main "Resume", quiet "Start a new one". Remove the dark square card, and don't list the same test again below.

**TEST-03 Past tests.** Rows, 64 high: date, type, score, `ChevronRight`. No list when there are none.

**TEST-04 Free limit.** When the free test is used: start box says "You've used your free test", buttons "See plans" and "Practice questions instead".

## E. Test runner `/sat/tests/[id]` and `/mock/[testId]` (#112)

Match `../references/bluebook/*` and its `NOTES.md`. These measures replace our system here only. Use one runner: `BluebookExamShell`. `test-runner.tsx` should render through it.

**RUN-01 Colour.** Define `--exam-*` tokens in `bluebook.css`: header and footer `#E9EDF9`, dashes `#35363A`, question bar `#F2F0F3`, choice line `#8C8C8C`, button blue as in the reference. **No orange here:** today's orange Next and the peach "Caliber timed practice" strip go. The banner says "THIS IS A PRACTICE TEST".

**RUN-02 Header.** Section title left ("Section 1, Module 1: Reading and Writing"), with "Directions" and a chevron under it. Timer centred, "Hide" pill under it. Right: Highlights & Notes or Calculator and Reference, then More. On phone the title shortens to "Module 1: Reading" instead of being cut off.

**RUN-03 Question bar.** 32px black number box, "Mark for Review" with bookmark, ABC cross-out box at the right.

**RUN-04 Choices.** 1px `#8C8C8C`, radius 8, 22px letter circle. Chosen: 2px blue. Cross-out letter outside the row at the right.

**RUN-05 Divider.** 3px grey with a 12×26 grip and two half-size buttons. Arrow keys move it.

**RUN-06 Footer.** Student name left, "Question 4 of 27" black pill centred opens the navigator, "Back" and "Next" blue pills right.

**RUN-07 Navigator.** Popover from the pill. Legend, 10 columns of 32px squares: answered solid blue, unanswered dashed, marked with a red bookmark, current with a pin. "Go to Review Page".

**RUN-08 Time.** Under 5 minutes the timer turns red once and can't be hidden.

**RUN-09 Leave.** "Leave the test?" "Your answers and time are saved." Buttons "Stay" (confirm) and "Leave".

**RUN-10 Break.** Dark `#181818` screen, left box with the time, yellow "Resume Testing" pill, rules at the right.

**RUN-11 Finished and results.** Finish screen as in the reference with `trophy` instead of confetti. Then our own results page: total in `number`, two section scores, domain bars, list of missed questions, main button "Review 8 missed".

**RUN-12 Connection.** Lost network: a small strip "Saved on this device. We'll sync when you're back." Never block the test.

## F. Review `/sat/review`

**REV-01 Top box.** "8 to review", `marked` bold corner, main button "Review 8 questions".
**REV-02 Chips.** Section, Skill, Reason, each with counts.
**REV-03 Rows.** 72 high: skill, first line of the question, the reason ("Careless") in `small`, days ago, `ChevronRight`. "Marked for review" ones have a filled `Bookmark`.
**REV-04 Opening one** uses the player with the old answer hidden. "Try again" first, then the explanation.
**REV-05 Empty.** `marked` open: "Nothing to review", "Missed and marked questions come here.", button "Start 5 questions". Remove the small icon in the large box.

## G. Vocab `/sat/vocab`

The core is good. Polish it.

**VOC-01 Head.** Topic select 240 and "Shuffle" quiet button on one line, title above.
**VOC-02 Deck tabs.** Segmented: "All 60", "Learning 12", "Known 8". Use "Known", not "Mastered", so it matches the button.
**VOC-03 Card.** 560×340 (350×300 on phone), white, 1px line, radius 20. Behind it, the next card's edge, 8px lower and 16 narrower, so it's a real deck. Not pale blue. Word 32px, part of speech in `small`. The card turns in 240ms: meaning in `section`, one example with the word in weight 600.
**VOC-04 Buttons.** Under the card: previous 44 circle, "Still learning" (secondary), "Got it" (confirm), next 44 circle. 48 high. "Got it" slides the card right, "Still learning" left.
**VOC-05 Keys.** Space turns, arrows answer. Show the hint on laptop only, once.
**VOC-06 End.** "Deck done", "18 known, 6 to learn", `cards` quiet corner, main "Practice these 6". Move the "Practice Craft and Structure" link here.

## H. Progress `/sat/progress` (#110)

**Idea: one clean chart, then a list.** Reference: `oneprep/analytics-*`.

**PROG-01 Empty.** `bars` open: "Your progress starts here", "Answer 10 questions to see your first chart.", button "Start 5 questions". Today the only link is 24px high and stretched across the page.
**PROG-02 Top strip.** One bordered row, three cells split by hairlines: Estimated score, Questions answered, Accuracy. A cell with no data is left out. No peach.
**PROG-03 Score line.** 1040×280 chart. X: dates. Y: 400 to 1600, four lines. Ink line 2.5 thick, dots at tests, a dashed tangerine line at the goal with "Goal 1450". Hover or tap shows the date and score. Needs two scores; with one, show the score and "One more test draws your line".
**PROG-04 Activity.** Twelve weeks of squares, 14px, four steps from `surface-3` to `brand-deep`. Label "42 questions in 12 weeks". Each square has a text label.
**PROG-05 Skills.** Table: Skill, Accuracy bar, Answered, Average time. Weakest first. Row opens practice for it. Phone: name, bar, percent.
**PROG-06 Why you miss.** One stacked bar with the four reasons and counts. Shown after 10 reasons.
**PROG-07 Official scores.** Rows with date and three scores, "Add an official score" opens a sheet: date, Reading and Writing, Math (200 to 800, steps of 10). The total adds itself.
**PROG-08 Table view.** Quiet "Show as table" under each chart.

## I. Official questions `/sat/official`

**OFF-01 No logo.** Remove the College Board logo. Title "Official questions". RULES.md allows the words only in the question bank.
**OFF-02 Top box.** "How it works" becomes three numbered lines and the button "Open the official site" with `ExternalLink`. `answers` quiet corner.
**OFF-03 Topic rows.** Instead of 24 chips: each row has the topic name, total, and one aligned bar split in three (easy, medium, hard) on the same scale for all rows. Opening a row shows three buttons: "Easy 235", "Medium 148", "Hard 138", 40 high, 44 on phone.
**OFF-04 Colour.** Three greys to ink, not navy.
**OFF-05 Menu.** The menu highlights "Question bank" here, not "Overview".
