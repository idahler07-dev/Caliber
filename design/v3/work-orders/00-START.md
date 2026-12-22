# Work orders for `codex`

**Status: plan only. Daler said "don't start yet" on Dec 22. Nobody builds until he says go.**

Every page was opened at 1440 and 390, as a new student and with data, on the build of #145 (`6fbc795`). Every control was listed with its size.

## Who does what

| | GPT (`codex`) | Claude |
|---|---|---|
| Does | All icons, big icons, SVG redrawing and clean-up, the moving parts, then finishing #145 | The plan, page structure and layout, placing the art in the boxes, wording, checking |
| Works from | `02-ICONS.md`, and the "Art from GPT" line on each page | Everything else in these files |
| Delivers | SVG sources, `big.json`, `symbols.json`, sheets, clips | Page pull requests |

If Daler wants GPT to build a page too, the page files are written so he can: each item is a prompt.

## How to use an item

Each item has an ID such as `SAT-04`. Paste it together with this line:

> Work in idahler07-dev/Caliber. Follow AGENTS.md, design/v3/RULES.md and design/v3/work-orders/01-SYSTEM.md and 02-ICONS.md. Build only the item below. Use existing components and tokens, never raw hex. Keep behaviour, data and URLs unless the item says otherwise. Then send screenshots at 1440 and 390, with and without data.

One order is one branch and one pull request. In it, list the IDs done, and the IDs skipped with the reason. Screenshots go in the PR. If an item conflicts with real data or code, follow the code and say so.

## Order of work

| # | Order | Who | File | Closes |
|---|---|---|---|---|
| 1 | Icon set 1: flag, graph, dial. Daler approves the style | GPT | `02` H1 | |
| 2 | Icon sets 2 and 3, UI icons | GPT | `02` H2 to H4 | |
| 3 | Finish #145: palette and the #146 list | GPT | SYS-01, SYS-02, HOME-01 to 05, PRO-01 to 03, SAT-01, BANK-01, CAL-02, LAND-02 | #146 |
| 4 | Shared parts, `BoxIcon`, shell | Claude | `01`, `03-SHELL.md` | |
| 5 | SAT practice, player, explanation | Claude | `05-SAT.md` | #108, #109 |
| 6 | SAT overview, bank, tests, review, vocab, progress | Claude | `05-SAT.md` | #110, #111, #112 |
| 7 | Home, profile, onboarding | Claude | `04-HOME-PROFILE.md` | #119 |
| 8 | Colleges | Claude | `06-COLLEGES.md` | #113, #114, #115 |
| 9 | Applications, deadlines, essays, money | Claude | `07-APPLY.md` | #116, #117, #118 |
| 10 | Cal, settings, tools, public pages, landing | Claude | `08-PUBLIC.md` | #120, #121 |

GPT's sets 1 and 2 can run while Claude does order 4.

## What happens to the open pull requests

- **#145** is the base and already contains #144. Finish it before order 4.
- **#143** (Claude's icon set) retires once set 1 is approved. There must be only one family.
- **#141** has small fixes these orders assume: pill buttons on the tools, the Deadlines empty state, a header on 404, no dots on Compare. Merge it before order 4.
- **#124** overlaps Home on phone. Compare it with the HOME items first.

## Approval

Landing, Home, Cal and Question bank were approved by Daler. For those four, post before and after screenshots and wait for his OK before merging. For other pages, show him screenshots before starting the next order.

## Done means

- [ ] Every ID in the order is done or explained.
- [ ] Screenshots at 1440 and 390, empty and with data, in the PR.
- [ ] 320px has no sideways scroll. 200% zoom works.
- [ ] Tab reaches every control in order with a visible ring. Esc closes sheets and focus returns.
- [ ] Reduced motion shows the final state at once.
- [ ] No text or button touches a big icon at any width.
- [ ] `npm run typecheck`, `npx eslint <files>`, `npm test`, `node design/illustrations/build.mjs --check`, and CI are green.
- [ ] No new raw hex, no new font size, no new radius.

## Don't touch

Prices, payment setup, sign-in security, the logo, Cal's face, legal text, and official question content. Never commit keys.

## Waiting on Daler

These need his answer. Build around them; don't guess.

1. **Plan wording doesn't match.** Landing sells a "Test-date pass" and "10 practice questions a day". The app says "Season Pass" and gives 20 a day (`src/server/plans.ts`).
2. **Landing shows prices, but the app says paid plans aren't open.** The landing button should match whichever is true.
3. **Colour.** #131 turned the warm palette blue. The plan puts back the one in RULES.md (SYS-01). He can stop that before order 3.
4. **`/sat/official` shows the College Board logo.** RULES.md allows only the words "College Board Bank" in the question bank. The order removes the logo.
