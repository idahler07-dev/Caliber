# College detail · archived visual audit before the SolvePlot pass

Compared with 4894d31. Numbers match [the checklist](DESIGN-60.md). Local Chromium, sample data, 320, 390, 768 and 1440 CSS px. Saved, existing and missing states used local fixture overrides. This is a design review, not production account testing.


## 01 · First impression — Linus Prep

1. **Pass** · School name carries the highest contrast and largest type inside the hero.
2. **Pass** · MIT wraps across three lines at 320 without an ellipsis.
3. **Pass** · One white tile visible at each tested width.
4. **Pass** · Only the next action has an orange face in all four states.
5. **Pass** · Reach stays legible on the grayscale capture.
6. **Pass** · At 390 the summary sits between the identity block and tabs.

## 02 · Illustration budget — OnePrep

7. **Pass** · Each populated tab has one illustrated heading. Empty sections omit it.
8. **Pass** · Hiding the artwork preserved all text and the accessibility snapshot.
9. **Pass** · The header clips the base of each drawing at the white facts section.
10. **Pass** · Measured 41% width at 320 and 42% at 390. Maximum width 174 px.
11. **Pass** · At 320 the SVG viewport has 12 px right and 33 px top clearance.
12. **Pass** · No decorative art in the summary or disclosure titles.

## 03 · Object design — Duolingo

13. **Pass** · The clipboard has two complete checks and a contrasting clip.
14. **Pass** · The wallet and coin meet the header baseline. The dollar sign stays visible.
15. **Pass** · The book spines share a baseline. One ribbon identifies the center volume.
16. **Pass** · Reviewed at 114 px through 174 px.
17. **Pass** · Inspected lower faces, shadow edges and paper overlaps in the vector study.
18. **Pass** · Cobalt faces, white paper and orange accents share a single light direction.

## 04 · Color roles — Linus Prep and OnePrep

19. **Pass** · Solid #1C1C1E remains unchanged across the hero.
20. **Pass** · Graphite on orange gives 6.46 to 1.
21. **Pass** · White on graphite gives 10.01 to 1 at rest and 8.53 to 1 on hover.
22. **Pass** · Blue is used consistently for information and the selected tab.
23. **Pass** · Only the header is tinted. Facts sit on white.
24. **Pass** · Grayscale retains the selected underline, labels and exact chart values.

## 05 · Button construction — Duolingo

25. **Pass** · The button face measures 46 px in saved and unsaved cases.
26. **Pass** · Shared 15 px corners and a common baseline.
27. **Pass** · 12 px between adjacent faces at 390.
28. **Pass** · On press, translation goes from zero to 5 px and the solid edge disappears.
29. **Pass** · Pointer released off target. No action fired. Reserved Remove width fixed focus shift.
30. **Pass** · Reduced motion reported translate none and duration 0s at all four widths.

## 06 · Action wording and states — OnePrep

31. **Pass** · Signed-in unsaved Amherst shows plus, Add to list and Requirements.
32. **Copy note** · Signed-out link preserves the Amherst return path. Sign-in is implicit in the label. Owner copy review suggested.
33. **Pass** · Saved MIT fixture promotes Start application with Added secondary.
34. **Pass** · Existing Amherst fixture links to the test application. No wrap at 390.
35. **Pass** · Calculator follows the estimate with an external arrow.
36. **Pass** · The profile link sits next to the fit heading or wraps below it.

## 07 · Type and numerical hierarchy — Linus Prep

37. **Pass** · DM Sans confirmed on title, tabs, section headings and controls at all four widths.
38. **Pass** · MIT long-name test wraps before the logo at the narrowest width.
39. **Pass** · Checked caption alignment on narrow MIT and Purdue views.
40. **Pass** · Dollar signs, percentage and SAT range remain together on the sample screens.
41. **Pass** · After-aid cost is larger and heavier than the deduction.
42. **Pass** · Hero captions use 13 px minimum and contrast of 10.22 to 1.

## 08 · Layout and density — OnePrep

43. **Pass** · All captures keep admit rate, SAT, cost and deadline in that order.
44. **Pass** · No individual outlines. Two columns at 390 and four at 1440.
45. **Pass** · Tab positions remain fixed during the recorded sequence.
46. **Pass** · English scores pair with requirements on desktop and follow them on phones.
47. **Pass** · The wallet and total share the left column. Aid leads to the net amount.
48. **Pass** · Outcomes precede majors on mobile. Desktop lists start on a shared baseline.

## 09 · Precision and accessibility — Caliber

49. **Pass** · Three-pixel focus outline clears the faces. Saved-state retest covers 18 combinations.
50. **Pass** · Home, End and both arrows kept the focused and selected tabs in sync.
51. **Pass** · Disclosures opened at 320 without horizontal overflow including the long aid detail.
52. **Pass** · Purdue missing-data fixture shows Not listed for absent values.
53. **Pass** · Hiding each object left the panel accessibility tree identical across 12 cases.
54. **Pass** · No axe violations in main for three tabs across four widths.

## 10 · Release review — all three references

55. **Pass** · 320 stacks the hero actions. Measured document width 320.
56. **Pass** · At 390 both unsaved actions start at y 160 and fit on one line.
57. **Pass** · Measured 124 px for artwork in narrow columns and 174 px in the full width panel at 768.
58. **Pass** · 1440 aligns the hero, facts, tabs and panels to the content column with small text insets.
59. **Pass** · The comparison viewer keeps the width, tab and crop when switching versions.
60. **Pending** · Owner approval outstanding. No merge or production deployment.
