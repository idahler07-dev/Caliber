# Caliber · Set 1

[Size sheet and 720px cards](proof.png) · [350px cards](phone.png) · [Motion study](motion.mp4)

The three SVGs are the sources. The matching keys in `src/components/icons/big.json` contain their trimmed inline markup. Keep the SVG inline to inherit the custom properties. Set `--icon-body` to ink or white on night, `--icon-accent` to brand, and `--icon-gap` to the exact card surface. Use flat backgrounds. Multiple instances can coexist because the named groups use scoped data attributes.

## Placement notes for Claude

Each proof uses a 20px radius. These are isolated HTML cards. Check final copy in BoxIcon before shipping. Reserve the left 55% for content. Reduce the image if the text needs more space.

| Art | Width, right, top in px on 720 × 240 | On 350 × 166 |
|---|---|---|
| flag | 290, −16, 5 | 170, −10, 18 |
| graph | 260, −24, −10 | 160, −15, 3 |
| dial | 360, −48, −58 | 185, −25, −8 |

A fixed 20% side crop would trim the cloth and curve. Crop the pole at the bottom, the horizontal axis at the right and the outer arch at the right. Keep the full accent in view. For dynamic scores, rotate the needle around (240,320) and keep a text equivalent in the page.

## Motion

Target the local group with data-part="move". Use one pass on hover or first mobile visibility. Leave the original SVG static for reduced motion.

- Flag · 500ms. Skew the cloth vertically around x=118 from 0° to −6° and back. The pole stays fixed.
- Graph · 600ms. Reveal both paths together using identical dash lengths and offsets so the gap follows the orange stroke.
- Dial · 700ms. Rotate from −150° to −55° around (240,320) for the example. Replace the target angle with the actual score angle when used for data.

All three studies use smooth ease-in-out timing. The SVG files show the resting pose.
