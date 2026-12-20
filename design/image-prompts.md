# Caliber image, icon and mascot prompts for Gemini (Nano Banana), v2 (Ivy)

Every asset the redesign needs, with the exact canvas, composition, colours, light, camera and things to avoid. Section numbers match the references in `spec/` (for example "image-prompts.md section 2.6").

## 0. How to use

### 0.1 Workflow
0. Use Nano Banana 3 in Gemini (released Dec 2026). Use its own features where they help: ask for a transparent background directly instead of removing it later; fix one part of an image with its object edit instead of regenerating; keep Cal and the background on separate layers when it offers layers. Glyphs and tiles still get redrawn as clean SVG on the 24 px grid, even if it exports vectors.
1. Use the Ivy palette (section 0.2) for every asset.
2. Generate the master sheets first, in this order: Cal character sheet (1.1), Cal expression sheet (1.2), empty-state style tile (2.0), feature tile style tile (4.0). Generate 4 variations of each, choose one, and keep it as the **reference image**.
3. For every later asset, attach the chosen reference image to the request and start the prompt with: "Match the attached reference exactly: same character proportions, same materials, same lighting, same colours, same line weight." This is what keeps the set consistent.
4. Paste the house-style block (0.3) for your palette, then the asset prompt, then the avoid list (0.4).
5. Ask for 4 variations. Reject any with text, extra limbs, colour drift, glow, or a different light direction.
6. To fix a near-miss, edit instead of regenerating: "Keep everything the same, only change: …".
7. Export: illustrations and Cal poses as PNG at 2x the display size, then WebP at quality 90 for the site, transparent background unless stated. Icons and glyphs are **never shipped as raster**: trace them to SVG and redraw cleanly on the 24 px grid (section 5.0).
8. File names: `cal-<pose>.webp`, `empty-<name>.webp`, `tile-<name>.svg`, `glyph-<name>.svg`, `landing-<name>.webp`, `subject-<name>.webp`.

### 0.2 Palette (Ivy, final)

The colours are written into every prompt below as hex values with a plain name. For reference:

| Name | Hex | Use |
|---|---|---|
| warm paper | #FAF8F3 | Background |
| white | #FFFFFF | Paper, cards |
| ink | #141414 | Main lines |
| warm grey | #6B675F | Secondary lines |
| deep ivy green | #1E4D3A | Cal, accents |
| lighter ivy | #3E7A5E | Lit side of Cal |
| dark ivy | #0F2E22 | Shaded side of Cal |
| pale sage-green | #E9F0EB | Soft fills, tiles |
| brass | #C8A24A | Small celebration details only |
| sage | #EDF2EC | Supporting tint |
| sand | #F6F0E3 | Supporting tint |
| mist | #EDF1F3 | Supporting tint |
| blush | #F7ECE7 | Supporting tint |
| light wood | #C9A27A | Desk, shelf |
| near-black green | #0E1A14 | Cal's eyes |

### 0.3 House style (paste before every prompt; already filled in)

> Caliber house style. Calm, premium, editorial illustration for a college-admissions app used by 15 to 18 year olds around the world. Background warm paper #FAF8F3 unless told transparent. Main line colour ink #141414; secondary lines warm grey #6B675F. One accent colour family only: deep ivy green #1E4D3A, with lighter ivy #3E7A5E for lit areas and dark ivy #0F2E22 for shaded areas and pale sage-green #E9F0EB for soft fills. Supporting flat tints, only when named: sage #EDF2EC, sand #F6F0E3, mist #EDF1F3, blush #F7ECE7. Shapes are simple, geometric and rounded; corners are softly rounded, never sharp. Lots of empty space; the subject fills no more than the stated share of the frame. Lighting: one soft key light from the upper left at 45 degrees, a faint fill from the right, no rim light, no specular hot spots. Shadows: a single soft oval contact shadow under objects, colour ink #141414 at 8 to 12 percent opacity, slightly offset to the lower right. Materials are matte (paper, soft-touch vinyl, uncoated card). Camera: straight-on or a gentle 15-degree three-quarter view, long lens feel (85 mm equivalent), no perspective distortion. Quality: precise, quiet and friendly, like illustration by Apple, Stripe and Linear design teams.

