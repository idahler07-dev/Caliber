# Caliber design critique

Reviewed 20 December 2026 on caliber-sable.vercel.app, at 1440 px and 390 px, signed in as the demo student. Compared with OnePrep, LumiSource, 1609plus and Collegize (public pages; CollegeVine is now software for universities, so it only counts as a motion reference).

## Verdict

Caliber is solidly built, but it doesn't feel like anything yet. The others each have one clear idea, one colour that does a job, and previews that look like the real product. Caliber has none of those yet: it is grey with orange used at random, it explains itself in disclaimers, and it repeats the same facts three times on a page. The structure is fine. The look and the words are what lose.

## Top 5 fixes

1. **Landing:** replace the tabbed demo with a scroll story: one pinned product card that changes as you scroll (as 1609plus does). Make the logo strip a moving marquee of crisp single-colour logos on a dark band.
2. **Cut the words:** remove every disclaimer and every "Beta", "Sample figures", "not on yet" or "Basic mode" label. Hide unfinished features instead of labelling them. Keep one legal line in the footer.
3. **SAT:** build two players. Mocks get a shell that matches Bluebook. Short practice gets a Focus player: setup first, a calm question, the explanation in a side drawer, and the sidebar collapsed to a rail.
4. **College page:** show each fact once (summary strip plus tabs), fix the contradictions, show no fit chip until fit is scored, and replace the Sep to Mar deadline strip with date tiles and a countdown.
5. **Colour and icons:** use warm paper instead of cold grey, one tangerine element per screen, tinted panels for previews, and no icon next to a number. Show college logos in full colour at 100%.

## What to cut from Caliber

| Where | Now | Change to |
|---|---|---|
| Landing hero | "Sample figures." under the demo, Pause button | Delete both |
| Landing hero | "Your time zone · Tashkent (UTC+5)", "UZT" | The user's own time zone, or nothing |
| Every public page | Long legal paragraph in the footer, repeated fit disclaimer | "© 2026 Caliber · Terms · Privacy" |
| Sign-in | "Google sign-in isn't on yet. Use your email." + disabled Google button | Hide the Google button until it works |
| Cal | "Beta" badge, "(Basic mode: Cal's full AI answers are not switched on yet.)" on every reply | Delete both |
| Plan | "Paid plans are not open yet…", two black buttons | Show prices; one button per card |
| Profile | "One form. Every page reads it.", repeated disclaimer | Delete |
| Round checker | "Each college's own rules come first." | Delete |
| Deadlines | Form shown first plus a disclaimer | Empty state: picture, one line, one button |
| Money | "NPC", explainer paragraph | "net price calculator" link; no paragraph |
| Profile | "Affordability Risk badges" | "Can you afford it" |
| Applications | "Start an application" list that copies My list | Delete; add from the college list |
| Applications | Stat "Due in 3 days 0" | Hide stats that are zero |
| Home | 3 progress meters (Setup 2/5, Roadmap 1/6, Profile 10/100) | One "Getting started" checklist that disappears |
| Sidebar | Profile 10/100 bar in the footer | Delete |
| Every app page | Breadcrumb + eyebrow + title repeating one label | Title only (breadcrumb only on depth 2) |
| College page | "The numbers" block that repeats the summary cards | Delete |
| College page | 5 inline source footnotes | One "Sources" link per tab |
| Essays | Two "Build my essay" buttons | One |
| Practice player | Tiny line of keyboard hints | "?" popover |
| Whole app | "Loading page" skeleton on every navigation | Instant navigation, skeletons only for data blocks |
| Code | 12 different corner radii, about 100 colour tokens (sky, violet, pink, mint, rose…) | 5 radii, about 25 tokens |

## Features to borrow (and where they go)

Rule: add only what fills a real gap, inside a page that already exists. No new menu items.

