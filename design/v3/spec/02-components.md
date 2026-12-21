# 02 Components: sizes, states, motion

Every component below must exist once in `src/components/ui/` and be shown on a `/design` route in every state. Pages may only compose these. Measurements are in CSS px. "Desktop" = 768 px and wider; "phone" = below 768 px.

State vocabulary used below: rest, hover, pressed, focus (keyboard, `:focus-visible`), selected, disabled, loading, error.

Focus ring for every interactive component: `outline: 2px solid var(--action); outline-offset: 2px;` plus `box-shadow: 0 0 0 4px color-mix(in srgb, var(--action) 16%, transparent)`. On `--night` backgrounds the outline is `--on-night`.

## 1. Button

| Size | Height | Padding x | Gap icon-label | Icon | Text | Radius |
|---|---|---|---|---|---|---|
| S | 32 | 12 | 6 | 16 | `label` 13/18 500 | 8 |
| M (default) | 40 | 16 | 8 | 16 | 14/20 500 | 10 |
| L | 48 | 20 | 8 | 20 | 15/24 500 | 10 |
| XL (landing hero, final CTA only) | 56 | 28 | 10 | 20 | 16/24 500 | `--radius-full` (pill) |

Phone: M becomes 44 tall (padding unchanged), full-width when it is the only action in a sheet or form.

Variants:

| Variant | Rest | Hover | Pressed | Disabled |
|---|---|---|---|---|
| Primary | bg `--action`, text `--on-action`, `--shadow-button` | bg `--action-hover` | bg `--action-press`, scale 0.98 | bg `--surface-3`, text `--ink-faint`, no shadow |
| Secondary | bg `--surface`, 1px `--line`, text `--ink`, `--shadow-xs` | bg `--surface-2`, border `--line-strong` | bg `--surface-3` | text `--ink-faint`, border `--line-subtle` |
| Ghost | transparent, text `--ink-2` | bg `--surface-2`, text `--ink` | bg `--surface-3` | text `--ink-faint` |
| Link | text `--action`, no padding, height auto, underline on hover | underline 1px offset 3px | opacity 0.8 | text `--ink-faint` |
| Danger | bg `--surface`, 1px `--bad-line`, text `--bad-ink` | bg `--bad-bg` | bg `--bad-bg` darker 4% | as secondary disabled |
| On night | bg `--on-night`, text `--night` | opacity 0.92 | scale 0.98 | opacity 0.4 |

Loading: label stays (keeps width), a 16 px spinner replaces the leading icon or sits before the label; spinner = 1.5 px ring, 270° arc, rotates 700 ms linear. Button is `aria-busy`, not clickable.

Trailing arrow (only on landing CTAs and "Start" buttons): arrow-right 16, moves x +2 on hover, 180 ms.

Rules: one primary per screen. Destructive confirmation lives in a modal, never inline. Button text never wraps; truncate the container, not the label.

## 2. Icon button

Square, same heights as buttons: S 32, M 36 (desktop toolbars), L 40; phone minimum 44. Icon 16 (S) or 20 (M, L). Ghost style by default (transparent, hover `--surface-2`, radius 8 for S/M, 10 for L). Every icon button has a tooltip (section 18) and `aria-label`.

## 3. Text input, textarea, select

- Height 40 desktop, 44 phone. Padding x 12. Radius 10. Text `field` 16/24 `--ink`. Placeholder `--ink-faint`.
- Rest: bg `--surface`, border 1px `--line`. Hover: border `--line-strong`. Focus: border `--action`, ring as above (no outline on top of the border; use the box-shadow ring only). Error: border `--bad-ink`, message below. Disabled: bg `--surface-2`, text `--ink-faint`.
- Label above: `label` 13/18 500 `--ink`, 6 px gap to field. Helper below: `caption` 12/16 `--ink-muted`, 6 px gap. Error message replaces helper, `caption` `--bad-ink` with alert-circle 14.
- Leading icon: 16, `--ink-muted`, at x 12; text starts at x 36. Trailing clear button (×) 16 appears when the field has text.
- Textarea: min height 96, padding 12, resize vertical, auto-grow up to 320 then scroll. Character count bottom right `caption` `--ink-faint`, turns `--warn-ink` at 90%, `--bad-ink` over.
- Select: same box, chevron-down 16 at right 12, `--ink-muted`. Opens a menu (section 13), never the native list on desktop; native on phone.
- Search field (pages, filters): height 36, radius full, bg `--surface-2`, no border, search icon 16 at x 12, text starts x 36, shows `⌘K` kbd chip at right 8 when empty (desktop only).

