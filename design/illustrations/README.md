# Illustrations

Spot illustrations for empty, error and not-found states, used through
`<Illustration name="search" />` (`src/components/ui/illustration.tsx`) or the
`art` prop on `EmptyState`.

- **Source:** drawn for Caliber in `build.mjs`. Every scene is two paper cards on a soft tangerine
  ground, bold ink lines and one orange object, to match the icons in `src/components/icons/icon-art.tsx`.
- **Change one:** edit its scene, run `node design/illustrations/build.mjs`, commit the SVG.
- **Use:** one per state, 160 px wide on a page, 128 px inside a tile. Always decorative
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