| Feature | From | Where in Caliber |
|---|---|---|
| Countdown to test day ("75 days 16 hrs") | OnePrep | Home and SAT overview, one card |
| Weekly study planner (date, task, minutes, Start) | OnePrep | SAT overview, one section instead of the 3 icon cards |
| "Ask Preppy"-style side panel inside the player (Ask Cal / Explanation tabs) | OnePrep | Focus player drawer |
| Pacing vs other students (time per difficulty band) | OnePrep | SAT progress page |
| Activity heatmap | OnePrep | SAT progress page, small |
| Essay feedback by severity with a "Fix:" line per item | OnePrep (Final Read) | Essay feedback panel |
| One specific AI comment per essay ("Paragraph three explains what happened but not what it changed for you") | LumiSource | Essay card and landing preview |
| Roadmap with numbered steps, done = check, current = ring | LumiSource | Replace Home's 3 meters |
| Supplements tracker: per school "2 of 4" bars | LumiSource | Applications |
| Profile score 0 to 100 on 4 dimensions + "Strengths / Areas to improve" | 1609plus | Profile page, one card |
| "Similar profiles" (where people like you got in) | 1609plus | College page, Admissions tab, later |
| Pay once until your deadline | 1609plus | Plan: the test-date pass you already have |
| Interactive draggable hero cards, mascot says hi | Collegize | Landing final CTA only (keep it calm) |
| "Use this / Keep mine / Why?" on AI suggestions | Collegize | Essay editor |

## 45 aspects scored against the best (atoms first)

Scores are out of 10. "Best" means the best of the reference sites on that aspect.

