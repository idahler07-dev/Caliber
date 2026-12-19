# Layout, icon and motion plan (Dec 19)

Daler's brief of Dec 19, planned before building. Phone (under 768px) and
laptop (1024px and up) are designed as two layouts, not one layout squeezed.
The accent stays the logo orange `#EA580C` (Daler: "use actual logo colors").

## 1. Grid and widths

- Spacing and sizes divide by 4 (4, 8, 12, 16, 20, 24, 32, 48, 64).
- Three width tiers, one per page, never mixed:
  - Marketing (landing, SAT prep, sign-in): `max-w-[1120px]`, 24px side padding on laptop, 16px on phone.
  - Single-task tools (GPA, English, Round checker, SAT check): `max-w-[840px]`, centred.
  - Workspaces (Essay grader, colleges table, mock test): up to 1440px; the mock is full width.
- Phone: one surface layer. A card never sits inside a card; rows inside a card are split by full-width hairlines.
- Radii are concentric: inner radius = outer radius minus padding (card 16 + 8 padding = control 8; menu 12 + 4 = row 8).

## 2. Where each icon goes

The nine traced icons are tool marks. Each tool has exactly one, and it is the
same mark in every place the tool appears.

| Tool / area        | Icon             | Appears in |
|--------------------|------------------|------------|
| SAT check          | `sat-check`      | header Tools menu, phone drawer, landing free tools, SAT check hero |
| Essay grader       | `essay`          | same four places, landing Essays section |
| Round checker      | `rounds`         | same four places, landing Deadlines section |
| GPA converter      | `gpa`            | same four places |
| English converter  | `english`        | same four places |
| Financial aid      | `aid`            | landing Financial aid section, college Costs & aid tab |
| Applications       | `activities`     | landing overview card |
| Interviews         | `interviews`     | reserved for the Interviews area (not built yet) |
| Recommendations    | `recommendations`| reserved for the Recommendations area (not built yet) |

Rules:
- An icon sits on the same row as its label, left of it, centred on the label's cap height.
- Tile: white, 1px `#E5E0D8` hairline. Sizes: 40px (menus, drawer), 48px (cards, section labels). The glyph fills 70% of the tile.
- No icon on text-only options, buttons or table cells. Utility icons (close, chevrons, arrows) are plain strokes.
- Two different icons never share a meaning, and one meaning never gets two icons.

## 3. Page plans

### Landing
- Laptop: hero (centred text, two buttons, product window below), college strip, three overview cards in a row, four spotlights alternating text left/right with the product on a stone stage, free tools grid (3 + 2), dark closing card.
- Phone: everything stacks in one column; the product window drops its sidebar; overview cards become full-width rows with a hairline link row; spotlight text first, product second; tools become a single list.
- New: a non-interactive calculator showcase in the SAT spotlight (section 5).

### Tools (GPA, English, Round checker)
- Laptop: 840px column. Title and one-line lede, then one card with inputs on the left and the result on the right (two columns).
- Phone: inputs card, then the result directly under it; no floating bars; pickers open as menus that fit the screen.

### Mock test and practice
- Laptop: question area plus a floating calculator window (480 by 440, drag by the title bar, dock to the left half, close). The title bar can never leave the screen.
- Phone: the calculator opens as a bottom sheet at 65% of the screen, so the question stays readable above it.

## 4. Type

- UI sans (Geist) for every control, table, tool title and number. Serif (Source Serif 4) only for marketing hero and section headings.
- Headings balance their lines; paragraphs avoid single-word last lines and stop at 62 characters.
- Numbers use tabular figures everywhere.
- Nothing below 12px. Inputs are 16px on phones so iOS never zooms.

## 5. Motion plan

One easing (`[0.22, 1, 0.36, 1]`), no bounce, only transform and opacity.

| Moment | Motion |
|---|---|
| Hover, press | 150ms colour; press scales to 0.985 in 100ms |
| Menus and popovers | from 4px up and 0.985 scale, 140ms, from the top centre |
| Drawer, sheet | fade and 4px (drawer) or 24px (sheet) rise, 200ms |
| Section entrance | one block, 14px rise, 450ms, once, as soon as any part shows |
| Lists | 50ms apart, at most 200ms in total |
| Data bars | grow from the left (scale), 650ms, 80ms apart |
| Calculator window | opens with 8px rise and fade, 180ms |
| Header | hairline and blur fade in after 8px of scroll |
| Calculator showcase | scripted 6-step loop (below), pauses off screen and with reduced motion |

Calculator showcase (landing, SAT section), about 7 seconds a loop, never interactive:
1. A Math question shows: "y = 2x + 1 and y = -x + 7. What is x + y?" with four choices.
2. The cursor glides to the calculator button, presses it, and an orange ring expands from the click.
3. The calculator window opens beside the question.
4. The two equations type in one after the other; each line draws across the graph.
5. The cursor clicks the crossing point and a label "(2, 5)" appears on it.
6. The cursor clicks choice C (7), which fills in and shows a check. Then everything resets.

With reduced motion the showcase shows the final frame, still.

## 6. Honesty

- Until a Desmos key is set, the SAT prep page says the built-in calculator is coming soon, and the calculator window offers Desmos's own Digital SAT calculator in a side window plus a quick arithmetic bar.
