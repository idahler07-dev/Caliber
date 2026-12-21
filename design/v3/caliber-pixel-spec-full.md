> Dec 20 note: this combined file is out of date on colour and Cal. The `spec/` folder is the source; its 00-README and 01-foundations have the final palette (warm stone, ink, logo orange) and the keep-only rule.

# Caliber pixel spec: read this first

You are redesigning Caliber, a web app that helps international high-school students apply to US colleges, with SAT prep as one section. You have no other context, so everything you need is in this folder. Treat every number here as a requirement, not a suggestion. If a value is missing, derive it from the tokens in 01-foundations.md; never invent a new colour, size, radius, shadow or duration.

## Files, in the order to read and build them

| File | What it fixes |
|---|---|
| 01-foundations.md | Palette (Ivy), type, spacing, grid, breakpoints, radius, borders, shadows, motion, icons, copy rules |
| 02-components.md | Every shared component with exact sizes, padding, colours and every state |
| 03-landing.md | The public landing page, section by section, at 1440 px and 390 px, with the scroll timeline |
| 04-shell-home-onboarding.md | Sidebar, top bar, phone tab bar, command search, Home, first-run onboarding |
| 05-colleges.md | Explore, My list, Compare, college page |
| 06-deadlines-applications-money.md | Deadlines, Applications tracker, Money & aid |
| 07-sat.md | SAT overview, question bank, Focus player, practice tests list, Bluebook mock shell, review, progress, vocab, official scores, free SAT score check |
| 08-essays-cal.md | Essays library, essay builder, essay editor with feedback, Cal chat |
| 09-account-auth-tools-public.md | Profile, settings, plan, data, parent access, sign-in, the four free tools, SAT prep page, legal pages, payment and parent pages, 404, error |
| ../image-prompts.md | Every illustration, icon tile and mascot pose to generate |

## Stack (do not change)
Next.js 15.5 App Router, React 19.1, Tailwind CSS 4 (tokens in `src/app/tokens.css` via `@theme inline`), shadcn/radix primitives, Motion (`motion/react`) for animation, Geist and Geist Mono fonts, Prisma + Postgres, deployed on Vercel. Replace tokens and component styles; keep routes, data and server logic.

## Owner rules that override everything
1. Global product, English only. Never mention a country, city or time zone as a default. Times show in the user's own browser time zone.
2. Quiet, premium, Apple/Stripe/Linear level. No neon, no glow, no gradients on text, no AI-blue or purple, no glassmorphism, no emoji, no childish game styling (no chunky 3D answer buttons, no confetti, no XP).
3. One brand colour per screen does one job. Everything else is ink on paper.
4. No strikethrough anywhere. Done = muted text + small check.
5. No disclaimers in the UI ("Beta", "Sample figures", "not on yet", "Basic mode", "for illustration only"). Unfinished features are hidden, not labelled. One legal line lives in the footer.
6. Every number a student reads is big, tabular and labelled once. No icon sits next to a number.
7. Laptop (1440) and phone (390) are designed equally; neither is a squeezed copy of the other.
8. Fonts: Geist for everything, Geist Mono only for code-like values (IDs, keyboard keys). The serif is allowed only inside SAT reading passages (Bluebook parity).

## Palette decision
Decided by the owner on Dec 20, 2026: the palette is "Ivy" (deep ivy green actions, warm paper, brass for wins) and Cal is the gauge-shaped C character. The old graphite + tangerine palette and the round orange Cal are retired: remove every tangerine token, asset and class. Every component still uses tokens only.

## How to work
1. Replace `tokens.css` with 01-foundations.md exactly. Delete every unused token. Target: no more than 40 colour tokens, 5 radii, 6 shadows.
2. Build 02-components.md as a `/design` route that shows every component in every state, at 1440 and 390. Get it right before touching pages.
3. Build the pages in file order. After each page, screenshot it at 1440x900 and 390x844 and check it against the acceptance list at the end of its section.
4. Never ship a page that shows placeholder copy, lorem ipsum, a "coming soon" label or a disabled feature.

## Global acceptance (every page, both widths)
- [ ] Only tokens from 01-foundations.md are used (grep for `#`, `rgb(`, `text-[`, `rounded-[` in components: zero hits outside tokens.css).
- [ ] One primary button per screen at most.
- [ ] Brand colour appears in at most one role per screen (primary action OR active state OR one chart series, never all).
- [ ] No text under 12 px. No body text under 15 px on phone.
- [ ] Every interactive element: hit area at least 40x40 on desktop and 44x44 on phone; visible focus ring; hover, pressed and disabled states as specified.
- [ ] Every list, table and chart has an empty state, a loading state (only after 300 ms) and an error state, as specified in 02-components.md.
- [ ] Lighthouse accessibility 100; text contrast at least 4.5:1, large text and icons at least 3:1.
- [ ] `prefers-reduced-motion: reduce` turns every transform off (see motion rules).
- [ ] No horizontal scroll at 360 px.


---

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

### 1.2 Palette "Ivy" (final)

| Token | Hex | Notes |
|---|---|---|
| `--paper` | `#FAF8F3` | warm paper |
| `--surface` | `#FFFFFF` | |
| `--surface-2` | `#F4F1EA` | |
| `--surface-3` | `#ECE8DF` | |
| `--line-subtle` | `#EFEBE3` | |
| `--line` | `#E4DFD4` | |
| `--line-strong` | `#CFC8BA` | |
| `--ink` | `#141414` | 17.9:1 on paper |
| `--ink-2` | `#3B3833` | 11.6:1 |
| `--ink-muted` | `#6B675F` | 5.4:1 |
| `--ink-faint` | `#9A958B` | 2.9:1, never for essential text |
| `--action` | `#1E4D3A` | ivy, 9.6:1 on white |
| `--action-hover` | `#183F30` | |
| `--action-press` | `#123124` | |
| `--action-tint` | `#E9F0EB` | |
| `--action-line` | `#BFD3C6` | |
| `--on-action` | `#FFFFFF` | |
| `--brand` | `#1E4D3A` | logo and Cal |
| `--brand-deep` | `#0F2E22` | |
| `--win` | `#C8A24A` | brass |
| `--win-tint` | `#F7EFD9` | |
| `--win-ink` | `#7A5E1C` | |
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
| `--tint-sage` | `#EDF2EC` | |
| `--tint-sand` | `#F6F0E3` | |
| `--tint-mist` | `#EDF1F3` | |
| `--tint-blush` | `#F7ECE7` | |
| `--tint-stone` | `#F0EEE9` | |
| `--night` | `#0E1A14` | |
| `--night-2` | `#16251D` | raised card on night |
| `--on-night` | `#F3F1EA` | |
| `--on-night-muted` | `#9DA79F` | |
| `--night-line` | `rgba(243,241,234,0.10)` | |
| `--viz-1` | `#141414` | ink |
| `--viz-2` | `#1E4D3A` | ivy |
| `--viz-3` | `#7F9C8B` | sage |
| `--viz-4` | `#C8A24A` | brass |
| `--viz-5` | `#B9B3A7` | stone |
| `--scrim` | `rgba(14,26,20,0.32)` | |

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


---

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
- Countdown card: card with label "Early Action at Rice" `body-sm` muted; big number `num-xl` 64 "12" + `h3` "days" baseline-aligned 8 px right; date line `body` `--ink-2` "Fri, Nov 1 · 11:59 PM your time"; optional linear progress of what's done ("3 of 5 parts ready"). No icons.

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


---

# 03 Landing page (`/`), pixel by pixel

Viewports to design: desktop 1440 x 900 (also check 1280 and 1920), phone 390 x 844 (also check 360). Container 1200 on desktop (120 margins at 1440), 20 side padding on phone. All copy below is final; do not add any other text.

Sample data in previews uses one consistent fictional student, "Alex", a junior. Never label previews as samples; they are illustrations of the product.

Section order:
1. Nav
2. Hero with product frame
3. College marquee (dark band)
4. Scroll story (pinned, 5 steps)
5. Feature rows (4 rows)
6. Focus practice showcase
7. Numbers band
8. Free tools
9. Pricing
10. Questions
11. Final call to action (dark)
12. Footer

---

## 1. Nav

Desktop
- Height 64, `position: sticky; top: 0`, z 30. Inner container 1200, flex, align centre.
- At scroll 0: bg transparent, no border. After 8 px scroll: bg `color-mix(in srgb, var(--paper) 82%, transparent)`, `backdrop-filter: saturate(1.4) blur(12px)`, bottom border 1px `--line-subtle`; transition 180 ms.
- Left: logo lockup. Mark 28 x 28 (see image-prompts.md "logo"), 10 gap, wordmark "Caliber" 19/24 600 -0.02em `--ink`. Whole lockup is a link to `/`, hit area 44 tall.
- Centre (absolute centre of the bar): links "Colleges", "SAT", "Essays", "Pricing", "Free tools ▾". Text 14/20 500 `--ink-2`, gap 32, hover `--ink`. "Free tools" opens a menu 280 wide with 4 items (icon 20 + title 14/20 500 + one line `caption` muted): "GPA converter" / "Convert any grade to US GPA"; "English test converter" / "IELTS, TOEFL and Duolingo side by side"; "Round checker" / "Which application rounds you can use"; "Essay grader" / "A first read on any draft".
- Right: "Sign in" ghost M, 8 gap, "Start free" primary M.
- Anchor links scroll smoothly with `scroll-margin-top: 80px`.

Phone
- Height 56, side padding 16. Logo mark 24 + wordmark 17/22. Right: "Start free" primary S (32 tall), 8 gap, menu icon button 44 (three lines 20, 1.5 stroke).
- Menu opens a full-screen sheet from the top: bg `--paper`, links as 56 px rows with 20 side padding, text 22/28 600 `--ink`, dividers `--line-subtle`, free tools as 48 px rows under a 13/16 600 `--ink-muted` label "Free tools". Bottom: secondary L "Sign in" and primary L "Start free", full width, 12 gap, safe-area padding. Opening: opacity + y -8 to 0, 200 ms. Body scroll locked.

## 2. Hero

Desktop layout
- Top padding 96 below the nav, bottom padding 0 (the frame overlaps into the next section).
- Text block centred, max width 880.
- Kicker: none.
- Headline (`display-xl` 72/76, 600, -0.035em, `--ink`, `text-wrap: balance`), two lines: "Get into the right" / "US college." Max width 880.
- Subhead 24 below: `body-lg` 18/28 `--ink-muted`, max width 560, centred: "Your colleges, deadlines, essays and SAT in one calm plan, built for students applying from outside the US."
- Buttons 36 below, centred, 12 gap: primary XL pill "Start free" with arrow-right; secondary XL pill "See how it works" (scrolls to section 4). Below the buttons, 16 gap: `caption` `--ink-muted` "Free to start. No card needed."
- Product frame 64 below the caption.

Product frame (desktop)
- Size 1120 x 700, centred, radius 24, bg `--surface`, `--shadow-frame`, overflow hidden.
- Window bar 44 tall, bg `--surface-2`, bottom border 1px `--line-subtle`: three dots at x 20, 12 diameter, gap 8, colours `#FF5F57`, `#FEBC2E`, `#28C840`; centred URL pill 320 x 28, radius full, bg `--surface`, text `caption` `--ink-muted` "caliber.app/home" with a 12 lock icon.
- Inside: a real-component render of the Home screen (04 file) scaled to fit, at 1280 logical width scaled 0.875, so text stays crisp (render real DOM, not an image). Sidebar visible, Home content showing:
  - Greeting "Good morning, Alex" `h2`, date `body-sm` muted "Thursday, October 16".
  - Countdown card: "Early Action at Rice" / "16 days" / "Fri, Nov 1".
  - "My list" card with 6 rows: logos + names Rice University, Boston University, University of Michigan, NYU, Northeastern University, Purdue University; chips: Reach, Reach, Target, Target, Target, Likely.
  - SAT card: ring 1450 of target 1550, "+60 since August".
  - Next steps card: 3 rows "Finish Common App activities", "Ask Ms. Park for a letter", "Draft Rice supplement 2".
- Behind the frame: a soft shape 1400 x 760, centred 120 below the frame's top, colour `--tint-sage`, path is a blob that morphs between 3 shapes over 18 s, ease-in-out, infinite, alternate; no blur, no gradient. Opacity 1. It is clipped by the section bottom.
- Scroll motion: as the hero scrolls from 0 to 600 px, the frame goes from `rotateX(8deg) scale(0.96) translateY(24px)` to `rotateX(0) scale(1) translateY(0)`, perspective 1600, transform-origin top centre. On first paint it is already at its starting pose (no fade-in hiding it).
- Enter on load: headline lines fade up 240 ms with 60 ms stagger; subhead +80 ms; buttons +160 ms; frame +240 ms (opacity 0 to 1, y 24 to 0, 600 ms `--ease-out`).

Phone layout
- Top padding 40. Text left-aligned (not centred) on phone for readability.
- Headline `display-xl` phone 44/48, three lines allowed: "Get into the right US college."
- Subhead 16 below, 17/26 `--ink-muted`.
- Buttons 28 below, stacked full width, 12 gap: primary L pill "Start free", secondary L pill "See how it works". Caption 12 below, left.
- Frame 40 below: phone-width product frame 350 x 560 (full width minus 20 sides), radius 24, no window bar; shows the phone Home (04 file) at 1:1, cropped at the bottom with a 64 px fade to `--surface`. Blob behind it 420 x 520.
- No rotateX on phone; only translateY 16 to 0 on scroll.

Acceptance
- [ ] Headline is two lines at 1440 and 1280, three lines at 390.
- [ ] The frame shows real components (selectable text), crisp at 1x and 2x.
- [ ] No "Sample figures", no pause button, no tabs, no auto-rotation.

## 3. College marquee (dark band)

