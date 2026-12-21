# Caliber rebuild plan v3: the single source (Dec 20, 2026)

This document replaces every earlier design brief for the rebuild. Where `spec/` disagrees with it, this wins. `spec/05` to `spec/09` stay valid for page features and data (what each page does); this document decides how everything looks, moves and reads.

Study behind it (all read only, signed in as Daler where a login was needed):
- OnePrep landing, two full pages (Digital SAT and College) at 1440 and phone: `references/oneprep-landing/` (23 screenshots + `NOTES-landing.md`).
- OnePrep app, 14 screens (home, question bank, topic list, player, explanation drawer, full tests, analytics x4, planner intro, chat, saved, college workspace, phone player, phone drawer): `references/oneprep/` (18 screenshots + `NOTES-app.md`).
- LumiSource landing and app, 1609plus app and landing copy, Collegize story: `references/others/` + `NOTES-others.md`. Older phone shots of the same sites: repo `research/references/2026-12-14/`.
- CollegeVine public landing at 1440 and phone (it now sells to universities, so studied for craft only): `references/others/collegevine-*.png` + notes.

## 0. What stays, what goes

Keep exactly (Daler, Dec 20): the colours (warm stone paper, ink, logo orange #EA580C), the landing-page vector icons (`CaliberIcons.tsx`, solid ink + one orange part), the current logo (ink C with the orange notch + lowercase wordmark), and Cal (round orange sphere, `cal.tsx`).

Redo: spacing, layout, structure, how colleges are listed, copy, motion, every page.

Dropped for good: Ivy palette, gauge Cal, metaphor art, Gemini image prompts, tabbed landing demo, three progress meters on Home, every disclaimer and "Beta"/"Sample" label, long lists, breadcrumb + eyebrow + title stacks, strikethrough.

Not copied from anyone: their art, their mascot, their text, their blue/purple. We take the craft (spacing, structure, motion, how a live preview explains itself) and build it in our own look.

## 1. Foundations (measured, then set for Caliber)

All values in CSS px. OnePrep values are measured from screenshots (image px x 1.04).

| Token | OnePrep measured | Caliber value |
|---|---|---|
| Page background | #FFF + 3% maths watermark | `paper` #FAF9F5, plain (no watermark; the warm paper is our texture) |
| Raised surface | #FFF | `surface` #FFF |
| Mock frame / tint panel | #F3F3F3, light-blue #EEF6FD | `surface-2` #F3F1EB (frames, step-card tops, bento cards) |
| Hairline | #E8E8E8 | `line` #E2E0DA; inner dividers `line-subtle` #ECEAE3 |
| Ink / secondary / faint | #111 / #6B6B6B / #B5B5B5 | `ink` #111 / `ink-muted` #6B6862 / `ink-faint` #A19D95 (decorative numerals only, never body) |
| Accent | sky blue for underline, chips, bars | `brand` #EA580C: hand-drawn underline, one chart series, Cal. Never a button fill. |
| Primary button | black pill | black pill (`action` #111), unchanged |
| Font | DM Sans-like, regular weight at display sizes | Geist (owner rule). Display at weight 500 (not 600/700), tracking -0.03em. Serif only inside SAT passages and Bluebook. |
| Container | nav 1160, wide sections 1220 | `max-w-[1160px]` content, `max-w-[1240px]` bento/steps; side padding 40 desktop, 20 phone |
| Radius | 10 / 14-16 / 20-24 / pill | 8 (chips, small buttons) / 12 (inputs, rows) / 16 (inner cards) / 24 (frames, big cards) / full (CTAs) |
| Shadow | float panel 0 12 40 rgba(0,0,0,.12); app card none | `shadow-float` 0 12 40 rgba(17,17,17,.10) only for floating panels and the cursor; everything else is hairline, no shadow |

Type scale (desktop / phone, line-height, tracking):
- Display H1: 56/64 → 36/42, weight 500, -0.03em.
- H2 section: 44/52 → 30/36, weight 500, -0.025em.
- H3 feature: 32/38 → 24/30, weight 500, -0.02em.
- Card title: 20/28 → 18/26, weight 500.
- Lead: 20/30 → 17/26, `ink-muted`.
- Body: 16/24 → 15/22.
- Small: 14/20; caption 13/18 (labels, chips); never under 12.
- Step numeral "01": 28/32, weight 300, `ink-faint`, tabular.
- Big stat: 56/60 weight 500 tabular (landing), 28/32 in app cards.

Spacing: 4-px scale. Section gap 160 desktop / 96 phone. Heading → content 56 / 32. Card padding 28 / 20. Row height 44 (lists), 56 (rich rows). Grid gaps 16 (cards), 24 (columns), 96 (feature row mock ↔ copy).

Motion tokens: `ease-out` cubic-bezier(.16,1,.3,1); `enter` 500 ms, y 12 px, stagger 80 ms; `micro` 160 ms; `type` 32 ms per character; demo beat 1.8 s; reduced motion = no transforms, demos show their end state.

## 2. The 56 aspects

Each: what the best reference does (measured) → exactly how Caliber does it.

### Atoms
1. **Page surface.** OnePrep: white + 3% handwritten-maths watermark; LumiSource: grid paper behind hero only. → Plain `paper` everywhere; frames and bands carry the contrast. No watermark.
2. **Headline face.** OnePrep sets 56 px geometric sans at a regular weight; it looks calm, not shouty. → Geist 500 at 56, -0.03em. Never bold display.
3. **Headline length.** OnePrep hero 8 words, section H2 4-6 words, step titles 3 words. → Hero ≤ 8 words, H2 ≤ 6, card titles ≤ 4.
4. **Body length.** One or two lines under every heading (≤ 25 words), no paragraphs anywhere on the landing. → Same. Hard cap: 2 lines at 1440.
5. **One accent word.** OnePrep underlines one word per headline with a hand-drawn blue stroke (3 px, slight curve, draws left→right ~600 ms). → Orange hand-drawn underline under one word, max one per screen height. This is the landing's single orange role.
6. **Step numerals.** "01 02 03" at 28 px, light weight, pale grey, above a 22 px title. → Same, `ink-faint`, tabular.
7. **Buttons.** Primary: black pill 48 tall, 18 px text, padding 24; secondary: white pill, 1 px line, grey text. Nav CTA: 32 tall, radius 10. → Same sizes. Nav CTA "Open Caliber" 36 tall pill.
8. **Chips.** 11-13 px, radius 6-999, tinted fill with darker text of the same hue (R&W pink, Math blue, Reach red outline, Match orange outline, Safety green outline). → Neutral chips `surface-2` + `ink-muted`; status chips only for real status: Reach `ink` outline, Target `ink-muted` outline, Likely filled `surface-2`. Orange chip only for "Due soon" (≤ 7 days).
9. **Icons.** OnePrep 16 px solid glyphs in nav; 3D pastel tiles on marketing. → Nav: our solid set at 18 px. Marketing: our landing icons as `ToolTile` (64-96 px, white tile, 1 px line, orange part), never 3D renders.
10. **Logos.** Full colour on light (LumiSource, OnePrep app lists), white single-colour on dark bands (OnePrep). → Same: colour logos 28-40 px in lists on white; mono white marks on the dark band.
11. **Numbers.** Big, tabular, one grey label under; no icon beside a number (OnePrep stats band, analytics). → Same everywhere.
12. **Progress bars.** 4-6 px tall, rounded, single colour, grey track; fraction "42/159" right in small grey. → 4 px ink bar on `line-subtle` track; orange only on the one bar that matters on a screen.
13. **Rings.** OnePrep chance/major rings 40-48 px, 4 px stroke, number centred. → Chance ring 44 px, 4 px stroke, ink arc on `line-subtle`, number 13 px medium.

### Layout and structure
14. **Container widths.** Nav and copy 1160; wide grids 1220-1240; feature mocks 610 + copy 360. → `max-w-[1160px]` / `[1240px]`.
15. **Section rhythm.** ~160 px between landing sections; heading block → content 56 px. → 160 / 56; phone 96 / 32.
16. **Hero layout.** SAT page: centred stack (H1, sub, one CTA) with the product preview starting at y≈525 so its top is above the fold. College page: split (copy left, live phone-size mock right). → Centred stack; preview top at y≈540 at 1440x900.
17. **Three-step cards.** 3 cards, gap 16, radius 20, top half tinted with a cropped white mini-UI, bottom half white with numeral + title + one line. → Same: top `surface-2`, mini-UI card radius 16 cropped by the card's bottom edge.
18. **Alternating feature rows.** Mock in a grey frame (radius 20, padding 12, inner white radius 14) on one side, numeral + H3 + one line on the other, sides alternate. → Same, frame `surface-2`, 4 rows max.
19. **Bento.** "And so much more": grey cards (#F5F5F5, radius 20) each holding a white inner panel with one tiny live demo + title + one line below. Mixed widths (1:2, 2:1). → 6 cards, 3 columns, two 2-wide; `surface-2` card, white inner panel radius 16.
20. **Dark band.** One navy band with white college marks (OnePrep). → One `night` #141311 band for the logo marquee. Only one dark band on the page.
21. **Stats band.** OnePrep: sky gradient + clouds + 4 counters. → `surface-2` band, 3-4 counters from the database (never invented), count up on enter.
22. **Tinted panels.** LumiSource: lavender/sky/mint/peach panels per product. → We don't add hues; stone `surface-2` and `win-tint` (peach, from our palette) only.
23. **Footer.** Big, link columns (title 18 grey, links 15 ink, row gap 12) + a full-width illustration. → Columns yes; illustration no. Cal sits at the bottom-right of the final CTA instead.
24. **App shell.** OnePrep: dark sidebar 210-220, main content as an inset white rounded panel (radius 16, 8 px gutter). 1609plus / LumiSource: light sidebar 240-260, active = tinted pill. → Light sidebar 232 on `paper`, content as an inset `surface` panel radius 16 with 8 px gutter and 1 px line (OnePrep structure, our colours). Active item = `surface-2` pill, no orange bar.
25. **Section switcher in the sidebar.** OnePrep: SAT/ACT/AP/College segmented pill at the top of the sidebar swaps the whole nav. → Segmented "Colleges | SAT" at the top; each shows its own short nav (5-6 items). Fixes the long single list.
26. **Page header.** One template: icon tile + H1 + one grey line + hairline (LumiSource); or just H1 (OnePrep). → H1 26 px + optional one grey line; no breadcrumb except at depth 2 ("< Back to Question bank" as OnePrep does).
27. **Lists of colleges.** OnePrep: row card (radius 14) logo, name + bookmark, "City, Country", then 3 stat columns (value over label) and a chance ring. 1609plus: logo, name + fit chip, 2-line reason, "+ Add". LumiSource tracker: table with deadline + red relative time. → Default row = OnePrep row card, 72 tall: logo 40, name 16/medium + city 13 grey, stats (Admit, Cost after aid, SAT mid) value 15 over label 12, chance ring 44, bookmark. Show 10, then "Show 10 more". Never more than 10 visible before a click.
28. **Tables.** OnePrep topic table: domain headings 20 px, rows 43 px, checkbox, label 15, 80 px bar + "0/158". → Same for the question bank and deadlines; no zebra, hairlines only.
29. **Empty states.** OnePrep: grey glyph 40 px, 20 px title, one grey line, outline button. 1609plus: same plus a mascot line. → Glyph from our icon set (48 px tile), title, one line, one button. Cal appears only on Home and Cal pages.
30. **Locked / Pro.** OnePrep blurs real content behind an icon + "Upgrade to Pro to unlock" + one line. → If we gate anything: blurred real preview + one line + one button. No lock icons in nav.

### Live previews and motion (the part Daler asked for most)
31. **The preview is the product.** OnePrep's hero is the real practice player, not a drawing; LumiSource's hero is a real working form. → Every landing mock is built from our real components with realistic data (fictional student "Alex"), never a screenshot or illustration.
32. **Self-explaining choreography.** OnePrep links the tutor's chips to highlights in the product: a yellow chip in the chat and the same yellow highlight in the passage, then blue for the second, then wrong choices struck in both places. No captions needed. → Our hero preview links Cal's notes to the screen: each Cal line gets a numbered marker that appears on the matching element (a college row, an essay sentence, a choice).
33. **Timing.** Steps 1.5-2.5 s apart, each a 300 ms fade + 8-12 px rise; timer keeps ticking throughout; loop 16-18 s then switch scene. → Beat 1.8 s, enter 300 ms ease-out, loop 3 scenes x 8 s = 24 s, crossfade 400 ms between scenes.
34. **Typing.** College hero types essay text at ~35 ms/char with a live word count; LumiSource types its textarea placeholder. → 32 ms/char, caret blinks 1 s, word count updates per word.
35. **Cursor.** OnePrep's college demo moves an arrow cursor to a button and clicks (button darkens 120 ms). → A 18 px arrow cursor with `shadow-float`, moves on a 700 ms ease-in-out curve, click = 0.9 scale for 120 ms + the target's pressed state.
36. **Floating tiles.** College hero: 3 app-icon tiles around the phone mock, bobbing ±6 px over 4 s, offset phases. → Our ToolTiles (GPA, essay, rounds, compare) around the hero frame, ±6 px / 4-5 s, phase offsets 0/1.3/2.6 s; hidden on phone.
37. **Floating panel overlap.** OnePrep's Ask Preppy panel overlaps the frame's right edge by ~40 px and sits 30 px higher. → Cal panel overlaps the frame by 40 px, 28 px higher, `shadow-float`.
38. **Scroll reveals.** LumiSource: headings and cards fade up 16 px with 80 ms stagger; bars fill on enter. → `enter` token: 12 px, 500 ms, stagger 80 ms, once.
39. **Counters.** Stats count up over 1.2 s on enter. → Same, ease-out, tabular so width never jumps.
40. **Marquees.** LumiSource logo marquee ~40 s loop with edge masks; OnePrep strategy names in 3 rows moving opposite ways. → Logo marquee: 2 rows, 48 s / 56 s, opposite directions, 80 px edge fade, pause on hover.
41. **Carousel focus.** College page: icon tiles auto-scroll, centre tile scales 1.15 and its caption pill text changes. → Used once, in the bento "Free tools" card: 4 tiles, centre scales 1.1, caption changes.
42. **Receipt.** College page prints a cost receipt out of a black slot (slides 2 s, zig-zag edge, barcode). → Our "Cost after aid" feature row uses a receipt: line items type in, total counts down from sticker price to net price. Our own layout, no barcode.
43. **Drawers.** OnePrep explanation drawer: 440 wide, floats 12 px from edges, radius 16, page dims 40%. → Same for the Cal drawer and explanation drawer in the practice player.
44a. **Spotlight (CollegeVine).** Their assistant demo dims every surrounding card to ~35% opacity and lights up only the card it is reading (100%, key value tinted), while its steps appear as chips on a thin rail; it ends on one action card waiting for Approve. → Hero scene B and the Cal bento card use this: Cal's steps as chips on a rail, the screen element it reads goes from 35% to 100%, the scene ends on one Cal suggestion card with "Use this" / "Keep mine".
44b. **Chaos to order on scroll (CollegeVine).** A tangle of small real-looking scraps fades to 15% while the 3 that matter stay sharp, then resolves into one clean product layout. → Optional section after the logo band: "Your applications live in 6 places" (portal tabs, a spreadsheet, emails, notes) fading into one Caliber Home. Build only if it stays under one pinned screen.
44. **Reduced motion.** → Every demo renders its final frame; marquee becomes a static grid; no cursor.

### App pages (OnePrep quality, our look)
45. **Home.** OnePrep: greeting with the name in grey, one primary next step, countdown, daily items, score tiles, small analytics. 1609plus: 2x2 cards + floating "Get started 1 of 4" checklist. → Greeting ("Good afternoon, Daler" with name in `ink-muted`), one "Next up" card with the single next task, a countdown card (next deadline or test date), My list summary (Reach/Target/Likely counts), SAT score tiles (current / target). First-run: a floating "Get started 1 of 4" checklist bottom-right that disappears when done (replaces the 3 meters).
46. **Question bank.** OnePrep: two big subject cards → topic table grouped by domain with checkbox, progress, "Practice all topics" card, filter chips. Click a topic → small modal "How would you like to practice?" → Same structure; subject cards on `surface-2` with our icon tile instead of art.
47. **Short-practice player (Focus).** OnePrep: full-screen, top bar 74 (back, timer + pause + Hide, tools with 11 px labels), question column 770 centred, header strip (#F3F3F3, number square, Mark for review, note, report, elimination toggle), serif stem 17/26, choices 52 tall radius 10 1 px ink with letter circle and a cross-out circle at right, bottom bar (counter pill "1 of 227", Ask, Explanation, Next). → Build this layout exactly, in our colours: ink borders, `surface-2` header strip, black counter pill, "Ask Cal" (orange-dot icon, not purple), "Explanation", "Next". Hover fill `surface-2`. Correct = ink check + `win-tint` row; wrong = muted with a small x, no red flood.
48. **Explanation.** OnePrep: Correct Answer card, then "Choose a method" cards, steps on a vertical timeline, quotes from the stem in a grey box with yellow highlight, maths steps aligned with an annotation arrow, "Show text explanation". → Same structure; highlight colour = `win-tint`; method cards only when we have two methods.
49. **Mock tests.** → Bluebook shell stays pixel-matched (spec/07 §5, `.bb-root`). The landing shows it in a feature row, untouched.
50. **Analytics.** OnePrep: 4-cell stat strip in one card with dividers; "5 lowest-accuracy skills" with big faint numerals and Practice links; accuracy by topic with threshold legend; donut + Easy/Medium/Hard rows with platform averages; daily study time stacked bars with dashed average; activity calendar. → SAT Progress page uses: stat strip, lowest-5 list, accuracy by domain, time by difficulty (donut + rows), calendar. Two colours only: ink and orange (your value vs average in grey).
51. **Planner.** OnePrep: day list "Today" with tasks (tag chip, minutes, Start). → Home "Next up" and SAT overview "This week" use the same task row: checkbox, title 15, chips (Math / R&W), minutes, "Start >" grey pill.
52. **Chat (Cal).** OnePrep: centred mascot tile + one line, 5 prompt rows ("bold verb + grey rest" + chevron), composer grey fill radius 20 with send black circle. → Same layout with Cal (64 px, idle blink), prompts about colleges and SAT, composer on `surface-2`.
53. **College workspace intro.** OnePrep: 5-slide intro with real screens in an iPad frame, dot pager, Back/Next. → Our onboarding keeps Cal-led questions (spec/04 §6), but each step shows the screen it unlocks in a device frame, same dot pager.
54. **Saved & mistakes.** Underline tabs (Saved / Mistakes / Notes), bordered empty card. → SAT Review page uses this.
55. **Phone.** OnePrep: no tab bar, hamburger + left drawer 220 over 50% dim; player bottom bar becomes two rows. 1609plus/LumiSource: same drawer. → Phone: top bar with logo, section switcher and avatar; drawer for nav; player bottom bar in two rows; every list becomes cards; 20 px side padding; 44 px targets.
56. **Copy voice.** OnePrep and LumiSource: benefit headlines, one plain line, no warnings. → Rule: no sentence longer than 18 words on any page; no "note", "please", "currently", "beta", "sample", "for illustration"; one legal line in the footer.

## 3. Landing page blueprint (build this first)

Order, with final copy. Fictional student: Alex, a junior.

1. **Nav** (64 tall, sticky, hairline after scroll): logo left; links Colleges, SAT, Free tools, Pricing (15 px, gap 32); right: "Sign in" text link + black pill "Start free" 36 tall. Phone: logo + hamburger sheet.
2. **Hero** (centred, top padding 96): H1 "Get into the right college." with the orange underline drawing under "right". Lead (1 line): "Your list, essays, deadlines and SAT prep, in one calm place." Buttons: black "Start free" + white "Explore colleges". Then the **live preview** (1160 wide, starts at y≈540): `surface-2` frame radius 24 padding 12 → white app window radius 16 with our real sidebar (Colleges | SAT switcher) and three scenes, 8 s each, a cursor driving them:
   - Scene A, My list: college rows appear one by one; chance rings fill; the cursor clicks "Add" on Michigan; the Reach/Target/Likely counter updates.
   - Scene B, Essay: text types into the Common App editor with word count; cursor clicks "Get feedback"; Cal panel (overlapping right edge) lists 3 notes; each note's number appears on the sentence it means.
   - Scene C, SAT: Focus player question; Cal panel explains; choice B gets crossed in both panel and question; answer C gets the check.
   Floating ToolTiles (GPA, essay, compare, rounds) bob around the frame on desktop.
3. **Logo band** (night, 120 tall content): "6,200+ US colleges, all in one place" 18 px on-night-muted, two marquee rows of mono logos.
4. **Three steps** H2 "Three steps to your offer." (underline "offer"): 01 Build your profile (mini: GPA 3.8, SAT 1450, ring 72%), 02 Get a balanced list (mini: three tiles Reach 18% / Target 63% / Likely 82% with logos), 03 Apply on time (mini: "Application plan 6 of 9" checklist).
5. **Feature rows** (4, alternating):
   - 01 Colleges, "Compare colleges side by side" + "Admit rate, real cost after aid and your chances." Mock: compare table of 3 colleges.
   - 02 Essays, "Feedback that tells you what to fix" + "Cal reads your draft and points to the exact sentence." Mock: editor + notes by severity.
   - 03 SAT, "Real test, real calculator" + "Full mocks in a test window that matches the real one, with Desmos." Mock: Bluebook mini.
   - 04 Money, "See what college will really cost" + "Sticker price, aid, and what's left." Mock: receipt that counts down to net price.
6. **Numbers band** (`surface-2`, counters from the database): colleges, SAT questions, deadlines tracked.
7. **Bento** H2 "And everything else." 6 cards: Ask Cal (chat typing), Free tools (tile carousel), Deadlines (date tiles + countdown), Question bank (topic rows filling), Focus practice (timer ring), Parent view (one line + avatars). Each: inner live demo, title 18, one line.
8. **Pricing**: keep current plans, restyled to the card rules (one primary).
9. **Questions**: 6 accordion rows max, answers ≤ 2 lines.
10. **Final CTA**: H2 "Start with your list today." + black pill; Cal waves at the right.
11. **Footer**: logo + one line, 3 link columns, "© 2026 Caliber · Terms · Privacy".
No testimonials until we have real ones.

Acceptance (both widths): side by side with `oneprep-landing/sat-01..10` and `college-01..10`: same rhythm (160 px sections), same preview-above-the-fold, same card anatomy; no paragraph over 2 lines; one orange role per screen height; reduced motion shows end states; no horizontal scroll at 360.

## 4. Planned features carried over (unchanged, from spec/04 to /09 and the critique)

- Bluebook-accurate mock tests (pixel match, real Desmos API, KaTeX maths, no College Board name or logo).
- Focus short-practice player (aspect 47), explanation drawer (48), Ask Cal drawer.
- Cal-led onboarding (spec/04 §6) with device-framed screens (53).
- Colleges: Explore with the new row card (27), My list with Reach/Target/Likely, Compare, college page with summary strip + tabs, each fact once, data truth rules (only colleges that admit internationals in recommendations).
- Deadlines as date tiles + countdown; Applications tracker with per-school "2 of 4" bars; Money & aid with cost after aid.
- Essays: library, editor, feedback by severity with one specific Cal comment per draft, "Use this / Keep mine / Why?".
- SAT: overview with "This week" plan, question bank (46), practice tests, score report, Review (54), Progress (50), vocab, free score check.
- Profile score card, parent access, four free tools (GPA, English tests, rounds, essay grader), pricing incl. test-date pass.
- Everything global: no country defaults, the user's own time zone, English only, laptop and phone equal.

## 5. Build order

1. Landing (this section 3), checked side by side at 1440 and 500, shown to Daler; wait for his OK.
2. Shell (24-26, 55) and Home (45).
3. SAT: bank, Focus player, explanation, Progress.
4. Colleges: Explore, list, compare, college page.
5. Essays, Cal, deadlines, money, profile, settings, tools.

## 6. Landing round 2 — gaps vs OnePrep, LumiSource, CollegeVine (Dec 20, after Daler: "not on the same level")

| # | Where | Theirs | Ours now | Fix |
|---|---|---|---|---|
| 1 | Hero preview | Opens on the densest screen (SAT passage); tutor chips are colour-linked to highlights in the product (yellow = key detail, blue = evidence, red = wrong choice) | Opens on a plain list; only dimming, no colour links | Open on the SAT scene; give Cal's chips colours and paint the same colour on the matching text / row / choice. Essay and list scenes follow the same rule |
| 2 | Hero copy | Two-line H1 ~64px, two-line grey sub, one button | One-line H1, two buttons | Two-line H1 at 64px ("Get into the right college, / with one calm plan."), one primary button + text link |
| 3 | Colour | One accent (blue) used for chips, bars, highlights, soft tint frames | Mostly grey; tint just added | Tangerine is the one accent: bars, chips, highlights, frame tints. Never on big surfaces, never glowing |
| 4 | Feature sections | Each feature is a full section: icon chip + label, big H2 left + grey paragraph right + small black button, then a full-width mock with an overlapping second card | Small numbered rows, half-width mocks | Rebuild as OnePrep's College-page sections, using Daler's landing icons as the chips (the right home for them) |
| 5 | Mock depth | Mocks look like real screens: filters, tables, ranked issues, overlapping profile card | Simple tables | Every mock = a real Caliber screen at full width with one overlapping card |
| 6 | Step cards | Big number (1420) + skill bars; checklist with tags and Start buttons; tool cards with large faint glyphs | Done in round 1 (score + bars, list with tags, tool cards) | Keep; match their card height and crop |
| 7 | Logo band | Real wordmarks on a coloured band | Seal + name | Keep seal + name (no wordmark files); consider a dark ink band |
| 8 | Hero texture | 3% handwritten maths watermark | Added (handwritten admissions marks) | Keep, check on phone |
| 9 | Phone | Same preview in miniature under the buttons | Done | Keep |
| 10 | Motion | Every beat 1.5–2.5 s, 300 ms fades, receipt prints, rings count | Similar | Keep; add colour-link pulses from #1 |

## §7 Plusy chat motion, captured 2026-12-20 17:56Z (1 of Daler's 5 free messages, his OK)
- Send: greeting, big mascot and starter card fade out together (starters disabled first, no double send). URL gains ?chat=id; chat title appears under "Plusy" in the sidebar as a recent chat.
- Layout after send: user bubble right, grey pill (surface-2, 1px line, r≈20). Plusy row: 36px round avatar left, then one bordered card (r≈16, 1px line, 16/14 padding) with a small grey "Plusy" label on top.
- Thinking (~2-3 s): same card shows grey "Thinking…" only. Avatar is alive: eyes glance up-left while thinking, return to centre when text starts. No spinner, no dots, no skeleton.
- Answer streams into that same card (no swap). Format: first sentence bold = the verdict, then 2-3 short paragraphs, real numbers, an inline link to the app page that fixes it.
- After: two outline pills "Helpful" (green) / "Not helpful" (red) under the card. Composer gains a round "+" new-chat button on its left. Counter drops: "4 messages left today".
- For Cal: keep this exact flow; swap the eye glance for Cal's own loader (eyes melt into the C and spin) while thinking, a small hop when the first word lands, calm idle after. Feedback pills in our tones (ink outline, tangerine on pick), not green/red.
