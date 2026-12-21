# 01 Foundations: tokens, type, grid, motion, icons, copy

All values are final. Names are the CSS custom property names to put in `tokens.css`, exposed to Tailwind with `@theme inline` (`--color-*`, `--radius-*`, `--shadow-*`, `--text-*`, `--ease-*`).

## 1. Colour

### 1.1 Roles

| Token | Role |
|---|---|
| `--paper` | Page background behind everything |
| `--surface` | Cards, panels, inputs, the app's content panel |
| `--surface-2` | Hover fill on rows and ghost buttons, table header fill, segmented control track |
| `--surface-3` | Pressed fill, selected row fill |
| `--line-subtle` | Dividers between rows inside a card |
| `--line` | Card and input borders, section dividers |
| `--line-strong` | Hovered input border, checkbox border, dashed drop zones |
| `--ink` | Headings, body text, icons at rest |
| `--ink-2` | Secondary body text, table cells |
| `--ink-muted` | Captions, helper text, placeholder, done items |
| `--ink-faint` | Disabled text, axis labels, timestamps in dense lists |
| `--action` | Primary button fill, links, active nav indicator, focus ring, selected control |
| `--action-hover` | Primary button hover |
| `--action-press` | Primary button pressed |
| `--action-tint` | Selected chip fill, active nav item fill, highlighted table row |
| `--action-line` | Border of selected chips and cards |
| `--on-action` | Text and icons on `--action` |
| `--brand` | Logo mark, Cal's body |
| `--brand-deep` | Logo shadow side, Cal's shading |
| `--win` | Celebrations only: score improved, offer received, target hit. Max once per screen. |
| `--win-tint`, `--win-ink` | Fill and text for win chips |
| `--ok`, `--ok-ink`, `--ok-bg`, `--ok-line` | Correct answer, submitted, on track |
| `--warn`, `--warn-ink`, `--warn-bg`, `--warn-line` | Due soon, needs attention |
| `--bad`, `--bad-ink`, `--bad-bg`, `--bad-line` | Wrong answer, overdue, destructive |
| `--tint-sage`, `--tint-sand`, `--tint-mist`, `--tint-blush`, `--tint-stone` | Feature panels behind mini-UIs on the landing page and on empty states. One tint per panel. |
| `--night`, `--night-2`, `--on-night`, `--on-night-muted`, `--night-line` | Dark bands (logo marquee, final CTA, mock-test top bar on landing) |
| `--viz-1` to `--viz-5` | Chart series in this order |
| `--scrim` | Overlay behind modals and drawers |

### 1.2 Palette (final, Dec 20: the approved warm stone, ink and logo orange)

