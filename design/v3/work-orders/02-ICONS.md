# 02 Icons and art: one bold family, two sizes

**Daler, Dec 22:** he doesn't like the ChatGPT illustrations yet. He likes the direction of three: the **orange flag, the Desmos graph and the speedometer**, and they still need polish. He wants "bold illustrative icons", **big icons embedded in the boxes**, sitting in the box's background, and "bold, simplistic, clean looking icons for the UI".

So there are no scenes, landscapes or small two-tone drawings anymore. There's one family at two sizes:

- **Big icons** (24 of them): set large inside boxes and empty states.
- **UI icons**: the same objects, simplified, at 16 to 24px.

References to match: `design/review/146/concepts.png` on branch `codex/146-icon-handoff` (flag, graph, dial), and `../references/icon-style-daler/*.jpg`, which Daler supplied himself.

---

## A. The look

1. **Thick and solid.** Filled silhouettes. If a line is needed, it's as thick as a finger: 28 units on the 480 grid.
2. **Two colours.** Ink `#111111` for the body, tangerine `#EA580C` for one part. White is only the gap. Never navy: the current sheets use `#142C3B`, which must go.
3. **One part is orange, and it's the part that acts:** the flag's cloth, the needle, the curve, the pencil, the bookmark. 15 to 35% of the area.
4. **Even gaps.** Where two parts meet, there's a clean gap of 14 units, the same everywhere. This is what makes the dial and the graph look good.
5. **Rounded, but not soft.** Outer corners 24, inner corners 8, line ends fully round.
6. **Real geometry.** Circles are circles, arcs share one centre, curves are symmetric, angles are 0, 30, 45, 60 or 90. No wobble from an image generator.
7. **Three to six parts.** You should be able to describe it in one sentence.
8. **Flat front view.** No perspective, tilt, shadow, gradient, outline, texture, face, text or sparkle.

**What's wrong with the first concepts**
- Flag: the ball on the pole is too big, and the orange tail looks torn off.
- Graph: the curve touches the vertical axis with no gap, and its ends stop at odd heights.
- Dial: the feet are uneven, the needle's hub floats low, and the ticks sit at uneven angles.
- List, layers, answer sheet: right idea, but the outlines wobble and the corner sizes differ.

## B. How GPT makes each one

1. Generate the picture with the prompt frame below, 1024×1024, three variants. Pick one.
2. **Redraw it by hand as SVG on a 480×480 grid** with real shapes (`circle`, `rect rx`, arcs). Don't ship an auto-trace. Under 40 points and 3 KB.
3. Split it into named groups: `body`, `accent`, and `move` if one part moves.
4. Colour through variables: `var(--icon-body)`, `var(--icon-accent)`, `var(--icon-gap)`.
5. Check it at 240, 120 and 64px, on white, on `surface-2` and on `night`.
6. Put all 24 on one sheet, same scale, on one baseline. If one looks heavier or thinner than the flag, fix it.

**Prompt frame**

> A single bold pictogram, centred, front view, on a plain white background. Solid flat shapes in pure black #111111 with exactly one part in orange #EA580C. Very thick forms, thick round-ended lines, evenly rounded corners, and clean white gaps of equal width wherever two parts meet or overlap. Perfect geometry: true circles, symmetric curves, straight edges. Three to six parts in total. Fills about 80% of the frame. No outline, gradient, shadow, texture, perspective, text, face, sparkle, frame or background shape. Style: like a premium wayfinding sign. Subject: **[SUBJECT]**

## C. The 24 big icons

Coordinates are on the 480 grid. "Move" is the one part that moves on hover or first view.

