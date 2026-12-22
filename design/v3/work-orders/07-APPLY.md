# 07 Applications, deadlines, essays, money

On phone these four share the tabs Tracker, Deadlines, Essays, Money.

## Applications `/applications` (#116)

File: `components/applications-view.tsx`.

**Seen:** four stat boxes, a table, then a full checklist per college that repeats the table. "No deadline yet" on every row when no round is chosen.

**Idea: folders.** Each college is a folder. Its tab shows the days left.

**APP-01 Head.** "Applications". Secondary button "Add application" opens a sheet with colleges from the list.
**APP-02 One line of status** instead of four boxes: "2 in progress · 1 submitted · next due Jan 5".
**APP-03 Folder.** 1040 wide, white, 1px line, radius 20, with a tab 180×32 on the top left edge (radius 12 on the top corners) that holds "14 days left" in `ui`. Under 7 days the tab is `bad-bg` with `bad-ink`; submitted, it's `ok-bg` with "Submitted". 20 gap between folders.
**APP-04 Folder head.** Logo 40, name, round, deadline. Middle: "3 of 8 done" and the bar. Right: status select, `More`, `ChevronDown`. The whole head opens it. The nearest deadline is open first.
**APP-05 No round.** Tab says "No round yet" and the head has "Choose round", using LIST-04's select. That sets the deadline.
**APP-06 Checklist.** Two columns on laptop, grouped: Forms, Essays, Letters, Scores, Money. Row 48 high: checkbox, short task, link when there's a page for it ("Write 1 essay" opens Essays). Extra detail goes behind the row's `ChevronDown`. Shorten: "Ask 2 teachers", "Pay $75 or ask for a waiver", "Send English scores", "Submit CSS Profile".
**APP-07 Checking a box.** Check draws, text turns `ink-muted`, bar moves. Last one: "Ready to submit", button "Mark as submitted".
**APP-08 Status.** Planning, In progress, Submitted, Accepted, Waitlisted, Deferred, Not accepted. The last wording replaces "Rejected".
**APP-09 More.** College page, Remove application (confirm: "This removes the checklist").
**APP-10 Not started.** Under the folders: "Also on your list", one row each with "Start". No separate cards.
**APP-11 Phone.** Same folders, 350 wide. Status select moves inside.
**APP-12 Empty.** `folder` open: "Start your first application", button "Choose a college".

**Art from GPT:** `folder`. Also the folder tab as an SVG edge that joins the box with a smooth curve, in three fills.

## Deadlines `/deadlines` (#116)

File: `components/deadlines-view.tsx`.

**Seen:** an add form always open at the top with browser date fields, one row, then a blank page.

**Idea: a calendar strip.** Aside frame.

**DL-01 Next deadline.** Box, `calendar` bold corner. "Next: Jan 5", "Ask Ms. Lee for a letter", "in 14 days", button "Mark done".
**DL-02 Strip.** Full width, 96 high: the next 16 weeks as one line with month names. Each deadline is a 12px dot on its day; college ones ink, yours tangerine. Tapping one scrolls to its row. Weeks where three or more meet show the number. Phone: swipe, 8 weeks at a time.
**DL-03 List.** Grouped "This week", "January", "February". Row 64: checkbox, date block, title, college logo or "Yours", days left. `More`: Edit, Delete with Undo.
**DL-04 Past.** "Done and past" is closed by default.
**DL-05 Add.** Secondary button in the head, "Add deadline". Opens a sheet: What, Date, "Add a time", College (optional), "Add". One field focused on open.
**DL-06 Filters.** Chips All, Colleges, Mine, only from 8 deadlines up.
**DL-07 Time zones.** Show the student's own time in the row. The college's time shows in the opened row only. Remove the footnotes.
**DL-08 Calendar.** Quiet "Add to my calendar" downloads an `.ics` file, if the data is there. Skip if it needs new backend work, and say so.
**DL-09 Empty.** `calendar` open: "No deadlines yet", "Choose a round and its date shows up here.", buttons "Open my list" and "Add a deadline".

**Art from GPT:** `calendar`, able to show any day number in its filled square.

## Essays `/essays` (#117)

Files: `essays/essay-library.tsx`, `prompt-picker.tsx`.

**Seen:** seven full prompts always open, 3,000px on phone, small print about other applications, a large logo select.

**Idea: papers on a desk.** Aside frame.

