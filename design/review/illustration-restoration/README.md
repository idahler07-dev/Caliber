# Caliber artwork review

Stacked on #157 at 4efe191. Keep this separate for visual approval. The images below are asset sheets. The site keeps its existing layout.

![Subjects and admissions](0.png)
![Tools and states](1.png)
![Navigation and symbols](2.png)

## Integration notes

The updated symbol sheet uses GPT Image for visual direction and hand-drawn SVG paths for the final controls. It shows a light and inverse navigation sample at 24px and each master at 36, 20 and 16px. The inverse row is a contrast test.

- The 24 compositions live under `public/review-art`. Use the graph on graphite only. It measures 320 × 256. The other drawings measure 400 × 240. Use contain sizing with a clear text column.
- Keep the coin landing as the only motion on a group of financial cards. It plays once and respects reduced motion. Leave the other illustrations still.
- The 40 drawings in `src/components/icons/masters.ts` supply the navigation, section artwork and matching inline glyphs. Some are reserved for future use. Keep the current routes. Graphing belongs inside math practice.
- Check the signed ID, saved college and application folder at the smallest card width. Review the navigation at normal phone size and with keyboard focus. Verify the question bank and score cards on a signed-in build before merging.