| Token | Hex | Notes |
|---|---|---|
| `--paper` | `#FAF9F5` | warm stone |
| `--surface` | `#FFFFFF` | |
| `--surface-2` | `#F3F1EB` | |
| `--surface-3` | `#EAE7DF` | |
| `--line-subtle` | `#ECEAE3` | |
| `--line` | `#E2E0DA` | |
| `--line-strong` | `#C9C5BC` | |
| `--ink` | `#111111` | 17.9:1 on paper |
| `--ink-2` | `#4A4843` | 11.6:1 |
| `--ink-muted` | `#6B6862` | 5.4:1 |
| `--ink-faint` | `#A19D95` | 2.9:1, never for essential text |
| `--action` | `#111111` | ink |
| `--action-hover` | `#2A2926` | |
| `--action-press` | `#000000` | |
| `--action-tint` | `#F3F1EB` | |
| `--action-line` | `#C9C5BC` | |
| `--on-action` | `#FFFFFF` | |
| `--brand` | `#EA580C` | the logo orange: logo, Cal, Ask Cal |
| `--brand-deep` | `#C2410C` | |
| `--win` | `#EA580C` | orange, real wins only |
| `--win-tint` | `#FDF2EE` | |
| `--win-ink` | `#A84300` | |
| `--ok` | `#28C840` | macOS green, dots and icons only |
| `--ok-ink` | `#17692C` | text on white, 6.6:1 |
| `--ok-bg` | `#EAF8ED` | |
| `--ok-line` | `#BEE7C7` | |
| `--warn` | `#FEBC2E` | macOS yellow, dots and icons only |
| `--warn-ink` | `#8A5A00` | 5.6:1 |
| `--warn-bg` | `#FFF6DF` | |
| `--warn-line` | `#F3DC9C` | |
| `--bad` | `#FF5F57` | macOS red, dots and icons only |
| `--bad-ink` | `#B42318` | 6.0:1 |
| `--bad-bg` | `#FFEEEC` | |
| `--bad-line` | `#F7C8C3` | |
| `--tint-sage` | `#F0EFE9` | |
| `--tint-sand` | `#F6F0E3` | |
| `--tint-mist` | `#EDF1F3` | |
| `--tint-blush` | `#F7ECE7` | |
| `--tint-stone` | `#F0EEE9` | |
| `--night` | `#141311` | |
| `--night-2` | `#1F1D1A` | raised card on night |
| `--on-night` | `#FAF9F5` | |
| `--on-night-muted` | `#A19D95` | |
| `--night-line` | `rgba(243,241,234,0.10)` | |
| `--viz-1` | `#111111` | ink |
| `--viz-2` | `#EA580C` | orange |
| `--viz-3` | `#A19D95` | grey |
| `--viz-4` | `#F2A874` | light orange |
| `--viz-5` | `#B9B3A7` | stone |
| `--scrim` | `rgba(17,17,17,0.32)` | |

### 1.3 Colour usage rules
- Text: `--ink` for headings and primary text, `--ink-2` for body in long reading, `--ink-muted` for helper text. Never put `--ink-faint` on information the user needs.
- Status colours (`--ok`, `--warn`, `--bad`) appear only as an 8 px dot, a 16 px icon, or a chip (bg + ink + line). Never as a large fill, never as a button, never as text colour except the `-ink` variants inside chips.
- A skill or college that has no data yet is neutral (`--ink-faint` dot or nothing), never red.
- Charts: one series = `--viz-1`. The user's own value is `--action`. Benchmarks are `--viz-5`. No rainbow.
- Tints are for large calm areas only (feature panels, empty-state backgrounds, landing story card). Never two tints touching.
- Links inside body text: `--action`, underline 1px at 2px offset with `text-decoration-color` at 40% alpha, full alpha on hover.

## 2. Typography

Font: Geist (variable, weights 400, 500, 600). Geist Mono for keys and IDs. Source Serif 4 only inside `.sat-passage`. `font-optical-sizing: auto; -webkit-font-smoothing: antialiased; text-rendering: optimizeLegibility`. Numbers in stats, tables, timers and scores use `font-variant-numeric: tabular-nums`.

| Token | Size / line | Weight | Tracking | Use |
|---|---|---|---|---|
| `display-xl` | 72 / 76 | 600 | -0.035em | Landing hero only, desktop |
| `display` | 56 / 60 | 600 | -0.03em | Landing section headlines, desktop |
| `h1` | 36 / 44 | 600 | -0.025em | App page titles, desktop |
| `h2` | 28 / 36 | 600 | -0.02em | Section titles in app |
| `h3` | 20 / 28 | 600 | -0.012em | Card titles |
| `title` | 17 / 24 | 600 | -0.006em | List item titles, drawer headings |
| `body-lg` | 18 / 28 | 400 | -0.005em | Landing subheads, onboarding |
| `body` | 15 / 24 | 400 | 0 | Default text, desktop |
| `body-sm` | 14 / 20 | 400 | 0 | Table cells, secondary text |
| `label` | 13 / 18 | 500 | 0 | Buttons S, chips, field labels, nav |
| `caption` | 12 / 16 | 400 | 0.005em | Timestamps, axis labels, footnotes |
| `kicker` | 13 / 16 | 600 | 0.02em | Landing section kicker above display. Sentence case, not uppercase. |
| `num-xl` | 64 / 64 | 600 | -0.04em | Hero score, countdown days |
| `num-l` | 40 / 44 | 600 | -0.035em | Stat cards |
| `num-m` | 28 / 32 | 600 | -0.025em | Inline stats, table summary |
| `num-s` | 20 / 24 | 600 | -0.015em | Dense stats |
| `mono` | 13 / 20 | 500 | 0 | Keys, IDs |
| `field` | 16 / 24 | 400 | 0 | Inputs (never below 16 on phone) |
| `passage` | 16 / 26 | 400 | 0 | Source Serif 4, SAT passages only |

