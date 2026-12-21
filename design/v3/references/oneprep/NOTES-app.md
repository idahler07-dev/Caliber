# OnePrep app pages: study notes (Dec 20, 1440x900, signed in as Daler, read only)

Screens are in /mnt/project-files/screenshots/ (page-2026-12-20T12-4x...). Image px = 0.96 x CSS px.

## Shell
- Sidebar ~220 CSS px, dark teal-blue #134F73-ish; logo top-left + search icon; segmented SAT/ACT/AP/College pill (white active pill).
- Nav groups: top (Home, Ask Preppy Tutor, Study Planner), then small grey labels "Practice", "Learn", "Review". Item 16px icon + 15px label, ~34px row, active = lighter translucent pill radius ~10.
- Bottom: Wrapped, Upgrade (yellow text + yellow "10% Off" chip), More >, avatar + name + gear.
- Main = white inset panel, radius ~16, 8px gap from window edges, very faint watermark pattern of numbers/math.
- Page loads: shell paints first, content fades in (skeleton = empty panel).

## Question bank -> Math list (12-43-07)
- Content column ~740 CSS wide, centred. "< Back to Question Bank" grey 15px; H1 "Math" ~32px; "More options" outline button right.
- Filter chips: grey fill pills (Difficulty, Completed, Order: Normal) + outline "Filters". Height ~36, radius 10.
- "Practice all topics" card: 1px line, radius 16, padding 20; title 18 medium + 1 grey line; grey "Start practice" button.
- Table: header "Topic / Progress" small grey + hairline; domain headings 20px; rows ~43px: checkbox 18, label 15, thin grey progress bar 80px + "0/158" mono-ish grey.
- Clicking a topic -> modal "How would you like to practice?" two cards (Question bank / Question Rush), each Continue.

## Practice player (12-44-51)
- Full-screen, no sidebar. Top bar 74px with hairline: "< Go back", "Directions v" left; centre timer 20px semibold + pause circle + "Hide" pill; right tool icons with 11px labels (Reference, Calculator, Highlight, Study Time, More in boxed button).
- Question column ~770 wide centred: header strip grey #f3f3f3 radius 6: black number square "1", bookmark "Mark for Review"; right: note icon, flag Report, black round ABC-strike toggle.
- Stem serif (Noto Serif-like) 17px/26; math in KaTeX italic.
- Choices: 52px tall, 1px ink border, radius 10, letter in 24px circle; cross-out circle with strike to the right. Hover = light grey fill.
- Bottom bar 70px hairline: black pill "1 of 227 v" left; right: (i) circle, "Solve together" (lilac), "Ask Preppy" (solid purple), "Masterclass" (lilac), "Remix" (pink), "Explanation" (grey), "Next" outline.
- Background = same faint watermark.

## Explanation panel (12-45-05)
- Right drawer ~440 wide, radius 16, floats with 12px margin, page dims grey 40%.
- Top: "Pin to side" checkbox, close X; tabs Ask Preppy / Explanation / Info with underline.
- "Step-by-step explanation" + Report. Correct Answer card: green tint row with green letter circle.
- "Choose a solution method": Method #1 / #2 cards (grey label + bold name).
- Inside a method: segmented Option A-D; numbered steps on a vertical timeline (dot + line), each step quotes the stem in a grey box with yellow highlight marks, then plain text with bold key word; math steps rendered as aligned lines with an annotation arrow "substitute t=4"; "End of explanation", "Show text explanation", "Back to all methods".

## Full-length tests (12-45-16)
- Icon + H1 "Full-length predicted tests" 30px. Info card with light-blue 2px border + mascot icon, 3 lines grey text (red underlined words).
- One bordered list, rows 64px: "Full-length test #N" 17px + pills (red "Hard" with icon, yellow "Pro" with crown); right: trash icon, "Resume" outline pill, black "Start >" pill.

