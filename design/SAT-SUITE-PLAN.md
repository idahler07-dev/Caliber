# SAT suite design plan (Gemini's #55 features, Dec 15)

Daler (Dec 15, 18:22): "Gemini added some functions, design the UI for those pages now ... polish."
Gemini's 40% share (#55, merged in #58) added working features but drew them as rows of plain
buttons. This plan redraws them in the Quiet kit, exactly as the kit (#46, applied in #54). Nothing
from older plans. Same components, tokens, icons; no new colours.

## What the references do

- **Bluebook (College Board):** one question at a time; a thin top bar with the section, a centred
  timer you can hide, Mark for review on the question, a strikethrough mode (ABC) that shows a cross
  beside each choice only when it is on, a question navigator that opens from the bottom bar with
  answered, unanswered and marked states, Back and Next, then a review page before submitting.
  Reading passages sit on the left, the question on the right.
- **OnePrep / Khan / Linear filters:** one compact filter row above the work, a select for long lists,
  a segmented switch for 3 to 4 short options, a switch for on/off. Never a wall of buttons.
- **Anki / Quizlet flashcards:** one large card, the word centred, a quiet flip, two grading buttons
  under it, key hints, a small progress line.

## Rules (from APP-BUILD.md, unchanged)

One primary button per screen. Icon buttons are square, grey, 16px Phosphor icons with a tooltip.
Status only by the MacBook red, yellow, green; progress in graphite. Numbers tabular. Loading as
skeletons shaped like the content, empty states with an icon, one line, one button. Laptop and phone
designed equally; no sideways scroll at 375px.

## Page by page

| Page | Now | Quiet version |
|---|---|---|
| Practice `/sat/practice` | 3 rows of 20 buttons (source, level, status, Bluebook, 8 skills) | One filter card: Skill select, Level segmented, Status segmented, Source select, "Skip live Bluebook questions" switch. Folds to two columns on phone. |
| Question player (practice, review) | Toolbar of 5 text buttons, timer pill, a cross button beside every choice | Bar: "Question 2 of 5", skill and level on the left; timer as plain tabular text with icon buttons (pause, hide), Mark for review, Cross out mode, Notes (with a passage), Calculator and Reference (Math). Passage left, question right on laptop. Crosses only in Cross out mode. Tools open as a side panel. Result as the kit's result card; miss reasons as chips. Loading skeleton, error with retry, empty state. |
| Review `/sat/review` | Grey text box when empty | Kit empty state (icon, line, link to practice). |
| Tests `/sat/tests` | Segmented + two buttons; plain rows | Start tile: length segmented with what each means, section segmented, one primary Start. In-progress test as the one dark tile with Continue. Past tests as rows: section, date, score, status, Open. |
| Test runner `/sat/tests/[id]` | Every question stacked in a long list | Bluebook style: top bar (module, timer, hide), one question at a time, Back and Next, navigator grid with answered / marked / current, a check page before submitting with blanks counted. Done: the score big, right of total as a bar, then each question as a row with the right and wrong marks and the explanation under a disclosure. |
| Vocab `/sat/vocab` | Progress card, 8 filter buttons, plain card | Summary strip (mastered, learning, left) with a bar; filters: category select, status segmented, shuffle icon button; one large card that fades between sides; key hints as key caps; Still learning and Got it under the card. |
| Bank `/sat/bank`, overview `/sat` | 4 header buttons; a row of 4 link buttons | One header action; the other ways in (vocab, tests, official codes, skip Bluebook) as a quiet "More ways to practise" link list. |

## Rounds

1. Build every page above from kit parts.
2. Review against the kit: spacing (4/8), one primary, icon sizes, phone widths, keyboard and focus.
3. Fix, then run type, lint, unit and page tests (laptop and phone, overflow and axe on the new pages).
