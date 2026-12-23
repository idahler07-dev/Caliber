# Polish round 9 (Dec 21): cheap-looking details, page by page

Ask (Daler, Dec 21 20:16 UTC): review every page, function and icon for small flaws, fix them,
and show previews before anything merges.

How we looked: `.github/workflows/previews.yml` builds the branch, runs `tests/e2e/screens.spec.ts`
(every page, laptop 1280 and Pixel 7, signed in with the demo student) and pushes the PNGs to a
`previews/<sha>` branch, so before/after pictures can be read without artifact downloads.

Left alone because other open pull requests change those files: Home (#124, #131), app shell,
breadcrumbs and SAT sub-tabs (#124, #131, #139), Profile, SAT overview/practice/progress and
Explore (#139), landing (#140), sign-in mail (#130).

| Page | What looked cheap | Fix |
|---|---|---|
| GPA, English, Round checker, Essay grader, Free SAT check | Tool icon floated tiny above the title with no tile | Fixed by #142 (icons now carry their own tile); our extra tile dropped |
| English converter, Round checker | Square near-black slab button with the arrow pushed to the edge, unlike every other button | Shared pill button in graphite, arrow next to the label |
| Essay grader | Empty score showed a thick black bar | Light dash until there is a score |
| Deadlines | Bare text when empty, blank title field, "mm/dd/yyyy" in full black | Illustrated empty state with "Open My list", a placeholder, muted empty date |
| Settings, parent access | Empty bordered box under the form | Box only shows once a link exists |
| Compare | Grey dot after every row label, "Fact" in the corner | Dots and corner label removed; best values stay bold |
| College page | "What they ask for" showed as a grey block until scrolled | Cells stay white; only their content fades in |
| Official questions | College Board logo floated centred in the card | Aligned left with the text |
| Money & aid | Title said "Money & Aid", nav says "Money & aid" | Same casing |
| 404 | No site header, one way out | Site header, plus Explore colleges |

Not changed, noted for the owners: phone SAT sub-tabs cut "Review" with no fade; breadcrumb on
Official questions says "Official scores"; phone Explore is 10px wider than the screen; Question
bank shows one card in a two-card row when the College Board bank is off.
