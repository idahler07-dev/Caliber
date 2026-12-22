# 04 Home, profile, onboarding

## Home `/home` (approved: before and after, then Daler's OK)

Files: `src/app/(app)/home/page.tsx`, `components/home/*`. Reference: `oneprep/app/home-1440.png`.

**Seen:** a blue gradient hero with a paper plane, Cal twice, a progress bar with a stray dark piece, five numbered sessions with three filters for only five rows, two links to the same Progress page, and zeros. 2,550 to 2,780px long on phone.

**Idea: today's sheet.** Home answers one question: what do I do now?

```
1440:  Good morning, Dana  [Cal 68]                    Mon, Dec 22
       ┌ TODAY (712) ───────────────────┐ ┌ SAT (288) ────┐
       │ Add your GPA        [big icon] │ │ date, score   │
       │ [Add GPA]  2 of 6 done         │ └───────────────┘
       └────────────────────────────────┘ ┌ DEADLINES ────┐
       This week · 5 sessions             │ next 3        │
       My colleges                        └───────────────┘
390:   greeting, TODAY, next deadline, this week, SAT, my colleges
```

**HOME-01 Greeting.** "Good morning, Dana" in `title`, the date in `small`. Cal at 68px to the right of the name, waving once per day; tapping him opens Cal. Remove the hero panel, the gradient, the plane and the separate Ask Cal pill.

**HOME-02 Today box.** `surface-2`, radius 20, 28 padding, 220 high. Top left: "Next step" in `small`, the task in `section` ("Add your GPA"), one line on why ("It sets your fit for every college"). Main button "Add GPA". Beside it, quiet "All steps". `BoxIcon` bold, side, matching the task. When nothing is left: "You're set for today" and the button "Practice 5 questions".

**HOME-03 Step count.** Under the buttons: "2 of 6 done" with six equal segments, 6px high, tangerine for done. No dark segment. Fix: stage 4 shows as done while stage 1 is current; steps count as done only from real data.

**HOME-04 This week.** Section head "This week", quiet link "SAT". Show the next session as one 72px row: name, "15 questions, about 20 min", button "Start". Below it: "4 more this week" (SYS-25) opens the rest as plain rows. Remove All, To do and Done, the 01 to 05 numbers, the book drawing and the orange side bar. A done row has a check and `ink-muted` text.

**HOME-05 SAT box.** One box replaces Scores and Analytics. No date yet: "When's your SAT?", button "Set SAT date", `flag` quiet tile. With a date: "68 days" in `number`, the date in `small`. With a score: "1280" in `number`, "Goal 1450" beside it, `dial` with the needle at the real place between 400 and 1600. One link: "See progress". Never show "0 questions" or a 0 streak.

**HOME-06 Deadlines box.** Up to three rows: date block (month `meta`, day `card`), title, "in 14 days". Under 7 days, the days are `bad-ink`. Link "All deadlines". None: "No deadlines yet", button "Add a deadline".

**HOME-07 My colleges.** Up to four rows, 64 high: logo 40, name, city in `small`, Reach/Match/Safety (SYS-21), `ChevronRight`. The whole row is the link. Above it one line: "6 colleges: 4 reach, 1 match, 1 safety". No list: box with "Start your college list", button "Explore colleges", `campus` quiet corner.

**HOME-08 Ask Cal questions.** Remove this card. Cal's page has the same questions.

**HOME-09 Road map.** Remove it from Home. "All steps" opens it as a sheet: six rows, name, state, one button for the current one.

**HOME-10 Phone.** Under 1,500px long. Greeting, line and button share one left edge.

**Art from GPT:** `answers`, `idcard`, `nib`, `folder` (bold, side); `flag`, `campus`, `dial` (quiet).

## Profile `/profile`

Files: `components/profile/profile-editor.tsx`, `admissions-evaluation.tsx`. Aside frame.

**Seen:** "Step 1 of 5", six equal tiles and a separate strength score all say different things. The step button reads "Open section". The next-step code always falls back to Campus.

**Idea: your student card.** One wide card fills up as you answer.

**PRO-01 Student card.** Full width, 712×240, white, 1px line, radius 20, `idcard`'s clip notch cut into the top edge. Left: avatar 72, name in `section`, country and start term. Right: a grid of six facts: GPA, SAT, English, Major, Activities, Awards. A filled fact shows label in `small` and value in `card`. An empty one shows a 96px line and "Add", which opens that field. On phone: 350 wide, facts in two columns.

