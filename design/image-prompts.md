# Caliber image, icon and mascot prompts for Gemini (Nano Banana 3), v3 (Ivy, metaphors)

Every asset the redesign needs. Each asset now has its own block: what it has to say, the metaphors weighed, the one chosen and why, what it must not look like, the full prompt to paste, and a check at the size it is shown. Section numbers still match the references in `spec/` ("image-prompts.md section 2.6" and so on).

What changed from v2 (the file Gemini already has, kept as `image-prompts-v2-sent-to-gemini.md`):
- Every empty state, tile and scene was rethought around one metaphor each. Most v2 objects were the first literal object anyone would draw (calendar for deadlines, padlock for Plus, shield for privacy, bubble sheet for tests). v3 replaces them.
- One metaphor per feature, used at every size: the 16 px glyph, the 48 px tile and the 160 px empty state all tell the same story (section 0.5).
- Every asset has its own full prompt. No shared fill-in-the-blank templates.
- Bubble answer sheets are gone everywhere: the SAT is taken on a laptop now.
- Scales of justice, padlocks, shields, coins piles, piggy banks, trophies and generic check circles are banned as metaphors.
- Fixed the v2 typo in the avoid list.

---

## 0. How to use

### 0.1 Workflow
0. Use Nano Banana 3 in Gemini. Ask for a transparent background directly. Fix one part with object edit instead of regenerating. Keep Cal and props on separate layers when it offers layers. Glyphs and tiles are still redrawn as clean SVG on the grid, even if it exports vectors.
1. Generate the four master references first, in this order: Cal character sheet (1.1), Cal expression sheet (1.2), desk-object style tile (2.0), icon-tile style tile (4.0). Four variations each, pick one, keep it as the **reference image**.
2. For every later asset, attach the matching reference image and paste, in this order: the house style (0.3), the asset's prompt, the avoid list (0.4).
3. Ask for 4 variations. Reject any with text, extra limbs, colour drift, glow, a different light direction, or a metaphor that doesn't read in one second at the shown size (each block has a "Check" line).
4. To fix a near-miss, edit: "Keep everything the same, only change: …".
5. Export: illustrations and Cal poses as PNG at 2x display size, then WebP quality 90, transparent unless stated. Tiles and glyphs are never shipped as raster: they are redrawn as SVG (sections 4 and 5).
6. File names: `cal-<pose>.webp`, `empty-<name>.webp`, `tile-<name>.svg`, `glyph-<name>.svg`, `landing-<name>.webp`, `subject-<name>.webp`, `scene-<name>.webp`.

### 0.2 Palette (Ivy, final)

| Name | Hex | Use |
|---|---|---|
| warm paper | #FAF8F3 | Background |
| white | #FFFFFF | Paper, cards |
| ink | #141414 | Main lines, solid glyphs |
| warm grey | #6B675F | Secondary lines |
| deep ivy green | #1E4D3A | Cal, the one accent part |
| lighter ivy | #3E7A5E | Lit side of ivy objects |
| dark ivy | #0F2E22 | Shaded side of ivy objects |
| pale sage-green | #E9F0EB | Soft fills |
| brass | #C8A24A | Small metal parts and wins only |
| sage | #EDF2EC | Supporting tint |
| sand | #F6F0E3 | Paper backs, warm fills |
| mist | #EDF1F3 | Supporting tint |
| blush | #F7ECE7 | Supporting tint |
| light wood | #C9A27A | Wood |
| near-black green | #0E1A14 | Cal's eyes |

### 0.3 House style (paste before every prompt)

> Caliber house style. Calm, premium, editorial illustration for a college-admissions app used by 15 to 18 year olds from every country. Background warm paper #FAF8F3 unless told transparent. Main line colour ink #141414; secondary lines warm grey #6B675F. One accent colour family only: deep ivy green #1E4D3A, with lighter ivy #3E7A5E on lit areas, dark ivy #0F2E22 on shaded areas, and pale sage-green #E9F0EB for soft fills. Small metal parts may be brass #C8A24A. Supporting flat tints only when named: sage #EDF2EC, sand #F6F0E3, mist #EDF1F3, blush #F7ECE7, light wood #C9A27A. Shapes are simple, geometric and rounded; corners softly rounded, never sharp. Lots of empty space; the subject fills no more than the stated share of the frame. Lighting: one soft key light from the upper left at 45 degrees, faint fill from the right, no rim light, no specular hot spots. Shadow: one soft oval contact shadow under each object, ink #141414 at 8 to 12 percent opacity, offset slightly to the lower right. Materials are matte: uncoated paper, card, soft-touch enamel, satin brass, unvarnished light wood. Camera: straight-on or a gentle 15-degree three-quarter view from slightly above, 85 mm lens feel, no perspective distortion. Quality: precise, quiet and warm, like objects photographed for a stationery brand and simplified by the Apple, Stripe and Linear illustration teams.

### 0.4 Avoid (paste at the end of every prompt)

> Avoid: any text, letters, numbers, logos or brand marks; watermarks; signatures; background gradients; glow, bloom, neon, lens flare; glossy plastic shine; blue, purple, orange, red, pink or any colour outside the palette; thick cartoon outlines; clip-art; emoji style; childish or cute-overload styling; faces on objects; extra limbs; shadows longer than the object height; busy backgrounds; photographic noise; hard reflections; cropping the subject at the frame edge; check-mark circles; scales of justice; padlocks; shields; piles of coins; dollar signs; piggy banks; trophies; graduation caps; bubble answer sheets.

### 0.5 The metaphor system (read before generating)

Caliber is named after a calliper: a precision tool that measures where something stands and the gap to where it needs to be. That is the brand's one big idea: **measure where you are, close the gap to where you want to go.** International students are also leaving home, so the second idea is **the journey to a campus.**

Every asset lives in one world: **a calm study desk at night before a big step.** Paper, card, light wood, satin brass, and one object part in ivy enamel. Because every empty state is an object from the same desk, the set reads as one family instead of 16 unrelated clip-arts.

Rules for every metaphor:
1. It shows what will fill the space, never the absence. An empty list is a set of blank luggage tags waiting for destinations, not a sad empty box.
2. It is the object a thoughtful designer would pick second, not first. The first idea (calendar, padlock, shield, magnifier, money bag) is what every other site already shows.
3. It still reads in one second at the size it is shown. If the clever object needs explaining, use the clear one.
4. One feature, one metaphor, at every size:

