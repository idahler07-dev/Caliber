# 03 Landing page (`/`), pixel by pixel

Viewports to design: desktop 1440 x 900 (also check 1280 and 1920), phone 390 x 844 (also check 360). Container 1200 on desktop (120 margins at 1440), 20 side padding on phone. All copy below is final; do not add any other text.

Sample data in previews uses one consistent fictional student, "Alex", a junior. Never label previews as samples; they are illustrations of the product.

Section order:
1. Nav
2. Hero with product frame
3. College marquee (dark band)
4. Scroll story (pinned, 5 steps)
5. Feature rows (4 rows)
6. Focus practice showcase
7. Numbers band
8. Free tools
9. Pricing
10. Questions
11. Final call to action (dark)
12. Footer

---

## 1. Nav

Desktop
- Height 64, `position: sticky; top: 0`, z 30. Inner container 1200, flex, align centre.
- At scroll 0: bg transparent, no border. After 8 px scroll: bg `color-mix(in srgb, var(--paper) 82%, transparent)`, `backdrop-filter: saturate(1.4) blur(12px)`, bottom border 1px `--line-subtle`; transition 180 ms.
- Left: logo lockup. Mark 28 x 28 (see image-prompts.md "logo"), 10 gap, wordmark "Caliber" 19/24 600 -0.02em `--ink`. Whole lockup is a link to `/`, hit area 44 tall.
- Centre (absolute centre of the bar): links "Colleges", "SAT", "Essays", "Pricing", "Free tools ▾". Text 14/20 500 `--ink-2`, gap 32, hover `--ink`. "Free tools" opens a menu 280 wide with 4 items (icon 20 + title 14/20 500 + one line `caption` muted): "GPA converter" / "Convert any grade to US GPA"; "English test converter" / "IELTS, TOEFL and Duolingo side by side"; "Round checker" / "Which application rounds you can use"; "Essay grader" / "A first read on any draft".
- Right: "Sign in" ghost M, 8 gap, "Start free" primary M.
- Anchor links scroll smoothly with `scroll-margin-top: 80px`.

Phone
- Height 56, side padding 16. Logo mark 24 + wordmark 17/22. Right: "Start free" primary S (32 tall), 8 gap, menu icon button 44 (three lines 20, 1.5 stroke).
- Menu opens a full-screen sheet from the top: bg `--paper`, links as 56 px rows with 20 side padding, text 22/28 600 `--ink`, dividers `--line-subtle`, free tools as 48 px rows under a 13/16 600 `--ink-muted` label "Free tools". Bottom: secondary L "Sign in" and primary L "Start free", full width, 12 gap, safe-area padding. Opening: opacity + y -8 to 0, 200 ms. Body scroll locked.

## 2. Hero

Desktop layout
- Top padding 96 below the nav, bottom padding 0 (the frame overlaps into the next section).
- Text block centred, max width 880.
- Kicker: none.
- Headline (`display-xl` 72/76, 600, -0.035em, `--ink`, `text-wrap: balance`), two lines: "Get into the right" / "US college." Max width 880.
- Subhead 24 below: `body-lg` 18/28 `--ink-muted`, max width 560, centred: "Your colleges, deadlines, essays and SAT in one calm plan, built for students applying from outside the US."
- Buttons 36 below, centred, 12 gap: primary XL pill "Start free" with arrow-right; secondary XL pill "See how it works" (scrolls to section 4). Below the buttons, 16 gap: `caption` `--ink-muted` "Free to start. No card needed."
- Product frame 64 below the caption.

Product frame (desktop)
- Size 1120 x 700, centred, radius 24, bg `--surface`, `--shadow-frame`, overflow hidden.
- Window bar 44 tall, bg `--surface-2`, bottom border 1px `--line-subtle`: three dots at x 20, 12 diameter, gap 8, colours `#FF5F57`, `#FEBC2E`, `#28C840`; centred URL pill 320 x 28, radius full, bg `--surface`, text `caption` `--ink-muted` "caliber.app/home" with a 12 lock icon.
- Inside: a real-component render of the Home screen (04 file) scaled to fit, at 1280 logical width scaled 0.875, so text stays crisp (render real DOM, not an image). Sidebar visible, Home content showing:
  - Greeting "Good morning, Alex" `h2`, date `body-sm` muted "Friday, October 16".
  - Countdown card: "Early Action at Rice" / "16 days" / "Sun, Nov 1".
  - "My list" card with 6 rows: logos + names Rice University, Boston University, University of Michigan, NYU, Northeastern University, Purdue University; chips: Reach, Reach, Target, Target, Target, Likely.
  - SAT card: ring 1450 of target 1550, "+60 since August".
  - Next steps card: 3 rows "Finish Common App activities", "Ask Ms. Park for a letter", "Draft Rice supplement 2".