| ID | Name | Subject for the prompt, and geometry | Orange | Move (once) |
|---|---|---|---|---|
| BIG-01 | flag | A flag on a straight pole, the cloth waving in one gentle S-curve, with a V notch at the free end. Pole x 72 to 104, y 40 to 440, round ends, no ball. Cloth 300 wide, 190 high, starts 14 from the pole. One white fold line, 14 wide, crosses the cloth a third of the way in. | whole cloth | Notched end swings 6°, 500ms |
| BIG-02 | graph | A parabola on two crossing axes. Axes 28 thick, round ends, crossing at (240,300), both 400 long. Curve 34 thick, symmetric about x 240, lowest point (240,372), crossing the horizontal axis at x 160 and 320, both ends at y 72. White gap of 14 where the curve crosses an axis. | curve | Curve draws left to right, 600ms |
| BIG-03 | dial | A half-circle speedometer. Outer radius 200, inner 116, centre (240,320), flat feet with 16 radius. Three ticks cut out at 135°, 90° and 45°, 24×56, exactly on the radius. Tapered needle to 55°, with a round hub of 34 centred on the arc's centre. | needle and hub | Needle sweeps from 150° to its value, 700ms |
| BIG-04 | answers | A test answer sheet with a pencil lying across its lower right corner. Sheet 270×360, corners 36. Four rows of three bubbles, 36 wide, cut out; one bubble per row stays filled. Pencil at 45°, 64 thick, 14 gap all round. | pencil | Pencil slides 16 along its axis |
| BIG-05 | list | Three thick rows, a dot and a bar each, with a bookmark ribbon at the end of the first row. Dots 56, bars 56 high, widths 270, 270, 190, all ends round. Ribbon 92×150 with a V notch, 14 gap. | ribbon | Ribbon drops 14 |
| BIG-06 | layers | Three flat diamond sheets, stacked with clear gaps, the lower two showing only as V-shaped edges. Each 360×180, corners 24, 22 between. No hole in the top one. | middle sheet | Middle sheet slides 20 right |
| BIG-07 | folder | An open folder with one document standing out of it. Folder front 380×230, corners 36, tab at the left. Document 240 wide, rising 90 above the front, two thick lines cut out. | document | Document rises 20 |
| BIG-08 | calendar | A wall calendar page with two binding posts and one marked day. Page 360×350, corners 40, header band split off by a 14 gap. Six day squares of 60, cut out; one is filled. | the filled day | Filled day scales 0.8 to 1 |
| BIG-09 | receipt | A tall receipt with a zigzag lower edge. 270×390, five even teeth. Three thick lines cut out, then one separate total bar 190×44. | total bar | Receipt feeds down 24 |
| BIG-10 | nib | A fountain pen nib pointing down, drawing one thick line. Nib 210×290 with a round breather hole and a straight slit. Line 300×28 below, round ends. | the line | Line draws, 500ms |
| BIG-11 | cards | Two flashcards, the back one shifted up and right. Each 290×210, corners 36, 14 gap. One thick word line cut out of the front card. | back card | Back card slides 18 out |
| BIG-12 | campus | A college building: triangular roof, three thick columns, one step. Roof 400 wide, columns 56 wide with 48 between, step 400×44. A small pennant on the roof. | pennant | Pennant swings 6° |
| BIG-13 | bars | Three thick bars rising left to right on one base line. Bars 92 wide, heights 130, 220, 330, corners 24. Base line 400×28. | tallest bar | Bars grow in order, 80ms apart |
| BIG-14 | marked | A sheet of paper with one wrong answer circled and corrected. Sheet 280×360. Two lines cut out. A ring of 130 outside and 34 thick around the end of the second line, 14 gap. | ring | Ring draws |
| BIG-15 | scales | A balance: base, post, beam, two half-round pans. Copy the proportions of `icon-style-daler/gpa.jpg`. | centre pivot, grown to 72 | Beam tilts 4° and settles |
| BIG-16 | stopwatch | A stopwatch with a top button and one hand. Outer radius 180, ring 44 thick, four short ticks, hand to 2 o'clock with a round hub. | hand and hub | Hand turns a quarter |
| BIG-17 | voices | Two speech bubbles facing each other, the front one larger, 14 gap. Front 270×200, back 210×160, corners 48. Three dots cut out of the front one. | front bubble | Dots appear one by one |
| BIG-18 | rounds | Three round stops on one thick horizontal line, the first one larger. Line 400×28. Stops 72, 72 and 130 wide with 14 gaps, a check cut out of the large one. | large stop | Check draws |
| BIG-19 | trophy | A cup with two handles, a stem and a base. Cup 230 wide, handles 34 thick. | cup's lower band | none |
| BIG-20 | idcard | A student card, landscape. 400×280, corners 40. Left: head and shoulders cut out. Right: one long and one short line cut out. A clip slot at the top. | clip | Lines draw in |
| BIG-21 | lens | A magnifying glass over an empty round. Ring outer 270, 44 thick, handle 56 thick at 45°, 14 gap. | handle | Lens shifts 14 along 45° |
| BIG-22 | signpost | A post with two boards pointing opposite ways. Post 36 wide. Boards 260×84 with arrow ends. | lower board | Lower board turns 5° |
| BIG-23 | plug | A plug and a socket with a gap between them, on one thick cable line. | plug | Plug moves 16 toward the socket |
| BIG-24 | shield | A shield with a keyhole. 300×360, keyhole cut out. | lower half, split off by a 14 gap | none |

