# 09 GPT: your first job, ready to paste

Status: waiting for Daler's go. This file has everything for icon set 1.

> You draw the icons for Caliber. Read `AGENTS.md`, `design/v3/RULES.md` and all of `design/v3/work-orders/02-ICONS.md` in idahler07-dev/Caliber. Daler likes three of your ideas: the orange flag, the Desmos graph and the speedometer. He wants them polished, bold and clean. He doesn't want scenes or small drawings beside titles.
>
> Make only these three now: BIG-01 flag, BIG-02 graph, BIG-03 dial. For each: generate three variants with the prompt below, choose one, then redraw it by hand as SVG on a 480×480 grid with true circles, arcs and rounded rectangles. Don't auto-trace. Groups: `body`, `accent`, `move`. Colours `var(--icon-body)`, `var(--icon-accent)`, `var(--icon-gap)`.
>
> Then show one sheet: each icon at 240, 120 and 64px on white, warm grey and near-black, and each one set into a real box (720×240, radius 20, title and button at the left, icon cropped by the right edge). Post it on the issue and stop. Wait for Daler's OK before set 2.

## The three image prompts, complete

**Flag**
> A single bold pictogram, centred, front view, on a plain white background. A flag on a straight vertical pole. The pole is thick, solid black #111111, with round ends and no ball on top. The cloth is solid orange #EA580C, large, waving in one gentle S-curve to the right, with one clean V-shaped notch at its free end. One thin white fold line crosses the cloth a third of the way from the pole. A clean white gap separates the cloth from the pole. Perfect smooth curves, evenly rounded corners, very thick simple shapes, fills 80% of the frame. No outline, gradient, shadow, texture, perspective, text, frame or background shape. Like a premium wayfinding sign.

**Graph**
> A single bold pictogram, centred, front view, on a plain white background. Two thick straight axes in solid black #111111 with round ends, one horizontal and one vertical, crossing each other fully. A thick orange #EA580C U-shaped parabola, perfectly symmetric about the vertical axis, crosses the horizontal axis at two points and has its lowest point below it. Both ends of the curve are round and at the same height. A clean white gap of equal width separates the curve from the axes wherever they cross. Lines all very thick. Fills 80% of the frame. No grid, numbers, arrows, outline, gradient, shadow, texture, text, frame or background shape. Like a premium wayfinding sign.

**Dial**
> A single bold pictogram, centred, front view, on a plain white background. A half-circle speedometer: one very thick solid black #111111 arch made from two half circles sharing one centre, with flat, slightly rounded feet at the same height. Three short white tick marks cut into the arch at left, top and right, evenly spaced and pointing to the centre. One tapered orange #EA580C needle pointing to the upper right, growing from a round orange hub that sits exactly at the centre of the half circles. A clean white gap around the needle. Fills 80% of the frame. No numbers, outline, gradient, shadow, texture, text, frame or background shape. Like a premium wayfinding sign.

## The other prompts

Use the frame in `02-ICONS.md` section B with the subject from section C.

**Extra shapes that pages need, in set 2 and 3**

| ID | Shape | For |
|---|---|---|
| PART-01 | Folder tab edge: a 180×32 tab that joins a 20-radius box with smooth inner curves, stretchable | Applications |
| PART-02 | Receipt edge: a zigzag strip, teeth 12 wide and 8 high, repeats cleanly at any width | Money |
| PART-03 | Student card clip slot: 64×12 slot with the orange clip | Profile, onboarding |
| PART-04 | Answer bubble in four states: open, filled, right, wrong, 20px | SAT, results |
| PART-05 | Deck edge: the next card showing 8px below | Vocab |

After the icons: finish #145 with SYS-01, SYS-02 and the items listed in order 3 of `00-START.md`.