Desktop
- Full-bleed band, bg `--night`, padding 56 top, 56 bottom. Margin-top -160 so the hero frame overlaps the band's top by 160 px (the frame sits above the band in z-order).
- Above the logos (after the overlap, i.e. 160 + 40 from the band top): centred `body-sm` 14/20 500 `--on-night-muted`: "Plan for 2,400+ US colleges". The number comes from the database count, rounded down to the nearest 100.
- Two rows of logos, 28 high each, 32 gap between rows. Each row is an infinite marquee: row 1 moves left, row 2 moves right. Speed 40 px per second (one loop of ~20 logos ≈ 60 s). Gap between logos 64. Logos are white single-colour SVG assets at 100% opacity (`--on-night`), no greyscale filter, no reduced opacity.
- Edge fade: 160 px mask on both sides (`mask-image: linear-gradient(to right, transparent, #000 160px, #000 calc(100% - 160px), transparent)`).
- Hover over the band pauses both rows (animation-play-state, 300 ms ease to stop is not possible with CSS; use Motion's `useAnimationFrame` and lerp speed to 0 over 400 ms).
- Reduced motion: a static centred grid, 6 per row, 2 rows.

Phone
- Overlap -96 (frame overlaps 96). Padding 40 bottom. Label 13/18. Logos 22 high, gap 40, one row only, speed 32 px/s, edge fade 48.

## 4. Scroll story (pinned)

The heart of the page. Replaces the old tabbed demo. One card on the right morphs through five states while the steps on the left advance. Model: 1609plus's pinned story.

Desktop structure
- Section padding 128 top. Section header centred: kicker 13/16 600 `--action` "How it works"; headline `display` 56/60 max width 760 "One plan from first list to final submit." (2 lines); no subhead.
- 80 below the header: the pinned area. Outer wrapper height 500vh (5 steps x 100vh). Inner container `position: sticky; top: 0; height: 100vh`, flex, align centre.
- Inner layout inside the 1200 container: left column 440 wide (steps), 80 gap, right column 680 wide (stage).
- Progress `p` = scroll progress through the wrapper, 0 to 1 (Motion `useScroll` with `target` = wrapper, `offset: ["start start", "end end"]`). Active step `i = min(4, floor(p * 5))`.

Left column (steps)
- A vertical list of 5 items, 40 gap. Each: number `caption` 12/16 600 tabular `--action` ("01" to "05"), 8 gap, title `h2` 28/36 `--ink`, 10 gap, body `body` 15/24 `--ink-muted` max 380 wide.
- Inactive opacity 0.28; active 1. Cross-fade 240 ms. Active item also gets a 2 px `--action` bar at its left (x -24), height = item height, which slides between items with `snappy` spring.
- A thin vertical track 1px `--line` runs at x -24 behind the bar.

Steps copy
1. "Tell us where you stand" / "Grades, scores, activities and budget. Five minutes, once."
2. "Get a balanced list" / "Reach, target and likely colleges that admit international students and fit your budget."
3. "See every deadline coming" / "Every round, form and score report on one calendar, with what's left to do."
4. "Raise your SAT score" / "Short focused practice on your weakest skills, and full tests that feel like test day."
5. "Write essays that sound like you" / "Clear feedback on each draft, ranked by what matters most."

Right column (stage)
- Stage: 680 x 560, radius 24, bg one tint per step that cross-fades (step 1 `--tint-stone`, 2 `--tint-sage`, 3 `--tint-sand`, 4 `--tint-mist`, 5 `--tint-blush`), 400 ms.
- Inside the stage, one white card (the "morph card"), radius 16, `--shadow-sm` + 1px `rgba(20,20,20,0.06)`, centred, width 520. Its height animates between states with Motion `layout` (gentle spring). Its content swaps with a 160 ms cross-fade + y 6 to 0 while the outer box resizes. The card never leaves the stage.
- Top of the card in every state: a header row 52 tall, padding 0 20, left a status chip (Action variant) naming the step ("Profile", "College list", "Deadlines", "SAT", "Essays"), right `caption` `--ink-faint` "Alex · Class of 2027". 1px `--line-subtle` under it.

Card state 1 "Profile" (height 400)
- Four rows, 64 each, padding 0 20: label `body-sm` muted left; value right `num-s` 20/24 tabular:
  - "GPA" → "3.8 / 4.0" (converted, with `caption` muted under it "from 18.6 / 20")
  - "SAT" → "1450"
  - "English" → "IELTS 7.5"
  - "Budget per year" → "$35,000"
- Bottom: "Profile strength" `body-sm` + linear progress fills from 0 to 80% when this state becomes active, value "80%".
- Entry detail: each row's value counts up (900 ms) the first time the state appears.

Card state 2 "College list" (height 456)
- Segmented summary strip at top (padding 16 20): three equal cells, each `num-m` 28/32 + `caption` muted: "2" Reach, "3" Target, "1" Likely. Dividers 1px `--line-subtle`.
- List of 6 rows (56 each): logo 32, name 15/22 500, city `caption` muted, right: fit number `body-sm` 500 tabular ("72"), 6 gap, fit ring 20 (stroke 3, track `--surface-3`, value `--action`), 12 gap, status chip (Neutral variant) "Reach"/"Target"/"Likely". Colleges as in the hero.
- Rows enter staggered 40 ms when the state appears.

Card state 3 "Deadlines" (height 440)
- Top: countdown (no card border inside): label "Next: Early Action at Rice" `body-sm` muted; `num-xl` 64 "16" + `h3` "days"; date `body-sm` `--ink-2` "Fri, Nov 1".
- Below, 4 rows each with a date tile (48 x 52) + title + chip: "Nov 1" Rice / "EA" round chip / "2 of 3 ready" warn chip; "Nov 1" Boston University / "ED" / "Ready" ok chip; "Nov 15" University of Michigan / "EA" / "1 of 2 ready" neutral; "Jan 1" NYU / "RD" / "Not started" neutral.
- When the state appears, the "16" counts down from 30 to 16 over 900 ms.

Card state 4 "SAT" (height 470)
- Left half: score ring 160, stroke 12, value from 1390 to 1450 of 1600 (ring shows 1450/1600 relative to 400–1600 range), centre `num-l` "1450", `caption` "Target 1550".
- Right half: "Focus next" `body-sm` 500; 3 skill rows: skill name 14/20, mini bar 120 x 4, accuracy `caption` tabular: "Inferences 58%", "Boundaries 64%", "Nonlinear functions 61%".
- Bottom row: primary S button "Start 20-question drill" (decorative, not clickable inside the landing) + `caption` muted "About 25 minutes".

Card state 5 "Essays" (height 480)
- Header row: essay title 15/22 500 "Rice supplement: why Rice?" + `caption` muted "248 of 250 words".
- Score: `num-l` "86" + `caption` "out of 100" + warn chip "3 things to fix".
- Three feedback rows, each with a 6 px dot (bad, warn, warn), title 14/20 500 and one line `body-sm` muted:
  - "Too general in paragraph 2" / "Name one Rice program you'd join."
  - "Opening repeats the prompt" / "Start with your own moment."
  - "Last line is weak" / "End on what you'll add, not what you'll get."
- Bottom: Ask Cal inline bar (decorative).

Transitions between states
- At each step boundary, over the scroll range [k/5 - 0.02, k/5 + 0.02]: the old content fades out (opacity 1→0, 120 ms equivalent), the card height springs to the new value, the new content fades in (y 6→0). Tie the trigger to the step index, not to raw scroll, so the morph always completes.
- The stage tint cross-fades at the same moment.

Phone (below 1024)
- Not pinned side by side. Instead: wrapper height 500vh still, sticky inner `top: 56` (below nav) with height `calc(100vh - 56px)`. Inside: step text block on top (only the active step: number + title `h2` phone 22/28 + body 16/24, 100 high reserved), then 5 progress dots (6 px, gap 6, active `--action`, others `--line-strong`), then the stage below at full width minus 40 (350 wide), height 440, card width 318, same states with rows reduced to 4 where they don't fit.
- Reduced motion (any width): no pin; the five steps render stacked, each step text followed by its own static stage.

Acceptance
- [ ] Scroll through slowly and fast: the card never shows two states at once and never jumps.
- [ ] Each state fits without scrolling inside the card at 1440 x 900 and 390 x 844.
- [ ] Every number animates only the first time its state appears.

## 5. Feature rows

Four alternating rows (image left/right), 128 between rows. Each row: text column 440, visual 640 (tinted panel with a mini-UI), 120 gap, vertically centred.

Text column: kicker 13/16 600 `--action`; headline `h1`-sized but use `display` at 44/48 (set as a local style: 44/48 600 -0.03em) max 2 lines; body `body-lg` 18/28 `--ink-muted` 20 below; 3 bullet lines 24 below, each: check icon 16 `--ink` + `body` 15/24 `--ink-2`, 10 gap, 12 between lines; link button "Explore colleges →" 28 below.

Visual panel: 640 x 480, radius 24, one tint, padding 40, holding one mini-UI card (radius 16, `--shadow-sm`). Panels enter with y 24 → 0 and opacity, 600 ms, when 25% visible; inner rows stagger 40 ms.

Row 1, panel `--tint-sage`, text left:
- Kicker "Colleges". Headline "Know your real chances." Body "Every college page shows what international students actually face: aid, test policy, and how many get in."
- Bullets: "Admit rates for international applicants", "Real cost after aid, for your budget", "Test-optional rules, explained per college".
- Link "Explore colleges".
- Mini-UI: college header (logo 48, "Boston University", `caption` "Boston, MA"), a 4-cell key facts strip (`num-s` values + `caption` labels: "14%" Admit rate, "$84,000" Full cost, "1450–1540" SAT middle 50%, "Need-aware" International aid), then the SAT range bar with "You 1450".

Row 2, panel `--tint-sand`, text right:
- Kicker "Applications". Headline "Every deadline, one calendar." Body "Rounds, forms, letters and score reports in one place, with what's left for each."
- Bullets: "Countdown to your next deadline", "Checklist per college", "Reminders before every date".
- Link "See the tracker".
- Mini-UI: tracker table, 5 rows x 4 columns (College with logo 28, Round chip, Due with relative caption, Status chip), header row `--surface-2`.

Row 3, panel `--tint-mist`, text left:
- Kicker "SAT". Headline "Practice that finds your gaps." Body "Short focused sets on the skills you miss most, and full tests that feel like test day."
- Bullets: "Adaptive full-length practice tests", "20-question drills on your weakest skills", "Step-by-step explanations for every question".
- Link "Start practicing".
- Mini-UI: question bank skills table (OnePrep style): domain header "Algebra" 15/22 600, 4 skill rows each with skill name, Weak chip on one, mini bar + "12/40", accuracy.

Row 4, panel `--tint-blush`, text right:
- Kicker "Essays". Headline "Feedback that tells you what to fix." Body "Each draft gets a score and a short list of fixes, worst first."
- Bullets: "Ranked fixes with a suggested rewrite", "Word count and prompt check", "Your voice stays yours".
- Link "Try the essay grader".
- Mini-UI: one suggestion card: original sentence `body-sm` muted, suggested rewrite `body-sm` `--ink` on `--ok-bg`, buttons S "Use this" (secondary), "Keep mine" (ghost), "Why?" (link).

Phone: rows stack: text first, then panel full width (350), panel height auto with padding 20 and the mini-UI at 100% width; 80 between rows.

## 6. Focus practice showcase

- Section bg `--surface`, top and bottom border 1px `--line-subtle`, padding 128.
- Header centred: kicker "Practice"; headline `display` "Feels like test day." ; subhead `body-lg` muted max 560 "Full tests in an exam window that matches the real digital SAT. Short sets in a calmer player that keeps your notes and tools close."
- 64 below: a 1120 x 640 frame (same window chrome as the hero) showing the Bluebook shell (07 file, section 5) with a reading question; the frame has a 2-item segmented control floating above it (centred, 24 above): "Full test" / "Focus practice". Switching cross-fades the frame content to the Focus player (07 file, section 3) in 240 ms. This is the only toggle on the page; it is user-driven, never auto-rotating.
- Phone: segmented control full width; frame 350 x 600 showing the phone versions.

## 7. Numbers band

- Padding 96, container 1200, 4 equal columns with 1px `--line` dividers between them (no cards).
- Each: `num-xl` 64/64 tabular `--ink` (counts up when 40% visible), 8 below `body-sm` `--ink-muted`.
- Values (all from the database or the bank at build time, rounded down): "2,400+" US colleges; "4,000+" SAT practice questions; "8" Full practice tests; "180+" Application deadlines tracked per round.
- If a number is not real in the database, drop that column (3 columns are fine). Never invent a number.
- Phone: 2 x 2 grid, dividers horizontal and vertical, numbers `num-l` 34/38.
- No testimonials section until there are real, permitted quotes.

## 8. Free tools

- Padding 128. Header left-aligned: kicker "Free tools"; headline 44/48 "Useful before you sign up."
- Grid of 4 cards, 4 columns, 16 gap, each 288 x 220: icon tile 48 (image-prompts.md section 4, the tile art), 20 below title `h3` 20/28, 8 below body `body-sm` muted (2 lines max), bottom-left link "Open" with arrow-right 14. Whole card clickable; hover lift y -2 + `--shadow-sm`, border `--line-strong`.
- Cards: "GPA converter" / "Convert grades from any country to a US 4.0 scale."; "English test converter" / "Compare IELTS, TOEFL and Duolingo scores."; "Round checker" / "See which application rounds you can use."; "Essay grader" / "A score and three fixes for any draft."
- No "Account" tags.
- Phone: horizontal snap carousel, cards 280 x 200, 12 gap, 20 side padding, scroll-snap start.

## 9. Pricing

- Padding 128, bg `--paper`. Header centred: kicker "Pricing"; headline 44/48 "Start free. Upgrade when it counts."
- Billing segmented control centred 32 below: "Monthly" / "Yearly (save 45%)".
- Three cards 368 wide, 16 gap, aligned top, radius 24, padding 32:
  1. Free: name `h3` "Free"; price `num-l` "$0"; line `body-sm` muted "For getting started"; secondary L full width "Start free"; list of 5 features (check 16 `--ink` + `body` 15/24): "College search and pages", "Deadline calendar", "10 practice questions a day", "1 essay review a month", "All free tools".
  2. Plus (highlighted): border 1px `--action`, a status chip (Action) "Most popular" at top right; name "Plus"; price "$14.99" + `body` muted "/ month" (Yearly: "$99" "/ year" and `caption` "$8.25 a month"); line "Everything to apply"; primary L full width "Get Plus"; features: "Everything in Free", "Unlimited practice and full tests", "Unlimited essay reviews", "Cal, your admissions assistant", "Fit scores for every college".
  3. Test-date pass: name "Test-date pass"; price "$49" + "/ once"; line "SAT only, until your test"; secondary L "Get the pass"; features: "All SAT practice and tests", "Explanations and drills", "Access until your test date", "No renewal".
- If checkout is not live, "Get Plus" and "Get the pass" open a modal (480): title "Plus is almost ready", body "Leave your email and we'll send you the link the day it opens.", email field, primary "Notify me". No other wording about availability anywhere.
- Phone: cards stacked, Plus first, 12 gap; segmented control full width.

## 10. Questions

- Padding 96. Two columns: left 360 kicker "Questions" + headline 36/44 "What students ask."; right 720 an accordion.
- Accordion rows: question `title` 17/24 `--ink`, padding 24 0, bottom border 1px `--line`, plus icon 20 at right rotates 45° on open (180 ms); answer `body` `--ink-muted` max 640, height animates with Motion (gentle), 16 bottom padding.
- Six questions with short answers (max 2 sentences each):
  - "Is Caliber only for the SAT?" / "No. The SAT is one part. Caliber covers your college list, deadlines, essays and costs too."
  - "Do I need an SAT score?" / "Many colleges are test-optional. Each college page shows its current policy for international applicants."
  - "How are fit scores worked out?" / "From your grades, scores and budget compared with each college's recent admits. They're a guide, not a promise."
  - "Can my parents see my plan?" / "Yes, if you invite them. They get a read-only link you can turn off."
  - "Which countries' grades work?" / "The GPA converter covers the most common grading systems. You can always enter a US GPA directly."
  - "Can I cancel anytime?" / "Yes. Plus stops at the end of the period you paid for."
- Phone: single column, header then accordion.

## 11. Final call to action

- Full-bleed `--night`, padding 128 (phone 80). Centred: Cal 120 (pose "wave", image-prompts.md), 24 below headline `display` 56/60 `--on-night` "Start your plan tonight." ; subhead `body-lg` `--on-night-muted` "Five minutes to your first college list."; 32 below button XL pill "Start free" in the "On night" variant.
- Background detail: a faint grid of 1px lines `--night-line` every 64 px, masked with a radial fade to transparent at 60% radius. No glow.
- Cal blinks; on hover of the button Cal looks toward it (eye shift 3 px).

## 12. Footer

- bg `--paper`, top border 1px `--line`, padding 64 top, 40 bottom.
- Row 1: logo lockup left; four link columns right (160 each): "Product" (Colleges, Applications, SAT, Essays, Cal, Pricing), "Free tools" (4 tools), "Company" (About, Contact), "Legal" (Terms, Privacy). Column title 13/18 600 `--ink`, links 14/20 `--ink-muted`, 12 gap, hover `--ink`.
- Row 2 (48 below, top border 1px `--line-subtle`, 24 padding top): left `caption` `--ink-muted` "© 2026 Caliber. Not affiliated with College Board or any college." ; right nothing (no social icons unless real accounts exist).
- Phone: columns become a 2 x 2 grid, 32 gap; legal line last.

## Whole-page acceptance
- [ ] Total page height at 1440 within 9,500 to 11,000 px (including the 500vh story).
- [ ] No section uses more than one tint.
- [ ] Brand/action colour appears only on: kickers, primary buttons, step numbers, the active step bar, the user's own value in charts.
- [ ] Largest Contentful Paint under 2.0 s on a mid-range phone; the hero frame is real DOM, logos are SVG.


---

# 04 App shell, Home, onboarding

Signed-in area: every route under `(app)`. Viewports: 1440 x 900, 1280 x 800, 1024 x 768, 390 x 844.

## 1. Desktop shell (1280 and wider)

Overall: page bg `--paper`. Left sidebar 232 wide sits on the paper. The content is an inset panel: `margin: 8px 8px 8px 0`, radius 16, bg `--surface`, border 1px `--line`, height `calc(100vh - 16px)`, scrolls internally (the sidebar never scrolls with content). This window-in-window is the OnePrep pattern and is the main structural upgrade.

### 1.1 Sidebar (232 wide, padding 12)
- Top row, height 52: logo mark 24 + wordmark 17/22 600, padding-left 8. Right: collapse icon button S (panel-left glyph 16), tooltip "Collapse sidebar ⌘\\".
- Search button 8 below: full width, height 36, radius 10, bg `--surface`, border 1px `--line`, search icon 16 `--ink-muted` at x 10, text 14/20 `--ink-faint` "Search", kbd chips "⌘" "K" right 8. Opens command search.
- Nav 16 below. No group overlines. Two groups separated by a 1px `--line-subtle` line with 12 margin top and bottom:
  - Group 1: Home, Colleges (Explore, My list, Compare), Applications (Tracker, Deadlines), Essays, Money & aid.
  - Group 2: SAT (Overview, Question bank, Focus practice, Practice tests, Review, Progress), Cal.
- Item: height 36, padding 0 10, radius 10, gap 12, icon 20, label 14/20 500.
  - Rest: icon `--ink-muted`, label `--ink-2`, bg transparent.
  - Hover: bg `color-mix(in srgb, var(--ink) 5%, transparent)`.
  - Active (route matches): bg `--surface`, border 1px `--line` (inset via box-shadow `0 0 0 1px var(--line)`), `--shadow-xs`, icon and label `--ink`. Only one item is ever active: the deepest match.
  - Parent of an active child: label `--ink`, no background.
- Children: shown only for the active parent (accordion; height animates with gentle spring). Child item height 32, padding-left 42 (aligns with the parent label), label 13/18 500 `--ink-muted`; active child `--ink` with a 2 px x 16 `--action` bar at x 30, radius full. No background on children.
- Bottom area (pinned to the bottom, 12 padding):
  - Free users only: upgrade card 208 wide, radius 16, bg `--surface`, border 1px `--line`, padding 14: `title`-sized 14/20 600 "Get Plus", `caption` muted "Unlimited practice, essays and Cal.", 10 below secondary S full width "See plans". No discount chips, no colour.
  - Account row 8 below: height 48, radius 10, avatar 28, name 14/20 500 `--ink` and `caption` muted "Class of 2027" stacked, chevron-up-down 16 right. Opens a menu above it (width 208): Profile, Settings, Plan & billing, Your data, Parent access, separator, Sign out.
- Removed for good: the profile 10/100 bar, "CORE" and "PREP" labels, any Beta chip.

### 1.2 Collapsed rail (64 wide)
- Below 1280, and when collapsed by the user (remembered in localStorage), and automatically inside the Focus player.
- Logo mark 24 centred; search icon button 40; nav items as 40 x 40 icon buttons centred, radius 10, same active style; children hidden; hover shows a tooltip with the label (and a flyout menu of children for parents, 200 wide, appears 120 ms after hover). Account avatar 32 at the bottom.
- Expand/collapse animates the width with the gentle spring; labels fade out in the first 80 ms.

### 1.3 Panel header (inside the content panel)
- Sticky top bar, height 56, padding 0 32, bg `color-mix(in srgb, var(--surface) 88%, transparent)` with blur 12. Bottom border 1px `--line-subtle` appears only after the panel scrolls 4 px.
- Left: breadcrumb on depth-2 pages only (02 section 23); nothing on top-level pages.
- Right: "Ask Cal" secondary S with Cal 20 as the leading icon (opens the Cal side drawer, 08 file), and nothing else.
- Page title block below the bar, inside a centred content column of max 1120 with 40 side padding: title `h1` 36/44, optional one-line description `body` `--ink-muted` 8 below (max 640), optional actions right-aligned on the title baseline (max one primary + one secondary). 32 below the block before content. Never a kicker, never a breadcrumb repeating the title, never an icon before the title.

### 1.4 Content widths
- Default content column: max 1120.
- Reading pages (essay editor, Cal chat, settings): max 720 centred.
- Tables (Explore, Tracker): full panel width with 32 side padding.

## 2. Tablet (768 to 1279)
Rail (1.2) + inset panel. Panel side padding 24, title `h1` 32/40.

## 3. Phone shell (below 768)

- No inset panel: content sits on `--surface` full width; page bg is `--surface`.
- Top bar: height 56, padding 0 16, sticky, bg surface 90% + blur, hairline after scroll. Left: page title `title` 17/24 600 (on top-level pages), or back link (depth 2). Right: search icon button 44 and avatar 32 (opens the account sheet).
- Large title: on top-level pages the first screen also shows the title as `h1` phone 28/34 at 8 top padding; when it scrolls under the bar, the small title in the bar fades in (iOS large-title pattern).
- Bottom tab bar: height 56 + `env(safe-area-inset-bottom)`, bg `--surface` 94% + blur 16, top border 1px `--line-subtle`. Five tabs, equal width: Home, Colleges, Apply, SAT, Cal. Each: icon 24 (outline at rest `--ink-muted`; active uses the filled variant in `--ink`), label 12/16 500 below 2 px gap, active label `--ink`. Press: icon scale 0.9, 80 ms. Hit area full cell height.
- "Apply" tab covers Applications, Deadlines, Essays and Money & aid; those pages show a horizontally scrolling tab row (02 section 6) under the large title: "Tracker", "Deadlines", "Essays", "Money".
- SAT pages show a tab row: "Overview", "Bank", "Focus", "Tests", "Review", "Progress".
- Content padding 20 sides; bottom padding = tab bar height + 24.
- The account sheet (from the avatar): 02 section 15 sheet listing Profile, Settings, Plan & billing, Your data, Parent access, Sign out, each a 52 row with a 20 icon.

## 4. Command search
As 02 section 13. Contents: Pages, Colleges (search by name, shows logo 28 + name + city), Tools. Recent items when empty (up to 5). ⌘K / Ctrl K anywhere; "/" when no input is focused.

## 5. Home (`/home`)

Purpose: one look tells Alex what to do next. One hero per card, no repeated meters.

### 5.1 Desktop
- Title block replaced by a greeting: `h1` 36/44 "Good morning, Alex" (morning before 12:00, afternoon until 18:00, evening after; browser time), 6 below `body` `--ink-muted` date "Thursday, October 16". Right on the baseline: primary M button that names the single next action, for example "Continue Rice supplement". The label comes from the top task in Next steps.
- 32 below: Getting-started checklist (only until all 5 are done, then it never shows again). Card, padding 20 24, flex row: left `title` 15/22 600 "Finish setting up" + `caption` muted "3 of 5 done"; right five step pills in a row, each height 32, radius full, padding 0 12, 13/18 500: done = bg `--ok-bg`, text `--ok-ink`, 14 check; next = bg `--surface`, border `--action-line`, text `--ink`; later = bg `--surface-2`, text `--ink-muted`. Steps: "Profile", "College list", "Deadlines", "SAT target", "First essay". Clicking a pill goes to that step. Dismiss icon button S at the far right ("Hide").
- 24 below: 12-column grid, 16 gap.
  - Row A: Countdown card (cols 1–4, 02 section 17); SAT card (cols 5–8); Next steps card (cols 9–12, spans rows A and B).
  - Row B: My list card (cols 1–8).
  - Row C: Cal tip card (cols 1–8) only when Cal has a concrete tip; otherwise row C is empty.

SAT card
- Header `title` "SAT" + link button S "Open SAT" right.
- Body flex: ring 120 (02 section 16) with `num-l` "1450" and `caption` "Latest"; right of it, 24 gap: "Target" `caption` muted + `num-m` "1550"; "Test date" `caption` muted + `body` 500 "Sat, Dec 6 · in 51 days". 
- Footer 20 below: "Today: 20 questions on Inferences" `body-sm` left, secondary S "Start" right (the page already has its one primary).
- No score yet: ring empty with "—", text "Add a score or take a free check" and secondary S "Take the score check".

Next steps card
- Header `title` "Next steps" + `caption` muted "5 left".
- Up to 6 rows (02 section 9, 56 each): checkbox, title, subtitle with college logo 16 + name + due relative ("Rice · due in 16 days"). Checking a row: check draws (120 ms), row text turns `--ink-muted`, after 1.2 s the row collapses (height to 0, 240 ms) and the next task slides in. Undo toast "Marked done" + "Undo".
- Footer link "See all tasks".

My list card
- Header `title` "My list" + summary right `body-sm` `--ink-muted` "2 reach · 3 target · 1 likely" + link "Open list".
- Rows (6 max), 56 each: logo 32, name 15/22 500 + city `caption`, round chip of the round you're using, next date `body-sm` tabular right-aligned 72 wide ("Nov 1"), fit status chip (Neutral variant) 72 wide. 
- Recommendations live only on the Explore page; Home never recommends colleges that don't admit international students and never shows community colleges as targets.

Cal tip card
- Tinted panel `--tint-sage`, radius 16, padding 20, flex: Cal 64 (calm) left; 16 gap; text `body` `--ink` one sentence ("Rice's supplement asks about community. Your robotics club story fits there."), 12 below Ask Cal inline bar (02 section 25) prefilled placeholder "Ask Cal about this".

Empty Home (new account): only the checklist and a 3-card row of starting actions, each card = empty-state art 96 + title + one line + secondary S: "Build your list" / "Find colleges that fit your grades and budget." / "Explore colleges"; "Set your SAT target" / "Get a plan to reach it." / "Set target"; "Add a deadline" / "We'll count down for you." / "Open deadlines".

### 5.2 Phone
- Greeting `h1` 28/34, date below; primary button full width L below the date.
- Checklist: a horizontally scrolling row of the five pills under "Finish setting up · 3 of 5".
- Cards stacked, 12 gap, in this order: Countdown, Next steps (4 rows + "See all"), SAT, My list (4 rows), Cal tip.
- Countdown card on phone: number `num-xl` phone 52.

### 5.3 Home acceptance
- [ ] Exactly one primary button.
- [ ] No progress meter appears twice; no "Profile 10/100".
- [ ] All numbers tabular; no icons beside numbers.

## 6. Onboarding (`/onboarding`)

A calm, full-screen flow led by Cal. One question per screen. Takes under 5 minutes. Everything is editable later in Profile.

### 6.1 Frame (desktop)
- bg `--paper`. Top bar 64: logo lockup left (28 mark), centred segmented progress 280 wide (8 segments, height 4, gap 4, done `--ink`, current `--action`, later `--surface-3`), right link button "Skip for now" 14/20 `--ink-muted`.
- Centred column 560, top padding 96. Cal 64 (pose varies per step) left-aligned, 20 below the question `h2` 28/36 `--ink`, 8 below one helper line `body` `--ink-muted`. 32 below the controls. 40 below the controls: primary L "Continue" (disabled until valid) and, left of it, ghost L "Back" (from step 2). Enter submits.
- Transition between steps: old content x 0 → -16 and fades (160 ms), new content x 16 → 0 (240 ms `--ease-out`). Progress segment fills with width animation 240 ms. Cal changes pose with a 120 ms cross-fade.

### 6.2 Steps
1. "When do you start college?" / "We'll build your timeline from this." Controls: four option cards in a 2 x 2 grid (each 272 x 72, radius 16, border 1px `--line`, padding 16, title 15/22 500 + `caption` muted): "Fall 2027" / "Applying this year"; "Fall 2028" / "Applying next year"; "Fall 2029" / "Two years out"; "I'm already in college" / "Transfer". Selected card: border `--action`, bg `--action-tint`, a 20 check-circle top right.
2. "Where do you go to school?" / "So we can read your grades correctly." Control: country select with search (02 section 3, 44 tall), flags as 20 x 15 SVGs with radius 2. Below it, school name input (optional).
3. "What are your grades?" / "Enter them your school's way. We'll convert." Controls: grading-system select (prefilled from step 2), grade input; a live result row below: "US GPA" `body-sm` muted + `num-m` "3.8" with `caption` "on a 4.0 scale". The number animates on change (200 ms).
4. "Do you have an SAT score?" / "A practice score is fine." Segmented control "Yes" / "Not yet". Yes: a score picker: large number `num-xl` 64 centred, a slider below (track 6, thumb 24 white with `--shadow-md`, range 400–1600, step 10), minus/plus icon buttons 40 each side. Then "Target score" picker the same, defaulting to current + 100. Not yet: the target picker only and a link "Take a free 20-minute check later".
5. "English test" / "Skip if English is your first language." Option cards: IELTS, TOEFL, Duolingo, "Not yet", "Not needed"; choosing a test shows a score input with the valid range in the helper ("0 to 9 in 0.5 steps").
6. "What can your family pay per year?" / "Including tuition, housing and food." Slider $0 to $90,000+ in $5,000 steps, value shown `num-l` 40 tabular "$35,000"; under it a switch row "I'll apply for financial aid". 
7. "What might you study?" / "Pick up to three. You can change this anytime." Filter-chip grid (02 section 7.1, 36 tall on this screen) with 24 common majors and a search field; selected chips use the active style.
8. Summary. Cal 120 (happy). `h2` "Your plan is ready." `body` muted "Here's what the next months look like." A vertical timeline (left rail 1px `--line`, nodes 10 px circles): "Now" Build your list; "Oct" SAT practice toward 1550; "Nov 1" Early deadlines; "Jan 1" Regular deadlines; "Mar–Apr" Decisions. Node for "Now" filled `--action`, others outline. Primary L "Go to my plan".

Time zone: read from the browser (`Intl.DateTimeFormat().resolvedOptions().timeZone`), stored silently, editable in Settings. Never ask for it and never show a city list.

### 6.3 Phone
- Top bar 56: back chevron (from step 2) left, progress segments centred (160 wide), "Skip" right.
- Column full width, 20 side padding, top padding 32. Cal 48. Question `h2` phone 22/28.
- Option cards full width, stacked, 64 tall.
- Footer sticky: primary L "Continue" full width with safe-area padding, bg surface with top hairline.
- Pickers: the slider thumb is 28; plus/minus buttons 44.

### 6.4 Onboarding acceptance
- [ ] No time-zone list, no country names as defaults or examples in copy.
- [ ] Every step works with keyboard only (arrow keys move the slider by one step, shift+arrow by ten).
- [ ] Leaving mid-way and returning resumes at the same step.


---

# 05 Colleges: Explore, My list, Compare, college page

Shared rules: logos per 02 section 11 (full colour, 100%). Every fact appears once per page. A college that does not admit international students, or has no data, never gets a fit chip. "Fit" chips appear only after the student's profile has grades and budget; before that, show nothing (not "Fit not scored yet").

## 1. Explore (`/colleges/explore`, public and signed-in)

### 1.1 Desktop
- Title `h1` "Explore colleges", description "Aid, admit rates and costs for every US college." Right of the title: nothing.
- 24 below: search field (02 section 3 search variant, but 44 tall, radius full, width 480) "Search by college or major". Right of it, 12 gap, the filter chip row (02 section 7.1): "Aid for international students", "Admit rate", "Cost", "SAT range", "State", "Size", "Test policy", "More filters" (opens a popover 360 wide with the rest). Right end: sort menu as a ghost S button "Sort: Best fit" (signed-in with profile) or "Sort: Most popular".
- 16 below: a results line `body-sm` `--ink-muted` "2,431 colleges" + when filters are active, link "Clear all".
- 16 below: the table (02 section 10), comfortable rows 56. Columns and widths at 1120:
  1. College (360): logo 28 + name 14/20 500 `--ink` + city/state `caption` muted below; sticky on horizontal scroll.
  2. Admit rate (96, right): "14%" tabular.
  3. International aid (140): status chip: "Meets full need" (Ok), "Need-aware" (Neutral), "Merit only" (Neutral), "Limited" (Warn), "None" (Neutral with `--ink-faint` text).
  4. SAT middle 50% (140, right): "1450–1540"; "Test-optional" in `--ink-muted` if no range.
  5. Full cost / yr (120, right): "$84,000".
  6. Your fit (100): signed-in with profile only: fit number tabular + ring 16; header tooltip explains. Otherwise the column is absent (not a "Sign in" cell in every row).
  7. Add (56): icon button S "plus" (tooltip "Add to my list"); added state shows check 16 `--action`, tooltip "In my list". Toggle animates icon cross-fade 120 ms; toast "Added Rice to your list" + "Undo".
- Clicking a row opens the college page. Row hover `--surface-2`; the add button stays clickable without opening the row.
- Signed-out users: above the table, a single slim banner card (height 64, radius 16, `--tint-sage`, padding 0 20): Cal 40 + `body` "Sign in to see your fit with each college." + secondary S "Sign in" right. Shows once, dismissible.
- Pagination: infinite scroll in pages of 50 with a skeleton of 5 rows; or a "Load 50 more" button if the user prefers (no page numbers).
- Empty search: empty state (02 section 20) "No colleges match these filters." + secondary "Clear filters".

### 1.2 Phone
- Large title "Explore". Search field full width 44. Filter chips scroll horizontally under it; "Filters" chip at the start opens a full sheet with all filters as sections (each a 52 row opening its own sub-sheet or an inline control) and a sticky footer "Show 312 colleges".
- Results as list cards: each card 1px `--line` bottom divider only (no box), padding 16 0: row 1 logo 40 + name 16/22 500 (2 lines max, then ellipsis) + city `caption`; add icon button 44 at the right, vertically centred. Row 2 (8 below, indented to the name): three inline facts separated by 16 gaps, each value `body-sm` 500 tabular + label `caption` muted under it: "14%" Admit, "$84k" Cost, "1450–1540" SAT. Row 3: aid chip (and fit chip if available).

## 2. My list (`/colleges/list`)

### 2.1 Desktop
- Title "My list", description: the live summary "2 reach · 3 target · 1 likely". Right: secondary M "Compare" (enabled when 2+ selected) and primary M "Add colleges" (goes to Explore).
- Balance bar 24 below: a single horizontal bar 100% wide, height 8, radius full, split into three segments (Reach `--viz-1`, Target `--viz-2`, Likely `--viz-3`) proportional to counts, 2 px gaps; legend under it `caption` with 8 px dots. If unbalanced (no likely school, or more than half reach), a one-line note below in `body-sm` `--warn-ink` with a warn dot: "Add at least one likely college." (only that kind of note, no paragraphs).
- 24 below: three columns (Reach, Target, Likely), each a vertical stack, 16 gap between columns. Column header: `title` 15/22 600 + count `body-sm` muted. Cards (radius 16, border, padding 16, gap 12):
  - Row: logo 40 + name 15/22 500 + city `caption`; more-horizontal icon button S right (menu: Open, Move to Reach/Target/Likely, Compare, Remove).
  - Facts row: "Fit 72" `body-sm` 500 + ring 16; next deadline "EA · Nov 1" `body-sm` muted; cost after aid "$31,000/yr" `body-sm` tabular.
  - Drag between columns (dnd-kit): dragged card scales 1.02 with `--shadow-md`, rotate 1°; drop target column gets bg `--surface-2` radius 16.
  - Selection checkbox appears on hover at the top-left of the card (for Compare).
- Empty: empty state "Your saved colleges show up here." + primary "Explore colleges".

### 2.2 Phone
- Segmented control "Reach 2" / "Target 3" / "Likely 1" under the large title; list cards below for the selected group (same as Explore phone cards, with fit and deadline). Long-press a card opens the menu sheet (Move to…, Compare, Remove). Floating action: none; "Add colleges" is a secondary L full-width button at the end of the list.

## 3. Compare (`/colleges/compare`)

### 3.1 Desktop
- Title "Compare". Up to 4 colleges as columns; an empty column slot shows a dashed card "Add a college" with a search field.
- Sticky header row (sticky under the panel bar): each column 240 wide: logo 48, name `title` 17/24 (2 lines max), city `caption`, remove icon button S top-right of the column.
- Below: groups of rows. Group title `body-sm` 600 `--ink-muted` with 32 top padding: "Getting in", "Cost", "Academics", "Deadlines". Each row: label column 200 (`body-sm` `--ink-muted`), then one cell per college (`body` tabular `--ink`, centred). Row height 48, dividers `--line-subtle`.
  - Getting in: Admit rate; International admit rate; SAT middle 50% (with a 160 wide range bar and the student's dot); Test policy.
  - Cost: Full cost / yr; Your estimated cost / yr; Aid for international students (chip).
  - Academics: Student-faculty ratio; Graduation rate; Top majors (3, comma-separated, `body-sm`).
  - Deadlines: one row per round the college offers (ED, EA, RD) with the date or "—".
- The best value in a numeric row (lowest cost, highest grad rate) gets `font-weight: 600` only. No colours, no crowns, no icons.
- Toggle top-right: switch "Show only differences".

### 3.2 Phone
- Two colleges at a time: a header with two column cards (logo 32 + short name) and a swap/pick control; rows as label above, two values side by side below (50/50). A horizontal pager shows other pairs.

## 4. College page (`/colleges/[slug]`)

Public page (good for search), signed-in extras on the right rail.

### 4.1 Desktop layout
- Breadcrumb "Colleges › Boston University" (only breadcrumb on the page).
- Header block (24 below): logo 64; 20 gap; name `h1` 36/44; under it `body` `--ink-muted` "Boston, MA · Private · 18,000 undergraduates". Right side of the header: secondary M "Compare" and primary M "Add to my list" (toggles to secondary "In my list" with check). One primary per screen.
- Key facts strip 32 below: one card, padding 0, 5 equal cells with 1px `--line-subtle` vertical dividers, each cell padding 20: value `num-m` 28/32 tabular, label `caption` `--ink-muted` 4 below. Cells: "14%" Admit rate; "8%" International admit rate (if known, else omit the cell); "1450–1540" SAT middle 50%; "$84,000" Full cost per year; status chip in place of a number for "International aid" ("Need-aware"). No icons in any cell.
- Sticky tabs 32 below (02 section 6), stick under the panel header (top 56): "Overview", "Admissions", "Cost & aid", "Deadlines", "Academics". Selecting a tab scrolls to that section (all sections are on one page; tabs act as anchors and highlight on scroll with an IntersectionObserver).
- Two-column body: main column 720, right rail 320, gap 48. The rail is sticky (top 112) and holds the fit card and the deadline card.

Main column sections (48 apart, each starts with an `h2` 28/36):

1. Overview: 2–3 sentence summary `body-lg` 18/28 `--ink-2` (from data, never padded); then a 2 x 2 "at a glance" grid of small facts (label `caption` muted + value `body` 500): Setting "Urban"; Calendar "Semesters"; Size "18,000 undergraduates"; Religious affiliation "None". 
2. Admissions: SAT range bar (02 section 16) full width with the student's dot when known; below a 3-row table: "Test policy" / "Test-optional for 2027"; "English tests" / "TOEFL 100 · IELTS 7.0 · Duolingo 125"; "Interview" / "Optional". Then "What they ask for" as a checklist (not tasks, just facts) with 16 check glyphs `--ink-muted`: Common App, 2 supplements, 1 teacher letter, counselor letter, mid-year report.
3. Cost & aid: a stacked horizontal bar (height 12, radius full) splitting full cost into Tuition / Housing & food / Other (`--viz-1`, `--viz-3`, `--viz-5`) with a legend row (dot + label + amount right-aligned tabular). Below: "Your estimated cost" row (signed-in with budget): `num-m` "$31,000 / yr" with `caption` "after average aid for international students", and a comparison line "Your budget $35,000" with a check (Ok chip "Within budget") or Warn chip "Over budget by $6,000". Aid policy as one sentence ("Considers need for international students; meets 100% of demonstrated need for admitted students."). Forms row: round chips styled as neutral tags "CSS Profile", "ISFAA".
4. Deadlines: date tiles in a row, one per round, each with the round chip under it and binding note `caption` ("Binding" only for ED): "Nov 1 ED", "Jan 4 RD". Below: "Financial aid deadline Nov 15" as a list row.
5. Academics: "Top majors" as up to 8 neutral tags (only if data exists; the whole sub-block is hidden when it doesn't, never "Not reported"); "Student-faculty ratio 10:1"; "4-year graduation rate 82%".

Sources: one link button S at the bottom of the main column "Sources and last updated", opens a popover listing each source with date. No inline footnote numbers.

Right rail
- Fit card (signed-in with profile): header `title` "Your fit"; ring 120 with `num-l` "72" and `caption` "out of 100"; status chip below "Target"; then "What moves it" `body-sm` 600 and 2–3 rows each `body-sm`: "SAT 1450 is in their range" (Ok dot), "Cost is within your budget" (Ok dot), "International admit rate is 8%" (Warn dot). Link "How fit works" opens a popover.
- Signed-out: same card size, tinted `--tint-sage`, Cal 64, `body` "See your fit with Boston University.", secondary M full width "Sign in" (the page's one primary stays "Add to my list").
- Deadline card 16 below: countdown for the next round (02 section 17) with "Add to deadlines" secondary S (or "In your deadlines" with check).
- Ask Cal inline bar 16 below: placeholder "Ask Cal about Boston University".

### 4.2 Phone
- Back link "Colleges". Header: logo 48 left of name `h1` phone 24/30 (2 lines max), meta `body-sm` muted below. Buttons row: primary L "Add to my list" (flex 1) + secondary icon button 44 "Compare".
- Key facts: horizontal scrolling cards (each 140 x 88, radius 16, border) instead of the 5-cell strip; snap start; 20 side padding.
- Tabs: sticky under the top bar (top 56), scroll horizontally.
- Fit card and deadline card move into the main flow right after the key facts (fit first). Only one sticky element: the tabs (the top bar hides on scroll down, reappears on scroll up).
- Cost bar full width; legend stacked.

### 4.3 College page acceptance
- [ ] No fact repeats between the strip, the sections and the rail.
- [ ] No "Not reported", "Fit not scored yet" or contradictory cost lines; missing data hides its row.
- [ ] Logos crisp at 64 on a 2x screen.


---

# 06 Deadlines, Applications, Money & aid

## 1. Deadlines (`/deadlines`)

The old horizontal Sep-to-Mar strip is removed completely. Deadlines are shown as a countdown plus an agenda grouped by month, with an optional month calendar.

### 1.1 Desktop
- Title "Deadlines", description none. Right: segmented control "List" / "Month" (02 section 5), then primary M "Add deadline".
- 32 below, a row of two cards (cols 1–5 and 6–12):
  - Next deadline countdown card (02 section 17): label "Next: Early Action at Rice"; `num-xl` "16" + "days"; date line "Fri, Nov 1 · 11:59 PM your time"; progress "2 of 3 parts ready" with a linear bar; link button S "Open checklist" (opens the college drawer, section 2.3).
  - "This month" card: header `title` "October" + `caption` muted "4 deadlines"; then 3 stats in a row (value `num-m` + label `caption`): "4" Due this month, "1" Due this week, "0" Late. A "Late" value above 0 uses `--bad-ink` for the number only.
- 32 below: the agenda (List view).
  - Month header: `h3` 20/28 "November 2026", sticky under the panel bar while its group is in view (bg `--surface`, 12 padding top/bottom, hairline below).
  - Rows (64 tall, 02 section 9, inside one card per month): date tile 48 x 52 (02 section 17), 16 gap, title 15/22 500 "Rice University · Early Action" with the round chip after the name, subtitle `body-sm` muted "Application, 2 supplements, SAT report"; right side: parts progress "2 of 3" `body-sm` tabular + mini bar 64, then status chip: "Ready" (Ok), "Due in 3 days" (Warn, within 7 days), "3 days late" (Bad), else Neutral relative ("in 16 days"). Chevron-right.
  - Types of deadline and their glyph in the subtitle start (16, `--ink-muted`): application (applications glyph), financial aid form (money), test registration (sat), test date (timer), scholarship (money), housing deposit (calendar-flag). These are the only icons, and they sit in the subtitle, not by numbers.
  - Past deadlines collapse into a "Past" group at the bottom, collapsed by default ("Show 6 past deadlines"), rows in `--ink-muted` with a check-circle `--ok` in the tile's place if done.
- Month view: a calendar grid in a card. Header: month `h3` + previous/next icon buttons + "Today" ghost S. Weekday row `caption` 600 `--ink-muted`, cells 1/7 width x 112 tall, date number `body-sm` tabular top-left (today: 24 circle `--ink` with white number). Inside cells up to 2 event pills (height 22, radius 8, text 12/16 500, bg by status: Neutral `--surface-2`, Warn `--warn-bg`, Bad `--bad-bg`, Ok `--ok-bg`; text `--ink-2`), then "+2 more" link `caption`. Clicking a pill opens the college drawer. Weekends get bg `color-mix(in srgb, var(--paper) 50%, white)`.
- Add deadline: modal M with fields College (search select with logos), Type (select), Round (segmented: ED, EA, REA, RD, Rolling, Other), Date (date picker), Time (optional, defaults 11:59 PM in the college's time zone, shown converted), Notes. Primary "Add deadline".
- Empty: countdown card replaced by empty state "Add a college to see its deadlines here." + primary "Explore colleges"; the agenda shows nothing (no empty form).

### 1.2 Phone
- Large title "Deadlines"; tab row (Apply group) under it.
- Countdown card full width; "This month" stats as a 3-cell strip under it.
- Agenda: month headers sticky under the top bar; rows 72 tall: date tile 44 x 48, title (2 lines max) + subtitle (1 line), status chip under the subtitle instead of at the right; parts progress hidden on phone.
- Month view on phone: a compact month grid (cells 48 tall, dots instead of pills: up to 3 dots 6 px coloured by status) above the agenda filtered to the selected day.
- "Add deadline" is a secondary L full-width button at the end of the list; the form opens as a full sheet.

### 1.3 Acceptance
- [ ] A student who has never seen the app can tell, in 3 seconds, what is due next and when.
- [ ] Every date shows in the student's own time zone with the time when it matters.
- [ ] No timeline strip, no horizontal month ribbon, no strikethrough.

## 2. Applications (`/applications`)

A Notion-like tracker table (LumiSource's tracker is the reference), plus a college drawer.

### 2.1 Desktop
- Title "Applications". Right: ghost M "Columns" (menu of toggles) and primary M "Add college".
- Summary strip 24 below (no card, inline): four values with `caption` labels, 40 gap: "6" Colleges; "2" Submitted; "3" In progress; "Nov 1" Next deadline. Values `num-m`. Hide a value that is 0 except Colleges.
- Table 24 below (02 section 10), comfortable rows 56, full panel width:
  1. Drag handle (24, hover only).
  2. College (300): logo 28 + name 14/20 500 + city `caption`.
  3. Round (96): round chip; click opens a small menu to change it.
  4. Deadline (140): "Nov 1" `body-sm` 500 tabular + relative `caption` below: "in 16 days" muted, "in 3 days" `--warn-ink`, "3 days late" `--bad-ink`.
  5. Status (160): inline select styled as a status chip with a chevron on hover: "Not started" (Neutral), "Researching" (Neutral), "Writing essays" (Warn), "Ready to submit" (Action), "Submitted" (Ok), "Decision" (Neutral). 
  6. Essays (120): mini bar 64 + "1/3".
  7. Letters (100): "2/3" tabular `body-sm`.
  8. Decision (140): select: "—", "Admitted" (Win chip), "Waitlisted" (Warn), "Deferred" (Neutral), "Denied" (Neutral, `--ink-muted`). Admitted shows the Win chip, the only brass on the page.
  9. Portal (100): "Set up" link button S, or "Open" with arrow-up-right 14.
- Last row: "+ Add college" (02 section 10).
- Clicking a row (outside inline controls) opens the college drawer.
- Bulk: checkbox column appears on hover; selecting rows shows a floating action bar (bottom centre, height 48, radius full, bg `--ink`, white 14/20, gap 16): "2 selected", "Change status", "Remove", close ×.

### 2.2 College drawer (desktop 520 wide, phone full sheet)
- Header 72: logo 40 + name `title` + round chip + deadline relative; close icon right; "Open college page" link button S under the name.
- Tabs inside: "Checklist", "Essays", "Notes".
- Checklist: grouped list (group title `body-sm` 600 muted): "Application" (Common App sent, Fee paid or waiver, Supplements 1/2), "Testing" (SAT report sent, English test report sent), "Letters" (Counselor letter, Teacher letter 1, Teacher letter 2), "Aid" (CSS Profile, ISFAA). Each item 48 row: checkbox, label `body` 15/24, optional due date `caption` right. Done: check + `--ink-muted`, never strikethrough. Progress at the top: "7 of 11 done" + linear bar.
- Essays tab: list of the college's essay prompts, each with status chip and word count, row click opens the editor.
- Notes tab: a textarea that autosaves (caption "Saved" fades in for 1.2 s).

### 2.3 Phone
- Large title "Applications" + tab row. Summary as a 2 x 2 strip.
- List cards instead of the table: logo 40 + name + round chip; second line deadline relative + status chip; third line "Essays 1/3 · Letters 2/3" `caption` muted. Tap opens the drawer as a sheet.
- "Add college" secondary L at the end.

### 2.4 Removed
- The "Start an application" list that duplicated My list. Applications are created from My list or Explore ("Add college" here opens a search sheet of colleges in My list first, then all colleges).

## 3. Money & aid (`/money`)

### 3.1 Desktop
- Title "Money & aid", description "What each college on your list is likely to cost you."
- Budget card 32 below (full width, padding 24): left `body-sm` muted "Your budget" + `num-l` "$35,000" + "/ year" `body` muted + edit icon button S; right: "Within budget" `num-m` "4" + `caption` "of 6 colleges", and "Lowest estimate" `num-m` "$22,000" + `caption` "Purdue University". Values only, no icons.
- Chart card 16 below: horizontal bar chart (02 section 16) of estimated cost per year for each college on the list, sorted low to high. Each row: logo 20 + short name (160 column), bar (track to the max cost), value right `body-sm` 500 tabular. Bar colour `--viz-1`; bars above budget use `--viz-5` and their value text shows `--bad-ink`. A vertical 1px dashed `--action` line marks the budget with a label on top `caption` 500 "Budget $35k". Bars grow on view (600 ms, stagger 60).
- Table 16 below: College (logo + name); Full cost; Average aid for internationals; Your estimate (bold 600); Aid policy (status chip); Forms (neutral tags). Row click opens the college page's "Cost & aid" section.
- "Net price calculator" link per college sits in the row's more menu ("Open the college's net price calculator ↗"), never the abbreviation "NPC".
- Below the table: "How we estimate" link button S opening a popover with 3 short sentences. No paragraph under the table.
- Empty (no colleges): empty state "Add colleges to compare their real cost." + primary "Explore colleges". No budget: the budget card becomes a single row with a slider (as onboarding step 6) and primary S "Save budget".

### 3.2 Phone
- Budget card stacked: budget value, then two stats side by side.
- Chart becomes a list of cards: logo + name, estimate `num-s` right, a 6 px bar under it (full width) with the budget tick.
- Table hidden on phone; each chart card taps through to the college page.

### 3.3 Acceptance
- [ ] Every estimate states its basis once (the popover), not on every row.
- [ ] No abbreviations a student wouldn't know (NPC, COA, EFC) appear in UI text.


---

# 07 SAT: overview, question bank, Focus player, practice tests, Bluebook shell, reports

Two players exist and must never be confused:
- **Bluebook shell** (`/mock/[testId]`, `/sat/tests/[id]` when running, `/free-sat-test`): full-screen exam window that matches College Board's Bluebook app. Its own isolated `bb-` styles. Caliber's palette, fonts and rules do not apply inside it (except accessibility).
- **Focus player** (`/sat/practice`, launched from the question bank): Caliber's own calm practice player inside the app shell, sidebar collapsed to the rail, tools and navigation visible, explanations in a side drawer.

## 1. SAT overview (`/sat`)

### 1.1 Desktop
- Title "SAT". Right: primary M "Start practice" (opens the Focus setup sheet with the recommended drill preselected).
- Row 1 (12-col grid, 16 gap):
  - Score card (cols 1–5): ring 160 stroke 12; centre `num-l` "1450" + `caption` "Latest"; right of the ring, stacked: "Reading and Writing" `caption` muted + `num-s` "720"; "Math" + `num-s` "730"; "Target" + `num-s` "1550"; a delta chip (Ok) "+60 since Aug 30". Below the card's body, a 64 tall sparkline of the last 6 scores (`--viz-1` line 2 px, points 6 px on hover only, target as a dashed `--action` horizontal line labelled "Target" in `caption`).
  - Countdown card (cols 6–8): "Test day" label; `num-xl` "51" + "days"; "Sat, Dec 6" line; link S "Change date".
  - Recommended drill card (cols 9–12): bg `--surface`, border 1px `--action-line`; `title` "Your next drill"; `body` "20 questions from your 2 weakest skills"; 2 skill tags (neutral chips) "Inferences" "Nonlinear functions"; `caption` muted "About 25 minutes"; secondary M full width "Start drill".
- Row 2: "This week" planner card (cols 1–8): header `title` "This week" + segmented "This week"/"Next week". Rows (56), one per day with work: left a 44 wide day block (weekday `caption` 600 muted "Thu" + day `num-s` "16"), then task title `body` 500 "Drill: Inferences", subtitle `caption` muted "20 questions · 25 min", right: status (Ok chip "Done" with score "16/20", or secondary S "Start" for today, or `caption` muted for future). Today's row has bg `--action-tint`. Footer link "Edit plan".
- Row 2 right (cols 9–12): Skills card: header `title` "Weakest skills"; 5 rows: skill name `body-sm`, mini bar 80, accuracy `caption` tabular right; each row clickable (starts a 10-question set on that skill). Footer link "All skills".
- Row 3: "Practice tests" card (full width): 4 test tiles in a row (each 256 wide, radius 16, border, padding 20): "Practice test 1" `title`, status: "Score 1450 · Sep 14" (done) or "Not started" muted; button secondary S "Review" or "Start". Full-test tiles show "2 h 14 min" `caption`.
- Remove: the 3 icon cards row, any "Account" tags, any timer chips in tool pills.

### 1.2 Phone
- Large title "SAT" + tab row.
- Score card full width: ring 120 left, stats right (2 x 2), sparkline under.
- Recommended drill card, then countdown as a single row card ("Test day · Sat, Dec 6 · 51 days"), then This week (today + next 2 days), then Weakest skills (3 rows), then Practice tests as a horizontal carousel of tiles (240 wide).
- "Start practice" primary L full width, placed under the score card (not sticky).

## 2. Question bank (`/sat/bank`)

### 2.1 Desktop (content column 880 centred)
- Title "Question bank". Right: none.
- Two subject cards in a row (each 432 x 160, radius 24, padding 24): Reading and Writing on `--tint-mist`, Math on `--tint-sage`. Inside: `h3` subject name, `body-sm` muted "1,820 questions", a linear progress (white track `--surface`, fill `--ink`) "412 done · 71% correct" `caption`, and a 120 x 120 illustration (image-prompts.md section 6) bottom-right, bleeding 8 px. Selected card: border 1px `--ink`. Selecting filters the table below.
- 24 below: filter chips row: "Difficulty", "Status" (Not tried, Missed, Correct, Marked), "Skill", "Order" (Recommended, Random, Hardest first). Right end: search field 240 "Search questions".
- 16 below: Recommended card (as in 1.1, compact, horizontal: text left, secondary S "Start drill" right).
- 24 below: skills table grouped by domain. Domain header row 48: `title` 17/24 600 + `caption` muted "4 skills · 640 questions"; then skill rows 52: checkbox (select several skills to practise together), skill name `body` 500, chip "Weak" (Bad variant) only when accuracy < 60% with at least 10 attempts, mini bar 96 with "41/160" tabular, accuracy `body-sm` tabular right 56 wide ("58%", or "—" if no attempts, never red for untried).
- Floating action bar when skills are selected (02 section 10 bulk bar but with a primary): "3 skills selected" + segmented "10 / 20 / 40" questions + primary S (on night: white) "Start".
- Domains: Reading and Writing: Information and Ideas; Craft and Structure; Expression of Ideas; Standard English Conventions. Math: Algebra; Advanced Math; Problem-Solving and Data Analysis; Geometry and Trigonometry. Skill names exactly as College Board names them.

### 2.2 Phone
- Subject cards as a segmented control "Reading and Writing" / "Math" with the progress line under it.
- Filter chips scroll; Recommended card full width; skills as list rows grouped by domain with sticky domain headers; tapping a row opens the Focus setup sheet preset to that skill.

## 3. Focus player (`/sat/practice`)

Calm, not full screen, keeps the app's navigation one click away. OnePrep's tool set, organised better.

### 3.1 Setup sheet (before the first question)
- Opens as a modal M (desktop) or full sheet (phone) from any "Start" button.
- Title `h3` "Practice set". Fields:
  - Skills: tags of the preselected skills with × to remove, "+ Add skill" link.
  - Questions: segmented "10" / "20" / "40".
  - Difficulty: segmented "Mixed" / "Easy" / "Medium" / "Hard".
  - Timer: segmented "Off" / "Count up" / "Pace (1:11 per question)" (Math 1:35).
  - Switch row "Show answer after each question" (on by default).
- Footer: secondary "Cancel", primary "Start set". Esc closes.

### 3.2 Desktop layout (1440 x 900)
- App sidebar collapses to the 64 rail automatically (restored after the set).
- Content panel keeps its inset frame. Inside it, the player fills the panel: top bar, body, bottom bar. No page title block.
- Top bar: height 56, padding 0 20, bottom border 1px `--line`.
  - Left: ghost S "End set" with chevron-left 16 (asks to confirm in a small popover if any question is answered: "End this set? Your answers so far are saved." buttons "Keep going" ghost / "End set" secondary).
  - Centre: segmented progress (02 section 16), width 480, with `caption` tabular "7 of 20" to its right, 12 gap.
  - Right (ghost buttons M 36, icon 16 + visible label 13/18 500, gap 6, padding 0 10): "Timer" shows the time itself `body-sm` 500 tabular "04:12" with a hide toggle (eye 16); "Calculator" (Math only, opens Desmos window); "Reference" (Math only); "Highlight" (Reading only, toggles highlight mode); "More" (menu: Line reader, Keyboard shortcuts, Report a problem).
- Body: two layouts.
  - Reading and Writing: split 50/50 with a 1px `--line` divider and a 24 x 40 drag handle centred on it (radius 8, bg `--surface`, border `--line`, six-dot glyph 12). Min pane 360. Passage pane: padding 40, `passage` style (serif 16/26) max 600 wide, `--ink`; highlights in `--warn-bg` with bottom border 2px `--warn`. Question pane: padding 40.
  - Math: single column 720 centred, padding 40 top; figures max 560 wide centred.
- Question pane contents:
  - Header row 40: number box 28 x 28 radius 8 bg `--ink`, number 14/20 600 white; 12 gap; skill tag (neutral chip) "Inferences"; difficulty dots `caption` muted (●●○ = Medium) right; mark-for-review icon toggle (flag 16, label "Mark", turns `--warn-ink` with filled flag when on); eliminate toggle "Cross out" (icon "ABC" with slash 16) right.
  - Stem `body-lg` 18/28 `--ink` 24 below; max 640.
  - Choices 24 below, 12 gap: each 56 min height, radius 10, border 1px `--line-strong`, bg `--surface`, padding 12 16, letter circle 28 (border 1.5 `--ink-2`, letter 14/20 600) + 16 gap + text `body` 16/24.
    - Hover: bg `--surface-2`.
    - Selected: border 2px `--ink` (no colour), letter circle filled `--ink` with white letter.
    - After checking (if "Show answer after each" is on): correct choice border 2px `--ok`, bg `--ok-bg`, letter circle `--ok` filled, check-circle 20 `--ok` at right; the student's wrong choice border 2px `--bad`, bg `--bad-bg`, x-circle 20 `--bad` at right. Others opacity 0.6. No shaking, no sounds, no confetti.
    - Crossed out (eliminate mode): text and letter `--ink-faint`, a "Restore" link S replaces the right side. (No strikethrough line in the Focus player; it is muted instead.)
  - Student-produced response (Math grid-ins): input 200 x 48 radius 10 `num-s` centred, with the answer preview below "Answer preview: 3/4" `caption`.
- Bottom bar: height 64, padding 0 20, top border 1px `--line`.
  - Left: "Ask Cal" secondary M with Cal 20, and "Explanation" secondary M (enabled after the student answers; inside the free daily quota there is no paywall).
  - Right: ghost M "Back" (disabled on question 1), primary M "Check" (before answering it is disabled; after selecting a choice it becomes enabled; after checking it changes to "Next" with arrow-right; on the last question "Finish set").
  - Keyboard: A–D select, Enter check/next, ← → previous/next, M mark, E explanation, ? shortcuts.
- Explanation drawer (desktop): floating right drawer 440 wide (02 section 15), over the question pane, scrim at 16% (lighter than modals), "Pin" turns it into a 400 wide docked column that narrows the question area.
  - Header 64: `title` "Question 7" + close.
  - Tabs: "Explanation" (default), "Ask Cal".
  - Explanation tab: "Correct answer" block: radius 16, bg `--ok-bg`, border 1px `--ok-line`, padding 16: `caption` 600 `--ok-ink` "Correct answer" + `body` 500 "C. It suggests that the policy had limited effects." Then a step list (vertical rail 1px `--line`, 20 px numbered circles `caption` 600): 3–5 steps, each `body` 15/24, max 3 sentences. Quotes from the passage show as a block with a 2px `--line-strong` left border, `passage` 15/24, highlighted phrase in `--warn-bg`. Then "Why the others are wrong" as a 3-row list: letter + one sentence each. Total explanation never longer than about 180 words; longer source explanations are cut to this structure.
  - Ask Cal tab: chat (08 file section 4) scoped to this question, with 3 suggestion rows: "Explain it more simply", "Show a similar question", "Why is B wrong?".
- Set summary (after "Finish set"): replaces the body. Centred column 560: Cal 64 (happy if ≥ 70%, calm otherwise); `h2` "16 of 20 correct"; `body` muted "Inferences improved from 58% to 64%."; a row of 20 small squares (16 x 16 radius 4; correct `--ok`, wrong `--bad`, skipped `--surface-3`), clickable to review that question; buttons: secondary L "Review mistakes", primary L "Next drill".
- Calculator: the real Desmos calculator from the official Desmos API, in the floating window described in section 12. Math sets only.

### 3.3 Phone (390)
- Not split. Top bar 52: close icon (×) left, segmented progress (flex) centre with "7/20" `caption`, More icon right (menu has Timer, Calculator, Reference, Highlight, Report).
- Reading: passage first in a collapsible card (max height 40vh with a "Show full passage" link; expands to full), then the question below; a floating "Passage" chip at the top-right toggles back to it.
- Choices 56 min height, full width.
- Bottom bar 64 + safe area: "Explanation" ghost icon button left, "Ask Cal" Cal icon button, primary L "Check" filling the remaining width.
- Explanation opens as a bottom sheet at 70% height (draggable to 92%).

## 4. Practice tests (`/sat/tests`)

### 4.1 Desktop
- Title "Practice tests", description "Full-length, adaptive, timed like test day."
- Grid of test cards (3 per row, 16 gap; each 362 x 200): `title` "Practice test 3"; `caption` muted "Adaptive · 2 h 14 min · 98 questions"; status area: not started = secondary M "Start test" (no primaries in the grid); in progress = Warn chip "In progress · Module 2" + secondary "Resume"; done = `num-m` "1450" + `caption` "Oct 4" + link S "See report".
- Above the grid, a single info line in `body-sm` muted: "Tests open in a full-screen exam window. Have 2 h 30 min free." (one line, not a box).
- Starting a test goes through the Bluebook intro screens (section 5.6), never straight into a question.

### 4.2 Phone
- Cards stacked. Starting a test on a phone shows a sheet: "Practice tests work best on a laptop, like the real test." with secondary "Start anyway" and primary "Remind me on my laptop" (adds a task). No warning colours.

## 5. Bluebook shell (full-length tests and the free score check)

Goal: a student who practises here must feel no difference on test day. Match College Board's Bluebook app 1:1 at 1440 x 900 and 1280 x 800. Before building, collect reference screenshots from College Board's official Bluebook practice (in the Bluebook app and the public Bluebook tour) and overlay them at 50% opacity to check every element. Where this spec and the real Bluebook differ, the real Bluebook wins.

### 5.1 Isolation
- Everything under `.bb-root`, `position: fixed; inset: 0; z-index: 100`. No Caliber sidebar, no Caliber fonts, no Caliber colours. The Caliber logo appears nowhere in the exam window.
- Tokens (keep or correct against the reference): `--bb-bg #FFFFFF`, `--bb-chrome #F4F6FA`, `--bb-ink #1E1E1E`, `--bb-muted #525866`, `--bb-border #D0D5DD`, `--bb-border-strong #4B5563`, `--bb-blue #2F5BEA`, `--bb-blue-hover #2448BD`, `--bb-blue-tint #EEF2FF`, `--bb-red #C41E3A`. UI font: system UI stack; passage font: the serif Bluebook uses (verify; Georgia-like fallback).

### 5.2 Header (64 tall, padding 0 24, three columns 1fr auto 1fr)
- Left: section title 16 600 "Section 1, Module 1: Reading and Writing"; under it "Directions ▾" 13 link that opens the directions panel (dropdown panel 640 wide under the header, radius 0 0 10 10, padding 24 28, body 15/24, yellow "Close" pill button bottom-right as in Bluebook).
- Centre: timer 20 600 tabular "31:52"; under it a "Hide" pill (12, border 1px `#9CA3AF`, radius full, padding 2 12). Hidden state shows a clock icon and "Show". In the last 5 minutes the timer cannot be hidden and a toast-like banner appears once ("5 minutes remaining") as in Bluebook.
- Right: tool buttons, icon (20) over label (11), padding 4 6, radius 6: Reading and Writing: "Highlights & Notes", "More". Math: "Calculator", "Reference", "More". More menu: "Help", "Shortcuts", "Assistive technology", "Line reader", "Unscheduled break".
- Calculator (Math): the real Desmos graphing calculator from the official Desmos API in a Bluebook-style panel, see section 12.2. Reference: the Bluebook reference sheet in a draggable panel with the formulas image, exactly as Bluebook (already in `BluebookReferenceModal.tsx`).
- Under the header: the Bluebook dashed multicolour rule, 2 px tall, repeating-linear-gradient exactly as in the reference.

### 5.3 Body
- Reading and Writing: split panes with a vertical divider and the Bluebook drag handle; expand buttons ("Expand passage", "Expand question") at the top-right of each pane. Passage pane padding 28 36 48, passage 17/29 serif. Question pane same padding.
- Math: single centred column for most questions; split only where Bluebook splits (questions with long data).
- Question header bar: grey bar (`--bb-chrome`) 32 tall, radius 6 (check against the reference): black square with white question number at left, "Mark for Review" with bookmark outline icon (filled red-ish when marked), right side "ABC" option-eliminator toggle (strike icon).
- Answer choices: rounded rectangles, 1px `--bb-border-strong`, radius 8, min height 50, letter in a 26 px circle at left; selected: 3px `--bb-blue` border and filled blue letter circle; eliminator mode shows a circled letter button to the right of each choice, and an eliminated choice gets a horizontal line through the text and is greyed (Bluebook parity: this strikethrough is allowed only inside the Bluebook shell).
- Student-produced response: the Bluebook input box with "Answer Preview" exactly as Bluebook.

### 5.4 Footer (64 tall, top border 1px `--bb-border`, three columns)
- Left: candidate name 14 600 (the student's real name; "Practice Candidate" only if unknown).
- Centre: black pill button "Question 7 of 27 ▴" (bg `#1E1E1E`, white 14 600, radius full, padding 8 16). Opens the question navigator popover above it (560 wide): title "Section 1, Module 1: Reading and Writing Questions", legend row (Current: location pin; Unanswered: dashed box; For Review: red bookmark), grid of question boxes 36 x 36 (answered = solid blue-outlined box with number; unanswered = dashed border; current = pin above), and "Go to Review Page" pill button at the bottom.
- Right: "Back" and "Next" buttons: pill, bg `--bb-blue`, white 14 600, padding 10 24, radius full; hover `--bb-blue-hover`. On the last question "Next" goes to the review page.

### 5.5 Review page ("Check Your Work")
- Title "Check Your Work" centred 28 600, short instruction 15/24, the same grid of question boxes as the navigator but larger (48 x 48) in a centred card, and the "Next" button that submits the module. Exactly as Bluebook.

### 5.6 Intro, break and end screens
- Before the test: Bluebook-style "Practice Test" intro (title, "Timing", "Scores", "Assistive technology", "No device lock" sections as Bluebook shows), then "Ready" with "Next".
- Between sections: the 10-minute break screen: large timer "9:58" centred, "Remaining Break Time", "Practice Test Break" heading, instructions list, and a "Resume Testing" button (enabled at any time in practice). Background `--bb-bg`.
- After the last module: "You're All Finished!" screen, then a "Return to Home" button that lands on the Caliber score report (section 6).

### 5.7 Phone
- The Bluebook shell is laptop-only on test day; on a phone show the sheet from 4.2. If the student continues, render the shell at a min width of 1024 with pinch zoom and a notice bar at the top (32 tall, `--bb-chrome`): "Rotate your phone or use a laptop for the real layout."

## 6. Score report (after a test or score check)

### 6.1 Desktop (content column 960)
- Breadcrumb "Practice tests › Practice test 3".
- Hero card: left `caption` muted "Total score" + `num-xl` "1450" + `body` muted "out of 1600"; right a 400 wide range bar showing the score on 400–1600 with the target dot and the student's previous score as a hollow dot; delta chip "+40" (Ok).
- Section scores row: two cards side by side: "Reading and Writing 720" and "Math 730", each with `num-l` + a range bar 200–800.
- "By skill" card: table: skill, questions "8/10", accuracy bar, time per question; sorted weakest first; rows link to a drill on that skill (secondary S "Practice").
- "Questions" card: grid of numbered squares per module (as in Bluebook review) coloured by result; click opens the question in review mode (section 7).
- Primary M "Practise weakest skills" in the title row; secondary M "Review all questions".
- Only two bar colours: correct `--ink` and missed `--viz-5`.

### 6.2 Phone
Hero stacked, section cards stacked, by-skill as list rows, question grid wraps.

## 7. Review (`/sat/review`)
- Title "Review". Filter chips: "Missed", "Marked", "All"; "Source" (Practice tests, Focus sets, Score check); "Skill".
- List rows (64): question number + source `caption`, skill tag, result dot (`--ok` / `--bad`), time spent `caption` tabular, "Reviewed" check when opened. Clicking opens the question in the Focus player layout (read-only), explanation drawer open by default, with "Previous mistake" / "Next mistake" in the bottom bar.

## 8. Progress (`/sat/progress`)
- Title "Progress". Row of 4 stat cards: "Questions done 1,204"; "Accuracy 71%"; "Time per question 1:18"; "Study streak 6 days" (no flame icon; plain number).
- Score history chart card: line chart (02 section 16), x = dates, y = 400–1600 (or 200–800 per section via segmented "Total / R&W / Math"), target dashed line.
- Accuracy by domain card: horizontal bars per domain, with question counts `caption`.
- Pacing card: for each difficulty (Easy, Medium, Hard), a range band showing the typical pace (`--viz-5` band) and the student's average (dot `--action`) with seconds labels.
- Activity card: a 26-week heatmap (cells 12 x 12, gap 3, radius 3), 5 steps from `--surface-3` to `--ink`; legend "Less ▢▢▢▢▢ More" `caption`.

## 9. Vocab (`/sat/vocab`)
- Title "Vocabulary". Deck card centred 560 x 340: word `h1` 36/44 centred, part of speech `caption` muted, tap/space to flip (rotateY 180°, 320 ms, perspective 1200; reduced motion: cross-fade). Back: definition `body-lg`, example sentence `body` `--ink-muted` (no italics anywhere in the UI). Buttons below: "Didn't know" secondary, "Knew it" primary. Progress "12 of 30" `caption` above the card.
- Phone: card full width 4:3; swipe left/right as the two answers with a 24° max tilt and the label fading in.

## 10. Official scores (`/sat/official`)
- Title "Official scores". Table of entered scores (date, total, R&W, Math, source). Primary M "Add score" opens modal: date picker, three number inputs with ranges, optional upload of the score report PDF (drop zone 120 tall dashed).

## 11. Free SAT score check (`/free-sat-test`, public)
- Landing step (Caliber styling, public header/footer): centred column 640, `display` 56/60 phone 34/40 "Find your SAT score in 20 minutes."; `body-lg` muted "20 adaptive questions. Scored like the real test."; primary XL pill "Start the check"; under it 3 inline facts `body-sm` muted with dots between: "20 questions · 20 minutes · No sign-up to start".
- The check runs in the Bluebook shell (section 5) with a single 20-question module.
- Result: Caliber styling. Score card as section 6.1 hero (range "1380–1460" estimate, `num-xl` midpoint), two lines of what it means, and a sign-up card: `h3` "Save your score and get a plan", primary L "Create free account". "Skip" is a link button S, never a primary.

## 12. Calculator: the real Desmos, through the official API

Already built and merged in PR #104 (`src/lib/sat/desmos.ts`, `src/components/sat/desmos-window.tsx`). Keep its logic; restyle only as below. Never replace it with a fake or home-made calculator when the key is present.

### 12.1 How it loads
- Script: `https://www.desmos.com/api/v1.11/calculator.js?apiKey=<key>`, key read from `NEXT_PUBLIC_DESMOS_API_KEY` (Vercel environment variables). Loaded once, lazily, the first time the student opens the calculator; show a 240 ms skeleton of the calculator area while it loads.
- Modes: segmented "Graphing" / "Scientific" in the window header. Graphing uses the digital SAT setup Bluebook uses: keypad and expression list on, settings menu and zoom buttons on, no folders, images, notes or links. Scientific uses the QWERTY keyboard option.
- The "powered by desmos" mark stays visible (Desmos API terms). Do not hide or cover it.
- The calculator state (expressions) persists for the whole test or set, also when the window is closed and reopened, and resets for the next module, as in Bluebook.
- No key, or the script fails: the built-in quick-arithmetic calculator opens instead, plus a link button S "Open Desmos in a new tab" (opens desmos.com's SAT calculator in a 540 x 640 popup). No error text beyond that link.

### 12.2 In the Bluebook shell (full tests, score check)
- Match Bluebook's calculator panel: opens from the header "Calculator" button; a floating panel with a dark title bar (40 tall, bg `#1F242D`, white 14 600 "Calculator" at left, Graphing/Scientific switch, then "Expand" and close icon buttons 32 at right), the Desmos calculator filling the panel.
- Default size 480 x 600 (graphing) or 360 x 520 (scientific), first position: left 24, top 88 (below the header), so it covers the passage pane, not the question.
- Drag by the title bar; the title bar can never leave the viewport. Resize from the bottom-right handle (min 320 x 400, max 80% of the viewport); arrow keys resize when the handle has focus.
- "Expand" docks it as a full-height left column at 45% width that pushes the question to the right (Bluebook's expanded mode); pressing it again restores the floating panel at its last position and size.
- Uses `bb-` styles only; no Caliber colours, radius 8, shadow `0 8px 24px rgba(0,0,0,0.18)`.

### 12.3 In the Focus player
- Same component in Caliber styling: header 40 tall, bg `--surface-2`, title `label` 13/18 600 `--ink`, segmented control S, icon buttons S (dock, close); window radius 16, border 1px `--line`, `--shadow-lg`. Default 400 x 560 at the right edge of the question pane (right 24, top 80). Dock puts it in a 400 wide right column (the explanation drawer and the docked calculator never show at the same time; opening one closes the other).
- Shortcut: C toggles the calculator.

### 12.4 Phone
- Opens as a bottom sheet at 70% height (draggable to 92%), Desmos fills the sheet, mode switch in the sheet header. No floating window, no docking.

### 12.5 Acceptance
- [ ] With the key set, the calculator is the real Desmos graphing and scientific calculator, with the "powered by desmos" mark visible.
- [ ] Expressions survive closing and reopening within a module.
- [ ] Without the key, the fallback appears with the new-tab link and nothing breaks.


---

# 08 Essays and Cal

## 1. Essays library (`/essays`)

### 1.1 Desktop
- Title "Essays". Right: primary M "New essay" (one button; the old second "Build my essay" button is removed; "Build" is a choice inside the new-essay modal).
- Filter chips 24 below: "College" (multi-select with logos), "Status" (Not started, Drafting, Reviewing, Final), "Type" (Personal statement, Supplement, Activity, Scholarship).
- Group by college: a group header row 44: logo 24 + college name `title` 15/22 600 + `caption` muted "2 of 3 done"; "Common App" group first with the platform logo.
- Essay cards in a 3-column grid under each group (16 gap), each 352 x 184, radius 16, border, padding 20:
  - Top: prompt shortened to 2 lines `body-sm` `--ink-muted` ("Why Rice? Describe what draws you…").
  - Middle: title `title` 17/24 `--ink` (1 line) "Why Rice".
  - Bottom row: status chip; word count `caption` tabular "248 / 250" (turns `--warn-ink` within 5% of the limit, `--bad-ink` over); score if reviewed `body-sm` 600 tabular "86" with a 16 ring; due relative `caption` muted right.
  - A one-line AI note on reviewed essays (LumiSource pattern), under the title, `body-sm` `--ink-2` with a sparkle 14 `--ink-muted`: "Paragraph 2 is too general." Max 60 characters.
  - Hover: border `--line-strong`, cursor pointer; whole card opens the editor.
- Empty: empty state art (image-prompts.md 2.6) "Your essays will live here." + primary "New essay".

New essay modal (M 640)
- Step 1: "What are you writing?" as three option cards (each 186 x 120): "From my colleges' prompts" (prompt picker with prompts of colleges on the list, grouped by college, each row = prompt text 2 lines + word limit chip), "Personal statement" (the 7 Common App prompts as rows), "Something else" (title, paste prompt, word limit).
- Step 2: "How do you want to start?" two option cards: "Blank page" / "Build it with Cal" (the guided builder, section 3).
- Footer: Back / primary "Create".

### 1.2 Phone
- Groups as sections with sticky headers; cards full width, 160 tall; "New essay" secondary L at the top under the title (primary in the page header is replaced by this button).

## 2. Essay editor (`/essays/[id]`)

### 2.1 Desktop
- Breadcrumb "Essays › Why Rice". Panel header right side: status select (chip-style), "Versions" ghost S (opens a popover listing saved versions with time and word count; clicking one previews it in a read-only overlay with "Restore" button), and primary M "Get feedback".
- Layout: editor column 720 centred when feedback is closed; when feedback is open, editor 640 left + feedback panel 400 right (docked, border-left 1px `--line`), 32 gap. Panel toggled by "Get feedback" or the "Feedback" ghost button once a review exists.
- Prompt block above the editor: `caption` 600 `--ink-muted` "Prompt", then the prompt `body` `--ink-2`, collapsible after the first 3 lines ("Show full prompt").
- Editor: borderless, `body-lg` 18/30 `--ink` (line-height 30 for writing), Geist, max 640, padding 24 0. Placeholder "Start with a moment only you could write about." `--ink-faint`. Paragraph spacing 16. Caret `--action`. Selection bg `--action-tint`.
- Bottom status bar (sticky inside the column, height 40, top hairline): left `caption` muted "Saved" / "Saving…"; right word count `caption` 500 tabular "248 / 250 words" with a 64 mini bar.
- Feedback panel:
  - Header: `num-l` "86" + `caption` "out of 100", status chip (Warn) "3 things to fix", ghost S "Re-check" (disabled until text changes).
  - Rubric: 4 rows (Specific to the college, Your voice, Structure, Grammar), each label `body-sm` + mini bar 120 + score `caption` tabular "7/10". Bars `--ink`.
  - "Fix first" list, ranked by severity: each item a card (radius 16, border, padding 16): severity dot (bad = "Must fix", warn = "Should fix", neutral = "Polish") + `caption` 600 label; title `body` 500 "Too general in paragraph 2"; one sentence `body-sm` muted; "Fix:" line `body-sm` `--ink` ("Name one Rice program you'd join, and why."); actions: "Show in essay" link S (scrolls and highlights the sentence in the editor with `--warn-bg` and a 2px `--warn` underline for 3 s), and when a rewrite exists, a suggestion block: original `body-sm` muted, suggested on `--ok-bg` radius 10 padding 10, buttons S "Use this" (secondary), "Keep mine" (ghost), "Why?" (link). Using a suggestion replaces the text with a 400 ms `--ok-bg` flash.
  - Footer: Ask Cal inline bar "Ask Cal about this essay".
- Cal never writes a whole essay: the "Use this" rewrites are limited to one sentence each.

### 2.2 Phone
- Back link "Essays". Title row with status chip. Editor full width, `body-lg` phone 17/28. Word count and save state in a bar above the keyboard (sticky bottom, 40).
- "Feedback" button in the top bar (icon button with a count badge 16 circle `--ink` white 11/16 600). Opens a sheet at 85% height with the same content.

## 3. Essay builder (`/essays/build`, "Build it with Cal")
- Two-pane: left a chat-style column (Cal asks 5 questions, one at a time: the moment, what changed, what it shows about you, why this college, the ending), right an outline that fills in as answers arrive (5 slots, each a card with the slot title `caption` 600 muted and the student's answer summarised in their own words `body-sm`). Progress segments at the top (5).
- Last step: "Turn this into a draft" primary, which opens the editor with the outline as headings to write under (not generated prose).
- Phone: chat full screen; outline in a sheet via "Outline 3/5" chip in the top bar.

## 4. Cal (`/cal`)

The best mascot page seen (1609plus Plusy) is the model: big character, warm greeting, four suggestions, input at the bottom. No disclaimers, no Beta badge.

### 4.1 Empty state (no messages yet), desktop
- Content column 720 centred, vertically centred in the panel above the input.
- Cal 120 (pose "wave" on first visit of the day, "calm" otherwise), blinking.
- 24 below: `h2` 28/36 "Hi Alex, I'm Cal." 8 below `body-lg` `--ink-muted` "Ask me anything about colleges, deadlines, essays or the SAT."
- 32 below: suggestions in one rounded list (radius 16, border 1px `--line`, overflow hidden), 4 rows of 52, divider `--line-subtle`, each: bold first words + regular rest `body` 15/24, chevron-right 16 `--ink-faint` right; hover `--surface-2`. Suggestions are personal, built from data, for example: "**Which colleges** on my list are a good fit for my budget?"; "**What's due** in the next two weeks?"; "**Plan my SAT** practice for this week"; "**Read my Rice essay** and tell me what to fix". Clicking sends it.
- Input dock at the bottom of the panel (sticky, padding 16 0 24, bg surface with a 24 px fade above it): composer 720 wide, min height 56, radius 24, bg `--surface-2`, border 1px transparent, focus border `--line-strong`. Textarea `body` 16/24, auto-grows to 200. Bottom row inside the composer (height 40): left attach icon button S (paperclip: attach an essay or file from Caliber), right send button 36 circle bg `--ink`, arrow-up 16 white; disabled bg `--surface-3`. Under the composer `caption` `--ink-faint` "Cal can make mistakes. Check important dates on the college's site." is the only disclaimer allowed in the app, 12 px, centred, and appears only on the Cal page.
- Daily limits (free plan): when 3 or fewer messages remain, `caption` muted right of the attach button "3 messages left today"; at 0 the composer is replaced by a card "You've used today's messages." + secondary S "See Plus".

### 4.2 Conversation
- Messages column 720. Student messages: right-aligned bubbles, max 560, bg `--surface-2`, radius 20 with 6 on the bottom-right (exception documented: chat bubbles), padding 12 16, `body` `--ink`.
- Cal messages: no bubble; left-aligned text column with Cal 24 avatar at the top-left (x -40 outside the column on desktop), `body` 15/26 `--ink`, paragraphs 12 apart, lists with 6 gaps, links `--action`. Inline cards when relevant (a college row card, a deadline row with date tile, a "Start drill" mini card); each inline card has at most one secondary S button.
- Under each Cal message on hover: icon buttons S "Copy", "Good answer" (thumb-up), "Bad answer" (thumb-down). No timestamps unless hovered (`caption` muted).
- Thinking state: Cal 24 in "thinking" pose + three pulsing dots. Streaming text appears word by word without a cursor block.
- Scrolling: new messages keep the view pinned to the bottom unless the user has scrolled up; then a "New message ↓" pill (height 32, radius full, `--shadow-md`) appears above the composer.
- Sidebar of past conversations: a 260 wide column on the left inside the panel (toggle with an icon button in the panel header), list of conversation titles (14/20, 1 line) grouped "Today", "This week", "Earlier"; "New chat" ghost S at the top.

### 4.3 Cal side drawer (from "Ask Cal" anywhere)
- 440 wide drawer (02 section 15) with header: Cal 24 + `title` "Cal" + context chip naming the page ("Boston University", "Question 7", "Why Rice"); body = conversation; composer at the bottom (radius 24, as above, width 100% minus 32).
- Starts with 3 suggestions related to the context.

### 4.4 Phone
- Empty state: Cal 96, greeting `h2` phone 22/28, suggestions list full width, composer pinned above the keyboard (no tab bar while typing).
- Conversation: student bubbles max 85% width; Cal avatar inside the column (16 gap above the text).
- Past chats: a list icon button in the top bar opens a sheet.


---

# 09 Profile, settings, sign-in, free tools, public pages, errors

## 1. Profile (`/profile`)

### 1.1 Desktop (content column 960)
- Title "Profile", description none. Right: nothing (fields save as they change; a toast "Saved" confirms).
- Profile strength card at the top (1609plus pattern): left a ring 120 with `num-l` "72" + `caption` "out of 100"; right, 4 dimension rows (Academics, Testing, Activities, Essays), each label `body-sm` + bar 200 + value `caption` tabular; under them two short lists side by side: "Strengths" (2 rows with `--ok` dots) and "Work on" (2 rows with `--warn` dots), one sentence each. No "badges", no "Affordability Risk" labels; cost wording is "Can you afford it".
- Below: sections as cards, each with a header `title` + one-line description `body-sm` muted, and an inline-edit form inside (2-column field grid, 24 column gap, 20 row gap):
  1. "About you": first name, last name, class year (segmented), high school name, country of school (select with flags).
  2. "Grades": grading scale (select), grade, curriculum (IB, A-levels, national, US, other), live US GPA result row (as onboarding step 3).
  3. "Tests": SAT status (segmented "Taken" / "Not yet"), current SAT (number 400–1600 step 10), target SAT, next SAT date; English test select + score.
  4. "Activities": a list (02 section 9 rows, 64 tall): activity title 15/22 500, organisation and role `body-sm` muted, hours/week and weeks/year right `caption` tabular; drag to reorder (top 10 matter, a thin divider labelled `caption` muted "Common App shows the first 10" after row 10); "Add activity" ghost S opens a modal with the fields (Activity type, Position, Organization, Description with 150-character counter, Grades, Timing, Hours/week, Weeks/year).
  5. "Honors": list like activities ("Add honor"), fields Title, Level (School, State/Regional, National, International), Grades.
  6. "College preferences": intended majors (chips), campus size (option chips), setting (option chips), US regions (chips), budget per year (slider, the same number as Money & aid; helper "Private. Only you see this.").
- Section save behaviour: fields save on blur; the section header shows `caption` muted "Saved" for 1.2 s.

### 1.2 Phone
Ring card stacked (ring 96 left, dimensions right as a compact list); sections as collapsible cards (closed by default except the first incomplete one); field grid single column.

## 2. Settings (`/settings`, `/settings/plan`, `/settings/data`, `/settings/parent`)

### 2.1 Layout (desktop)
- Title "Settings". Left sub-nav 200 wide (vertical list, items 36, radius 10, active bg `--surface-2`, text `--ink`): "Account", "Plan & billing", "Your data", "Parent access". Content column 640 to its right, 48 gap.
- Settings rows (02 section 9 variant): label `body` 500 + description `body-sm` muted left; control right (switch, select, button). Grouped in cards with `title` headers.

### 2.2 Account
- Card "Account": Email (read-only text + "Change" link), Name, Time zone (select with search; default from the browser, shows the current local time `caption` muted "Now 3:27 PM"), Date format (select), Week starts on (segmented "Sunday"/"Monday").
- Card "Notifications": switches: "Deadline reminders" (with a select "7 days and 1 day before"), "Weekly plan email", "Practice reminders".
- Card "Danger zone" is not titled that way: title "Delete account", body `body-sm` muted "Deletes your profile, lists, essays and practice history.", Danger button M "Delete account" (opens a modal requiring typing the email).

### 2.3 Plan & billing
- Current plan card: plan name `h3` "Free" or "Plus", price line, renewal or end date `body-sm` muted ("Renews Nov 16" / "Ends Dec 6"), button secondary M "Change plan" or "Cancel plan" (ghost, `--bad-ink` text).
- Plans: the three pricing cards from the landing page (03 section 9), compact (padding 24), with the current plan's button replaced by a disabled "Current plan".
- Billing history: table (Date, Description, Amount, Invoice link ↗).
- If checkout isn't live, buttons open the same "Notify me" modal; no paragraph about plans not being open.

### 2.4 Your data
- Card "Download your data": `body-sm` muted one line + secondary M "Download (.zip)".
- Card "What Caliber stores": a 5-row list (Profile, Lists, Essays, Practice history, Cal chats), each with a right-aligned "Delete" link `--bad-ink` (confirm modal).

### 2.5 Parent access
- Card "Invite a parent": email field + primary M "Send invite"; helper `caption` "They get a read-only link to your plan. You can turn it off anytime."
- List of active links: email, "Last viewed 2 days ago" `caption`, switch "Active", ghost "Remove".

### 2.6 Phone
Sub-nav becomes the Settings home list (52 rows with chevrons); each opens its page with a back link.

## 3. Sign in (`/sign-in`, `/login` redirects here)

### 3.1 Desktop
- Split screen: left half form on `--surface`, right half `--tint-sage` panel with Cal 200 (pose "wave") centred and one line under it `body-lg` `--ink-2` "Your plan is waiting." No product screenshot, no testimonial.
- Form column 360 centred vertically in the left half: logo lockup 28 at the top (48 above the title), title `h1` 36/44 "Sign in to Caliber", `body` muted "New here? Signing in creates your account." 32 below: "Continue with Google" secondary L full width with the Google "G" mark 18 (only rendered when Google sign-in works; otherwise this button and the divider are absent; never a disabled button with an explanation). Divider "or" (`caption` muted between two hairlines), email field (44), primary L full width "Continue with email". Footer `caption` muted "By continuing you agree to the Terms and Privacy Policy." with links.
- Code step: title "Check your inbox", `body` muted "We sent a 6-digit code to alex@email.com." Six boxes 48 x 56 radius 10, gap 8, `num-s` centred, auto-advance, paste fills all, Backspace moves back; on a wrong code (no shaking) boxes turn `--bad-ink` border and a message appears below. Link S "Resend code" (disabled with countdown "Resend in 0:42"), link S "Use a different email".
- Loading: primary button shows the spinner and "Sending code".

### 3.2 Phone
Single column, no art panel; Cal 64 above the title; buttons full width; the code boxes 44 x 52.

## 4. Free tools (public, `/tools/*`)

Shared tool page frame (desktop): public header; tool hero: icon tile 48 (image-prompts.md section 4) + `h1` 36/44 + one line `body-lg` muted, left-aligned in a 960 column; the tool in a card (radius 24, padding 32); under it, one "Save your results" card (tinted `--tint-sage`, Cal 64, `body` "Save this to your plan and get a college list that fits.", primary M "Create free account"). No "Account" tags, no ads, no long SEO paragraphs above the tool (any explanatory text goes below the tool as a 3-question FAQ accordion).

### 4.1 GPA converter
- Inputs row: Country (select with flags), Grading scale (select, prefilled), then a dynamic grade entry: either one overall grade field, or a table of subjects (Subject, Grade, Credits) with "Add subject" ghost S.
- Result panel right (desktop) / below (phone): `num-xl` "3.8" + `caption` "US GPA (unweighted, 4.0 scale)", and a 4.0 scale bar with the value marked; a one-line note on how US colleges read it.

### 4.2 English test converter
- Segmented "IELTS" / "TOEFL" / "Duolingo"; score input with stepper; result: a 3-column comparison card (the other two tests' equivalents `num-l`) and a list "Meets the minimum at" with up to 8 colleges from the student's list (signed in) or popular colleges (logo 28 + name + minimum).

### 4.3 Round checker
- Inputs: citizenship (select), school country, need financial aid (switch), list of colleges (search multi-select with logos).
- Result: per college a row: logo + name, then round chips that are allowed (Action variant) and those that aren't (Neutral, `--ink-faint` text) with a one-line reason on hover/tap ("ED is binding; you need to compare aid offers."). No page-level disclaimer; remove "Each college's own rules come first."

### 4.4 Essay grader
- Prompt (optional) textarea + essay textarea (min 240 tall, word counter); primary L "Grade my essay".
- Result: the same feedback panel as the editor (08 section 2.1) laid out full width: score, rubric bars, 3 ranked fixes. Then the "Save your results" card.

## 5. SAT prep landing (`/sat-prep`, public)
A shorter version of the landing page focused on the SAT: hero ("Raise your SAT score with less guesswork."), the SAT and Focus states of the scroll story (2 steps, 200vh), the Focus/Bluebook showcase (03 section 6), numbers band (questions, tests), pricing (test-date pass highlighted), final CTA. Same specs as 03.

## 6. Legal pages (`/terms`, `/privacy`)
Reading column 720, `h1` title, `caption` muted "Last updated Dec 1, 2026", table of contents card (links to h2 anchors), body `body` 16/26 `--ink-2`, h2 24/32 with 48 top margin, lists with 8 gaps. No colours.

## 7. Parent view (`/parent/[token]`) and pay link (`/pay/[token]`)
- Parent view: public header without nav links; banner line `body-sm` muted "Alex shared this read-only view of their plan." then Home's cards (countdown, My list, SAT, next steps) without any edit controls.
- Pay link: centred card 480: logo, `h3` "Plus for Alex", price `num-l`, plan line, primary L "Pay $99", payment provider's secure badge text `caption` muted, nothing else.

## 8. 404 and errors
- 404: centred, Cal 160 (pose "oops"), `h1` "This page wandered off.", `body` muted "Check the address or head back.", primary M "Go home" + secondary M "Search" (opens command search). Public header/footer when signed out; inside the shell when signed in.
- 500: same layout, Cal "oops", `h1` "Something went wrong on our side.", `body` muted "Try again in a moment.", primary M "Try again" (reload), link "Go home".
- Offline banner: a 36 tall bar under the top bar, bg `--warn-bg`, text `body-sm` `--warn-ink` "You're offline. Changes will save when you're back." No dismiss.


---