Phone (below 768 px) steps: `display-xl` 44/48, `display` 34/40, `h1` 28/34, `h2` 22/28, `h3` 18/26, `body-lg` 17/26, `body` 16/24 (body rises to 16 on phone), `num-xl` 52/52, `num-l` 34/38.

Rules:
- Max line length 64 characters for body, 22 characters per line for display (use `text-wrap: balance` on all headings, `text-wrap: pretty` on paragraphs).
- Paragraph spacing: 12 px after `body`, 16 px after `body-lg`.
- Heading to body gap: display to body-lg 20 px; h1 to body 8 px; h2 to content 16 px; h3 to content 8 px.
- Never bold inside body text except a number the student must act on.
- All caps nowhere except `mono` keyboard keys.

## 3. Spacing, grid, breakpoints

Spacing scale (px): 0, 2, 4, 6, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128, 160. Nothing else.

Breakpoints: `sm` 640, `md` 768, `lg` 1024, `xl` 1280, `2xl` 1536. Design and test at 360, 390, 768, 1024, 1280, 1440, 1920.

| Width | Columns | Gutter | Side margin | Max content |
|---|---|---|---|---|
| 360 to 767 | 4 | 16 | 20 | 100% |
| 768 to 1023 | 8 | 24 | 32 | 100% |
| 1024 to 1279 | 12 | 24 | 40 | 100% |
| 1280+ | 12 | 24 | auto | Landing 1200, app content 1120, reading column 720 |

Landing vertical rhythm: section padding 128 top and bottom on desktop, 80 on phone. Hero 96 top (below the nav) and 128 bottom. Within a section: kicker to headline 12, headline to subhead 20, subhead to content 64 (40 on phone).

App vertical rhythm: page title block 32 top padding, 32 below; sections 48 apart; cards in a grid 16 apart (12 on phone).

## 4. Radius, borders, shadows

| Token | Value | Use |
|---|---|---|
| `--radius-sm` | 8 px | Chips, tags, kbd, small icon tiles, tooltips, controls 32 px or shorter |
| `--radius-md` | 10 px | Buttons 36 px and taller, inputs, selects, segmented controls, list row hover |
| `--radius-lg` | 16 px | Cards, the app content panel, dropdowns, popovers |
| `--radius-xl` | 24 px | Modals, drawers, landing product frames, feature panels, phone sheets (top corners only) |
| `--radius-full` | 9999 px | Pills, avatars, dots, toggles |

Nested radius rule: inner radius = outer radius minus padding (a 24 px frame with 8 px padding holds 16 px content).

The only allowed exceptions: data marks (chart bars 4, heatmap cells and result squares 3 to 4), checkbox and kbd 5, chat bubbles 20 with one 6 corner. Everything inside the Bluebook shell follows Bluebook, not these tokens.

Borders: 1 px everywhere. Use `--line` for cards and inputs, `--line-subtle` between rows. Dashed borders only for drop zones (`1px dashed --line-strong`, dash 4 gap 4).