## 4. Checkbox, radio, switch

- Checkbox 18 x 18, radius 5 (exception allowed: checkboxes only), border 1.5 `--line-strong`, bg `--surface`. Checked: bg `--action`, border none, check glyph 12 white 2px stroke, draws with stroke-dashoffset 120 ms. Indeterminate: 10 x 2 bar. Hit area 40 x 40 (label clickable). Label 14/20 `--ink`, 10 px gap.
- Radio 18 x 18 circle, border 1.5 `--line-strong`; selected: border 5 `--action` (ring), white centre.
- Switch: track 36 x 20, radius full, off `--line-strong`, on `--action`. Thumb 16 white with `0 1px 2px rgba(0,0,0,.2)`, 2 px inset, moves with `snappy` spring. Label left, switch right in settings rows.

## 5. Segmented control

Track: height 36 (phone 40), radius 10, bg `--surface-2`, padding 3. Segments: equal width or hug content with padding x 14, text 13/18 500 `--ink-muted`. Selected thumb: bg `--surface`, radius 8, shadow `0 1px 2px rgba(20,20,20,.08), 0 0 0 1px rgba(20,20,20,.04)`, text `--ink`. Thumb slides with `snappy` spring (Motion `layoutId`). Max 5 segments; more becomes tabs.

## 6. Tabs (underline)

Row height 44, items padding x 0, 24 px gap between items, text 14/20 500 `--ink-muted`; hover `--ink-2`; selected `--ink` with a 2 px `--ink` underline at the bottom, width = text width, slides with `snappy`. Bottom border of the row 1px `--line`. Phone: row scrolls horizontally, 20 px side padding, fade mask 24 px on the right when overflowing, selected tab scrolls into view.

## 7. Chips

### 7.1 Filter chip (OnePrep/Linear style)
Height 32, padding x 12 (10 with icon), radius full, bg `--surface`, border 1px `--line`, text 13/18 500 `--ink-2`, optional leading icon 14, trailing chevron-down 14 `--ink-muted`. Hover bg `--surface-2`. Active (a value is set): bg `--action-tint`, border `--action-line`, text `--ink`, shows the value ("Difficulty: Hard") and a × 14 to clear. Gap between chips 8. A row of chips wraps on desktop; on phone it scrolls horizontally with 20 px side padding.

### 7.2 Status chip
Height 22, padding x 8, radius 8, text 12/16 500. Leading 6 px dot optional. Variants:
- Neutral: bg `--surface-2`, text `--ink-2`.
- Ok: bg `--ok-bg`, text `--ok-ink`, dot `--ok`.
- Warn: bg `--warn-bg`, text `--warn-ink`, dot `--warn`.
- Bad: bg `--bad-bg`, text `--bad-ink`, dot `--bad`.
- Action: bg `--action-tint`, text `--action`.
- Win: bg `--win-tint`, text `--win-ink`.
Copy is 1 to 3 words: "Due in 3 days", "Submitted", "Weak", "Reach". Never more than 2 chips in one row of a list.

### 7.3 Round chip (application rounds)
Same as status chip, text mono-like 12/16 600 with letter-spacing 0.02em: "ED", "EA", "REA", "RD", "ED2", "Rolling". Colours: ED `--action-tint`/`--action`, EA `--tint-mist`/`--ink-2`, REA `--tint-blush`/`--ink-2`, RD `--surface-2`/`--ink-2`, ED2 `--tint-sand`/`--ink-2`, Rolling `--tint-sage`/`--ink-2`.

## 8. Card