| Feature | Metaphor | Glyph (16 to 24) | Tile (48) | Empty state (160) |
|---|---|---|---|---|
| Colleges, Explore | A campus you could live at | Column facade | Facade with ivy pennant | Luggage tags for the places you'll pick |
| My list | The journey to those campuses | List with dots | (uses Explore) | Luggage tags on a brass ring |
| Compare | A calliper measuring the difference | Calliper | Calliper with ivy slider | Calliper between two blank cards |
| Deadlines | The one day that matters | Calendar with one day marked | Calendar with ivy day | Desk flip-calendar, page mid-turn |
| Applications | A sealed envelope going out | Envelope | Envelope with ivy seal | Letter tray with one sealed envelope |
| Money and aid | The price, coming down | Price tag | Price tag with ivy down-arrow | Ledger with a price tag tied on |
| Practice tests | The digital test on a laptop | Laptop | Laptop with ivy answer | Open laptop with stopwatch |
| Question bank | A library card drawer | Card drawer | Drawer with one ivy card raised | (no empty state) |
| Progress | Growth marks on a height ruler | Rising line | (none) | Height ruler with one ivy mark |
| SAT target, SAT check | A gauge and its needle | Gauge | Gauge with ivy needle | Gauge with brass target notch |
| Essays | The first mark on a blank page | Pen nib | Page with ivy highlight (grader) | Open notebook, fountain pen, one ivy ink dot |
| Study plan | A steady rhythm | Metronome | (none) | Wooden metronome with ivy weight |
| Saved | A ribbon marking your place | Bookmark | (none) | Book with one ivy ribbon |
| Plus features | A key that opens it | Key | (none) | Brass key on an ivy tag |
| Your data, privacy | A closed archive folder | Folder with tie | (none) | Folder closed with an ivy tie |
| Rounds (ED, EA, RD) | Which door is open to you | (none) | Three arches, one ivy | (none) |
| GPA converter | A slide rule between two scales | (none) | Slide rule with ivy cursor | (none) |
| English tests | Speaking level | (none) | Speech bubble with level bars | (none) |
| Recommendation letters | An endorsement seal | (none) | Letter with ivy rosette | (none) |
| Activities | Your list of what you do | (none) | Clipboard with ivy clip | (none) |
| Interviews | A conversation | (none) | Two speech bubbles | (none) |
| Cal | Cal | Cal outline | Solid C with ivy eyes | Cal waving |

Interface glyphs (section 5) stay conventional where a convention exists (home, search, settings, close), because recognition beats cleverness at 16 px. They follow this table only for the features listed here.

---

## 1. Cal, the mascot

The owner chose the gauge-shaped Cal (Dec 20, 2026). Use only this design.

**Cal description (paste where a prompt says [Cal]):** Cal is a soft rounded ring shaped like the letter C, the same shape as the Caliber logo mark: a thick torus-like C covering about 270 degrees of a ring, with rounded ends and the opening facing the upper right. Material: matte soft-touch vinyl in deep ivy green #1E4D3A, lighter ivy #3E7A5E where the light hits, dark ivy #0F2E22 in the shade. The hollow centre holds a flat disc of pale sage-green #E9F0EB, and on it sit Cal's two eyes: vertical capsules in near-black green #0E1A14, each 9% of the ring's outer diameter tall and 4% wide, 6% apart, slightly above centre. On the outer edge at 12 o'clock is one small notch like a gauge tick. No mouth, no nose, no eyebrows, no legs, no ears; arms only when a pose asks for a small rounded nub in the same ivy vinyl.

Proportions: height 1 unit; eyes at 0.42 from the top; ring thickness 24% of the outer diameter; eyes are perfect capsules with fully rounded ends, never ovals, never with highlights.

Personality, so every pose agrees: a calm older friend who has done this before. Never hyper, never sarcastic, never sad for long. Cal reacts with small moves (a tilt, a lift, a squash) the way a good teacher nods, not the way a cartoon jumps.

### 1.1 Character sheet (master)
- Canvas 3000 x 1200 (5:2), background warm paper #FAF8F3.
> A character turnaround sheet of Cal, the Caliber mascot. [Cal]. Five views in one row, evenly spaced, all the same size (520 px tall), on one baseline, each with its own soft oval contact shadow: front view; three-quarter view turned 30 degrees left; three-quarter view turned 30 degrees right; looking up 20 degrees; looking down 20 degrees. Same light from the upper left in every view. Soft 3D like a designer vinyl toy photographed in a studio, simplified and clean.
- Check: eye shape identical in every view; ring thickness 24% in every view; no mouth anywhere.

### 1.2 Expression sheet (master)
- Canvas 3000 x 1800 (5:3), 4 columns x 3 rows, cells 700 x 560, Cal front view at 60% of cell height, contact shadow in each cell.
> Match the attached character sheet exactly. An expression sheet of Cal in a 4 by 3 grid, front view in every cell, same size and lighting. Only the eyes and a small body squash change: 1 calm, both capsules straight. 2 happy, eyes become upward arcs (upside-down U) as thick as the capsule width. 3 thinking, capsules moved 8% up and 6% right, looking up and right. 4 wow, capsules 20% taller. 5 focused, capsules 30% shorter and level. 6 oops, capsules tilted 10 degrees inward at the top, body squashed 4% wider and 4% shorter. 7 wink, left eye a short flat arc, right eye calm. 8 sleepy, both eyes short downward arcs. 9 sad, capsules tilted 10 degrees outward at the top, body 3% shorter. 10 excited, happy arcs and the body lifted 8% above its shadow, shadow 20% smaller and lighter. 11 love, happy arcs and one tiny brass #C8A24A heart-shaped tick floating at the upper right. 12 two small Cals, one looking left and one looking right. No text labels.

### 1.3 Poses
Each 2048 x 2048, transparent, Cal centred at 45% of frame height unless stated, contact shadow on its own soft layer. Attach the character sheet and expression sheet to every request. The "Moment" line is what the student is feeling when they see it; the pose answers that feeling.

1. `cal-calm` (default everywhere). Moment: any ordinary screen. 
> Match the attached sheets exactly. Cal, front view, calm eyes, body tilted 3 degrees to the right as if listening. Nothing else in the frame.