- Behind the frame: a soft shape 1400 x 760, centred 120 below the frame's top, colour `--tint-sage`, path is a blob that morphs between 3 shapes over 18 s, ease-in-out, infinite, alternate; no blur, no gradient. Opacity 1. It is clipped by the section bottom.
- Scroll motion: as the hero scrolls from 0 to 600 px, the frame goes from `rotateX(8deg) scale(0.96) translateY(24px)` to `rotateX(0) scale(1) translateY(0)`, perspective 1600, transform-origin top centre. On first paint it is already at its starting pose (no fade-in hiding it).
- Enter on load: headline lines fade up 240 ms with 60 ms stagger; subhead +80 ms; buttons +160 ms; frame +240 ms (opacity 0 to 1, y 24 to 0, 600 ms `--ease-out`).

Phone layout
- Top padding 40. Text left-aligned (not centred) on phone for readability.
- Headline `display-xl` phone 44/48, three lines allowed: "Get into the right US college."
- Subhead 16 below, 17/26 `--ink-muted`.
- Buttons 28 below, stacked full width, 12 gap: primary L pill "Start free", secondary L pill "See how it works". Caption 12 below, left.
- Frame 40 below: phone-width product frame 350 x 560 (full width minus 20 sides), radius 24, no window bar; shows the phone Home (04 file) at 1:1, cropped at the bottom with a 64 px fade to `--surface`. Blob behind it 420 x 520.
- No rotateX on phone; only translateY 16 to 0 on scroll.

Acceptance
- [ ] Headline is two lines at 1440 and 1280, three lines at 390.
- [ ] The frame shows real components (selectable text), crisp at 1x and 2x.
- [ ] No "Sample figures", no pause button, no tabs, no auto-rotation.

## 3. College marquee (dark band)