| # | Aspect | Caliber | Best | What's wrong in Caliber | Fix |
|---|---|---|---|---|---|
| 1 | Page background | 4 | 8 (LumiSource grid paper, 1609plus navy) | Flat cold grey-white, nothing to rest the eye on | Warm paper #FAFAF8, tinted bands per section |
| 2 | Primary colour usage | 3 | 9 (OnePrep sky blue) | Tangerine shows up on random bars and chips | One tangerine element per screen |
| 3 | Status colours | 4 | 8 (LumiSource) | Red for untouched skills, 4 bar colours on one result | Status only for real status; ink bars |
| 4 | Feature tints | 2 | 9 (LumiSource lavender/peach/mint panels) | None; everything is white cards | Peach, sage, sand, stone panels for previews |
| 5 | Display type | 5 | 8 (1609plus light 64 px) | 44 px max, Source Serif still mixed in | 64/40 px Geist 600, no serif outside passages |
| 6 | Type scale discipline | 4 | 8 | 130 uses of text-[13px], 13 one-off sizes | 8 named sizes only |
| 7 | Line length | 6 | 8 | Some body lines run to 100 characters | Max 64 characters |
| 8 | Numbers | 5 | 9 (OnePrep 1570, 75 days) | Not tabular, small, ranges like "540–780" with no context | Big tabular numbers with one label |
| 9 | Spacing scale | 4 | 8 | gap-1.5, 2.5, px-2.5 mixed; uneven rhythm | 4-px scale, 24/20 card padding |
| 10 | Section rhythm (landing) | 4 | 9 (OnePrep 128 px) | Sections butt into each other | 128 px desktop / 80 px phone |
| 11 | Empty space | 5 | 8 | Huge empty cards (Essays, Profile story) and cramped tables in the same app | Collapse empty sections to one row |
| 12 | Corner radius | 3 | 8 | 12 different radii | 8 / 12 / 16 / 24 / full |
| 13 | Borders and shadows | 6 | 8 | Fine, but boxes nest three deep | Max nesting: page > card > rows |
| 14 | Navigation icons | 5 | 7 | Custom set, but drawn like Lucide so it reads as stock; duplicates (CheckCircle and CircleCheck, two Trash) | One family, redrawn with a Caliber accent part |
| 15 | Icons on stats | 2 | 9 (none on competitors) | Funnel next to Admit rate, icon on every card | No icons on numbers |
| 16 | Tool icons | 6 | 8 (OnePrep 3D tiles) | Traced tiles, inconsistent weights | Redraw the 16 tiles from the prompt sheet |
| 17 | College logos | 2 | 9 (OnePrep white crests on navy) | Greyscale, 60% opacity, 24 px: looks muddy | Full colour on light, white single-colour on dark, 28 to 64 px |
| 18 | Letter tiles for missing logos | 3 | 7 | "V", "CW" next to real crests | Same-size monogram, one letter |
| 19 | Buttons | 6 | 8 | Black primary used twice per screen; "Skip" as primary | One primary per screen |
| 20 | Chips | 3 | 8 (LumiSource status chips) | Same orange "Reach" on every row; chips before fit is scored | Neutral until scored; status chips with meaning |
| 21 | Inputs and forms | 6 | 8 | Forms shown before value (Deadlines) | Value first, form on demand |
| 22 | Tables | 7 | 8 | Explore table is decent; two-line aid cell | One line per cell, range bars |
| 23 | Charts | 4 | 9 (OnePrep accuracy bars, pacing bands) | Tiny SAT range bar, rainbow result bars | Ink bars, range bar with your dot, sparklines |
| 24 | Progress | 3 | 8 (LumiSource roadmap) | Three meters at once | One checklist |
| 25 | Done state | 2 | 9 (LumiSource green check + muted) | Strikethrough lines through words | Muted text + small check, never strikethrough |
| 26 | Deadline display | 2 | 9 (OnePrep countdown) | Sep to Mar strip with "Today" nobody can read | Date tiles + countdown card |
| 27 | Empty states | 4 | 8 (OnePrep mascot 404) | Text and forms | Illustration + 1 line + 1 button |
| 28 | Loading | 3 | 8 | Full-page "Loading page" skeleton every click | Instant nav, inline skeletons |
| 29 | Motion: landing | 3 | 9 (1609plus pinned morph) | Tabs that auto-rotate, fade-ins | Scroll story, parallax tiles, counting numbers |
| 30 | Motion: logos | 1 | 8 (Collegize, LumiSource marquee) | Static row | 40 s marquee with edge fade |
| 31 | Motion: app | 4 | 7 | Skeleton flashes | 120 ms content fade, charts draw in |
| 32 | Mascot | 4 | 9 (OnePrep Preppy family, Collegize Tassel) | Cal is good in the kit but missing from Cal's own page | Cal avatar, poses, idle blink, empty-state art |
| 33 | Hero message | 4 | 9 (OnePrep "Higher scores. Stronger applications. One place.") | Long and abstract | 3 to 7 words, benefit first |
| 34 | Section headlines | 5 | 9 ("Never stay stuck on a question") | Descriptive, not benefits | Benefit headlines |
| 35 | Copy density | 3 | 9 | Disclaimers, explainer paragraphs, repeated notes | One sentence per idea |
| 36 | Naming consistency | 3 | 8 | Apply / Applications, SAT Prep / Prepare · SAT / SAT overview | One name everywhere |
| 37 | Data truth | 3 | 8 | "What families pay $18,279" vs "Internationals pay full cost"; majors listed and "Not reported" | Show each fact once and correctly |
| 38 | Recommendations | 2 | 8 | Community colleges and Puerto Rico schools as Match/Safety for internationals | Only schools that admit internationals; empty state until profile exists |
| 39 | Landing previews | 4 | 9 (LumiSource mini-UIs, 1609plus morph) | Tabs with fake numbers labelled as fake | Real components with realistic data, interactive |
| 40 | Landing layout | 5 | 9 | Many equal cards, no anchor | Hero > logos > scroll story > 3 feature rows > proof > pricing > CTA |
| 41 | App shell | 6 | 8 | Active item shown twice (pill + orange bar), overlines CORE/PREP | One active style, no overlines |
| 42 | Page header | 3 | 8 | 3 different templates | One template |
| 43 | Practice player | 3 | 9 (OnePrep) | Filters always open above the question; unlabelled tools; 300-word explanation | Focus player |
| 44 | Mock test | 6 | 9 (Bluebook itself) | Close, but the passage pane is empty and the colours are off | Shell that matches Bluebook |
| 45 | Score check | 3 | 8 | No exam shell, primary "Skip", mixed-colour results | Bluebook shell, one result card |
| 46 | Cal chat page | 3 | 9 (1609plus Plusy page) | Black C tile, beta labels, stray "·" | Cal avatar, plain messages, 3 prompt chips |
| 47 | Phone navigation | 5 | 8 | Sticky bar stacked on the tab bar | One sticky bar; sheets for filters |
| 48 | Phone layout | 5 | 8 | Stacked desktop; long names wrap | Designed cards, truncation, 44 px targets |
| 49 | Dark sections | 1 | 8 (1609plus, OnePrep logo band) | None | One graphite band for logos |
| 50 | Global framing | 3 | 9 | Tashkent, UZT, bazaar examples hardcoded | Neutral, user's own time zone |

