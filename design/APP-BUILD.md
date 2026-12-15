# Applying the Quiet kit to the whole app (issue #51)

The master prompt for claude-a's pass over every page. Daler's ask (Dec 15): read every page and feature, give each one a professional structure like 1609plus and the other references (research/references/NOTES.md), apply the kit everywhere, design what the kit doesn't cover in the same style, and get the small details right. Builds on #46.

## Rules for every page

- **Look:** Quiet. Geist, white, hairlines, one dark tile at most per page, no pills or badges for decoration. Graphite greys; Tangerine only for Cal, the logo and Ask Cal; MacBook red, yellow and green only for status (right, wrong, due soon, passed).
- **Data:** charts drawn to true scale (`Columns`, `Grow`, split bars). "1 in 6", not "17%". Big number first, one caption under it.
- **Words:** few. A page title, one short line under it, then content. No paragraphs inside cards. Labels over values.
- **Icons:** Phosphor line icons from `ui/icons`, grey, 16 to 18px. One beside a tile or section title, one in each nav item, one in an empty state. Never a decorative sparkle or lightning; each icon must mean the thing (a calendar for deadlines, a bank for aid, a pencil for essays, an exam sheet for tests).
- **Structure, as the references do it:** page header (title, one line, one main action on the right). Then a summary strip of 2 to 4 figures. Then the working area: a list or table of rows, each row with the thing's name, its key figure, its status and one action. Filters as a quiet row of tabs above the list. Empty states: icon, one line, one button.
- **Layout:** laptop and phone designed equally. 248px sidebar on laptop, bottom bar plus a menu sheet on phone. Bento grids 3 across, 2 on tablet, 1 on phone. Tables become stacked rows on phone.

## Small interaction details (apply everywhere they fit)

- **Add, then remove:** pressing Add shows a tick and "Added" for about 1.2 seconds, then the button settles to "Added" with the tick; on hover or focus it turns into "Remove" with an X, so it is clear you can undo it. On phone, a second tap opens a small confirm. Used for: add college to list, save question, add deadline, add activity.
- **Save states:** fields save on their own; a small "Saved" with a tick fades in beside the field, never a toast for each change.
- **Destructive acts:** an Undo toast for 5 seconds instead of a confirm dialog, except for deleting an account.
- **Progress:** numbers count up once when they come into view; bars grow from zero. Static with reduced motion.
- **Hover:** rows lift to the tile colour, the action arrow slides 2px. Press: scale .98.
- **Focus:** a 2px ink ring with 2px offset on everything you can press.
- **Loading:** skeleton rows in the shape of the content, never a spinner in the middle of the page.
- **Due soon:** red dot and "In 2 days" when 3 days or fewer; passed dates struck through in ink-2.

## Page by page

| Area | Page | Structure |
|---|---|---|
| Public | Landing `/` | Hero line, one button, college logo strip, three product tiles with live mini views (list fit, score chart, aid split), how it works in 3 steps, pricing teaser, footer. |
| | SAT prep `/sat-prep`, tools, legal | Same header; tools as a card with inputs left and result right; legal as a readable column with a contents list. |
| | Sign-in, onboarding | Kit versions (done in #46): code sign-in, Cal-led onboarding with pickers. |
| App | Home | The bento from the kit: next step (dark), score estimate, deadlines, SAT today, profile strength, then "Jump to" links. New-student state: a 4-step checklist with minutes per step. |
| Colleges | Explore | Search, filter tabs (Reach, Match, Safety, Affordable), rows: logo, name, place, fit ring, admit "1 in N", net cost, Add (the add-then-remove button). |
| | My list | Reach / Match / Safety strip with counts as bars, then rows with deadline, fit, cost, status, move up or down. |
| | Compare | Up to 4 columns, one row per fact, the best value in each row in ink, others grey. |
| | College detail | The bento from the kit (fit histogram, cost split and net price by income, admit trend, deadlines, what they ask for, class, majors, students). |
| Apply | Applications | One row per college: round, deadline, checklist progress (essays, letters, scores, aid forms) as a steps bar, status. |
| | Deadlines | Month groups, date tile, what, college, "In N days". |
| | Essays | Common App card on top, then per-college supplements with words bar and status. Build my essay: three prompt groups. Editor: page, word count bar, Cal's notes in a side panel. |
| | Money | Summary figures (lowest net cost, colleges that meet full need), then rows with sticker, aid, you pay as a split bar. |
| SAT | Overview | Score estimate chart, today's set, skills as bars by domain, review due count. |
| | Question bank | Filters (section, domain, difficulty), rows with ID, skill, difficulty dots, status. |
| | Practice and review | The kit's question player with calm answer states. |
| | Tests | Past tests as rows with score and the two section scores, Start a test tile. |
| | Progress | Skills as bars, why you miss questions as a 100% split bar. |
| You | Profile | Completion ring, sections (Academics, Tests, Activities 0/10, Honors 0/5) with add-then-remove rows. |
| | Settings, plan, parent | Account rows, plan cards (Free, Plus, Season Pass) with ticks, parent link rows. |
| Admin | Manage | Overview figures, then tables; plain and dense, same tokens. |

## Order

1. Foundation: kit components and tokens into `src/components/ui`, Geist, Phosphor icons in place of the old set.
2. App shell (sidebar, phone bar), page header, empty and loading states.
3. Home, then Colleges, Apply, SAT, You, then public pages and admin.
4. The add-then-remove button and the other details as each page is touched.
