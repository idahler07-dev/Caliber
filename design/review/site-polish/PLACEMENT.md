# Caliber illustration placement

Preview proposal only. Sources include the 13 pairs in `design/v3/art/editorial/{cards,quiet}` and the 24 subjects in `design/v3/work-orders/02-ICONS.md`. The preview uses descriptive filenames. The key column maps back to the original library. The latest white and black subject direction supersedes the two dark cards in the work order.

## First pass · 13 subjects

| Subject · key | Placement | Drawing and treatment |
|---|---|---|
| Reading and Writing · layers | Both SAT bank subject selectors | Feature. Open book with turning page and tangerine pencil on white. Keep shadows warm and pale. |
| Math · graph | Beside Reading, below on phones | Equal feature. White parabola, crossing axes, three orange points on graphite black. Keep the lower band clear of the vertex. |
| Explore · campus | Home college discovery | A low copper dome and clock lead discovery. Reduce to supporting size on Home. Keep the actual search surface clear. |
| Saved · list | My colleges shortcut or empty list | A warm campus print with one prominent bookmark. Hide once a populated list takes over. |
| Profile · idcard | Profile setup or Home task | Portrait and two lines. Quiet by default, full strength only as today's task. Skip the barcode. |
| Applications · folder | Empty tracker or Home task | Open folder with one document. Use a quiet tab when populated. Avoid implying submission. |
| Essay · nib | Empty essay state or writing shortcut | Pen with one flowing stroke. Quiet on a shortcut. Keep the editor clear. |
| Goal · flag | SAT date or target tile | Quiet short pennant anchored on the top step. No landscape. |
| Estimate · dial | Home score or fit summary | Quiet nine-tick arc. Bind the needle to actual data and show the value in text. Omit if unavailable. |
| Costs · receipt | Money and aid budget feature | Foreground coin and one low stack on amber. Quiet and static when secondary. |
| Daily · answers | SAT overview or Home task | Feature a single checked day tile. Use quiet art in secondary practice links. |
| Test · stopwatch | Practice test start | A single stopwatch with a marked interval. Quiet beside Daily. No art in the player. |
| Deadlines · calendar | Next deadline or empty state | One highlighted date, bound to actual data. Quiet wherever Costs leads. |

## Composition and behavior

1. Use one feature per view except the paired SAT subjects. Home selects one matching task illustration. Secondary cards get a smaller tonal drawing with a readable silhouette. Keep tables, forms, repeated rows and headings clear. Use discreet static metric marks only where space permits.
2. Keep 400 × 240 SVG geometry. Right-align and vertically center art within 48–50% of a feature or 38–42% of a secondary card. Keep the subject 12px inside the edge. Only background bands bleed. Reserve the left side for copy, counts, progress and actions.
3. At 1440px show paired subjects in a 940px grid with a 16px gap. At 390px stack them with 12px gaps and 16px outer gutters. If text wraps at 320px or 200% zoom, shrink the art first, then move it below copy. Keep touch targets at least 44px high.
4. Keep all artwork static except the featured Costs stack. At 70% visibility play two 530ms coin drops once with a 60ms gap, a slight leveling tilt and one rim glint. No loops, hover redraws, pencil movements or lifts. Reduced motion shows the completed stack immediately.
5. Check both banks, populated and empty states, long text, large counts, visible keyboard focus, 4.5:1 body text contrast and no clipping. Decorative art is hidden from assistive technology. Keep accessible labels on controls.

## Additional concepts included

The States tab shows eleven supporting illustrations. Use `lens` for no results, `scales` for comparison or GPA, `marked` for review, `cards` for vocabulary, `bars` for empty progress, `trophy` for completed results, `shield` for data, `voices` for parent access or English tests, `rounds` for the round checker, `signpost` for 404 and `plug` for offline. Prefer quiet art except in standalone empty states.

Keep the 17 existing control SVGs separate from the 37-symbol work-order inventory. Verify actual glyphs at 16, 20 and 24px. Use the calculator only in Math practice and exam tools. Preserve Cal and the existing logo. Avoid adding illustrations to navigation or duplicate controls.

## Review guide

Use Show previous for the earlier graphite artwork. On SAT, Pink & blue shows the older reference pair. Turn Design notes on to see placement decisions. Use UI icons to try each active tab and compare control sizes. In Money, Replay coin motion runs the sample again. The cards are visual samples with example counts. They do not navigate to student pages.

The 24 illustrations are in assets and 17 UI controls are in controls. Inline controls use currentColor. Selected accents take the --accent variable. Use a 44px minimum interactive area around small symbols. On the paired subject cards the illustration layer sits above the background curves and below all text. Give the point at the bottom of the parabola clear space.

## Review decisions

Keep the ivory page edge against the warm wash. Remove the tall campus spire and use a low clock dome. Separate the two college actions with the saved print's ribbon. A document enters the application folder without a completion badge. Shorten the ink line so it connects to the nib. Replace floating target ticks with a three-step base. Align the estimate needle to the example value. Reserve bright orange in the bottom bar for the selected tab.