- bg `--surface`, border 1px `--line`, radius 16, padding 24 (phone 20). No shadow in the app.
- Header row: title `h3` 20/28 (dense cards use `title` 17/24), optional right slot (link button or icon button), 16 px gap to body.
- Clickable card: whole card is the link; hover bg stays white, border `--line-strong`, title underline none; pressed scale 0.995. Focus ring on the card.
- Card with rows: padding 0 for the list area; rows have 24 px side padding; first row starts after the header with a 1px `--line-subtle` divider.
- Tinted feature panel (landing, empty states): bg one tint token, no border, radius 24, padding 32 (phone 20). A white "mini-UI" card inside has radius 16, border 1px `rgba(20,20,20,0.06)`, `--shadow-sm`.
- Stat card: label `body-sm` 14/20 `--ink-muted` top; number `num-l` 40/44 `--ink` 8 px below; context line `caption` `--ink-muted` 4 px below ("Target 1550"). Optional delta chip right of the number baseline (Ok/Bad variant, "+40"). No icon.

## 9. List row

- Height 56 (one line) or 64 (two lines), padding x 16 inside a card (24 if the card has 24 padding), gap 12 between slots.
- Slots: leading (24 icon, 32 logo, 36 avatar or 40 date tile), title `title` 15/22 500 `--ink` (use body weight 500, not 600, for rows), subtitle `body-sm` `--ink-muted`, trailing (chip, value right-aligned tabular, chevron-right 16 `--ink-faint`).
- Hover bg `--surface-2` with radius 10 inset 4 px from card edges. Selected bg `--surface-3`. Divider 1px `--line-subtle`, inset to start at the title (not under the leading slot).
- Done row: title `--ink-muted`, a 16 px check-circle `--ok` replaces the leading checkbox. No strikethrough.
- Drag handle (six dots, 16) appears on hover at the far left, cursor grab.

## 10. Table

- Container: card with padding 0, radius 16, overflow hidden; horizontal scroll inside the card on small widths with the first column sticky (bg `--surface`, right shadow `4px 0 8px -4px rgba(20,20,20,.08)` when scrolled).
- Header row: height 40, bg `--surface-2`, text 12/16 500 `--ink-muted`, sentence case, padding x 16. Sort: click header, arrow 12 appears; active sort text `--ink`.
- Body rows: height 52 (comfortable) or 44 (dense), text `body-sm` 14/20 `--ink-2`, first column `--ink` 500. Numbers right-aligned tabular. Dividers 1px `--line-subtle`. Hover `--surface-2`.
- Cell contents allowed: text, number, status chip, round chip, logo + name, mini bar (section 16), date with relative caption under it, avatar stack, inline select (ghost, chevron on hover only).
- One line per cell. Truncate with ellipsis and show full text in a tooltip.
- "Add row" row at the end: height 44, `--ink-muted` plus icon + "Add college", hover `--surface-2`.
- Phone: tables become stacked list cards (section 9) unless the spec for a page says otherwise.

## 11. Logo (college)

- Sizes: 20 (inline text), 28 (table), 32 (list), 48 (card header), 64 (college page header).
- Container: square, radius 8 (20–32), 12 for 48, 16 for 64; bg `--surface`, border 1px `--line-subtle`; logo image `object-fit: contain`, padding 3 (20–32), 6 (48), 8 (64). Full colour, 100% opacity. No grayscale filters anywhere in the app.
- On `--night` (landing marquee only): logo is a white single-colour version (`filter: brightness(0) invert(1)` is not allowed; ship white SVG/PNG assets), height 28, width auto, no container.
- Missing logo: monogram tile, same size and radius, bg `--tint-stone`, text = first letter of the short name, 600 weight, size 45% of tile, `--ink-2`. Never two letters.

## 12. Avatar

Sizes 24, 32, 40, 64. Circle. Image or initials (two letters, 600, 40% of size, bg `--tint-sage`, text `--ink-2`). Stack: overlap -8, white 2 px ring.

## 13. Dropdown menu, popover, command search