## Atoms, measured

From the code (tokens.css and components) and from screenshots of the live sites. Values for the other sites are read from screenshots, so treat them as within about 2 px.

| Atom | Caliber now | OnePrep | LumiSource | 1609plus | Target |
|---|---|---|---|---|---|
| Nav height | 56 | 52 | 70 | 62 | 64 |
| Hero headline | 44 px serif mix | about 56 px, 500 | about 56 px | about 64 px, 300 | 64 / 40 px, 600 |
| Section heading | 24 px | about 44 px | 36 px | 28 px (story steps) | 40 / 28 px |
| Body | 15 / 22 | 22 px hero sub | 17 px grey | 15 px | 15 / 24 |
| Primary button | 40 px, black | 46 px pill, black | 38 px, blue, 8 radius | 44 px pill, blue | 44 px, ink, 10 radius |
| Card radius | 6 to 18 (12 values) | 16 | 12 | 24 | 12 cards, 24 frames |
| Card padding | 16 to 24 | 32 | 32 | 32 | 24 / 20 |
| List row | 44 to 48 | 56 | 50 | 40 | 52 / 64 |
| Logo size in strip | 24 px at 60%, greyscale | 32 px white on navy | 28 px full colour | 24 px white | 32 px white on graphite |
| Icon stroke | 1.75 | 2 (3D tiles) | 1.5 | 1.5 | 1.5 |
| Section gap | about 64 | about 120 | about 96 | about 160 | 128 / 80 |


## Brand: name, logo, mascot, palette

Who owns what in this space today:

| | Colour | Mascot | Feel |
|---|---|---|---|
| OnePrep | Sky blue + navy sidebar | Preppy, a cyan cloud blob with a whole family of coloured blobs | Playful, illustrated, game-like |
| LumiSource | Royal blue #2563EB | None | Clean SaaS, plain inside the app |
| 1609plus | Electric blue on navy | Plusy (named only) | Dark, data, "honest number" |
| Collegize | **Orange** on notebook paper | Tassel, an **orange** block with a grad cap | Warm, handwritten, friendly |
| Caliber | Graphite + **tangerine** | Cal, an **orange** ball | Quiet, techy |

**The problem:** three competitors own blue, and Collegize already owns "orange + friendly orange mascot". Caliber's tangerine and orange Cal land right next to Collegize, and Collegize does it with more personality (handwriting, notebook paper, a mascot with a hat and legs).

| Part | Score | Verdict |
|---|---|---|
| Name "Caliber" | 6/10 | Short, means quality and measure, which fits scores and admissions. Weak spots: it is a common word (a car, software products), it also means gun calibre, and caliberadmissions.com is long. Keep it if the domain and trademark are clear; the meaning "a measure of quality" is strong. |
| Logo | 5/10 | A tangerine gradient C. It doesn't say anything about colleges or measurement, and the gradient fights the "quiet" direction. |
| Mascot Cal | 4/10 | A plain orange ball with two eyes is too simple to own, and too close to Collegize's orange Tassel. It also has no reason to be a ball. |
| Palette | 4/10 | Graphite with a little tangerine reads as "unfinished", not premium, and the orange is already taken in this niche. |