**PRO-02 Next step.** Inside the card's foot: "Next: add your GPA" and the main button "Add GPA". Names for each: "Add GPA", "Add your SAT plan", "Add an activity", "Add an award", "Choose campus preferences". When all five are done: "Your profile is complete" and "See your colleges". **Bug:** `next` in `profile-editor.tsx` (about line 182) returns 4 when nothing is left. Add a finished state and test it with a full profile.

**PRO-03 Sections.** Replace the six tiles with five rows (64 high): icon, name, what's filled ("IB, 39 of 45"), `ChevronRight`. Academics `gpa`, Tests `target`, Activities `people`, Awards `trophy`, Campus `campus`. Put "Official results" inside Tests as a row, "Enter official SAT scores".

**PRO-04 Strength.** Aside box, shown only when at least two parts have data. `dial` quiet with the needle at the score, the number, then four rows: name, bar, "18 of 25". The weakest row has one link to fix it. No dashes and no grey pills.

**PRO-05 Your application's story.** Aside, only after three activities. Before that, one line in Activities: "Add 3 activities to see your story". Remove the disclaimer lines. Fix the 20px high "Add an activity" link (SYS-13).

**PRO-06 Editing a section.** Opens as its own view: "Back to profile" top left, section name as title, "2 of 5" top right. Fields up to 640 wide. Bottom bar: quiet "Skip", confirm "Save and continue". On phone the bar sticks above the tabs. Today the title fades and overlaps the top bar on scroll; fix that.

**PRO-07 Academics fields.** School (search), Curriculum (chips: IB, A-Level, AP, National), Scale (select), Grade (number, format "3.85"), Major (search), Budget ("$", "a year"). As you type a grade, show "3.9 on the US scale" to the right.

**PRO-08 Tests fields.** SAT: segmented "Taken, Booked, Not yet, Not taking it". It shows only the fields that choice needs. English: segmented test names, score, date.

**PRO-09 Activities.** Your activities first as rows: name, role, "6 hrs, 30 wks", `More` (Edit, Delete). Drag with `Grip`, or Move up and Move down inside More. "Add activity" opens a sheet with title, role, organization, description (counter in the last 20%), hours, weeks. Remove the "0/3" box; use one line. Remove "Starts with what you did" and "Shows a number" until there is text, then show them as checks.

**PRO-10 Awards.** Same as activities. Level is chips: School, Regional, National, International.

**PRO-11 Campus.** Chips for size and setting, a multi-select for regions, two switches: "I need financial aid" and "Only test-optional colleges".

**Art from GPT:** `idcard` split so the clip can sit on the card's edge; `dial`; `flag` bold for the finished state.

## Onboarding `/onboarding`

File: `components/onboarding/onboarding-chat.tsx`. The base is good: one question, large Cal, clear answers. Polish it.

**ONB-01 Frame.** Content block starts at 28% of the height on every step, so Cal and the question stop jumping up and down between steps. Left column 360: Cal 88, question in `title`, line in `body`. Right column 420.

**ONB-02 Bar.** Logo, Back (`ArrowLeft`), seven segments, Skip. Segments are 6px high and fill in ink. On step 1, Back is hidden, not grey. Skip is quiet and always the same; today it's a pill on some steps and plain on others.

**ONB-03 Your card.** From step 2 on laptop, a small student card (PRO-01's shape, 300×170) sits under the answers and each answer writes itself in, 400ms. On phone, show it only on the last step.

**ONB-04 Name step.** Label "Your first name", placeholder "First name". Today it shows "Alex Morgan", a full name in dark text that looks filled in. Row checkbox "I'm 13 or older". Button "Continue", with an error if the box isn't ticked: "Tick the box to continue".

**ONB-05 Grade step.** Six tiles. Grade number in `section`. Split them: a row of four for 9 to 12, then two wide ones, "Gap year" and "Transfer", so labels stop wrapping. A chosen tile has an ink border and a check, and moves on after 250ms.

**ONB-06 Choice rows.** 60 high, radius 12, label in `card`. The small A to F letters are keyboard shortcuts: show them on laptop only. Start term rows drop the repeated calendar icon.

**ONB-07 Country.** Search first, then five suggestions. Put the country guessed from the browser first.

**ONB-08 Budget and major.** Keep the choices. Private line: "Only you can see this".

**ONB-09 SAT step.** Four rows. "It's booked" asks the date on the same screen.

**ONB-10 Finding colleges.** Real work only: name three real things as they finish ("Costs", "Aid", "Chances") with checks. Then "3 colleges to start with": three rows with logos and one reason each, main button "Go to my plan".

**Art from GPT:** `idcard` in three fill states.