- Menu: min width 200, max 320, bg `--surface`, radius 10. Padding 6. `--shadow-md`. Items height 36, padding x 10, radius 8, text 14/20 `--ink`, icon 16 `--ink-muted` with 10 gap, shortcut right in `caption` mono `--ink-faint`. Hover/keyboard-active bg `--surface-2`. Destructive item text `--bad-ink`. Separator 1px `--line-subtle`, margin 6 0. Section label 12/16 500 `--ink-muted`, padding 8 10 4.
- Enter: opacity + y -4 to 0, 160 ms; origin at the trigger.
- Popover: same surface, radius 16, padding 16, max width 360.
- Command search (⌘K): width 640, top 20vh, radius 16, `--shadow-lg`, scrim. Input row height 56, text 17/24, search icon 20 at x 20. Results grouped (Pages, Colleges, Tools), group label 12/16 500 `--ink-muted` padding 12 20 6; items height 44 radius 10, icon or 28 logo, title 14/20, subtitle `caption` muted right-aligned. Footer 40 high, `caption` hints "↑↓ to move · ↵ to open · esc to close" with kbd chips. Phone: full-screen sheet, input at top, results below.

## 14. Modal

Width 480 (S) / 640 (M) / 880 (L). Radius 24. Padding 24 (header and body), footer 16 24 with top border 1px `--line-subtle`, buttons right-aligned, primary last. Title `h3`, description `body` `--ink-muted` 8 below. Close icon button S at top right 16/16. `--shadow-lg`, scrim `--scrim`. Phone: becomes a bottom sheet (section 15). Focus trapped, Esc closes, returns focus to the trigger.

## 15. Sheet (phone) and drawer (desktop)

- Sheet: full width, top radius 24, bg `--surface`, max height 92vh, grab handle 36 x 4 radius full `--line-strong` centred 8 from top. Header 56 (title `title` 17/24 centred, close icon right). Content padding 20. Sticky footer with safe-area inset (`padding-bottom: max(16px, env(safe-area-inset-bottom))`).
- Drawer: right side, width 440 (explanation drawer) or 520 (college quick view), full height minus 16 inset (floating) with radius 24, `--shadow-lg`. Header 64 with title and close. Optional "Pin" icon button that docks it as a side column (no scrim, pushes content).

## 16. Progress, bars, rings, ranges

- Linear progress: track height 6, radius full, bg `--surface-3`; fill `--ink` (or `--action` when it is the one action-coloured element), animates width 600 ms `--ease-out`. Label left `body-sm`, value right `body-sm` tabular `--ink-muted` ("12 of 20").
- Mini bar (in tables): 64 x 4, same colours, value text to its right 12/16 tabular ("1/55").
- Segmented progress (Focus player): N segments, each flex 1, height 4, gap 3, radius full. Unanswered `--surface-3`, answered `--ink-2`, current `--action`, marked for review `--warn`. Max 30 visible; beyond, show a compressed line.
- Score ring: diameter 120 (card) or 200 (hero), stroke 10 (or 14 at 200), track `--surface-3`, value `--action`, round caps, starts at 12 o'clock. Centre: number `num-l` (or `num-xl`), label `caption` below.
- Range bar (SAT middle 50%): track height 8, radius full, bg `--surface-2`; the college range is a `--viz-5` segment (radius full); the student's score is a 14 px circle `--action` with 2 px white ring and a label above ("You 1450", `caption` 500). Scale labels at ends `caption` `--ink-faint` (400 and 1600). Width fills the container, min 240.
- Bar chart: bars 12 thick (horizontal) or 24 wide (vertical), radius 4 on the value end only, gap 12; axis labels `caption` `--ink-faint`; gridlines 1px `--line-subtle` dashed 2/4; values at bar end `caption` 500 tabular. Tooltip on hover (section 18).

## 17. Date tile and countdown card

