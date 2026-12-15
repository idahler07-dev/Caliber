# Illustrations

Spot illustrations for empty, error and not-found states, used through
`<Illustration name="search" />` (`src/components/ui/illustration.tsx`) or the
`art` prop on `EmptyState`.

- **Source:** GitLab's Pajamas illustration library, package `@gitlab/svgs` 3.176.0
  (MIT, `source/LICENSE-gitlab-svgs`). Chosen because it is a maintained design
  system's set: one line weight, round grey tile, no people or cartoons, and every
  colour is a token, so it takes our palette exactly.
- **Recolour:** `node design/illustrations/build.mjs` maps each Pajamas token to a
  Quiet kit grey (tile, border, input, ink-2) and writes `public/illustrations/`.
  Purple, teal and orange all become greys: tangerine stays for Cal, the logo and
  Ask Cal.
- **Use:** one per state, 96 px on a page, 72 px inside a tile. Always decorative
  (`alt=""`); the title and line say what happened.

| Name | Pajamas file | Used for |
|---|---|---|
| search | empty-search-md | page or college not found, no matches in Explore or practice |
| saved | empty-labels-starred-md | college list empty (list page, Home) |
| schedule | empty-schedule-md | no deadlines yet (Home) |
| chart | empty-chart-md | no score estimate yet (Home) |
| tests | empty-todos-md | no practice tests yet |
| costs | empty-piechart-md | Money with no colleges |
| compare | empty-subgroup-add-md | Compare with nothing picked |
| done | empty-milestone-md | nothing to review |
| book | empty-wiki-md | vocab filter with no cards |
| locked | empty-access-md | today's free questions used |
| private | empty-private-md | admin access required |
| error | empty-scan-alert-md | something went wrong |
