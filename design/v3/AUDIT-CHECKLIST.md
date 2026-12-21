# Caliber screen audit: 60 aspects

Every screen goes through this list before and after it is built (Daler, Dec 20: "capture before each work, assess every aspect individually, plan, start, repeat"). Order per screen: capture references, score the current screen on every line, write the plan, build, screenshot at 1440 x 900 and 390 x 844, score again. A line passes only when both widths pass.

## Reference and fidelity
1. References captured for this screen (spec section, real product screenshots, quality bar) and saved in caliber-design/references/
2. Layout matches the spec section: regions, order, widths
3. Bluebook screens: every region matches Bluebook's layout and sizes (no College Board logo or name)
4. Simple practice: matches OnePrep's level of polish, in Caliber's style
5. Nothing on screen that the spec doesn't ask for

## Spacing
6. Only the spacing scale (0, 2, 4, 6, 8, 12, 16, 20, 24, 32, 40, 48, 64, 80, 96, 128, 160)
7. Page title block: 32 top, 32 below (app); section padding 128 / 80 (landing)
8. Sections 48 apart; cards in grids 16 apart (12 on phone)
9. Heading to body gaps as spec (display 20, h1 8, h2 16, h3 8)
10. Card padding 24 desktop, 20 phone
11. Side margins 20 / 32 / 40 / auto by width; max content width right (1200 landing, 1120 app, 720 reading)
12. Vertical rhythm even: no doubled gaps where two blocks each add margin
13. Not crowded, not empty: every block earns its space

## Type
14. Only spec type tokens; Geist everywhere, serif only in SAT passages
15. Phone steps applied (h1 28, body 16, display 34 ...)
16. Line length at most 64 characters for body
17. Headings balanced, paragraphs pretty-wrapped
18. Numbers tabular; big numbers use num-* tokens and are labelled once
19. No text under 12 px; no body under 15 (16 on phone)
20. Sentence case; no all caps except kbd and month on date tiles

## Colour
21. Tokens only: no hex, rgb, text-[, rounded-[ in components
22. Brand colour (orange) in at most one role per screen
23. One primary button per screen at most
24. Status colours only as dot, 16 icon or chip
25. Orange for a real win only, at most once per screen
26. Tints only on large calm areas, never two touching
27. Contrast: text 4.5:1, large text and icons 3:1

## Components
28. Every element is a /design component, not a one-off
29. Buttons: right size, variant, label is verb + object, never wraps
30. Inputs: 40 / 44 tall, label above, helper or error below
31. Chips: filter, status and round chips per spec, at most 2 per row
32. Cards: border, no shadow in the app, radius 16
33. Lists and tables: row heights, dividers inset, hover fill, numbers right-aligned
34. College logos full colour, contained, monogram fallback
35. Icons from the one family, 16 / 20 / 24 only, never next to a number

## States
36. Hover on every interactive element
37. Pressed (scale 0.98)
38. Keyboard focus ring visible
39. Disabled state as spec
40. Selected / active state
41. Loading: skeleton only after 300 ms, per block
42. Empty state: one line + one button
43. Error state: what happened + what to do
44. Hit areas 40 desktop, 44 phone

## Motion
45. Enter: opacity + y 8, 240 ms ease-out, stagger 40 ms, max 6
46. Exit: opacity only, 120 ms
47. Hover colour changes 120 ms; no lift in the app
48. Springs: snappy for toggles and tabs, gentle for sheets
49. Numbers count up once at 40% visible; bars and rings draw
50. Landing scroll reveals once at 20% visible; nothing in view starts hidden
51. Reduced motion: no transforms, fades at 120 ms, marquee static
52. Motion feels alive but calm: nothing loops for attention

## Phone
53. Designed for 390, not a squeezed laptop layout
54. No horizontal scroll at 360
55. Tab bar, sheets and sticky footers respect safe areas
56. Tables become stacked rows unless the spec says otherwise

## Content
57. No filler, disclaimers, "Beta", "coming soon", placeholder copy
58. Copy rules: digits, $18,279, "in 12 days", no banned words
59. Math renders as real math (roots, powers, fractions)
60. Images: same-size placeholders until the Nano Banana art lands, then swapped