## D. Big icons inside boxes

This is the new visual signature. Each important box has one big icon set into its background, cropped by the box, so the picture belongs to the box and isn't a sticker on it.

**One component: `BoxIcon`**, props `name`, `size`, `tone`, `anchor`.

| Tone | Body | Orange part | Use on |
|---|---|---|---|
| `bold` | ink | tangerine | The page's one main box, white or `surface-2` |
| `quiet` | `surface-3` | tangerine | Smaller boxes and tiles, `surface` or `surface-2` |
| `night` | white | tangerine | The dark bank cards |

**Placement**

| Anchor | Size, laptop / phone | Position | Text keeps to |
|---|---|---|---|
| `corner` | 220 / 150 | Right and bottom, 14% cut off by each of those edges | Left 58% |
| `side` | 260 / 160 | Right, centred vertically, 20% cut off by the right edge | Left 55% |
| `tile` | 112 / 88 | Bottom right, 12% cut off | Top left, above the icon |
| `open` | 200 / 150 | Not cropped. Only in empty states, on the page itself with no box | Below or beside |

**Rules**
- The orange part is never cropped.
- Text and buttons never sit over the icon, at any width or 200% zoom. If they'd meet, the icon shrinks. Below 280px of box width it's hidden.
- It's solid colour. No opacity trick, blur or fade. A pale see-through icon is the "cheap background mark" Daler rejected.
- One icon per box. One `bold` and at most four `quiet` per screen.
- Rows, tables, forms, dialogs and the question player get none.
- The box has `overflow: hidden`, radius 20 and one flat fill. No gradient.
- It's `aria-hidden` and drawn inline.
- Hover on the box plays the icon's Move once. On phone it plays the first time the box comes into view. Reduced motion: none.

**Prompt**

> Build `src/components/ui/box-icon.tsx` from design/v3/work-orders/02-ICONS.md section D. It draws one big icon from `src/components/icons/big.json` inside a positioned parent, cropped by it. Support tones bold, quiet and night and anchors corner, side, tile and open, with the sizes in the table. Colours come from tokens. Add every icon, tone and anchor to `/design`, each inside a real box with a title and a button. Check 320, 390 and 1440px, and long titles.

## E. Where each big icon goes

Claude places these when laying out the pages. GPT only needs to deliver them.

| Page | Box | Icon | Tone, anchor |
|---|---|---|---|
| Home | Today's task | matches the task: `answers`, `idcard`, `nib`, `folder` | bold, side |
| Home | Set SAT date | `flag` | quiet, tile |
| Home | Scores, once there's data | `dial` with the needle at the real score | quiet, corner |
| Home | Start your list | `campus` | quiet, corner |
| Profile | ID card | `idcard`'s clip only | bold |
| Profile | Finished | `flag` | bold, side |
| My list | Empty / full | `list` open / none | |
| Compare | Empty | `scales` | open |
| Explore | Nothing found | `lens` | open |
| College page | Chances and cost strip | `dial`, needle at the real fit score | quiet, corner |
| Applications | Empty | `folder` | open |
| Deadlines | Next deadline / empty | `calendar` | bold, corner / open |
| Essays | Empty / Build my essay | `nib` | open / quiet, corner |
| Money | Budget box / empty | `receipt` | bold, side / open |
| SAT overview | Today | `answers` | bold, side |
| SAT overview | Goal | `flag` | quiet, tile |
| Question bank | Reading and Writing / Math | `layers` / `graph` | night, side |
| Practice tests | Start box | `stopwatch` | bold, side |
| Review | Box / empty | `marked` | bold, corner / open |
| Vocab | Start of a deck | `cards` | quiet, corner |
| Progress | Empty | `bars` | open |
| Official questions | Top box | `answers` | quiet, corner |
| Results | Finished | `trophy` | bold, side |
| Plan | Plus card | `flag` | bold, corner |
| Data / Parent access | Top box | `shield` / `voices` | quiet, corner |
| Free tools | GPA, English, Rounds, Essay, SAT check | `scales`, `voices`, `rounds`, `dial`, `answers` | bold, corner |
| Landing | The three example boxes and the tools | `campus`, `nib`, `answers`, then the tools' own | bold, corner |
| 404 / Offline | | `signpost` / `plug` | open |

## F. UI icons

Bold, simple, clean. Nav, buttons and rows.

**Rules**
- 24 grid, 2 units clear all round. Solid silhouettes for things. Actions are open lines, 2.4 thick, round ends.
- **At most three parts, smallest gap 2 units.** At 16px a gap must still show as one full pixel.
- One colour (`currentColor`). In nav, the active one shows its orange part. No other orange.
- Same outer height by eye: compare each with `home` at 20px.
- Simplify the big icon by removing parts, not by shrinking it.