**Recommendation:** keep the name and change the colour, logo and mascot together.

- **Palette, option 1 (recommended): "Ivy".** Deep ivy green #1E4D3A as the brand colour, warm paper #FAF8F3 background, ink #141414 text, and a small brass/gold accent #C8A24A for wins (admitted, goal reached). No competitor uses green, it reads "college, old campus, premium" immediately, and it still works with the macOS red/yellow/green status colours. Tints: sage #EEF3EC, sand #F6F0E4, mist #EEF2F4.
- **Palette, option 2: "Persimmon".** Keep a warm accent but move it deeper and redder, #D9481E, on paper and ink, with editorial serif headlines, so it stops looking like Collegize's bright orange. Less work, less distinct.
- **Logo:** a monogram that shows measurement: a "C" drawn as a calliper or a gauge arc with one tick (the C-ring already in the kit), single flat colour, no gradient. It must work at 16 px in one colour.
- **Mascot:** give Cal a shape with meaning. Idea: Cal becomes a small rounded gauge/compass character (the C-ring with eyes), in the brand colour, that can "point" at things, fill up when you progress and wobble when you are off-target. That ties mascot, logo and the score ring into one system no one else has. Keep the eye style you already like.
- **Name alternatives, only if Caliber's domain or trademark is a problem** (I didn't check availability): "Quad" (the college quad), "Keystone", "Lantern", "Northstar". My pick is to keep Caliber.

## What their apps look like inside (signed in)

- **OnePrep:** dark navy sidebar with grouped nav (Practice / Learn / Review) and an exam switch at the top (SAT / ACT / AP / College). Content sits in a white inset panel with 8 px margin and 16 px radius, like a window inside the app. Home is a calm two-column page: greeting, today's questions, study plan (mascot empty state), countdown, current vs target score, a 2x2 stats grid. The question bank uses big illustrated subject cards, then a list page with **filter chips** (Difficulty, Completed, Order, Filters) instead of open dropdown forms, a "Recommended: 20 questions from your 2 weakest topics" card, and a skills table with progress bars, "1/55" counts and a red "Weak" chip.
- **OnePrep player:** even short practice opens a full-screen Bluebook-style shell (timer centre, Highlight, More), with a bottom bar of tool pills (Solve together, Ask Preppy, Masterclass, Remix, Explanation, Previous, Next). The explanation is a floating right drawer (440 px) with tabs Ask Preppy / Explanation / Info, option tabs A to D, a green "Correct answer" card, and a step-by-step timeline that quotes the passage with a yellow highlight. This is the model for Caliber's explanation drawer.
- **OnePrep tutor:** centred mascot icon, one line, five suggested prompts written as "**Quiz me** on SAT math strategies", and a big rounded input. Clean and much better than Cal's page.
- **LumiSource app:** surprisingly plain, close to Caliber today (light sidebar, grey icon tile + title + one line + divider). Its best screen is the **College Tracker**: a Notion-like table with drag handles, crest + name + city, deadline date with red "49 days ago", tinted round chips (ED, EA, REA), status dropdown chips, essay progress "0/4", decision, portal and notes columns, "+ Add college" row. Caliber's Applications page should look like this.
- **Collegize app:** opens with a scroll-told onboarding from the co-founder on notebook paper, with an illustration that draws itself in as you scroll. Personal and memorable.
- **1609plus app:** the best dashboard of the four. Light sidebar grouped Admissions / AI review / Explore, "Pro" outline chips, an expandable My Profile. "Good morning, Dalerbek" with the name in grey, the date and a "Class of '27" chip, one blue primary "Open my applications". A 2x2 grid of 20 px-radius cards: Profile completion with a Plusy speech bubble, AI Review empty state, Next steps, Upcoming deadlines (empty state with a small "+" pattern illustration, one line, one button). Sign-in has a photo carousel of real campuses.
- **AI mascot pages compared:** 1609plus's Plusy page is the cleanest: a 120 px 3D mascot (blue ball, its "++" eyes blink), "Hi Dalerbek, I'm Plusy.", one line, four suggested questions in one rounded list with arrow icons, the input pinned at the bottom with "5 messages left today". OnePrep's Preppy page is the same pattern with prompts written as bold verb + grey rest. Caliber's Cal page has a black C tile, a Beta badge and a disclaimer on every reply. Copy the Plusy layout, with Cal.
- **Mascots side by side:** Preppy (cyan cloud blob + a family of colourful blobs), Tassel (orange block with grad cap and legs, says hi), Plusy (blue glossy ball with "++" eyes), Cal (orange matte ball with capsule eyes). Two of four are plain balls; Cal needs a shape of its own.

