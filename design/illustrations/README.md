# Illustrations

Spot illustrations for empty, error and not-found states, used through
`<Illustration name="search" />` (`src/components/ui/illustration.tsx`) or the
`art` prop on `EmptyState`.

- **Source:** drawn for Caliber in `build.mjs`: a small landscape in the style of the campus scene on Home,
  with one object from the shared icon set (`src/components/icons/art-data.ts`). No frame, so it blends into the page.
- **Change one:** edit its scene, run `node design/illustrations/build.mjs`, commit the SVG.
- **Use:** one per state, 320 px wide on a page, 260 px inside a tile. Always decorative
  (`alt=""`); the title and line say what happened.

| Name | Used for |
|---|---|
| search | page or college not found, no matches in Explore or practice |
| saved | college list empty (list page, Home) |
| schedule | no deadlines yet (Home) |
| chart | no score estimate yet (Home) |
| tests | no practice tests yet |
| costs | Money with no colleges |
| compare | Compare with nothing picked |
| done | nothing to review |
| book | vocab filter with no cards |
| locked | today's free questions used |
| private | admin access required |
| error | something went wrong |
| essay | no essays yet |
