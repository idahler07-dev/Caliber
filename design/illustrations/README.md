# Illustration and symbol sources

Three cards use large illustrations. Edit the SVGs in `public/scenes` directly.

- Home pairs a folded paper plane with a college. The SVG redraw of the GPT Image study leaves room for the real action and for the live, interactive Cal. Only the plane moves, once, when reduced motion is off.
- SAT pairs an open book with a sunrise for daily practice. The quota meter remains separate and reads the actual daily limit.
- Profile uses one student ID for setup. The next step and title come from the current student’s data.

Navigation, section icons, the landing page, prompt cards and empty states share `src/components/icons/symbols.json`. Each entry contains a silhouette and an optional accent path on the same 24 unit grid. Cutouts use even-odd fill. Navigation only shows the accent color on the selected item. The outline controls, wordmark, mascot and college logos have separate jobs and sources.

Keep the drawing readable at 16 px. Use one identifying feature, broad counters and a small tangerine detail. Leave chart headers, form controls and results free of decorative scenes. Use the space to show real values.

Run `node design/illustrations/build.mjs` to regenerate the 13 standalone empty-state symbols after changing the paths or the theme. Run with `--check` to verify the committed output.