Lesson: the best apps are not busier than Caliber. They are calmer, but every screen has one hero (a recommended action, a big number, a mascot) and real data shown in purpose-built components (tracker table, filter chips, explanation drawer).

## Landing, section by section

1. **Nav:** fine, but it has no scroll state. Add a hairline and blur after 8 px of scroll.
2. **Hero:** the tabbed, auto-rotating demo with a Pause button and "Sample figures" is the weakest part of the site. It reads as a slideshow, not a product. Replace it with one floating product frame and a slow-morphing peach shape (OnePrep's morphing blob idea, in our colours).
3. **Logo strip:** static, grey, 60% opacity, 24 px. It looks muddy because greyscale crests lose their shapes. Fix: a graphite band with white single-colour lockups at 32 px, in a marquee.
4. **Previews:** tabs are the wrong control for a story. Use the pinned scroll story (section 6.1 of the prompt).
5. **Tool grid:** "Account" tags on each tile add noise. Remove the tags and keep icon tile, name and one line.
6. **Footer:** the long legal paragraph goes; one line stays.

## College page

The page repeats itself: summary cards, then "The numbers", then the same facts in tabs. It contradicts itself: "What families pay" against "International students usually pay the full cost", and majors listed next to "Top majors: Not reported". It shows "Reach" next to "Fit not scored yet". The Sep to Mar strip is unreadable. Fix: one key-facts strip, tabs, a fit ring only once fit is scored, a date-tile list for deadlines, and sources behind one link.

## SAT

- **Short practice:** right now the filter form (4 dropdowns + Bluebook toggle) sits above the question all the time, the tools have no labels, and the explanation is a 300-word wall. Build the Focus player: setup sheet first, then a 56 px top bar with a segmented progress bar and labelled tools, a centred question, a 64 px bottom bar, and an explanation drawer with Ask Cal. The sidebar collapses to a 64 px rail, so navigation stays one click away without crowding.
- **Mock tests:** keep the Bluebook clone, but make it match Bluebook: the passage goes in the left pane (it is empty now), the footer shows the student's name instead of "Caliber practice test", and it gets the question navigator popup and the review page.
- **Score check:** use the same shell. "Skip" becomes a text link. The results page shows one range and two ink bars.

## Phone

The phone layout is the desktop layout stacked. Long college names wrap to three lines. The college page puts a sticky Add/Start bar on top of the tab bar. Filters open inline. Fix: list cards that truncate names, one sticky bar, filters in sheets, the scroll story with the active step's text above the card, and Bluebook mocks marked "best on a laptop".

## Work in progress not yet live

The live site I reviewed is main at commit 29cd795. Two other changes exist on branches: a Desmos calculator on every SAT page (resizable window, loads on open), and overhaul #105 (app screens, landing, tools, practice-test highlighter and break screen). #105 keeps the greyscale logo ribbon and Cal's Beta label, which this critique says to remove. Re-check once both are merged and deployed.

## Files

- Redesign prompt for another AI: caliber-design/redesign-prompt.md
- Image and icon prompts for Nano Banana: caliber-design/image-prompts.md