### 0.4 Avoid (paste at the end of every prompt)

> Avoid: any text, letters, numbers or logos unless the prompt asks for them; watermarks; signatures; gradients on backgrounds; glow, bloom, neon, lens flare; glossy or plastic shine; blue, purple or orange anywhere orange or any colour outside the palette; thick cartoon outlines; clip-art; emoji style; childish or cute-overload styling; faces on objects; extra limbs; drop shadows longer than the object height; busy backgrounds; photographic noise; 3D renders with hard reflections; cropping the subject at the frame edge.

---

## 1. Cal, the mascot

The owner chose the gauge-shaped Cal (Dec 20, 2026). Use only this design.

- **Cal.** Cal is a soft rounded ring shaped like the letter C, the same shape as the Caliber logo mark: a thick torus-like C, about 270 degrees of a ring, ends rounded, the opening facing the upper right. Material: matte soft-touch vinyl in deep ivy green #1E4D3A. Inside the ring, floating in the hollow centre, are Cal's two eyes: vertical capsules in near-black green #0E1A14, each 9% of the ring's outer diameter tall and 4% wide, 6% apart, slightly above centre. The inner hollow is filled with a flat disc of pale sage-green #E9F0EB so the eyes have a face to sit on. On the outer edge of the ring, at the 12 o'clock position, there is one small tick mark notch like a gauge mark. No mouth, no arms unless a pose asks for a small rounded nub, no legs, no ears.

Proportions: the character's height is 1 unit; eyes sit at 0.42 from the top; the gap between eyes equals one eye width plus 50%. Eyes are perfect capsules (fully rounded ends), never ovals, never with highlights.

### 1.1 Character sheet (master)
- Canvas 3000 x 1200 (aspect 5:2), background warm paper #FAF8F3.
- Prompt:
> Match the house style. A character turnaround sheet of Cal, the Caliber mascot: [paste the Cal description above]. Show five views in one row, evenly spaced, all the same size (each 520 px tall), all on the same baseline with their own soft oval contact shadow: front view; three-quarter view turned 30 degrees to the left; three-quarter view turned 30 degrees to the right; looking up 20 degrees; looking down 20 degrees. Same light from the upper left in every view. Product-render quality, soft 3D like a designer vinyl toy photographed in a studio, but simplified and clean.
- Check: eye shape identical in every view; ring thickness is 24% of the outer diameter in every view; no view has a mouth.

### 1.2 Expression sheet (master)
- Canvas 3000 x 1800 (5:3), 4 columns x 3 rows, each cell 700 x 560, Cal front view at 60% of the cell height, contact shadow in each cell.
- Eye shapes per expression (only the eyes change, plus the small body changes listed):
  1. calm: both capsules straight.
  2. happy: eyes become upward arcs (upside-down U), stroke thickness equal to the capsule width.
  3. thinking: capsules shifted 8% up and 6% right, as if looking up-right.
  4. wow: capsules 20% taller.
  5. focused: capsules 30% shorter (narrowed), level.
  6. oops: capsules tilted 10 degrees inward at the top, body squashed 4% wider and 4% shorter.
  7. wink: left eye a short horizontal arc, right eye calm.
  8. sleepy: both eyes short downward arcs (closed).
  9. sad: capsules tilted 10 degrees outward at the top, body 3% shorter.
  10. excited: happy arcs plus the body raised 8% above its shadow, shadow 20% smaller and lighter.
  11. love: happy arcs and a tiny brass #C8A24A heart-shaped tick floating at the upper right (no pink).
  12. looking left / looking right pair in one cell (two small Cals).
> Match the attached character sheet exactly. An expression sheet of Cal in a 4 by 3 grid, front view in every cell, same size and lighting. Only the eyes and small body squash change, as follows: [paste the 12 items]. No text labels.