## Analytics (12-45-28 .. 12-46-12)
- H1 with icon left; right: selects (30d, Interval Daily, Clean-solved accuracy).
- Pro banner yellow gradient with tile pattern art, 2-line 22px text, yellow button.
- 4-cell stat strip in one bordered card (dividers), label 14 grey, value 28, huge faint grey icon bottom-right of each cell (check, bars, bookmark, flame). Hidden subline in DOM.
- "5 lowest-accuracy skills": rows with big faint "01" numerals, small meta line "Needs work · Math · 11 attempts", 16px title, ring + "38 %" right with "Practice ->" under.
- Locked sections: blurred/faded content + centred icon tile + "Upgrade to Pro to unlock" + 1 line.
- Activity trend: stacked bars red/green by difficulty shade; empty state "Not enough data yet".
- English/Math accuracy-by-topic cards: legend dots (>=85 / 60-84 / <60), slider-like bars with knob, big % right.
- Time/Accuracy by difficulty: donut with centre value "2m 12s avg", rows Easy/Medium/Hard with value + "avg 1m 11s" grey.
- Daily study time: two big numbers "2m last 30 days", "<1m per day"; stacked bars blue (Math) + pink (R&W), dashed avg line.
- By subject / By activity donuts with centre "2m total", legend rows.
- Study sessions empty state (icon tile + bold line + 2 grey lines).
- Activity calendar: month mini-grids (rounded squares 16px, gap 4), Sunday header in blue, Less->More legend, "5 questions answered" big number right.
- Card style everywhere: white, 1px #e8e8e8, radius 20, padding 28, title 22px medium (DM Sans-like), sub 14 grey.

## Study planner intro (12-46-25, 12-46-40)
- 5-step intro carousel: dots top (active = long pill), H1 28px centred, black "Next >" pill, big white card with live product mock (week calendar with coloured event blocks; then day list "Today" in red, tasks with tag chips "Math", Start pill), mascot flying in bottom-right with sparkles, soft cloud gradient background (cyan->lilac) inside the panel.
- Mock transitions: card content swaps with a fade/slide between steps.

## Ask Preppy chat (12-47-17)
- Empty state: 80px app-icon mascot tile centred at ~30% height, one grey line "Ask me anything about SAT prep!".
- 5 prompt rows above the composer, each "Bold verb + grey rest" with chevron, 38px rows, no borders.
- Composer: grey fill (#f3f3f3) radius 20, ~100px tall, placeholder "Ask a question...", bottom row: +, "Auto v" model pick, translate + mic icons, black round send 38px.

## Saved & Mistakes (empty)
- Icon + H1 "Saved Questions (0)" with count in grey. Underline tabs: Saved Questions / Mistakes Log / Notes / Collections.
- Empty card: bordered radius 16, grey glyph 40px, 20px title, 1 grey line, outline button "Browse Question Bank".

## College workspace (locked until setup)
- College sidebar: Home, My Applications, Ask Preppy Advisor, Application Planner, Discover, Review, Saved (dimmed with tooltip "Finish setting up College first").
- Intro: 5 slides auto-advance (~5 s) with dot pager (active = short dark pill), 44px headline, 1 grey line, Back (text) + Next (black pill 52px tall).
- Product mock inside an iPad frame (black bezel ~12px, radius 40) on illustrated floating-island art; inner pages: Colleges list, Profiles, Scholarships, etc.
- College list row card: radius 14, 1px line, checkbox, 36px logo, name 15 medium + bookmark icon, pin icon + "City, Country" 12 grey; then 3 stat columns (value 15 medium over 12 grey label: Acceptance, Students, Tuition) and a "Chance" ring at right. Rows fade/slide in one by one.
- Profiles: two cards, 52px avatar with verified tick, name + lock, "Major · International", 2-line bio clamp, "Acceptances" with overlapping college logo circles +2, "24 Activities" right.
- Scholarships: filter chips (black active "Top picks"), 3 stat cards (label 13 grey, 26px number), scholarship cards with sponsor, title, 1 line, tag chips, Maximum reward / Application deadline.

## Phone (500 wide)
- No sidebar: hamburger at top-left (24px) only. Drawer slides from left 220px wide over a 50% dim, close X in a rounded square.
- Home on phone: top icons (bell, friends, timer) + streak/orb pill pair; feedback banner card (light blue, art, black pill); greeting 28px with name grey; blue "Create my study plan" pill; SAT countdown text + grey button; "Daily Questions" header with blue "3 orbs to claim today" + outline "View history"; list card rows "Math [Challenge chip]" / "Circles" with chevron. Single column, 32px side padding.
- Player on phone (12-48-13): top bar collapses to "<", timer, icon-only tools; header strip icon-only; choices full width with cross-out circles; bottom = two rows: [cap icon] [Ask purple] [Explanation grey] [play] [remix] then [1 of 227 black] (i) [Next >]. Choice hover fill #f3f3f3, no motion besides colour.