2. `cal-wave` (Cal page greeting, final landing CTA, empty chat). Moment: "hi, I'm here when you need me."
> Match the attached sheets exactly. Cal, front view, happy eyes, leaning 8 degrees to the right. A small rounded nub of the same ivy vinyl rises from the right side at 40% height, raised mid-wave, with two short warm grey #6B675F motion arcs beside it. Nothing else in the frame.

3. `cal-thinking` (while Cal writes an answer). Moment: "give me a second."
> Match the attached sheets exactly. Cal, front view, thinking eyes looking up and right, body tilted 4 degrees left. Three small warm grey #6B675F dots rise diagonally to the upper right, sizes 3%, 4% and 5% of the frame. Nothing else.

4. `cal-reading` (Explanation drawer empty, essays tips). Moment: "let me read that with you."
> Match the attached sheets exactly. Cal seen from the front, behind a small open hardback book held at its lower edge by two small ivy nubs. Book cover pale sage-green #E9F0EB, pages white #FFFFFF with five thin warm grey #6B675F lines on each page and no letters, an ivy ribbon bookmark hanging from the bottom. Cal's eyes look down at the pages.

5. `cal-happy` (after a good set). Moment: "that went well."
> Match the attached sheets exactly. Cal, front view, happy eyes, body lifted 6% above a slightly smaller, lighter contact shadow. Nothing else.

6. `cal-wow` (score jump). Moment: "wait, look at that number."
> Match the attached sheets exactly. Cal, front view, wow eyes, body stretched 3% taller. Two tiny brass #C8A24A tick lines outside the body at 10 and 2 o'clock, like a gauge needle twitching. Nothing else.

7. `cal-oops` (errors). Moment: "something broke, not your fault."
> Match the attached sheets exactly. Cal, front view, oops eyes, small squash, calm rather than sad. One short warm grey #6B675F curved motion line at the upper left, as if Cal just bumped into something. Nothing else.

8. `cal-focused` (during practice). Moment: "heads down, I'm with you."
> Match the attached sheets exactly. Cal, front view, focused eyes, wearing thin round reading glasses drawn as two ink #141414 circles joined by a short bridge, resting over the eyes on the sage disc. Nothing else.

9. `cal-sleepy` (break screen, no activity). Moment: "rest is part of the plan."
> Match the attached sheets exactly. Cal resting on a small folded blanket in sand #F6F0E3 with one thin warm grey #6B675F stripe, sleepy eyes, body tilted 10 degrees left. Above, a three-segment zig-zag line in warm grey #6B675F as a sleep mark, drawn as a line, not a letter.

10. `cal-point` (next to deadlines and tips). Moment: "this one matters."
> Match the attached sheets exactly. Cal, front view, calm eyes looking right, a small ivy nub at 50% height pointing right. Nothing else.