### 1.3 Poses (each 2048 x 2048, square, transparent background, Cal centred and filling 45% of the frame height unless stated, contact shadow included as a separate soft layer)

Attach the character sheet and the expression sheet to every pose request.

1. `cal-calm`: front view, calm eyes, body tilted 3 degrees to the right. Used everywhere as the default.
2. `cal-wave`: happy eyes; a small rounded nub (a hand) in deep ivy green #1E4D3A emerges from the right side at 40% height, raised, mid-wave; Cal leans 8 degrees toward the nub. Used on the Cal page greeting, sign-in panel, final landing CTA.
3. `cal-thinking`: thinking eyes; three small warm grey #6B675F dots rising diagonally to the upper right, sizes 3%, 4%, 5% of the frame. Used while Cal writes an answer.
4. `cal-reading`: Cal behind a small open book seen from the front; the book is white #FFFFFF with a pale sage-green #E9F0EB cover edge, pages show 5 thin warm grey #6B675F lines each (no letters); eyes looking down. Used on the essays empty state and the Explanation drawer empty state.
5. `cal-happy`: happy eyes, raised 6% above the shadow. Used after a good set.
6. `cal-wow`: wow eyes; two tiny brass #C8A24A tick marks (short lines) at 10 and 2 o'clock outside the body. Used on a score jump.
7. `cal-oops`: oops expression, calm, not sad; a single small warm grey #6B675F curved motion line at the upper left. Used on errors and 404.
8. `cal-focused`: focused eyes, thin round ink #141414 line glasses (two circles joined by a short bridge) over the eyes. Used during practice.
9. `cal-sleepy`: sleepy eyes, Cal resting on a small folded blanket in sand #F6F0E3; one small "z" drawn as a single warm grey #6B675F line zig-zag (not a letter glyph, a three-segment line). Used on the break screen and empty activity.
10. `cal-point`: calm eyes looking right; a small nub pointing right at 50% height. Used next to deadlines and tips.
11. `cal-envelope`: happy eyes; Cal holds a cream envelope (white #FFFFFF with sand #F6F0E3 shading) against its front, with a brass #C8A24A wax seal (plain circle, no letters). Used when a decision says Admitted.
12. `cal-map`: Cal looking left, a small unfolded paper map beside it, map lines warm grey #6B675F and one dashed deep ivy green #1E4D3A route line. Used on 404.

Developer notes (not for the image model): Cal also exists as a live SVG/React component for blinking (02-components section 24). The raster poses are for sizes 64 px and above; below 64 px use the vector component.

### 1.4 Cal app icon (for favicon and PWA, if the owner wants Cal as the icon)
- 1024 x 1024, a rounded square (radius 22.4%) in pale sage-green #E9F0EB, Cal calm front view centred at 62% of the tile, contact shadow subtle. Export also at 512, 192, 180, 32, 16 (the 16 and 32 should switch to the logo mark, not Cal).

---

## 2. Empty-state illustrations

### 2.0 Style tile (generate first)
- Canvas 2400 x 1200, four sample objects in a row: a paper card, a pencil, a calendar page, a small plant.
> Match the house style. A style tile for spot illustrations: four small objects in a row on warm paper #FAF8F3: a blank paper card, a pencil, a tear-off calendar page, a small potted plant. Flat-dimensional style: flat fills with one soft shade on the right side of each object, ink #141414 outline 1.75 px at this size only on outer edges where it helps (not every edge), soft oval contact shadow. Fills: white #FFFFFF, pale sage-green #E9F0EB, one small deep ivy green #1E4D3A detail per object, sand #F6F0E3 for wood or paper backs. No characters. No text.

### 2.x Assets
All: 1440 x 1080 (4:3) PNG, transparent background, subject fills 55% of the width, centred, contact shadow under it. They are displayed at 160 x 120 on a 240 x 180 tinted rounded rectangle (the tint comes from the page, not the image). Attach the style tile.

| # | File | Where | Composition and objects | Accent part in deep ivy green #1E4D3A |
|---|---|---|---|---|
| 2.1 | `empty-colleges` | My list, Explore with no results saved | A small classical college building facade seen straight on: 3 columns, a triangular pediment, 2 steps; to its right a slightly smaller dashed-outline card with a plus sign drawn as two warm grey #6B675F lines | A small pennant flag on the roof |
| 2.2 | `empty-deadlines` | Deadlines | A tear-off calendar page, front view, 15-degree tilt left, page white #FFFFFF, binding strip at top, a faint 4 x 4 grid of warm grey #6B675F dots for days (no numbers) | The binding strip and one dot |
| 2.3 | `empty-applications` | Applications | Three envelopes stacked with a 6% offset each, the top one with its flap open | A stripe along the top envelope's flap |
| 2.4 | `empty-search` | Any search with no results | A round magnifying glass resting over an empty white card, a soft sage #EDF2EC circle behind both | The lens rim |
| 2.5 | `empty-compare` | Compare | Two blank cards side by side, between them a small balance scale drawn in ink #141414 lines, level | The scale's pivot |
| 2.6 | `empty-essays` | Essays | One sheet of paper with 6 thin warm grey #6B675F lines (no letters), a fountain pen lying diagonally across the lower right | The pen body |
| 2.7 | `empty-money` | Money & aid | A stack of three coins in sand #F6F0E3 with ink #141414 edges, beside a short receipt with 4 warm grey #6B675F lines and a zig-zag bottom | One coin's top face |
| 2.8 | `empty-tests` | Practice tests | A clipboard holding a bubble answer sheet (5 rows of 4 empty circles), a pencil leaning on it | The pencil body |
| 2.9 | `empty-progress` | SAT progress with no data | Three short rounded bars in sand #F6F0E3 rising left to right, a fourth taller bar drawn as a dashed deep ivy green #1E4D3A outline | The dashed outline |
| 2.10 | `empty-done` | All tasks done | A single paper card with a filled circle and a white #FFFFFF check inside, two small sage #EDF2EC leaves at the lower left | The filled circle |
| 2.11 | `empty-locked` | Plus-only features | A small padlock: body pale sage-green #E9F0EB with ink #141414 outline, shackle ink #141414 line, resting on a paper card | The keyhole |
| 2.12 | `empty-private` | Data and privacy pages | A rounded shield in pale sage-green #E9F0EB with ink #141414 outline and a closed-eye line inside | The eye line |
| 2.13 | `empty-saved` | Saved items | A bookmark ribbon standing on a white card | The ribbon |
| 2.14 | `empty-schedule` | Study plan empty | A round wall clock with hands at 10:10 beside a small calendar page | The clock's second hand |
| 2.15 | `empty-offline` | Offline and error blocks | A white paper plane with a slightly bent nose, a dashed warm grey #6B675F trail looping back behind it | The plane's fold line |
| 2.16 | `empty-chat` | Cal history empty | Cal pose `cal-wave` small at the left, three blank speech-bubble outlines in warm grey #6B675F to the right, stacked | Cal himself |

Prompt template:
> Match the attached style tile exactly. A spot illustration for an empty screen: [Composition and objects]. The single accent part in deep ivy green #1E4D3A: [Accent]. Everything else white #FFFFFF, pale sage-green #E9F0EB, ink #141414 and warm grey #6B675F. Centred, subject 55% of the frame width, soft contact shadow, transparent background. 4:3.

---

## 3. Landing page visuals

3.1 `landing-blob-1..3` (hero backdrop shapes)
- 2800 x 1600 (7:4), transparent. One large organic blob in sage #EDF2EC, smooth edges, flat fill, very faint paper grain texture at 3% opacity. Three variants of the same family (the code morphs between them): (1) wide and low, (2) taller in the middle, (3) leaning right.
> Match the house style. A single flat organic blob shape in sage #EDF2EC, smooth curved edges with no sharp points, flat colour with a very faint paper grain, nothing else in the image, transparent background. Wide 7:4 canvas, blob fills 90% of the width and 70% of the height. Produce three variants of the same shape family: wide and low; taller in the middle; leaning to the right.
- Prefer converting the chosen shapes to SVG paths so Motion can morph them.

3.2 `landing-cta-grid` (not needed; the final CTA grid is drawn in CSS).

3.3 `og-default` (Open Graph, 1200 x 630)
> Match the house style and the attached Cal sheet. A social share image: background warm paper #FAF8F3, Cal (`cal-calm` pose, three-quarter left) at the right third, filling 55% of the height, contact shadow; the left 60% of the image completely empty (the developer sets the headline in code). No text.
- Also `og-sat` (Cal focused with glasses), `og-colleges` (Cal next to the small college facade from 2.1), `og-essays` (Cal reading). Same layout.

3.4 Testimonials, people, student photos: do not generate. Use only real, permitted photos or initials.

3.5 Product screenshots: never generated. The landing page renders real components (03-landing).

---

## 4. Feature icon tiles (48 px tiles on the landing page, tools grid, onboarding)

Style changed Dec 20 on Daler's pick (his reference set: solid ink glyphs with one coloured part): bold solid glyphs, not thin lines. Reference images are in `references/icon-style-daler/`.

### 4.0 Style tile (generate first)
- Canvas 2048 x 512, four tiles in a row (glyphs: house, calendar page, pen nib, magnifier).
> Match the house style. Four app-icon tiles in a row on warm paper #FAF8F3. Each tile is a rounded square with corner radius 22% of its side, flat white #FFFFFF fill, a hairline border in #E4DFD4, no shadow. Centred in each tile is one bold SOLID glyph in ink #141414 (filled shapes, not outlines), filling 56% of the tile, with all corners softly rounded (radius about 8% of the glyph). Inner details (lines on a page, windows, slots) are cut out of the solid shape as white rounded bars. Exactly one small part of each glyph is filled solid deep ivy green #1E4D3A and is separated from the ink by a clean white gap as wide as 3% of the tile, like a sticker cut-out. Flat, front view, perfectly geometric, pixel-aligned edges, no gradients. Glyphs: a house (ivy door); a calendar page (ivy binding strip); a pen nib (ivy nib slit dot); a magnifying glass (ivy lens). No text.

### 4.x Tiles
All: 1024 x 1024 (1:1). Attach the chosen style tile. After choosing, redraw as SVG on a 48 px grid: tile 48 x 48, radius 10.5, fill `var(--surface)`, border 1px `var(--line)`; glyph live area 27 x 27 centred; ink parts `var(--ink)`; accent part `var(--action)` with a 1.5 px white gap; no text inside any icon. Each tile has its own accent, never a generic check circle on more than one tile.

| # | File | Solid glyph | Ivy accent part (with white gap) |
|---|---|---|---|
| 4.1 | `tile-sat-check` | A half-circle gauge dial in solid ink with 5 white tick cut-outs along its inner edge | The needle, from the hub to 2 o'clock |
| 4.2 | `tile-question-bank` | A solid card with four white answer rows, each a small white circle plus a white bar | The third row's circle |
| 4.3 | `tile-practice-test` | A solid clipboard with three white line bars | A small round stopwatch at the top-right corner |
| 4.4 | `tile-explore` | A solid classical facade: pediment, three columns (white gaps between), base step | A small pennant flag on the pediment |
| 4.5 | `tile-compare` | Two solid tall rounded cards side by side, each with two white bars | A small horizontal beam resting across both tops |
| 4.6 | `tile-deadlines` | A solid calendar page with a 3 x 3 grid of white dots | The binding strip across the top |
| 4.7 | `tile-applications` | A solid envelope with the flap drawn as a white V line | A round wax seal on the flap |
| 4.8 | `tile-money` | A solid banknote with a white circle in the middle | The circle's centre dot |
| 4.9 | `tile-essay-grader` | A solid page with a folded corner and three white line bars | A pen nib crossing the lower-right corner |
| 4.10 | `tile-gpa` | Two solid rounded number chips (blank, no digits), one above the other, offset | A two-way swap arrow between them |
| 4.11 | `tile-english` | A solid speech bubble on the left, three solid ascending bars on the right | The tallest bar |
| 4.12 | `tile-rounds` | Three stacked solid rounded bars of decreasing length, left-aligned | The top bar |
| 4.13 | `tile-interviews` | Two overlapping solid speech bubbles | The smaller front bubble |
| 4.14 | `tile-letters` | A solid letter page with three white line bars | A round seal with two short ribbon tails at the bottom |
| 4.15 | `tile-activities` | A solid clipboard with three white checkbox squares and white bars | The clip at the top |
| 4.16 | `tile-cal` | Cal's C-shaped ring in solid ink, opening to the upper right | The two capsule eyes |

Prompt template:
> Match the attached style tile exactly. One app-icon tile: white rounded square, radius 22%, hairline border #E4DFD4. Glyph: [Solid glyph]. One part filled solid deep ivy green #1E4D3A, separated from the ink by a clean white gap: [Ivy accent part]. Bold solid ink #141414 shapes, white cut-out details, softly rounded corners, glyph 56% of the tile, flat, centred. No text, no letters, no numbers. 1:1.

Avoid for tiles (add to 0.4): orange or red accents, text or letters inside the icon, check-mark circles as the accent, scales of justice, outlined (hollow) glyphs.

---

## 5. Interface glyphs (16 to 24 px)

### 5.0 Rules (for whoever redraws them)
- Grid 24 x 24, live area 20 x 20, stroke 1.5, round caps and joins, inner radius 2, circles 20 diameter for round glyphs, squares 18 x 18 radius 3. Separate 16 px masters with stroke 1.25. One accent part per glyph (same colour as the rest in nav; filled in `--action` only in the 48 px tiles). See spec/01-foundations.md section 7.

### 5.1 Reference sheets (Nano Banana for the drawing idea only; final SVGs are redrawn by hand)
Generate three sheets, 24 glyphs each, 2400 x 1600 (3:2), 6 x 4 grid, each glyph centred in a 300 x 300 cell, small warm grey #6B675F label under each cell in plain sans-serif (labels allowed on reference sheets only).
> Match the house style. An interface icon reference sheet: 24 glyphs in a 6 by 4 grid, each drawn on a 24-unit grid with a single uniform ink #141414 line, line weight 1.5 units, rounded caps and joins, 2-unit corner radius, consistent optical size (circles 20 units, squares 18 units), no fills, flat, front view, with a small grey label under each: [list].
- Sheet 1 (navigation): Home, Colleges (column building), Explore (compass), My list (list with dots), Compare (two columns), Applications (stack of cards), Deadlines (calendar page with a small flag), Money (banknote with circle), SAT (pencil over a grid), Question bank (stacked cards with a question hook drawn as a curve and dot), Focus practice (play triangle in a circle), Practice test (clipboard), Review (counter-clockwise arrow with a dot), Progress (rising line chart), Vocabulary (book with two letter-like shapes, no letters), Essays (pen nib), Cal (Cal's eyes in the Cal outline), Profile (person), Settings (gear with 8 teeth), Plan (card with a stripe), Your data (database cylinder), Parent access (two people), Search (magnifier), Command (looped square).
- Sheet 2 (actions): Plus, Minus, Close, Check, Chevron left, Chevron right, Chevron down, Chevron up, Arrow right, Arrow up-right, More (three dots), Filter (funnel), Sort (two arrows), Flag (mark for review), Highlighter, Eraser, Calculator, Reference sheet (page with a triangle and circle), Timer (stopwatch), Pause, Play, Eye, Eye off, Bookmark.
- Sheet 3 (status and system): Lock, Info (circle with i drawn as line and dot), Alert triangle, Alert circle, Check circle, X circle, Upload, Download, Copy, Link, Trash, Edit (pencil), Drag handle (six dots), Sparkle (four-point star), Paperclip, Send (arrow up in circle), Logout, Calendar, Clock, Bell, Globe, Panel left, Thumb up, Thumb down.

---

## 6. SAT assets

6.1 `subject-reading` and `subject-math` (question bank subject cards, displayed 120 x 120, bleeding off the card's corner)
- 1024 x 1024, transparent, objects at a 15-degree three-quarter view, filling 80%.
- Reading and Writing: an open book with a deep ivy green #1E4D3A ribbon bookmark and a highlighter lying across the right page; pages with warm grey #6B675F lines; one line highlighted with a flat sand #F6F0E3 band.
- Math: a ruler, a compass (drawing tool) and a small graph card with a curve, stacked casually; curve in deep ivy green #1E4D3A.
> Match the house style and the attached style tile. A small still-life object illustration for a card corner: [description]. Flat-dimensional, soft contact shadow, transparent background, 1:1.

6.2 `sat-break` (break screen, used in Caliber screens only, not inside the Bluebook shell)
- 2400 x 1600 (3:2), warm paper #FAF8F3 background, `cal-sleepy` at the left third, a glass of water and a small round clock on a light wood #C9A27A shelf line, lots of empty space at the top right.

6.3 `sat-finished` (set summary, Caliber styling)
- 1600 x 1200, transparent, `cal-happy` beside a paper sheet with a deep ivy green #1E4D3A check stamp (circle with a check, no text).

6.4 The Bluebook shell uses no illustrations and no Cal. Do not generate assets for it.

---

## 7. Logo (exploration only; the final mark is drawn as vector by hand)

7.1 Concept sheet
- 2400 x 1600, 3 x 2 grid of logo marks, each on warm paper #FAF8F3 at 360 px, with the same mark at 32 px below it to test small size.
> A logo concept sheet for "Caliber", a college admissions app. Six variations of one idea: a bold letter C drawn as a gauge or calliper, built from a single thick ring that covers about 270 degrees with rounded ends and one small tick mark notch at the 12 o'clock position. One flat colour deep ivy green #1E4D3A on warm paper #FAF8F3, no gradients, no shading, no outlines, perfectly geometric, works at 16 pixels. Variations: ring thickness 22%, 26% and 30% of the diameter; opening facing right, upper right, lower right. No wordmark, no text.
- Then redraw the chosen mark in vector: 24 x 24 master, ring outer diameter 22, thickness 5.5, opening 90 degrees centred at 45 degrees (upper right), tick notch 1.5 wide x 2 deep at 12 o'clock. Wordmark "Caliber" set in Geist 600, tracking -2%, cap height equal to 62% of the mark's height, 10 px gap at 28 px mark size.

---

## 8. Other screens

| File | Where | Canvas | Prompt core |
|---|---|---|---|
| `signin-panel` | Sign-in right panel | 1600 x 2000 (4:5), sage #EDF2EC background allowed | `cal-wave` centred at 40% height, filling 30% of the width, nothing else, soft contact shadow |
| `onboarding-summary` | Onboarding step 8 | 1024 x 1024 transparent | `cal-happy` holding a small rolled map (no text) |
| `error-404` | 404 | 1600 x 1200 transparent | `cal-map` pose |
| `error-500` | 500 | 1600 x 1200 transparent | `cal-oops` beside a small toolbox with one wrench in deep ivy green #1E4D3A |
| `parent-share` | Parent invite card | 1024 x 768 transparent | Two paper cards linked by a dashed warm grey #6B675F line, the right card with a small eye glyph |

---

## 9. Do not generate

- Real university crests and wordmarks. Use official SVG logos: full colour on light backgrounds, white single-colour versions for the dark marquee band.
- People, faces, student photos, testimonials.
- Any image containing readable text, except labels on the glyph reference sheets.
- Screenshots or mockups of the product (the site renders real components).
- Anything for the Bluebook exam window.