**Prompt frame**

> One UI icon on a 24×24 grid, 2 units clear on every side. Bold solid silhouette, front view, at most three parts, corners 2 outside and 0.8 inside, gaps of at least 2 units. Must be clear at 16px in one colour. Put the accent in its own path. No outline, gradient, shadow, tile or text. Return the paths for `symbols.json`. Icon: **[GEOMETRY]**

**The 37 symbols**

| Icon | Used for | Do | Geometry |
|---|---|---|---|
| home | Home | Keep | |
| campus | Colleges | Thicken | Roof, three 3.2 columns, base. Drop the thin lines. |
| explore | Search | Keep | Ring 2.8 thick |
| list | My list | Redraw | From BIG-05: three bars and a ribbon, no dots |
| compare | Compare | Redraw | Two solid upright cards, 2 gap, the right one 4 taller |
| checklist | Applications | Redraw | Solid folder with a check cut out. Matches BIG-07. |
| calendar | Deadlines | Simplify | Page, header gap, one day square. Two posts. |
| essay | Essays | Simplify | Nib with slit and hole. Drop the top bar. |
| grader | Essay grader, fit | Redraw | From BIG-03: half ring and needle, no ticks |
| prompt | Essay prompt | Redraw | Speech bubble with one line cut out. Drop the plus. |
| cost | Money & aid | Keep | |
| book | SAT section | Keep | |
| sat | Practice tests | Redraw | From BIG-04: sheet with two filled and two open bubbles, and a pencil. Today it's a checklist and reads as "to do". |
| review | Review | Redraw | From BIG-14: sheet and ring |
| cards | Vocab | Simplify | Two cards, one line cut out |
| layers | Question bank | Redraw | From BIG-06, 2 gaps |
| chart | Progress | Redraw | From BIG-13: three bars. A pie means "share", not progress. |
| target | Score goal | Keep | |
| timer | Timed work | Redraw | From BIG-16: ring, button, hand |
| graph | Desmos on tools and landing | Redraw | From BIG-02: two full crossing axes, the curve crosses the horizontal twice |
| ruler | Reference | Simplify | Two ticks only |
| flag | Next step, goal date | Redraw | From BIG-01, no fold line |
| gpa | Academics | Keep | |
| english | English tests | Redraw | From BIG-17: two bubbles. A globe means "website". |
| rounds | Round checker | Redraw | From BIG-18: line and three stops. Two arrows mean "swap". |
| people, person, chat, star, bolt, pin, trophy, data, done, error, private, lock | as now | Keep | Check at 16px |

**Which icon goes on which control**

| Control | Icon | Size |
|---|---|---|
| Calculator in the player and tests | `Calculator` keypad, as in Bluebook | 20 |
| Reference / Cross out / Hint | `Formula` / `Strikethrough` / `Lightbulb` | 20 |
| Mark for review | `Bookmark`, filled when on | 20 |
| Pause, Play / Hide timer | `Pause`, `Play` / `EyeSlash` | 16 |
| Notes | `Highlighter` | 20 |
| Add to list | `Plus`, turns into `Check` in 160ms | 20 |
| Filters | `Sliders` | 16 |
| Reorder | new `Grip`: six dots, 2.8 each, two columns | 20 |
| More actions | new `More`: three dots, 3.4 each | 20 |
| Remove | `Trash`, only inside More or a confirm step | 20 |
| Source of a fact | `Info` | 16 |

Take away: the funnel beside admit rate, icons beside section heads, and icons that repeat the word next to them.

## G. Delete once replaced

`home/art.tsx`, `icons/print.tsx`, `icons/print.module.css`, `sat/bank-art.tsx`, `ui/illustration.tsx`, and everything they draw beside page titles. The landing's animated section stays, recoloured from tokens.

## H. Order for GPT

1. **Set 1:** polish `flag`, `graph`, `dial`. Show Daler the three alone, then each in a real box. **Wait for his OK.** They set the style for the rest.
2. **Set 2:** `answers`, `layers`, `list`, `stopwatch`, `campus`, `idcard`, `nib`, `receipt`, `calendar`, `folder`.
3. **Set 3:** the other eleven.
4. **UI set:** the redraws in section F, shown at 16, 20 and 24px in the real sidebar, phone tabs and player.

Each set: SVG sources, `big.json`, one sheet on white, `surface-2` and `night`, and a short clip of the moves.
