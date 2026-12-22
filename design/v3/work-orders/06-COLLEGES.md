# 06 Colleges

Files: `src/components/colleges/*`.

## Explore `/colleges/explore` (#113)

**Seen:** a table on laptop with 32px add buttons, 11 and 12px headings, filters shorter than a finger, and peach tags on phone but dots on laptop. Phone is 10px wider than the screen.

**Idea: a catalogue.** Big logos, one clear number.

**EXP-01 Head.** "Explore colleges". The real count at the right of the search: "214 colleges".
**EXP-02 Search.** 48 high, full width of the frame, `explore` icon, placeholder "College, city or major". `Close` clears it.
**EXP-03 Filter chips.** One row: Fit, Aid, Cost, Testing, State. SYS-16. Add Cost ("Up to $20,000 a year"), with the budget from Profile filled in. Phone: "Filters" with a count, and Sort. The phone sheet is good; keep it.
**EXP-04 Sort.** Quiet, at the right: "Best fit" and `ChevronDown`. Best fit, Admit rate, Cost, Name.
**EXP-05 Row, laptop.** 80 high, hairlines, no outer box. Logo 48, name in `card`, city in `small`, then three aligned columns: **You'd pay** ("$14k" and "a year" under it), **Admit rate** ("9%"), **Fit** (dot and word). Then the add button. Whole row links to the college.
**EXP-06 Row, phone.** Logo 48, name, city, under it "$14k a year" and Reach. Add button 44 at the right. No peach.
**EXP-07 Add button.** 40 circle, 1px line, `Plus`. Added: ink fill, white `Check`. Tooltip "Add to list" or "On your list". Tapping again removes it with an Undo toast. At the free limit of 8: a sheet, "Your list is full", "See plans" and "Edit my list".
**EXP-08 Column heads.** `small`, `ink-muted`, sticky. `Info` on "You'd pay" says where it comes from. This replaces the sources footnote.
**EXP-09 Missing numbers.** "Not published" in `ink-muted`, never a dash.
**EXP-10 More.** "Show 12 more" secondary button, centred, 40 high. Today it's 32.
**EXP-11 No match.** `lens` open: "No colleges match", names the filter most worth removing, button "Clear filters".
**EXP-12 Loading.** Eight skeleton rows the same height.

**Art from GPT:** `lens`.

## My list `/colleges/list` (#114)

**Seen:** each row repeats a sentence like "9% admit rate makes this a Reach". A native select, up and down arrows and a bin sit on each row.

**Idea: a shelf in three parts.** Aside frame.

**LIST-01 Balance.** Aside box: "6 colleges". One bar in three parts, red, yellow, green, with counts and words below. One line of advice: "Add 1 safety", linking to Explore with Fit set to Safety. When balanced: "Good balance".
**LIST-02 Three groups.** Reach, Match, Safety, each a heading with its dot and count. An empty group is one dashed row, 72 high: "Add a safety" with `Plus`.
**LIST-03 Row.** 72 high: `Grip` (on hover, laptop), logo 40, name and city, round, next deadline ("Jan 5"), cost, `More`. Drag to reorder inside a group.
**LIST-04 Round.** A quiet select (SYS-15): "Choose round" until set, then "Early Decision". Each option shows its deadline. Early Decision has a line: "Binding: you must go if accepted".
**LIST-05 More.** Move up, Move down, Start application, Compare, Remove. Remove shows Undo.
**LIST-06 Why this fit.** Tapping the dot opens a small panel with the reason, instead of a sentence on every row. "Tentative" becomes "Add your GPA to be sure" and links there.
**LIST-07 Head actions.** Main "Explore colleges" when under 3 colleges, otherwise secondary; "Compare" secondary from 2 colleges.
**LIST-08 Empty.** `list` open: "Start your college list", "Aim for 6 to 10.", button "Explore colleges".

**Art from GPT:** `list`.

## Compare `/colleges/compare` (#114)

**CMP-01 Column heads.** Sticky: logo 40, name on up to two lines, `Close` 40. Up to 4 colleges. An empty column has "Add college" with `Plus`, which opens a search sheet. Remove the disabled "Max 4 colleges selected" select.
**CMP-02 Rows in five groups.** Your fit · Cost · Getting in · Studying · Life after. Group names in `section`. One fact per cell in `card`, unit in `small`. No sentences.
**CMP-03 Best value.** Weight 600 and a 6px tangerine dot before it, only where better is clear: cost, aid, graduation rate, earnings.
**CMP-04 Only differences.** Switch at the top right: "Show differences only".
**CMP-05 Phone.** Label above, then two columns visible, the rest by swiping sideways with snapping and dots. The label stays put. Today the table is cut off with no sign of more.
**CMP-06 Bottom.** Under each college: "Add to list" or "Open". Remove the disclaimer.
**CMP-07 Empty.** `scales` open: "Put colleges side by side", button "Add a college". If the list has 2 or more, load the first two at once.

**Art from GPT:** `scales`.

## College page `/colleges/[slug]` (#115)

**Seen:** two back links, an empty ring for "Your fit", a filter icon beside admit rate, a grid of cards followed by tabs that repeat the same facts, and "n/a" pills. 3,612px long on phone.

**Idea: a fact file.** The answer first: can I get in, and what would I pay?

**COL-01 Header.** Logo 56, name in `title`, "Amherst, MA · Private · 1,900 students". Right: "Add to list" (secondary, turns into "On your list" with `Check`) and "Start application" (main), or "Open application". Website link with `ExternalLink` in the line below.
**COL-02 Answer strip.** One box, two halves split by a hairline, 200 high.
- Left, **Your chances**: "Reach" with its dot in `section`, one line why ("Admits 9%. Your SAT is in the middle range."), `dial` quiet corner with the needle at the real fit.
- Right, **You'd pay**: "$14,200" in `number`, "a year, after average aid", then "Full cost $86,000". Button "Check my cost" goes to Money for this college.
- Missing data: "Add your GPA and SAT to see your chances", button "Add GPA". No empty ring.
**COL-03 Tabs.** Sticky: Getting in, Cost & aid, Studying, Students, After. Each fact lives in one tab only. Delete the card grid above that repeats them.
**COL-04 Getting in.** Test policy; SAT middle range as a bar from 400 to 1600 with your score as a tangerine dot; what counts most as three plain groups (Very important, Important, Considered); English scores; rounds with dates, each with "Choose this round".
**COL-05 Cost & aid.** Cost split as rows with a total. "Aid for international students" in one sentence, share who get it, average award, forms needed.
**COL-06 Studying, Students, After.** Rows: label left, value right. Top majors as five bars. Leave out facts with no data.
**COL-07 Section source.** `Info` per section. "Report a mistake" inside it, not on the page.
**COL-08 Phone.** Under 2,000px. Sticky bottom bar 64 high above the tabs: "Add to list" and "Start application". It appears after the header's buttons scroll away.
**COL-09 Small targets.** The 57×16 source link and the 12px button go away with COL-07.

**Art from GPT:** `dial` with a needle that takes any value from 0 to 100.