| Token | Value | Use |
|---|---|---|
| `--shadow-xs` | `0 1px 2px rgba(20,20,20,0.05)` | Buttons secondary at rest, inputs focus none |
| `--shadow-sm` | `0 1px 2px rgba(20,20,20,0.04), 0 2px 8px rgba(20,20,20,0.05)` | Card hover (landing only) |
| `--shadow-md` | `0 0 0 1px rgba(20,20,20,0.05), 0 4px 12px rgba(20,20,20,0.08), 0 1px 3px rgba(20,20,20,0.06)` | Dropdowns, popovers, tooltips, command search |
| `--shadow-lg` | `0 0 0 1px rgba(20,20,20,0.06), 0 24px 48px -12px rgba(20,20,20,0.18), 0 8px 16px -8px rgba(20,20,20,0.10)` | Modals, drawers, sheets |
| `--shadow-frame` | `0 0 0 1px rgba(14,26,20,0.08), 0 40px 80px -24px rgba(14,26,20,0.28), 0 12px 24px -12px rgba(14,26,20,0.12)` | Landing product frames |
| `--shadow-button` | `inset 0 1px 0 rgba(255,255,255,0.12), 0 1px 2px rgba(20,20,20,0.16)` | Primary button |

Cards at rest in the app have a border and no shadow. Never stack a shadow on a card inside another card.

## 5. Motion

Library: Motion (`motion/react`). CSS transitions for hover and focus; Motion for enter, exit, layout and scroll.

| Token | Value |
|---|---|
| `--dur-instant` | 80 ms (press) |
| `--dur-fast` | 120 ms (hover, colour, route content fade) |
| `--dur-base` | 180 ms (popover, tooltip, chip select) |
| `--dur-slow` | 240 ms (card enter, modal) |
| `--dur-slower` | 320 ms (drawer, sheet) |
| `--dur-draw` | 800 ms (rings, bars, count-up) |
| `--ease-standard` | `cubic-bezier(0.2, 0, 0, 1)` |
| `--ease-out` | `cubic-bezier(0.16, 1, 0.3, 1)` (enter) |
| `--ease-in` | `cubic-bezier(0.4, 0, 1, 1)` (exit) |
| `--ease-linear` | `linear` (marquee, progress) |

Springs: `snappy` {type: "spring", stiffness: 520, damping: 40, mass: 1} for toggles, segmented control thumb, tab underline. `gentle` {stiffness: 220, damping: 30} for sheets, drawer, layout shifts. `cal` {stiffness: 380, damping: 16} only for Cal's bounce.

Patterns (use exactly):
- Enter: opacity 0 to 1, y 8 to 0, 240 ms `--ease-out`. Lists stagger 40 ms, max 6 items (items 7+ enter with item 6).
- Exit: opacity 1 to 0, 120 ms `--ease-in`, no movement.
- Hover (buttons, rows): background colour 120 ms `--ease-standard`. No lift in the app. Landing cards lift y -2 with `--shadow-sm`, 180 ms.
- Press: scale 0.98, 80 ms; release 120 ms.
- Number count-up: from 0 (or the previous value) to target, 900 ms `--ease-out`, tabular nums, starts when 40% visible, runs once.
- Bars: scaleX 0 to 1 from the left, 600 ms `--ease-out`, stagger 60 ms.
- Rings: stroke-dashoffset from full to target, 800 ms `--ease-out`.
- Drawer (desktop, right): x 100% to 0, 320 ms `gentle`; scrim opacity 0 to 1, 200 ms.
- Sheet (phone, bottom): y 100% to 0, `gentle`; drag to dismiss past 120 px or velocity > 500.
- Modal: opacity 0 to 1 and scale 0.97 to 1, 200 ms `--ease-out`.
- Toast: y 16 to 0 and opacity, 200 ms; stays 4 s; hover pauses.
- Route change: no full-page skeleton. Old content stays until new data is ready; then the main panel fades 120 ms. Skeletons appear only per data block, only if loading lasts longer than 300 ms, and they pulse opacity 0.55 to 1, 1.2 s, ease-in-out, infinite.
- Scroll reveals on the landing page: each block enters once when 20% visible. Never hide content that is already in view on first paint.

Reduced motion (`prefers-reduced-motion: reduce`): no transforms, no parallax, no marquee (logos sit in a static centred grid), no count-up (show final numbers), scroll story shows all steps stacked. Opacity fades stay but at 120 ms.