11. `cal-envelope` (decision says Admitted). Moment: the best day of the year.
> Match the attached sheets exactly. Cal, front view, happy eyes, lifted 6% off the shadow, holding a cream envelope (white #FFFFFF with sand #F6F0E3 shade) against its front with two ivy nubs. The envelope flap is open and closed with a plain brass #C8A24A wax seal, a circle with no letters. Three tiny brass tick lines burst from the upper right.

12. `cal-map` (404). Moment: "this page isn't here, let's find the way."
> Match the attached sheets exactly. Cal three-quarter view looking left at a small unfolded paper map standing beside it. Map white #FFFFFF with two fold creases, a few warm grey #6B675F road lines and one dashed deep ivy green #1E4D3A route ending in a small ivy dot. Calm eyes, head tilted as if reading the map.

Developer note: Cal also exists as a live SVG/React component for blinking (02-components section 24). Raster poses are for 64 px and up; below that use the vector.

### 1.4 Cal app icon (only if the owner wants Cal as the app icon)
> Match the attached sheets exactly. An app icon: a rounded square, corner radius 22.4% of its side, flat pale sage-green #E9F0EB, with Cal calm in front view centred, filling 62% of the tile, a very soft contact shadow. Nothing else. 1:1, 1024 x 1024.
- Export at 512, 192, 180. The 32 and 16 px favicons use the logo mark, not Cal.

---

## 2. Empty-state illustrations

Shown at 160 x 120 on a 240 x 180 tinted rounded rectangle (the tint is the page's, not the image's), or 96 x 72 inside cards and on the new-account Home. All: 1440 x 1080 (4:3) PNG, transparent background, subject 55% of the frame width, centred, soft contact shadow, attach the style tile (2.0).

### 2.0 Desk-object style tile (generate first)
- Canvas 2400 x 1200, four objects in a row on warm paper #FAF8F3.
> A style tile for spot illustrations, four objects from the same calm study desk in a row on warm paper #FAF8F3, evenly spaced, same scale and light: a closed paper notebook in sand #F6F0E3 held shut by a deep ivy green #1E4D3A elastic band; a fountain pen in ink #141414 with a satin brass #C8A24A clip; a brass #C8A24A key with a small deep ivy green #1E4D3A paper tag on a string; a short light wood #C9A27A ruler with fine ink tick marks. Flat-dimensional: flat fills, one soft shade on the right side of each object, a thin ink #141414 outline (1.75 px at this size) only on outer edges where it helps, soft oval contact shadows. White #FFFFFF and sand #F6F0E3 for paper. Exactly one ivy part per object. No characters, no text.
- Check: four objects clearly from one world; the ivy reads as the same enamel on the band and the tag.

### 2.1 `empty-colleges` (My list, nothing saved)
- Says: your list starts here; you'll pick the places you could go.
- Considered: a college facade with a plus card (v2; the most expected drawing); a corkboard with pennants (busy at 160 px); blank luggage tags.
- Chosen: **blank luggage tags on a brass ring.** Every student here is about to travel to a campus abroad. Blank tags are the destinations not yet chosen. The front tag carries a tiny column facade so it still says "college".
- Must not look like: an airport or holiday ad; a price tag (Money uses price tags, so these must be luggage-shaped with a reinforced eyelet and a string loop).
> Match the attached style tile exactly. A spot illustration of three blank luggage tags threaded on one satin brass #C8A24A key ring, fanned out like a hand of cards, seen from slightly above. Two back tags are white #FFFFFF and sand #F6F0E3 card with a reinforced round eyelet and a short warm grey #6B675F string loop. The front tag is deep ivy green #1E4D3A with a tiny white #FFFFFF college facade printed on it: a triangular pediment over three columns, no text. Soft contact shadow. Transparent background, subject 55% of the frame width, 4:3.
- Check at 160 x 120: reads as "tags for places", the facade is visible on the front tag.

### 2.2 `empty-deadlines` (Deadlines, and the "Add a deadline" Home card)
- Says: nothing due yet; when you add one, we count down for you.
- Considered: a tear-off calendar page (v2; flat and static); an hourglass (anxious, cliché); a split-flap clock (doesn't match the calendar glyph).
- Chosen: **a desk flip-calendar with its top page caught mid-turn.** Same calendar family as the glyph and tile, but alive: time is moving, and one ivy marker ring waits to circle the day.
- Must not look like: a wall calendar grid with numbers; a stressful alarm clock.
> Match the attached style tile exactly. A spot illustration of a small desk flip-calendar on a light wood #C9A27A base, seen at a gentle three-quarter view. Two brass #C8A24A rings bind the pages at the top. The top page is white #FFFFFF and is caught mid-flip, curling backward over the rings. The page underneath shows a faint 4 by 3 grid of warm grey #6B675F dots instead of dates, and one dot is circled by a small deep ivy green #1E4D3A ring, like a marker circle. No numbers. Soft contact shadow, transparent background, subject 55% of the frame width, 4:3.
- Check: the mid-flip page is obvious; the ivy circle is the only accent.

### 2.3 `empty-applications` (Applications)
- Says: your applications will be filed and sent from here.
- Considered: three stacked envelopes (v2; generic); a paper plane (reserved for offline); a letter tray.
- Chosen: **a wooden letter tray with one sealed envelope standing ready.** Applications are papers you prepare, stack and send. One envelope sealed in ivy says "ready to go", and the empty tray says the rest will join it.
- Must not look like: an email inbox icon; a mailbox.
> Match the attached style tile exactly. A spot illustration of a low desk letter tray made of light wood #C9A27A with rounded corners, seen at a gentle three-quarter view from slightly above. One cream envelope (white #FFFFFF with sand #F6F0E3 shade) stands upright at the back of the tray, its flap closed with a round deep ivy green #1E4D3A wax seal with no letters. The rest of the tray is empty. Soft contact shadow, transparent background, subject 55% of the frame width, 4:3.

### 2.4 `empty-search` (any search with no results)
- Says: nothing matched; try a wider search.
- Considered: a cartoon magnifying glass (clip-art); a sieve that caught nothing (reads as cooking); a jeweller's loupe.
- Chosen: **a jeweller's loupe on a card of faint dots.** For search, the lens is the clearest idea there is, so the metaphor stays a lens. The upgrade is the object: a precise loupe instead of a cartoon magnifier, which matches Caliber's "measure carefully" idea.
- Must not look like: a detective's magnifier; a zoom icon.
> Match the attached style tile exactly. A spot illustration of a small cylindrical jeweller's loupe in deep ivy green #1E4D3A enamel with a satin brass #C8A24A rim, standing upright on a white #FFFFFF card. The card shows a faint grid of warm grey #6B675F dots; under the loupe the dots appear slightly larger, and exactly one spot in the grid is empty. Soft contact shadow, transparent background, subject 55% of the frame width, 4:3.

### 2.5 `empty-compare` (Compare)
- Says: pick two or more colleges to see them side by side.
- Considered: scales of justice (v2; banned, reads as law); two cards with "vs" (needs text); a calliper.
- Chosen: **a calliper measuring the gap between two blank cards.** It is literally the brand: Caliber measures the difference. Same object as the Compare tile and glyph.
- Must not look like: a wrench or a pair of pliers (keep the long ruled beam and two straight jaws).
> Match the attached style tile exactly. A spot illustration of a vernier calliper lying flat, seen from slightly above. The long beam is ink #141414 with fine white tick marks and no numbers; the sliding jaw and its thumb grip are deep ivy green #1E4D3A. The two jaws are open, and between them stand two blank white #FFFFFF cards of slightly different heights, as if the calliper is measuring the difference. Soft contact shadow, transparent background, subject 55% of the frame width, 4:3.

### 2.6 `empty-essays` (Essays)
- Says: your story starts on a blank page, with one first word.
- Considered: a sheet with lines and a pen (v2; fine but flat); a typewriter (dated, and pretentious); an open notebook with the first mark.
- Chosen: **an open notebook, a fountain pen resting in the gutter, and one ivy ink dot at the start of the first line.** The dot is the first word not written yet. It turns an empty page into an invitation.
- Must not look like: a filled page; a signature.
> Match the attached style tile exactly. A spot illustration of an open notebook lying flat, seen from slightly above, white #FFFFFF pages with six faint warm grey #6B675F ruled lines on the right page and nothing written. A fountain pen in ink #141414 with a satin brass #C8A24A clip lies diagonally in the centre fold, cap off and resting beside it. At the very start of the first line on the right page is one small round deep ivy green #1E4D3A ink dot. Soft contact shadow, transparent background, subject 55% of the frame width, 4:3.

### 2.7 `empty-money` (Money and aid)
- Says: add your colleges and budget; we'll show what you'd actually pay after aid.
- Considered: coins and a receipt (v2; reads as spending); a piggy bank (childish); a ledger with a price tag.
- Chosen: **a slim ledger with a price tag tied to its bookmark, the tag's arrow pointing down.** The real question international families ask is "what will it cost us after aid". The ledger is planning, the tag is the price, the ivy down-arrow is aid bringing it down. Same price-tag family as the Money tile.
- Must not look like: a shopping sale tag; a stack of cash.
> Match the attached style tile exactly. A spot illustration of a closed slim ledger notebook in sand #F6F0E3 with a cloth spine, lying flat at a gentle angle. Tied to its ribbon bookmark by a short warm grey #6B675F string is a blank white #FFFFFF price tag with a round eyelet. On the tag is one small deep ivy green #1E4D3A arrow pointing down. No numbers, no currency signs. Soft contact shadow, transparent background, subject 55% of the frame width, 4:3.

### 2.8 `empty-tests` (Practice tests)
- Says: take a full practice test when you're ready; it runs like the real one.
- Considered: a bubble answer sheet and pencil (v2; wrong, the SAT has been digital since 2024); a stopwatch alone (says "timer", not "test"); a laptop and stopwatch.
- Chosen: **an open laptop showing one question's answer list, with a stopwatch beside it.** It is how the test is actually taken now.
- Must not look like: a specific laptop brand; a screen with a logo.
> Match the attached style tile exactly. A spot illustration of a slim laptop open at 110 degrees, seen at a gentle three-quarter view, body in sand #F6F0E3 with no logo. The screen is white #FFFFFF and shows four short rows, each a small empty circle and a warm grey #6B675F line, like answer choices; the third circle is filled deep ivy green #1E4D3A. Beside the laptop on the right lies a small round analog stopwatch in white #FFFFFF with an ink #141414 rim and a brass #C8A24A crown, hands at the 12. No text. Soft contact shadow, transparent background, subject 55% of the frame width, 4:3.

### 2.9 `empty-progress` (SAT progress with no data yet)
- Says: your progress will show here after your first set.
- Considered: bars with a dashed one (v2; looks like a chart placeholder); a seedling (cliché); growth marks on a height ruler.
- Chosen: **a wooden height ruler with one ivy pencil mark near the bottom.** Like the marks a family draws on a door frame as a child grows: measured growth over time, and the first mark is today.
- Must not look like: a thermometer; a plain ruler lying down.
> Match the attached style tile exactly. A spot illustration of a tall light wood #C9A27A height ruler standing upright, fine ink #141414 tick marks along its left edge and no numbers. Near the bottom, one short horizontal deep ivy green #1E4D3A pencil mark crosses the ruler. A short pencil in white #FFFFFF with an ink #141414 tip leans against the base. The upper part of the ruler is clean. Soft contact shadow, transparent background, subject 55% of the frame height, 4:3.

### 2.10 `empty-done` (all tasks done)
- Says: everything is done; you can stop for today.
- Considered: a big check circle (v2; generic, and the check circle is banned as a metaphor); an empty inbox; work put away.
- Chosen: **a closed notebook, banded shut, with a capped pen squared on top.** Finished work, neatly put away. Calm instead of a cheering badge.
- Must not look like: a closed laptop.
> Match the attached style tile exactly. A spot illustration of a closed notebook in sand #F6F0E3 lying flat and perfectly square, held shut by a deep ivy green #1E4D3A elastic band. A capped fountain pen in ink #141414 with a brass #C8A24A clip lies on top, exactly parallel to the notebook's edge. Beside it, a small white #FFFFFF cup on a saucer, no steam. Soft contact shadows, transparent background, subject 55% of the frame width, 4:3.

### 2.11 `empty-locked` (Plus-only features)
- Says: this opens with Plus. It should feel like an invitation, not a wall.
- Considered: a padlock (v2; banned, it says "no"); a velvet rope (exclusive in a cold way); a key.
- Chosen: **a brass key with an ivy tag, lying ready.** A key says "you can open this", not "you can't".
- Must not look like: a house key with teeth pointed at the viewer; a hotel key card.
> Match the attached style tile exactly. A spot illustration of one satin brass #C8A24A key with a round bow and simple bit, lying diagonally on a white #FFFFFF card. Tied to the bow by a short warm grey #6B675F string is a small deep ivy green #1E4D3A paper tag with a round eyelet, blank. Soft contact shadow, transparent background, subject 55% of the frame width, 4:3.

### 2.12 `empty-private` (Your data, privacy pages)
- Says: your data is yours, kept closed and in order.
- Considered: a shield (v2; banned, it reads as antivirus); a safe (cold, bank-like); an archive folder tied shut.
- Chosen: **a document folder closed with an ivy button-and-string tie.** Like a school archive: private, kept, easy to open when you choose.
- Must not look like: a file icon; an envelope.
> Match the attached style tile exactly. A spot illustration of a closed card document folder in sand #F6F0E3 lying at a gentle angle, seen from slightly above. The flap is closed with the classic string-and-button tie: two round buttons, the top one deep ivy green #1E4D3A, a warm grey #6B675F string wound around both in a figure eight. A few white #FFFFFF paper edges show at the side. Soft contact shadow, transparent background, subject 55% of the frame width, 4:3.

### 2.13 `empty-saved` (Saved items)
- Says: things you save will be here, like marked pages.
> Match the attached style tile exactly. A spot illustration of a closed hardback book in white #FFFFFF with a pale sage-green #E9F0EB cloth spine, lying flat at a gentle angle. One deep ivy green #1E4D3A ribbon bookmark hangs out of the bottom edge, ending in a neat notch. Beside it lie two small blank white index tabs. Soft contact shadow, transparent background, subject 55% of the frame width, 4:3.
- Chosen because: the bookmark is the clearest "saved" idea and it fits the desk. No reason to be cleverer here.

### 2.14 `empty-schedule` (Study plan, nothing scheduled)
- Says: we'll set a steady weekly rhythm for your practice.
- Considered: a clock next to a calendar (v2; two objects, busy); a planner (another notebook); a metronome.
- Chosen: **a wooden metronome with its pendulum mid-swing.** Practice wins through steady rhythm, not cramming. It is unexpected for a study app and still reads in a second.
- Must not look like: a pyramid or a sundial (keep the pendulum and weight visible).
> Match the attached style tile exactly. A spot illustration of a classic pyramid-shaped wooden metronome in light wood #C9A27A, front panel open. The pendulum rod is ink #141414 and is caught swinging 15 degrees to the right, with a small sliding weight in deep ivy green #1E4D3A. Two faint warm grey #6B675F arcs show the swing. Soft contact shadow, transparent background, subject 55% of the frame height, 4:3.

### 2.15 `empty-offline` (offline and error blocks)
- Says: that didn't go through; try again.
> Match the attached style tile exactly. A spot illustration of a white #FFFFFF paper plane that has landed gently, its nose touching the ground and slightly bent, tail up. A dashed warm grey #6B675F trail loops behind it back into the air. The centre fold line is deep ivy green #1E4D3A. Soft contact shadow, transparent background, subject 55% of the frame width, 4:3.
- Chosen because: a landed paper plane says "didn't arrive, throw it again" with a smile, which is the right tone for an error that isn't the student's fault.

### 2.16 `empty-chat` (Cal history empty)
> Match the attached sheets and style tile exactly. Cal in the `cal-wave` pose, small, at the left third. To the right, three blank note cards in white #FFFFFF stacked slightly fanned, like questions waiting to be asked; the top card has a small deep ivy green #1E4D3A corner. No speech-bubble tails, no text. Soft contact shadows, transparent background, subject 60% of the frame width, 4:3.

### 2.17 `empty-target` (new, "Set your SAT target" on Home and the SAT page without a target)
- Says: tell us your target, and we'll measure the gap.
- Considered: a dartboard (sport, aggressive); a mountain flag (cliché); a gauge.
- Chosen: **a round gauge with its needle resting low and a brass notch marking the target.** It is Caliber's core image: where you are, where you want to be, the distance between.
> Match the attached style tile exactly. A spot illustration of a round analog gauge in white #FFFFFF with an ink #141414 rim, standing upright on a small light wood #C9A27A foot, seen straight on. Fine ink tick marks run around the upper three-quarters of the dial, no numbers. The needle is deep ivy green #1E4D3A and rests low, near the left start. Near the top right of the dial one tick is replaced by a small brass #C8A24A triangular notch: the target. Soft contact shadow, transparent background, subject 55% of the frame height, 4:3.

---

## 3. Landing page visuals

### 3.1 `landing-blob-1..3` (hero backdrop shapes)
> A single flat organic shape in sage #EDF2EC with smooth curves and no sharp points, flat colour with a very faint paper grain at 3 percent, nothing else in the image, transparent background. Wide 7:4 canvas, 2800 x 1600, the shape fills 90% of the width and 70% of the height. Three variants of the same family, matching outline length so they can morph: wide and low; taller in the middle; leaning to the right.
- Convert the chosen shapes to SVG paths with the same number of points so Motion can morph them.

### 3.2 Final CTA grid: drawn in CSS, no image.

### 3.3 Open Graph images (1200 x 630)
Left 60% stays empty for the headline the code sets. Each one is a scene from the desk world, not just Cal standing alone.
- `og-default`: 
> Match the attached sheets and style tile exactly. A social share image on warm paper #FAF8F3. In the right third, Cal in the `cal-calm` pose, three-quarter left, filling 50% of the height, standing next to the three blank luggage tags on a brass ring from the colleges empty state. Soft contact shadows. The left 60% of the image completely empty. No text. 1200 x 630.
- `og-sat`: same layout, Cal in `cal-focused` with glasses beside the open laptop from 2.8.
- `og-colleges`: same layout, Cal in `cal-point` pointing at a small classical college facade (pediment, three columns, two steps, ivy pennant on the roof).
- `og-essays`: same layout, Cal in `cal-reading` beside the open notebook and fountain pen from 2.6.

### 3.4 People, students, testimonials: never generated. Real permitted photos or initials only.

### 3.5 Product screenshots: never generated. The landing page renders real components.

---

## 4. Feature icon tiles (48 px: landing tools grid, tool pages, onboarding, home cards)

Daler's style (Dec 20): bold solid ink glyphs, white cut-out details, one coloured part separated by a white gap, on a white rounded tile with a hairline border. Reference images: `references/icon-style-daler/`. The style is kept exactly; the metaphors change. His references show SAT text, scales and check circles: text is banned in icons, scales read as law, and three tools sharing one check circle makes them look the same.

Set rule: the 16 tiles must have different silhouettes. At most two may be "a page" shape (essay grader, letters). Check the whole set side by side at 48 px before redrawing.

Redraw spec after choosing: tile 48 x 48, radius 10.5, fill `var(--surface)`, border 1 px `var(--line)`; glyph live area 27 x 27 centred; ink parts `var(--ink)`; accent part `var(--action)` with a 1.5 px white gap; no text.

### 4.0 Icon-tile style tile (generate first)
- Canvas 2048 x 512.
> Four app-icon tiles in a row on warm paper #FAF8F3. Each tile is a rounded square with corner radius 22% of its side, flat white #FFFFFF fill, a hairline border in #E4DFD4, no shadow. Centred in each tile is one bold SOLID glyph in ink #141414 (filled shapes, not outlines) filling 56% of the tile, all corners softly rounded at about 8% of the glyph size. Inner details are cut out of the solid shape as white rounded bars and holes. Exactly one small part of each glyph is filled solid deep ivy green #1E4D3A and separated from the ink by a clean white gap 3% of the tile wide, like a sticker cut-out. Flat, front view, perfectly geometric, no gradients. The four glyphs: a classical college facade with an ivy pennant on the roof; a calendar page with one ivy day; a vernier calliper with an ivy slider; a half-circle gauge with an ivy needle. No text.

Paste for every tile below: house style is replaced by this style tile. Start each prompt with "Match the attached style tile exactly. One app-icon tile, white rounded square, radius 22%, hairline border #E4DFD4, bold solid ink #141414 glyph at 56% of the tile, white cut-outs, one deep ivy green #1E4D3A part with a clean white gap, flat, centred, 1:1, no text, letters or numbers." Then the glyph sentence.

| # | File | Says | Metaphor and why | Glyph sentence (paste after the opener) | Must not look like |
|---|---|---|---|---|---|
| 4.1 | `tile-sat-check` | Find out your score in 20 minutes | A gauge and needle: Caliber's own image, "where you are now". Replaces Daler's "SAT + check" (text banned). | A solid half-circle gauge with five white tick cut-outs along its inner arc and a white hub hole; the ivy part is the needle, from the hub up to the 2 o'clock position. | A speedometer with numbers |
| 4.2 | `tile-question-bank` | Thousands of real-style questions to filter | A library card-catalogue drawer: a "bank" you pull cards from. | A solid card-catalogue drawer seen from the front: a rounded box with a white rectangular label slot and a white round pull handle; above its top edge the tops of three cards rise; the middle card is ivy and raised higher than the others. | A filing cabinet with many drawers |
| 4.3 | `tile-practice-test` | A full timed test, like test day | A laptop with an answer list: the SAT is digital. | A solid laptop seen from the front, screen and base; the screen has three white cut-out rows, each a small circle and a bar; the middle row's circle is a separate ivy dot. | A desktop monitor; a TV |
| 4.4 | `tile-explore` | Find colleges | A campus facade with a pennant: instant "college". | A solid classical facade: triangular pediment, three columns separated by white gaps, one base step; the ivy part is a small triangular pennant on a short pole above the pediment. | A bank (no dollar sign, keep the pennant) |
| 4.5 | `tile-compare` | Colleges side by side | A calliper measuring the difference: the brand itself. | A solid vernier calliper drawn horizontally: a long beam with four white tick cut-outs, a fixed jaw on the left pointing down, a sliding jaw pointing down; the ivy part is the sliding jaw and its thumb grip. | A wrench; a ruler alone |
| 4.6 | `tile-deadlines` | Every due date, counted down | The one day that matters, marked. | A solid calendar page with two short binding rings on top as white gaps and a 3 by 3 grid of white rounded-square cut-outs; one cell (middle right) is a separate ivy square. | A grid of text; a table icon |
| 4.7 | `tile-applications` | Track every application | A sealed envelope going out. | A solid envelope with its closed flap shown as a white V cut-out line; the ivy part is a round wax seal on the point of the flap. | An email "@" icon |
| 4.8 | `tile-money` | What you'd really pay after aid | A price tag coming down: cost minus aid. | A solid price tag shape angled 20 degrees, with a white round eyelet hole; the ivy part is a small round badge on its lower right holding a white arrow pointing down. | A shopping discount sticker with % |
| 4.9 | `tile-essay-grader` | A score and three fixes on any draft | An editor's highlight on a page: feedback, not a pass/fail tick. | A solid page with a folded top-right corner and four white line bars; the second line bar is replaced by a wider ivy highlighter band with rounded ends. | A document icon with a check |
| 4.10 | `tile-gpa` | Any country's grades on a US 4.0 scale | A slide rule converting between two scales. Replaces Daler's scales of justice. | A solid slide rule drawn horizontally: two long rounded bars stacked with a white gap between them, the lower bar shifted to the right, white tick cut-outs along both; the ivy part is a vertical cursor window crossing both bars. | A ruler; a barcode |
| 4.11 | `tile-english` | IELTS, TOEFL, Duolingo compared | Speaking level: a speech bubble filling up. | A solid speech bubble with a short tail at the lower left; inside it three white ascending bars; the tallest bar on the right is a separate ivy bar. | A signal-strength icon |
| 4.12 | `tile-rounds` | Which rounds (ED, EA, RD) you can use | Which door is open to you. | Three solid arched doorways side by side, the same height, white gaps between them; the middle arch is the ivy part. | A bridge; church windows |
| 4.13 | `tile-interviews` | Practise college interviews | A conversation. | Two overlapping solid speech bubbles, the larger behind on the left with its tail at the lower left; the smaller in front on the right with its tail at the lower right is the ivy part, separated by a white gap. | A chat app logo |
| 4.14 | `tile-letters` | Recommendation letters | An endorsement seal on a letter. Replaces Daler's person + check. | A solid letter page with three white line bars; the ivy part is a round rosette seal with two short ribbon tails at the lower right, overlapping the page edge. | A certificate or diploma |
| 4.15 | `tile-activities` | Your activities list | Daler's own clipboard reference, which works well: kept. | A solid clipboard with three white checkbox squares each followed by a white bar; the ivy part is the clip at the top. | A to-do app icon |
| 4.16 | `tile-cal` | Ask Cal | Cal. | Cal's C-shaped ring in solid ink, thick, opening to the upper right, with a white disc in the hollow; the two capsule eyes on the disc are ivy. | The letter C in a font |

Avoid for tiles (add to 0.4): outlined (hollow) glyphs; any two tiles with the same silhouette; check circles as the accent; red, orange or tangerine accents.

---

## 5. Interface glyphs (16 to 24 px)

### 5.0 Rules (for whoever redraws them)
Grid 24 x 24, live area 20 x 20, stroke 1.5, round caps and joins, inner radius 2, circles 20, squares 18 x 18 radius 3. Separate 16 px masters with stroke 1.25. One accent part per glyph (same colour as the rest in nav; filled `--action` only in 48 px tiles). See spec/01-foundations.md section 7. Feature glyphs follow the metaphor table in 0.5; everything else stays conventional.

### 5.1 Reference sheets (Nano Banana for the drawing idea only; final SVGs are redrawn by hand)
2400 x 1600 (3:2), 6 x 4 grid, each glyph centred in a 300 x 300 cell, small warm grey #6B675F label under each cell in plain sans-serif (labels allowed on reference sheets only).
> An interface icon reference sheet: 24 glyphs in a 6 by 4 grid, each drawn on a 24-unit grid with a single uniform ink #141414 line 1.5 units thick, rounded caps and joins, 2-unit corner radius, consistent optical size (circles 20 units, squares 18 units), no fills, flat, front view, with a small grey label under each: [list].
- Sheet 1 (navigation): Home, Colleges (column facade), Explore (compass), My list (list with dots), Compare (calliper), Applications (envelope), Deadlines (calendar page with one day marked), Money (price tag with a down arrow), SAT (pencil over a grid), Question bank (card drawer with one card raised), Focus practice (play triangle in a circle), Practice test (laptop), Review (counter-clockwise arrow with a dot), Progress (rising line), Vocabulary (open book), Essays (pen nib), Cal (Cal's ring and eyes), Profile (person), Settings (gear with 8 teeth), Plan (key), Your data (folder with a string tie), Parent access (reading glasses), Search (magnifier), Command (looped square).
- Sheet 2 (actions): Plus, Minus, Close, Check, Chevron left, Chevron right, Chevron down, Chevron up, Arrow right, Arrow up-right, More (three dots), Filter (funnel), Sort (two arrows), Flag (mark for review), Highlighter, Eraser, Calculator, Reference sheet (page with a triangle and circle), Timer (stopwatch), Pause, Play, Eye, Eye off, Bookmark.
- Sheet 3 (status and system): Lock, Info (circle with i as line and dot), Alert triangle, Alert circle, Check circle, X circle, Upload, Download, Copy, Link, Trash, Edit (pencil), Drag handle (six dots), Sparkle (four-point star), Paperclip, Send (arrow up in circle), Logout, Calendar, Clock, Bell, Globe, Panel left, Thumb up, Thumb down.

---

## 6. SAT assets

### 6.1 Subject cards (question bank, shown 120 x 120, bleeding off the card's corner)
1024 x 1024, transparent, 15-degree three-quarter view, objects fill 80%.
- `subject-reading` (on the mist card). Says: close reading and editing. Chosen: an open book with a highlighter, because the R&W section is about reading closely and choosing the best edit.
> Match the attached style tile exactly. A small still-life for a card corner: an open hardback book lying flat, white #FFFFFF pages with warm grey #6B675F lines and no letters, one line on the right page covered by a flat sand #F6F0E3 highlighter band, a deep ivy green #1E4D3A ribbon bookmark across the left page, and a chunky highlighter pen in white #FFFFFF with an ink #141414 cap lying across the lower right corner. Flat-dimensional, soft contact shadow, transparent background, 1:1.
- `subject-math` (on the sage card). Says: algebra, geometry, graphs, done with a calculator. Chosen: a graph card with a compass, because the curve and the drawing compass cover the two halves of SAT math.
> Match the attached style tile exactly. A small still-life for a card corner: a square white #FFFFFF graph card with a faint warm grey #6B675F grid, a smooth deep ivy green #1E4D3A parabola drawn on it, a drawing compass in satin brass #C8A24A with ink #141414 legs standing open across the card's corner, and a short light wood #C9A27A ruler lying under the card at an angle. No numbers. Flat-dimensional, soft contact shadow, transparent background, 1:1.

### 6.2 `scene-sat-break` (Caliber's own break screen; never inside the Bluebook shell)
- Says: ten minutes, breathe, drink water.
> Match the attached sheets and style tile exactly. A calm wide scene on warm paper #FAF8F3, 2400 x 1600. Along the lower third runs a thin light wood #C9A27A shelf line. On it at the left third, Cal in the `cal-sleepy` pose on its sand blanket. To the right on the shelf: a clear glass of water drawn with ink #141414 lines and a pale sage-green #E9F0EB water fill, and a small round white clock with an ink rim and hands at 10 and 2. The whole top right half of the image is empty. Soft contact shadows. No text.

### 6.3 `scene-sat-finished` (set summary in Caliber styling)
- Says: you finished; here's how it went.
> Match the attached sheets and style tile exactly. 1600 x 1200, transparent. Cal in the `cal-happy` pose at the left, beside a white #FFFFFF paper sheet standing slightly tilted, with four short warm grey #6B675F lines and, in its lower right, a round deep ivy green #1E4D3A rubber-stamp mark with a small white tick shape inside, slightly uneven like a real stamp. Soft contact shadows. No text.

### 6.4 The Bluebook shell uses no illustrations and no Cal. Generate nothing for it.

---

## 7. Logo (exploration only; the final mark is drawn as vector by hand)
> A logo concept sheet for a college admissions app, 2400 x 1600, 3 by 2 grid, each mark at 360 px on warm paper #FAF8F3 with the same mark at 32 px below it. Six variations of one idea: a bold letter C drawn as a gauge or calliper, a single thick ring covering about 270 degrees with rounded ends and one small tick notch at 12 o'clock. One flat colour deep ivy green #1E4D3A, no gradients, no shading, no outlines, perfectly geometric, works at 16 pixels. Variations: ring thickness 22%, 26% and 30% of the diameter; opening facing right, upper right, lower right. No wordmark, no text.
- Vector master: 24 x 24, ring outer diameter 22, thickness 5.5, opening 90 degrees centred at 45 degrees (upper right), tick notch 1.5 wide x 2 deep at 12 o'clock. Wordmark "Caliber" in Geist 600, tracking -2%.

---

## 8. Other screens

### 8.1 `scene-signin` (sign-in right panel, 1600 x 2000, 4:5, sage #EDF2EC background allowed)
- Says: welcome in; your plan is where you left it.
- Considered: Cal alone waving (v2; empty and flat); a doorway.
- Chosen: **Cal waving from an open arched door.** Signing in is coming in. The arch is the same arch as the Rounds tile.
> Match the attached sheets and style tile exactly. On a flat sage #EDF2EC background, a tall rounded arched doorway in white #FFFFFF stands in the centre, filling 45% of the height, its deep ivy green #1E4D3A door swung half open inward. Cal in the `cal-wave` pose stands on the threshold, filling 22% of the width. A soft warm paper #FAF8F3 floor shape spills out from the door like light, flat, no glow. Soft contact shadows. Large empty space above. No text.

### 8.2 `scene-onboarding-plan` (onboarding step 8, the plan summary, 1024 x 1024, transparent)
- Says: here is your plan; let's go.
> Match the attached sheets and style tile exactly. Cal in the `cal-happy` pose holding, with two small ivy nubs, a rolled paper map tied with a short deep ivy green #1E4D3A ribbon, the map white #FFFFFF with sand #F6F0E3 shade and a few faint warm grey lines visible at the roll's end. Soft contact shadow, transparent background. No text.

### 8.3 `scene-404` (1600 x 1200, transparent): the `cal-map` pose from 1.3, nothing else.

### 8.4 `scene-500` (1600 x 1200, transparent)
- Says: something broke on our side; we're on it.
> Match the attached sheets and style tile exactly. Cal in the `cal-oops` pose at the left, beside a small open toolbox in sand #F6F0E3 with rounded corners. One deep ivy green #1E4D3A wrench rests across the open lid; a few warm grey tool handles show inside. Soft contact shadows, transparent background. No text.

### 8.5 `scene-parent-share` (parent invite card, 1024 x 768, transparent)
- Says: a parent can follow along, read-only.
- Considered: two cards linked by a dashed line (v2; abstract, reads as "network"); a pair of reading glasses on a report.
- Chosen: **reading glasses resting on a progress report.** A parent reading the student's report, without drawing a person.
> Match the attached style tile exactly. A white #FFFFFF report sheet lying flat at a gentle angle with four short warm grey #6B675F lines and one short deep ivy green #1E4D3A progress bar near the top. A pair of round reading glasses with thin ink #141414 frames rests folded on the lower half of the sheet. Soft contact shadow, transparent background, subject 60% of the frame width. No text.

---

## 9. Do not generate
- Real university crests or wordmarks. Use official SVG logos: full colour on light backgrounds, white single-colour versions for the dark marquee band.
- People, faces, student photos, testimonials.
- Any image with readable text, except labels on the glyph reference sheets.
- Screenshots or mockups of the product.
- Anything for the Bluebook exam window.
