# Daler's rules for the redesign

Daler owns Caliber and decides everything. These are his rules, with his own words in quotes where we have them (typos kept). Follow them exactly. Where this file and PLAN-v3.md disagree, ask Daler.

## What stays, what goes
- Keep only: the colours (Graphite + Tangerine), the landing-page vector icons (`ToolIcon`), the main logo, and Cal, the round orange mascot.
- Everything else gets redone: spacing, layout, structure, how colleges are listed, long and cramped text, extra cautions and warnings, unnecessary comments, motion.
  > "I don't even like the current look. I just like the current individual icons from the landing page. The current logo is good. The cal is good. Everything else is so bad. Spacing, layout, structure, how colleges are listed, so long lists, and so much cramped up text, extra cautions, extra warnings, long texts, unnecessary comments, the motion, like every little thing except the color, the several of the icons, and the main logo and tutor mascot."
- The palette is final. Don't reopen it.
  > "Then just keep tangerine."

## Colours (src/app/tokens.css)
- Paper `#faf9f5`, surface `#fff`, surface-2 `#f3f1eb`, ink `#111`, ink-2 `#4a4843`, ink-muted `#6b6862`.
- Brand Tangerine `#ea580c` (brand-deep `#c2410c`, brand-tint `#fdf1e8`). Use it for Cal, the logo, Ask Cal, wins and the main action.
- White text on `#ea580c` fails contrast. Use `bg-brand-deep` for buttons with white labels.
- `ink-faint` fails contrast on white: placeholders and disabled states only.
- No neon, no glow, no "AI blue".
  > "Dont make glowing neons and stuff... too AI neon blues."

## Quality bar
- OnePrep is the reference for quality and structure (his favourite site). Match its quality, not its look.
  > "I really like landing page and every single page on one prep."
  > "Propwr desgin cmon"
- "Apple, Stripe, Spotify level visual, small extra engaging details", not lines of text. Not crowded, not too empty.
  > "Nah wtf too enpty compare to oneprepbit needs viauals an proper atructimure, sizes desing spacibg" (on a Home page that was too sparse)
  > "domt cramp up"
- Few words. No disclaimers, no "Beta" or "Sample" labels.
- Visual cards, proper charts and data displays.
- Icons on tools and feature chips are good. No random floating icons, no cheap background marks or pattern text.
  > "Random floating icosn dont look good"
  > "dont go cheap ass backgrpund marks"
- Dec 22: big bold icons set inside the boxes, in the box's background, solid and cropped by the box. He likes the direction of the orange flag, Desmos graph and speedometer in `design/review/146/concepts.png` (branch `codex/146-icon-handoff`), but not the other ChatGPT illustrations yet. UI icons are bold, simple and clean. See `work-orders/02-ICONS.md`.
  > "I just like their direction with bold illustrative icons. I want illustrative icons embedded into the boxes, like big icons kind of on the background of the box"
- Answer buttons are not "childish Duolingo stuff". Use Mac red/yellow/green for answer states.
- Geist font. Light theme only.
- Laptop and phone designed equally.
- English only, global audience. Not framed around Uzbekistan.
  > "we are not doing Uzbek. We are doing global."

## SAT
- Mocks: Bluebook-accurate interface. Simple practice: OnePrep-quality.
  > "copy bluebook interface but match quamity of the oneprep. Like bluebook for mocks and oneprep style for sinpe practice"
- Real Desmos calculator through the Desmos API.
- Math in standard KaTeX, like OnePrep. Don't italicise math unless OnePrep does.
- No College Board logo or name in our UI. One exception, from Daler on Dec 21: the question bank has a "College Board Bank" for the official questions.

## How to work
- Study the reference before each page: capture it, then plan every aspect (atoms, spacing, motion).
  > "always capture before each qork be extra planned and thorough"
  > "Every aspect individually assess and plan and atart each step and repeat for next ones"
  > "Give attention separate to each page"
- Show Daler each page on laptop and phone, and wait for his OK before starting the next page.
- Don't reinvent anything he approved. Show a before and after, and get his OK, before a bigger change.
  > "Don't do weird stuff like that."
- Payments and passwords are always his.
  > "Pay and password okay me"