## 6. Elevation and layers

z-index: base 0, sticky header 30, app top bar 30, phone tab bar 30, dropdown 40, scrim 50, drawer and sheet 55, modal 60, toast 70, tooltip 80.

## 7. Icons

- Own Caliber set (`src/components/icons/glyphs.ts`), redrawn to this spec. Remove duplicates (CheckCircle/CircleCheck, AlertCircle/CircleAlert, the second Trash).
- Grid 24 x 24, live area 20 x 20 (2 px padding). Stroke 1.5 at 24 px, round caps, round joins, inner corner radius 2. Rendered sizes 16, 20, 24 only. At 16 px use a 1.25 stroke variant (draw a separate 16 grid master, do not scale).
- Geometry: circles 20 diameter for round icons, squares 18 x 18 with radius 3, no thin hairline details under 1.5 px gaps.
- Each glyph has one "accent part" (for example the flag on the Deadlines calendar, the lens of the Search magnifier). In nav and buttons the accent part is the same colour as the rest. In the 48 px feature tiles the accent part is filled `--action` and the rest is `--ink` (see image-prompts.md for the tile art).
- Icon colour: `currentColor`. At rest `--ink-muted` in nav, `--ink` when active.
- Icon to label gap: 8 px in buttons and chips, 12 px in nav rows.
- Never put an icon in front of a number, a stat label or a table column header.

Required glyph list (24 grid): home, colleges (column building), compass (explore), list, compare (two columns), applications (stack of cards), calendar-flag (deadlines), money (banknote with circle), sat (pencil over grid), bank (stacked cards with question mark), play-focus (circle play), test (clipboard), review (rotate-ccw with dot), progress (chart rising), vocab (book with A), essays (pen nib), cal (Cal's capsule eyes in a circle), profile (person), settings (gear 8 teeth), plan (card), data (database), parent (two people), search, command, plus, minus, close, check, chevron-left, chevron-right, chevron-down, chevron-up, arrow-right, arrow-up-right (external), more-horizontal, filter, sort, flag (mark for review), highlight (marker), eraser, calculator, reference (sheet with formula), timer, pause, play, eye, eye-off, bookmark, lock, info, alert-triangle, alert-circle, check-circle, x-circle, upload, download, copy, link, trash, edit, drag-handle (six dots), sparkle (AI, used only inside Cal surfaces), sun, moon not needed, logout.

## 8. Copy rules (apply to every string)

- Sentence case everywhere ("Practice tests", not "Practice Tests"). No end period in buttons, labels, chips, titles. Periods in full sentences.
- Buttons are verbs plus object: "Start practice", "Add college", "Save changes". Never "Submit", "OK", "Click here".
- Headlines state a benefit in at most 7 words. Subheads one sentence, at most 20 words.
- Numbers as digits. Thousands separator comma: 18,279. Currency: $18,279 (no decimals for amounts over $100). Percent: 42%.
- Dates: "Jan 1" in lists; "Thu, Jan 1" when the weekday matters; "January 1, 2027" only on documents. Times: "9:00 AM" in 12-hour unless the browser locale is 24-hour (use `Intl.DateTimeFormat`).
- Relative time: "in 12 days", "tomorrow", "today", "2 days ago". Overdue: "3 days late".
- Score ranges: "1450 to 1520" in prose, "1450–1520" in tables (en dash, no spaces).
- Never: "please", "simply", "just", "easily", "powerful", "seamless", "unlock", "supercharge", "AI-powered", exclamation marks, emoji, "we're excited".
- Name things one way everywhere: "Applications", "Deadlines", "Money & aid", "SAT", "Essays", "Cal", "Practice test", "Question bank", "Focus practice".
- Empty states: one line saying what will appear here, one button. "Your saved colleges show up here." + "Explore colleges".
- Errors: what happened + what to do. "Couldn't save. Check your connection and try again." Never blame the user, never show codes.
