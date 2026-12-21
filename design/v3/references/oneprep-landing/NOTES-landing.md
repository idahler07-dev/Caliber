# OnePrep landing pages: measured study (Dec 20, 1440 viewport; screenshot px x 1.04 = CSS px)

Files here: sat-01..13 (Digital SAT page), college-01..10 (College page). Phone shots: sat-11..13.

## Global
- Font: DM Sans-like geometric grotesk for UI/headings (tight, -0.02em on big sizes); Noto-Serif-like serif only inside test mocks.
- Page bg #FFFFFF with a very faint repeating watermark of handwritten numbers/maths (opacity ~3%). Text ink #111, secondary #6B6B6B, faint #A3A3A3 (step numerals).
- Container: nav 1160 wide (logo x=138, CTA right edge x=1295). Wide sections (3-step cards, bento) ~1220 wide. Feature rows 1160.
- Nav: 56 tall, white, 1px hairline on scroll, sticky. Links 15px #333, gap 32. "New" chip: 11px white on #1DA1F2, radius 999, 18 tall. Dropdown chevrons. CTA black pill 32 tall, 15px, radius 10 (rounded-rect, not full pill).
- Buttons: primary black #111 pill, radius 999, 48 tall, 18px text, padding 0 24. Secondary: white with 1px #E5E5E5 border, same size, grey text.
- Section vertical rhythm: ~160-180 px between sections; H2 to content gap ~56.
- Type scale (CSS px): H1 56/64 (-0.02em); H2 44/52; feature H3 32/38; card title 22/28; body-lg 22/32 grey (hero sub); body 16/24 grey; step numeral "01" 28px #B5B5B5 light weight.

