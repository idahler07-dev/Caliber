# My List review

Open index.html with the before and after PNGs beside it. Choose Previous, Side by side or After. The baseline is Claude’s 5dc1fb5. Both versions use the same six sample colleges and SAT score in a disposable local database. The screenshots show the first viewport after loading.

| View | Before | After |
| --- | --- | --- |
| Desktop | [1440px](before-1440.png) | [1440px](after-1440.png) |
| Phone | [390px](before-390.png) | [390px](after-390.png) |

Inspect the SAT rulers and application rounds on [desktop](details-1440.png) and [mobile](details-390.png).

## Design decisions

The featured card leads with school identity and keeps the school-wide admit rate apart from the estimated fit badge. Cropped campus silhouettes meet the bottom edge. They are decorative architectural motifs, not depictions of specific buildings. Purdue and ASU now resolve their bundled logos on this page. The smaller cards retain each school’s colors and swap into the featured slot. On phones they scroll horizontally so the list starts higher up. A CSS grid reserves the right space before hydration.

The comparison has larger two-line headings and five unframed illustrations. Phone rows pair admission rate and cost above the SAT range. The buildings use clean silhouettes without the stepped background.

Annual costs are shown before aid. Each SAT ruler shows the middle 50% in blue and the student’s score as a dark mark. All schools use the same scale. Fit colors stay in the group headers. Narrow rows show the price separately from the location and give the round picker a full line. Empty and incomplete lists offer an exploration action without promising admission.

## Local checks

- Checked empty, single, mixed, missing data and long lists at 320, 390, 768, 1024 and 1440px in Chromium. The independent critic reviewed the baseline, two layout passes and the revised artwork and SAT ruler.
- Exercised touch swaps, keyboard selection, four-school limit, clear, cancel, reordering, deletion, persistence, school return, Add navigation, round selection and deadline synchronization. Checked the binding-round warning, a zero price, test-blind data, overflow shortcut focus and final-row clearance.
- TypeScript, changed-file ESLint, 35 contrast token pairs, 420 unit tests with four existing todos, five college-flow browser tests and ten comparison browser tests passed.
- Browser checks used Chromium emulation. Native Safari and physical phone testing remain open. My List has no undo action. Review only, with no production data or deployment.
