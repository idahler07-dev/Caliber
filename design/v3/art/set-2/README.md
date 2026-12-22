# Caliber · Set 2

[Size sheet](proof.png) · [720px cards](cards.png) · [350px cards](phone.png) · [Motion](motion.mp4)

These are isolated Chromium previews for reviewing the art. Claude owns final placement and copy. The three columns on the sheet use white, warm grey and night. Each shows 240, 120 and 64px.

Inline the SVG from the matching key of `src/components/icons/big.json`. Set `--icon-body` to ink or white on night, `--icon-accent` to brand, and `--icon-gap` to the card fill. Use the resting pose for reduced motion. Scope animation to the local group marked `data-part="move"`. Movement uses 480-grid units and cosine ease-in-out. Play once.

| Asset | Motion | Width, right, top on the 720 × 240 proof |
|---|---|---|
| BIG-04 answers | Pencil travels 16 along its axis and back in 600ms | 266, 0, −1 |
| BIG-06 layers | Middle sheet moves right 20 and back in 600ms | 250, −6, 5 |
| BIG-05 list | Bookmark drops from y offset −14 in 450ms | 260, −6, 0 |
| BIG-16 stopwatch | Rotate hand −90° to 0° about (240,268) in 650ms | 248, −12, 0 |
| BIG-12 campus | Skew pennant vertically −6° about x=268 and back in 600ms | 270, −29, 5 |
| BIG-20 idcard | Reveal the two lines to widths 146 and 107 over 380ms each, stagger 120ms | 298, −36, 1 |
| BIG-10 nib | Reveal underline to width 300 over 500ms | 263, −16, −2 |
| BIG-09 receipt | Feed whole slip from y offset −24 in 520ms | 248, −26, 0 |
| BIG-08 calendar | Scale selected day from 80% around (240,347) in 380ms | 270, −41, 4 |
| BIG-07 folder | Paper rises 20 and settles back in 600ms | 296, −32, 6 |

Phone proofs use 350 × 166px cards with 62% of each offset and width, plus 8px vertical inset. Recheck long titles and zoom on the actual pages. Keep the pencil, pennant, paper and marked day fully visible during movement.
