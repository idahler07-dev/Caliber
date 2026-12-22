# Team brief: Caliber art and layout

Daler (owner) asked: check the new ChatGPT artwork, critique it, improve bad pieces as SVG **without making them worse**, then do the structure, UI, UX, layout and placement of every page, carefully. Agents must talk to each other: designers build, a supervisor inspects and critiques.

## Where
- Work ONLY in `/tmp/claude-0/s/440452451254/scratchpad/wo` (branch `claude-b/156-art-and-layout`, includes main + GPT's #145). Never touch `/home/user/Caliber`.
- Read first: `AGENTS.md`, `design/v3/RULES.md`, `design/v3/work-orders/00-START.md`, `01-SYSTEM.md`, then the page files you own. `design/v3/art/editorial/README.md` is the art handoff.
- Dev site: http://localhost:3200 (already running, hot reloads). Don't start another, don't run `next build` (main session does). If it dies, tell main.
- Signed-in browser state: `tests/e2e/.auth/student.json`. Playwright: `require('playwright')`, see `../inv.js`, `../seed.js`, `../sheet.py` for helpers. Shots go in `../team/shots/`. Use deviceScaleFactor 1, widths 1440 and 390, sometimes 320.
- Local Postgres is throwaway. Read `.env` only by loading it; never print it.

## What overrides the work orders
- **Art changed after they were written.** `02-ICONS.md` big icons (BIG-xx, `BoxIcon`, `big.json`) are superseded by `design/v3/art/editorial/`: `cards/` (full colour), `quiet/` (soft, for secondary boxes), `controls/` (24px UI line icons). Map: answers→answers, campus→campus, receipt→receipt, etc. No art exists for scales, lens, voices, rounds, trophy, plug, signpost, cards, bars, marked: use the closest editorial piece or none. Don't draw new scenes unless the art agent agrees and makes them.
- One prominent illustration per view, or two equal ones (Reading & Writing on warm paper, Math on graphite). Quiet art for a few supporting boxes. None on rows, fields, tables, forms or the player. Text never overlaps the subject.
- Calculator only inside Math practice, never in navigation (Daler).
- Main already has a newer sidebar (#153) and question player with a new navigator, reference sheet and timer pill (#154, by Gemini). Keep those; polish only. Another open PR (#155) edits question-player.tsx, practice-client.tsx, math-text.tsx, sat.ts: avoid those files unless a real defect needs it.
- Palette: warm (SYS-01). Art greys are #1d1b19, #24221f, #ed540d, #fff1d9, #eaca9e.
- Decisions: "Season Pass", 20 free questions a day, prices unchanged, "Join the waitlist" while paid plans are closed, no College Board logo on /sat/official.
- Landing, Home, Cal, Question bank were approved earlier. Improve per orders but keep their identity; the supervisor must take before and after shots.

## Rules
- Tokens, never raw hex in components. Few words, no disclaimers, plain English. No gradients, glow, card in card, emoji.
- Don't change prices, payment, auth, legal text, database schema, official question content. No secrets in commits.
- Real data only. Never invent numbers. Keep tests passing; update a test only when wording or structure changed on purpose, never weaken or skip one.
- Before saying something is done: look at your own screenshots at 1440 and 390, new student and with data.
- Commit your own files only, by path: `git commit -m "..." -- <paths>` (new files: `git add <paths>` first). Small commits. Trailer on each:
  Co-Authored-By: Claude Opus 5.6 <noreply@anthropic.com>
  Claude-Session: https://claude.ai/code/session_01MDW7NJ18kYwufdEqjN4N4i
  Never push, never use stash, reset, checkout of others' files, or `git add -A`.
- Checks: `npx eslint <files>`, `npx tsc --noEmit -p .` (ignore scripts/). Keep each command under about a minute; the machine has 4 cores shared by all.
- No paid generators, no GitHub posts, no spawning more agents.

## Talking
Agent ids are in `../team/IDS.md` (created right after launch; wait a few seconds if missing). Use SendMessage with the id. Be short and concrete: page, width, what's wrong, fix. Also log decisions in `../team/LOG.md` (append one line). Disagreements: supervisor decides on quality; ask main only if Daler's rules conflict.