**ESS-01 Your essays first.** Each is a sheet: white, 1px line, radius 12, 220×280 on laptop, three in a row. Top: title in `card`. Middle: its real first lines in serif 13/20, fading out by being cut at the edge, not by a gradient. Foot: "412 of 650", status. Phone: rows, 88 high. The first tile is "New essay" with `Plus`.
**ESS-02 New essay sheet.** Steps: Main essay, College essay, Own prompt. Then the prompt. Then "Start writing". This replaces the always-open form.
**ESS-03 Prompts.** Section "Main essay prompts" with a segmented Common App, Coalition, UC. Each prompt is one 56px row with a 3 to 5 word name ("Background or identity") and `ChevronDown`. Open: the full prompt and "Start this essay". One open at a time.
**ESS-04 College essays.** Section by college from the list: logo, name, "2 essays, 250 words each". Not on the list: a search field at the end.
**ESS-05 Build my essay.** Aside box, `nib` quiet corner: "Not sure what to write?", button "Find my topic".
**ESS-06 Delete** the "also works for" small print and the 57×16 links. The application's website moves into the opened prompt.
**ESS-07 Empty.** `nib` open: "Write your first essay", buttons "Start with a prompt" and "Find my topic".

## Essay editor `/essays/[id]`

File: `essays/essay-editor.tsx`.

**ED-01 Head.** Title you can edit in place. Under it: college or application, status select, "Saved". Right: "Focus" quiet, "Get feedback" main.
**ED-02 Prompt.** One line with "Show all", above the page.
**ED-03 Page.** White sheet, 712 wide, 48 padding (20 on phone), serif 18/32, grows with the text. No text box border or corner handle. Placeholder: "Start anywhere."
**ED-04 Counter.** Bottom right of the sheet, sticky: "412 of 650". Yellow in the last 5%, red over the limit with "12 over".
**ED-05 Feedback.** Before use, the aside shows one line: "Write 100 words to get feedback", with the count. No "— /100" and no large grey button. After: score in `number` with `dial` quiet, then three things to fix, each with the sentence it's about. Tapping one highlights that sentence in the text. "What's working" has one line.
**ED-06 Essay type.** Set from the prompt, so the "Community" default goes. Change it inside `More`.
**ED-07 Versions.** Inside `More`: "Version history" opens a sheet with date, words, "Restore". "Save a version" with an automatic name.
**ED-08 Phone.** Text first. Bottom bar: count, Feedback. Feedback opens as a sheet.
**ED-09 Focus.** Hides the sidebar, aside and top bar. Esc or "Done" leaves.
**ED-10 Honesty.** Cal never writes the essay. No "Rewrite" button.

## Build my essay `/essays/build`

**Seen:** three tabs with five identical boxes.

**BLD-01 One question at a time**, as in onboarding, 15 in all. Question in `section`, one example answer in `ink-muted`, a growing field. "Next" confirm, "Skip" quiet, "4 of 15".
**BLD-02 Tracks.** Segmented Roots, Turning points, Drive, with a count each.
**BLD-03 Notes.** Answers collect in the aside as small sheets you can edit.
**BLD-04 Finish.** From 4 answers on: "See my topics". Shows three topics, each with a reason from the student's own notes, and "Start this essay".

**Art from GPT:** `nib`, `dial`.

## Money `/money` (#118)

File: `components/money/cost-calculator.tsx`. The idea is already right; the page is noisy.

**MON-01 Budget box.** `surface-2`, 200 high, `receipt` bold side. "My family can pay" with one large field "$20,000 a year". Saves on its own. Under it: "3 of 6 colleges fit".
**MON-02 Receipt.** Aside, for the chosen college: white, zigzag lower edge. Tuition, Housing and food, Other, a dashed line, Average aid in minus, a total "You'd pay $14,200". Then "Fits your budget" with a green dot, or "$8,200 over" with red.
**MON-03 College rows.** 72 high: logo, name, one bar on the same scale for all (ink for what you pay, `surface-3` for aid, a thin tangerine line at the budget), the amount. Choosing a row changes the receipt. Lowest cost first. Phone: the row opens its receipt below.
**MON-04 Links.** The 11 repeated links go into the receipt: "Net price calculator" and "CSS Profile" with `ExternalLink`, 44 high.
**MON-05 No aid.** "No aid for international students" as one plain line in the row. Not a warning box.
**MON-06 Forms you need.** Section with one row per form and which colleges ask for it.
**MON-07 Share an award.** Quiet, at the end. Opens a sheet: college, amount, year. "Shared without your name."
**MON-08 Empty.** `receipt` open: "See what college will cost you", button "Explore colleges".

**Art from GPT:** `receipt`, and a zigzag edge that repeats at any width.
