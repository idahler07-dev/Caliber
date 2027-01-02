# My List review

Open index.html with the four PNGs beside it. Choose Previous, Side by side or After. The baseline is Claude’s 5dc1fb5. Both versions use the same six sample colleges and SAT score in a disposable local database. The screenshots show the first viewport after loading.

| View | Before | After |
| --- | --- | --- |
| Desktop | [1440px](before-1440.png) | [1440px](after-1440.png) |
| Phone | [390px](before-390.png) | [390px](after-390.png) |

## Design decisions

The featured card leads with school identity and keeps the school-wide admit rate apart from the estimated fit badge. A campus relief adds depth to the charcoal card. The smaller cards retain each school’s colors and swap into the featured slot. On phones they scroll horizontally so the list starts higher up. A CSS grid reserves the right space before hydration.

The list labels annual costs before aid and explains the shared SAT scale. Narrow rows show the price separately from the location and give the round picker a full line. Empty and incomplete lists offer an exploration action without promising admission.

## Local checks

- Checked empty, single, mixed, missing data and long lists at 320, 390, 768, 1024 and 1440px in Chromium. Two independent critique passes followed the initial baseline review.
- Exercised touch swaps, keyboard selection, four-school limit, clear, cancel, reordering, deletion, persistence, school return, Add navigation, round selection and deadline synchronization. Checked the binding-round warning, a zero price, test-blind data, overflow shortcut focus and final-row clearance.
- TypeScript, changed-file ESLint, 35 contrast token pairs, 420 unit tests with four existing todos, five college-flow browser tests and ten comparison browser tests passed.
- Browser checks used Chromium emulation. Native Safari and physical phone testing remain open. My List has no undo action. Review only, with no production data or deployment.