## Digital SAT page, in order
1. Hero (centred): H1 2 lines (8 words), sub 2 lines (~25 words), one black pill CTA. Top padding ~96 under nav.
2. Live product preview directly under CTA (starts at y~525 so its top shows above the fold): outer lavender frame #E3E6FB, radius 24, padding 16; inner white app window radius 16 = the real practice player (Directions, timer counting up live, Highlight; split passage | question; "1 of 57" + Ask Preppy pill bottom). A floating "Ask Preppy" panel (white, radius 16, shadow 0 12 40 rgba(0,0,0,.12)) overlaps the right edge by ~40px and sits ~30px higher than the frame: tabs Ask Preppy / Explanation.
   Choreography (one loop ~16-18 s, then switches to a Math question with a graph and Desmos-coloured legend chips, "1 of 48"):
   0 s empty state "How can I help?"; +2 s user bubble (light blue bg #E6F4FD, blue text) slides up 8px + fades; +1 s assistant line types in; choice A turns red (red border, pink fill, x icon); yellow chip "the key detail in the prompt" appears AND the matching passage span in Text 1 gets the same yellow highlight; +2 s blue chip "the matching evidence" AND blue highlight in Text 2; +2 s red card "B ... " in chat AND choice B is struck through in the test; then C struck; final line "That leaves D". Each step fades/slides 8-12px, ~300 ms ease-out, ~1.5-2.5 s apart. Timer keeps ticking the whole time.
   Key idea: colour-linking the tutor's chips to highlights inside the product, so the demo explains itself without captions.
3. "Three steps to your dream score." H2 centred. 3 cards 395 wide, gap 16, radius 20, 1px #E8EEF5. Top half tinted #EEF6FD (very light blue) holding a mini white product card (radius 16, 1px line) cropped at the bottom edge; bottom half white: "01" numeral, 22px title, 2-line grey body. Mini UIs: predicted score 1420 + R&W/Math + "Focus next" bars; checklist rows with chips (R&W pink, Math blue) + time + grey "Start >" pill; two option cards with big faint glyph at right + "Continue".
4. Alternating feature rows x3 (mock left/right/left): mock in grey frame (#F3F3F3, radius 20, padding 12, inner white radius 14, 610 wide); copy column 360 wide vertically centred: "01" grey numeral 26px, H3 32px, 1-2 grey lines; Analytics row adds a 3-item bullet list. Mocks are the REAL app components (question bank table with blue progress bars and checkboxes; stacked bar chart red/green by difficulty + donut "2m 1s avg" + accuracy slider bars; predicted test with highlights and a selected blue choice).
5. Masterclass block: icon chip (pink rounded square 40 + white play) + grey label 24px; then 2-column: huge H2 (56px, 3 lines) left, grey 22px paragraph right; black pill CTA; tabs (Reading & Writing / Math, grey pill active) above a bento: video player card (Desmos demo with progress bar) + two side cards (tutor photo with floating chips "800 Math"/"Georgia Tech"; marquee of strategy names in 3 rows moving opposite directions).
6. "And so much more." left-aligned H2 + grey line + CTA; bento grid of 6 grey cards (#F5F5F5, radius 20, inner white panel radius 14): Challenge Questions (single glyph), Vocabulary (stacked word cards sliding), video courses (two overlapping course cards with gradient art + progress), Preppy AI chat (typing "Thinking..."), Question Rush (ring timer counting + star tiers ≤12s/≤24s/≤36s, first tier highlighted), Mistakes Log (rows with chips and red "1 wrong attempt").
7. Testimonials: centred H2 + grey sub; masonry 3 columns of white cards (radius 24, 1px #E8E8E8, padding 28): score pill "1430 -> 1550" tinted (green/pink/orange) + "+120 points" in matching colour, avatar 60 + name 22 + "OnePrep User" grey, quote 19/31.
8. FAQ: 10 rows, accordion, question 18px, chevron right.
9. Final CTA band: H2 + two buttons (Start practicing free / Sign in).
10. Footer: logo, "Trusted by 450k+" laurel badge, socials, app store badges + QR; 4-5 link columns (column title 18px grey, links 15px #222, row gap 12); bottom: full-width illustrated landscape with mascots.

## College page, in order
1. Hero split: left H1 "Find your dream college" (56px) with a hand-drawn blue underline under one word (SVG stroke 3px #1DA1F2, slight curve, draws in left->right ~600 ms); sub 2 lines; black pill + outline pill. Right: label "Common App essay" 24px above a phone-size white card (radius 24, 1px line, soft shadow) showing a live editor: text types in letter by letter (~35 ms/char), word count "17 of 650 words" updates, black "Grade essay" button; 3 floating 3D app-icon tiles (yellow notes, orange check, green bolt; 90px, radius 22, white 4px rim, soft drop shadow) bob slowly (±6px, 4 s). Demo cycles: Chance Me "Reviewing your profile..." -> essay typing -> etc; an animated cursor moves to and clicks the button.
2. "Plan, apply, & decide smarter" (underline on last word) + same 3-step card pattern (1440 SAT ring; Reach/Target/Likely mini cards with college logos 18/63/82%; Application plan checklist "6 of 9 complete").
3. Stats band: full-bleed soft sky gradient (cyan #BFF3F7 -> lilac) with big soft cloud shapes; centred H2 with underline; 4 stats in a row (number 56px, label 18px): 5.5k Colleges / 17k Scholarships / 2.8k Graded essays / 500 Verified profiles. Numbers count up on enter.
4. Logo band: navy #134F73 full-bleed, "Where OnePrep students go next" 24px white, 2 rows x 6 white wordmark logos (height ~32), generous spacing.
5. Feature sections: icon chip + label, big 2-line H2 left + grey para right + small black pill, then a full-width framed mock (grey frame radius 24). Mocks: Chance Me (checks/x list, "Biggest improvement", "How you stack up by major" rings 92/84) with an overlapping teal profile card (radar chart + 6 score bars) offset to the right edge; Applicant profiles; Essay editor with Ask Preppy; Final Read with ranked issues "Game ending / Red flag / Small mistake" coloured dots + numbered circles.
6. Cost: grey rounded panel (#F3F3F3, radius 24) with copy left and a receipt printing out of a black slot on the right (receipt slides down ~2 s, zig-zag bottom edge, barcode, "$38,000 Net price for your first year", rows with green "- $20,000").
7. "Everything you need to build your college application" (underline) + caption pill (white, 1px line, radius 999) whose text changes with the centred tile; auto-scrolling row of 3D icon tiles (120px, radius 28, pastel fills), the centre tile scales 1.15 and lifts, edges fade out with a mask.
8. Testimonials 3 columns; CTA; footer.

## Phone (500)
- Nav becomes logo + hamburger. Hero H1 36px, centred, sub 18px; product preview scales into a single column (question only, Preppy panel below). 3-step cards stack full width. Feature rows: copy first then mock. Side padding 20.