Desktop
- Full-bleed band, bg `--night`, padding 56 top, 56 bottom. Margin-top -160 so the hero frame overlaps the band's top by 160 px (the frame sits above the band in z-order).
- Above the logos (after the overlap, i.e. 160 + 40 from the band top): centred `body-sm` 14/20 500 `--on-night-muted`: "Plan for 2,400+ US colleges". The number comes from the database count, rounded down to the nearest 100.
- Two rows of logos, 28 high each, 32 gap between rows. Each row is an infinite marquee: row 1 moves left, row 2 moves right. Speed 40 px per second (one loop of ~20 logos ≈ 60 s). Gap between logos 64. Logos are white single-colour SVG assets at 100% opacity (`--on-night`), no greyscale filter, no reduced opacity.
- Edge fade: 160 px mask on both sides (`mask-image: linear-gradient(to right, transparent, #000 160px, #000 calc(100% - 160px), transparent)`).
- Hover over the band pauses both rows (animation-play-state, 300 ms ease to stop is not possible with CSS; use Motion's `useAnimationFrame` and lerp speed to 0 over 400 ms).
- Reduced motion: a static centred grid, 6 per row, 2 rows.

Phone
- Overlap -96 (frame overlaps 96). Padding 40 bottom. Label 13/18. Logos 22 high, gap 40, one row only, speed 32 px/s, edge fade 48.

## 4. Scroll story (pinned)

The heart of the page. Replaces the old tabbed demo. One card on the right morphs through five states while the steps on the left advance. Model: 1609plus's pinned story.

Desktop structure
- Section padding 128 top. Section header centred: kicker 13/16 600 `--action` "How it works"; headline `display` 56/60 max width 760 "One plan from first list to final submit." (2 lines); no subhead.
- 80 below the header: the pinned area. Outer wrapper height 500vh (5 steps x 100vh). Inner container `position: sticky; top: 0; height: 100vh`, flex, align centre.
- Inner layout inside the 1200 container: left column 440 wide (steps), 80 gap, right column 680 wide (stage).
- Progress `p` = scroll progress through the wrapper, 0 to 1 (Motion `useScroll` with `target` = wrapper, `offset: ["start start", "end end"]`). Active step `i = min(4, floor(p * 5))`.

Left column (steps)
- A vertical list of 5 items, 40 gap. Each: number `caption` 12/16 600 tabular `--action` ("01" to "05"), 8 gap, title `h2` 28/36 `--ink`, 10 gap, body `body` 15/24 `--ink-muted` max 380 wide.
- Inactive opacity 0.28; active 1. Cross-fade 240 ms. Active item also gets a 2 px `--action` bar at its left (x -24), height = item height, which slides between items with `snappy` spring.
- A thin vertical track 1px `--line` runs at x -24 behind the bar.

Steps copy
1. "Tell us where you stand" / "Grades, scores, activities and budget. Five minutes, once."
2. "Get a balanced list" / "Reach, target and likely colleges that admit international students and fit your budget."
3. "See every deadline coming" / "Every round, form and score report on one calendar, with what's left to do."
4. "Raise your SAT score" / "Short focused practice on your weakest skills, and full tests that feel like test day."
5. "Write essays that sound like you" / "Clear feedback on each draft, ranked by what matters most."

Right column (stage)
- Stage: 680 x 560, radius 24, bg one tint per step that cross-fades (step 1 `--tint-stone`, 2 `--tint-sage`, 3 `--tint-sand`, 4 `--tint-mist`, 5 `--tint-blush`), 400 ms.
- Inside the stage, one white card (the "morph card"), radius 16, `--shadow-sm` + 1px `rgba(20,20,20,0.06)`, centred, width 520. Its height animates between states with Motion `layout` (gentle spring). Its content swaps with a 160 ms cross-fade + y 6 to 0 while the outer box resizes. The card never leaves the stage.
- Top of the card in every state: a header row 52 tall, padding 0 20, left a status chip (Action variant) naming the step ("Profile", "College list", "Deadlines", "SAT", "Essays"), right `caption` `--ink-faint` "Alex · Class of 2027". 1px `--line-subtle` under it.

Card state 1 "Profile" (height 400)
- Four rows, 64 each, padding 0 20: label `body-sm` muted left; value right `num-s` 20/24 tabular:
  - "GPA" → "3.8 / 4.0" (converted, with `caption` muted under it "from 18.6 / 20")
  - "SAT" → "1450"
  - "English" → "IELTS 7.5"
  - "Budget per year" → "$35,000"
- Bottom: "Profile strength" `body-sm` + linear progress fills from 0 to 80% when this state becomes active, value "80%".
- Entry detail: each row's value counts up (900 ms) the first time the state appears.

Card state 2 "College list" (height 456)
- Segmented summary strip at top (padding 16 20): three equal cells, each `num-m` 28/32 + `caption` muted: "2" Reach, "3" Target, "1" Likely. Dividers 1px `--line-subtle`.
- List of 6 rows (56 each): logo 32, name 15/22 500, city `caption` muted, right: fit number `body-sm` 500 tabular ("72"), 6 gap, fit ring 20 (stroke 3, track `--surface-3`, value `--action`), 12 gap, status chip (Neutral variant) "Reach"/"Target"/"Likely". Colleges as in the hero.
- Rows enter staggered 40 ms when the state appears.

Card state 3 "Deadlines" (height 440)
- Top: countdown (no card border inside): label "Next: Early Action at Rice" `body-sm` muted; `num-xl` 64 "16" + `h3` "days"; date `body-sm` `--ink-2` "Sun, Nov 1".
- Below, 4 rows each with a date tile (48 x 52) + title + chip: "Nov 1" Rice / "EA" round chip / "2 of 3 ready" warn chip; "Nov 1" Boston University / "ED" / "Ready" ok chip; "Nov 15" University of Michigan / "EA" / "1 of 2 ready" neutral; "Jan 1" NYU / "RD" / "Not started" neutral.
- When the state appears, the "16" counts down from 30 to 16 over 900 ms.

Card state 4 "SAT" (height 470)
- Left half: score ring 160, stroke 12, value from 1390 to 1450 of 1600 (ring shows 1450/1600 relative to 400–1600 range), centre `num-l` "1450", `caption` "Target 1550".
- Right half: "Focus next" `body-sm` 500; 3 skill rows: skill name 14/20, mini bar 120 x 4, accuracy `caption` tabular: "Inferences 58%", "Boundaries 64%", "Nonlinear functions 61%".
- Bottom row: primary S button "Start 20-question drill" (decorative, not clickable inside the landing) + `caption` muted "About 25 minutes".

Card state 5 "Essays" (height 480)
- Header row: essay title 15/22 500 "Rice supplement: why Rice?" + `caption` muted "248 of 250 words".
- Score: `num-l` "86" + `caption` "out of 100" + warn chip "3 things to fix".
- Three feedback rows, each with a 6 px dot (bad, warn, warn), title 14/20 500 and one line `body-sm` muted:
  - "Too general in paragraph 2" / "Name one Rice program you'd join."
  - "Opening repeats the prompt" / "Start with your own moment."
  - "Last line is weak" / "End on what you'll add, not what you'll get."
- Bottom: Ask Cal inline bar (decorative).

Transitions between states
- At each step boundary, over the scroll range [k/5 - 0.02, k/5 + 0.02]: the old content fades out (opacity 1→0, 120 ms equivalent), the card height springs to the new value, the new content fades in (y 6→0). Tie the trigger to the step index, not to raw scroll, so the morph always completes.
- The stage tint cross-fades at the same moment.

Phone (below 1024)
- Not pinned side by side. Instead: wrapper height 500vh still, sticky inner `top: 56` (below nav) with height `calc(100vh - 56px)`. Inside: step text block on top (only the active step: number + title `h2` phone 22/28 + body 16/24, 100 high reserved), then 5 progress dots (6 px, gap 6, active `--action`, others `--line-strong`), then the stage below at full width minus 40 (350 wide), height 440, card width 318, same states with rows reduced to 4 where they don't fit.
- Reduced motion (any width): no pin; the five steps render stacked, each step text followed by its own static stage.

Acceptance
- [ ] Scroll through slowly and fast: the card never shows two states at once and never jumps.
- [ ] Each state fits without scrolling inside the card at 1440 x 900 and 390 x 844.
- [ ] Every number animates only the first time its state appears.

## 5. Feature rows

Four alternating rows (image left/right), 128 between rows. Each row: text column 440, visual 640 (tinted panel with a mini-UI), 120 gap, vertically centred.

Text column: kicker 13/16 600 `--action`; headline `h1`-sized but use `display` at 44/48 (set as a local style: 44/48 600 -0.03em) max 2 lines; body `body-lg` 18/28 `--ink-muted` 20 below; 3 bullet lines 24 below, each: check icon 16 `--ink` + `body` 15/24 `--ink-2`, 10 gap, 12 between lines; link button "Explore colleges →" 28 below.

Visual panel: 640 x 480, radius 24, one tint, padding 40, holding one mini-UI card (radius 16, `--shadow-sm`). Panels enter with y 24 → 0 and opacity, 600 ms, when 25% visible; inner rows stagger 40 ms.

Row 1, panel `--tint-sage`, text left:
- Kicker "Colleges". Headline "Know your real chances." Body "Every college page shows what international students actually face: aid, test policy, and how many get in."
- Bullets: "Admit rates for international applicants", "Real cost after aid, for your budget", "Test-optional rules, explained per college".
- Link "Explore colleges".
- Mini-UI: college header (logo 48, "Boston University", `caption` "Boston, MA"), a 4-cell key facts strip (`num-s` values + `caption` labels: "14%" Admit rate, "$84,000" Full cost, "1450–1540" SAT middle 50%, "Need-aware" International aid), then the SAT range bar with "You 1450".

Row 2, panel `--tint-sand`, text right:
- Kicker "Applications". Headline "Every deadline, one calendar." Body "Rounds, forms, letters and score reports in one place, with what's left for each."
- Bullets: "Countdown to your next deadline", "Checklist per college", "Reminders before every date".
- Link "See the tracker".
- Mini-UI: tracker table, 5 rows x 4 columns (College with logo 28, Round chip, Due with relative caption, Status chip), header row `--surface-2`.

Row 3, panel `--tint-mist`, text left:
- Kicker "SAT". Headline "Practice that finds your gaps." Body "Short focused sets on the skills you miss most, and full tests that feel like test day."
- Bullets: "Adaptive full-length practice tests", "20-question drills on your weakest skills", "Step-by-step explanations for every question".
- Link "Start practicing".
- Mini-UI: question bank skills table (OnePrep style): domain header "Algebra" 15/22 600, 4 skill rows each with skill name, Weak chip on one, mini bar + "12/40", accuracy.

Row 4, panel `--tint-blush`, text right:
- Kicker "Essays". Headline "Feedback that tells you what to fix." Body "Each draft gets a score and a short list of fixes, worst first."
- Bullets: "Ranked fixes with a suggested rewrite", "Word count and prompt check", "Your voice stays yours".
- Link "Try the essay grader".
- Mini-UI: one suggestion card: original sentence `body-sm` muted, suggested rewrite `body-sm` `--ink` on `--ok-bg`, buttons S "Use this" (secondary), "Keep mine" (ghost), "Why?" (link).

Phone: rows stack: text first, then panel full width (350), panel height auto with padding 20 and the mini-UI at 100% width; 80 between rows.

## 6. Focus practice showcase

- Section bg `--surface`, top and bottom border 1px `--line-subtle`, padding 128.
- Header centred: kicker "Practice"; headline `display` "Feels like test day." ; subhead `body-lg` muted max 560 "Full tests in an exam window that matches the real digital SAT. Short sets in a calmer player that keeps your notes and tools close."
- 64 below: a 1120 x 640 frame (same window chrome as the hero) showing the Bluebook shell (07 file, section 5) with a reading question; the frame has a 2-item segmented control floating above it (centred, 24 above): "Full test" / "Focus practice". Switching cross-fades the frame content to the Focus player (07 file, section 3) in 240 ms. This is the only toggle on the page; it is user-driven, never auto-rotating.
- Phone: segmented control full width; frame 350 x 600 showing the phone versions.

## 7. Numbers band

- Padding 96, container 1200, 4 equal columns with 1px `--line` dividers between them (no cards).
- Each: `num-xl` 64/64 tabular `--ink` (counts up when 40% visible), 8 below `body-sm` `--ink-muted`.
- Values (all from the database or the bank at build time, rounded down): "2,400+" US colleges; "4,000+" SAT practice questions; "8" Full practice tests; "180+" Application deadlines tracked per round.
- If a number is not real in the database, drop that column (3 columns are fine). Never invent a number.
- Phone: 2 x 2 grid, dividers horizontal and vertical, numbers `num-l` 34/38.
- No testimonials section until there are real, permitted quotes.

## 8. Free tools

- Padding 128. Header left-aligned: kicker "Free tools"; headline 44/48 "Useful before you sign up."
- Grid of 4 cards, 4 columns, 16 gap, each 288 x 220: icon tile 48 (image-prompts.md section 4, the tile art), 20 below title `h3` 20/28, 8 below body `body-sm` muted (2 lines max), bottom-left link "Open" with arrow-right 14. Whole card clickable; hover lift y -2 + `--shadow-sm`, border `--line-strong`.
- Cards: "GPA converter" / "Convert grades from any country to a US 4.0 scale."; "English test converter" / "Compare IELTS, TOEFL and Duolingo scores."; "Round checker" / "See which application rounds you can use."; "Essay grader" / "A score and three fixes for any draft."
- No "Account" tags.
- Phone: horizontal snap carousel, cards 280 x 200, 12 gap, 20 side padding, scroll-snap start.

## 9. Pricing

- Padding 128, bg `--paper`. Header centred: kicker "Pricing"; headline 44/48 "Start free. Upgrade when it counts."
- Billing segmented control centred 32 below: "Monthly" / "Yearly (save 45%)".
- Three cards 368 wide, 16 gap, aligned top, radius 24, padding 32:
  1. Free: name `h3` "Free"; price `num-l` "$0"; line `body-sm` muted "For getting started"; secondary L full width "Start free"; list of 5 features (check 16 `--ink` + `body` 15/24): "College search and pages", "Deadline calendar", "10 practice questions a day", "1 essay review a month", "All free tools".
  2. Plus (highlighted): border 1px `--action`, a status chip (Action) "Most popular" at top right; name "Plus"; price "$14.99" + `body` muted "/ month" (Yearly: "$99" "/ year" and `caption` "$8.25 a month"); line "Everything to apply"; primary L full width "Get Plus"; features: "Everything in Free", "Unlimited practice and full tests", "Unlimited essay reviews", "Cal, your admissions assistant", "Fit scores for every college".
  3. Test-date pass: name "Test-date pass"; price "$49" + "/ once"; line "SAT only, until your test"; secondary L "Get the pass"; features: "All SAT practice and tests", "Explanations and drills", "Access until your test date", "No renewal".
- If checkout is not live, "Get Plus" and "Get the pass" open a modal (480): title "Plus is almost ready", body "Leave your email and we'll send you the link the day it opens.", email field, primary "Notify me". No other wording about availability anywhere.
- Phone: cards stacked, Plus first, 12 gap; segmented control full width.

## 10. Questions

- Padding 96. Two columns: left 360 kicker "Questions" + headline 36/44 "What students ask."; right 720 an accordion.
- Accordion rows: question `title` 17/24 `--ink`, padding 24 0, bottom border 1px `--line`, plus icon 20 at right rotates 45° on open (180 ms); answer `body` `--ink-muted` max 640, height animates with Motion (gentle), 16 bottom padding.
- Six questions with short answers (max 2 sentences each):
  - "Is Caliber only for the SAT?" / "No. The SAT is one part. Caliber covers your college list, deadlines, essays and costs too."
  - "Do I need an SAT score?" / "Many colleges are test-optional. Each college page shows its current policy for international applicants."
  - "How are fit scores worked out?" / "From your grades, scores and budget compared with each college's recent admits. They're a guide, not a promise."
  - "Can my parents see my plan?" / "Yes, if you invite them. They get a read-only link you can turn off."
  - "Which countries' grades work?" / "The GPA converter covers the most common grading systems. You can always enter a US GPA directly."
  - "Can I cancel anytime?" / "Yes. Plus stops at the end of the period you paid for."
- Phone: single column, header then accordion.

## 11. Final call to action

- Full-bleed `--night`, padding 128 (phone 80). Centred: Cal 120 (pose "wave", image-prompts.md), 24 below headline `display` 56/60 `--on-night` "Start your plan tonight." ; subhead `body-lg` `--on-night-muted` "Five minutes to your first college list."; 32 below button XL pill "Start free" in the "On night" variant.
- Background detail: a faint grid of 1px lines `--night-line` every 64 px, masked with a radial fade to transparent at 60% radius. No glow.
- Cal blinks; on hover of the button Cal looks toward it (eye shift 3 px).

## 12. Footer

- bg `--paper`, top border 1px `--line`, padding 64 top, 40 bottom.
- Row 1: logo lockup left; four link columns right (160 each): "Product" (Colleges, Applications, SAT, Essays, Cal, Pricing), "Free tools" (4 tools), "Company" (About, Contact), "Legal" (Terms, Privacy). Column title 13/18 600 `--ink`, links 14/20 `--ink-muted`, 12 gap, hover `--ink`.
- Row 2 (48 below, top border 1px `--line-subtle`, 24 padding top): left `caption` `--ink-muted` "© 2026 Caliber. Not affiliated with College Board or any college." ; right nothing (no social icons unless real accounts exist).
- Phone: columns become a 2 x 2 grid, 32 gap; legal line last.

## Whole-page acceptance
- [ ] Total page height at 1440 within 9,500 to 11,000 px (including the 500vh story).
- [ ] No section uses more than one tint.
- [ ] Brand/action colour appears only on: kickers, primary buttons, step numbers, the active step bar, the user's own value in charts.
- [ ] Largest Contentful Paint under 2.0 s on a mid-range phone; the hero frame is real DOM, logos are SVG.