- Date tile: 48 x 52 (phone 44 x 48), radius 10, bg `--surface`, border 1px `--line`. Top strip 16 high bg `--surface-2` with month `caption` 11/16 600 uppercase is allowed here only as `JAN` (exception to the no-caps rule: month abbreviations), centred. Day `num-s` 20/24 600 centred below. Overdue: top strip `--bad-bg`, month `--bad-ink`. Due within 7 days: top strip `--warn-bg`.
- Countdown card: card with label "Early Action at Rice" `body-sm` muted; big number `num-xl` 64 "12" + `h3` "days" baseline-aligned 8 px right; date line `body` `--ink-2` "Sun, Nov 1 · 11:59 PM your time"; optional linear progress of what's done ("3 of 5 parts ready"). No icons.

## 18. Tooltip

bg `--ink`, text `--on-action` (white) 12/16 500, padding 6 8, radius 8, max width 240, arrow none. Delay 400 ms in, 0 out; once one is open, neighbours open instantly for 300 ms. Never put essential information only in a tooltip on phone.

## 19. Toast

Bottom centre (desktop: bottom 24; phone: above the tab bar + 12). Width auto 320 to 480. bg `--ink`, text white 14/20, radius 10, padding 12 16, optional action link in `--on-night` underlined, close × 16. Ok and error toasts add a 16 icon (`--ok`, `--bad`) at left. Max 1 visible; a new one replaces the old.

## 20. Empty state

Centred block, max width 360. Illustration 160 x 120 (from image-prompts.md section 2) on a 240 x 180 tinted rounded rect (radius 24) — or no tint if the parent is already tinted. Title `title` 17/24 `--ink` 16 below the art. One line `body` `--ink-muted` 6 below, max 2 lines. One button (secondary, or primary if it is the page's main action) 20 below. Inside a card the illustration shrinks to 96 x 72 and the block is left-aligned in a row layout.

## 21. Loading and error blocks

- Skeleton: blocks bg `--surface-2`, radius matching the real element, pulse as in motion rules, shown after 300 ms only. Text skeleton lines height 10 (body) with 14 gaps, last line 60% width.
- Inline error inside a card: alert-circle 16 `--bad`, text `body-sm` `--ink-2` "Couldn't load deadlines." + ghost S button "Try again". No red backgrounds.
- Full-page error (500): see 09 file.

## 22. Kbd

Height 20, min width 20, padding x 5, radius 5 (allowed exception, like the checkbox). bg `--surface`, border 1px `--line`, bottom border 2px `--line`, text `mono` 11/16 `--ink-muted`.

## 23. Breadcrumb, back link, pagination

- Breadcrumb only on depth-2 pages (college page, essay editor, test review). Height 20, text 13/18 `--ink-muted`, separator chevron-right 12 `--ink-faint` with 6 gaps, current page `--ink` 500. Sits 24 above the title.
- Back link (phone, and the Focus player setup): chevron-left 16 + label 14/20 500 `--ink-2`, hit area 44.
- Pagination: "Showing 1–25 of 412" `body-sm` muted left; S secondary buttons "Previous"/"Next" right. Prefer infinite load with a "Load 25 more" secondary button.

## 24. Cal (mascot) component

See image-prompts.md section 1 for the art. Component sizes 24 (inline in chat avatar), 40 (chat header), 64 (empty states, tips), 120 (Cal page hero), 200 (landing, onboarding). States map to poses: calm (default), thinking (while generating), happy (after a win), wow (score jump), oops (error), focused (during practice), wave (greeting). Idle animation: blink every 4 to 7 s (random), eyelid scaleY 1 to 0.1 to 1 over 140 ms; at 120+ px, a 6 s breathing scale 1 to 1.015. Thinking: eyes look up-right and a 3-dot ellipsis pulses (each dot opacity 0.3 to 1, 600 ms, 150 ms offset). Reduced motion: static pose only. Cal is never a button by himself; the "Ask Cal" button is a secondary button with a 20 px Cal at the leading slot.

## 25. Ask Cal inline bar

Used in the Focus player drawer, college page and essays. Height 48, radius full, bg `--surface-2`, padding 6 6 6 16, Cal 24 left, placeholder `body` `--ink-faint` "Ask Cal about this question", send icon button 36 round bg `--ink` (white arrow-up 16) right; disabled until text is typed (bg `--surface-3`).
