# Round 6: design audit plan

Source: the design audit Daler shared on Dec 19 (score 7.1 / 10; target 9.5,
Linear, Stripe, Ramp and Clerk territory). Daler asked for every improvement in
it, plus better ones where they exist, and for the pages inside the landing
previews to be improved before the live showcases are built on top of them.

Tools used, all professionally made: Phosphor Icons (Duotone, MIT, via
`@iconify-json/ph`, copied into the repo by `scripts/phosphor-icons.mjs`),
Motion (`motion/react`) for every animation, Tailwind CSS v4 tokens, Radix
primitives, Source Serif 4 and Geist from Google Fonts.

## 1. Tokens (60 / 30 / 10, warm neutral)

| Role | Token | Value |
|---|---|---|
| Canvas | `--background` | #F9F8F5 |
| Surface | `--card` | #FFFFFF, 1px #E7E4DC hairline |
| Recessed well, stage | `--stage`, `--tile`, `--muted` | #F2EFE9 |
| Primary ink | `--ink` | #161513 (never pure black) |
| Body ink | `--ink-2` | #5C5952 (6.6:1 on paper) |
| Meta text | `--muted-foreground` | #6B665E (5.4:1, AA) |
| Footnotes, placeholders | `--dis` | #8A857C (large or decorative text only) |
| Brand accent | `--brand` / `--brand-hover` / `--brand-tint` | #D95826 / #BF4A1D / #FDF2ED |
| Accent text | `--brand-text` | #B5461B (5.1:1 on paper) |
| Data | `--data-low` / `--data-mid` / `--data-high` | rust #C2412D, amber #B4690E, green #1F7A4C |

Rules: terracotta only for focus rings on fields, inline text actions, active
tabs and one focal highlight per mock. Violet is retired (its tokens map to
ink). Numbers are always ink; status colour lives only on bars and dots, so no
number fails contrast.

## 2. One anatomy per control

- Primary button: 44px (`size="lg"`), label centred, optional arrow 8px after
  it that nudges 2px on hover, 1px inset top highlight, no blurred drop shadow.
  Never wider than 400px on desktop unless inside a narrow sidebar card; full
  width on phones.
- Inline links: `TextLink` (ink on a hairline underline, terracotta on hover,
  thin arrow). Text actions such as "Try a sample": `TextAction`, terracotta.
- Fields: terracotta 1.5px edge with a 4px 16% halo on focus.
- Icons: Phosphor Duotone everywhere. Feature icons are ink with a terracotta
  secondary shape at 16%, in one 36px container (#F5F3EE, 1px #E8E4DC, white
  top sheen). One meaning, one icon: SAT prep is the timer everywhere,
  Applications the folders, Deadlines the countdown clock, Round checker the
  calendar check.
- College marks: one 40px frame (white, hairline, radius a quarter of the
  size, at least 6px padding). Monograms in the same frame in warm stone.

## 3. Type

Every page H1 and every major section H2 uses the editorial serif
(`font-display`, Source Serif 4 600). UI, cards and data stay in Geist.
Footer column heads: 12px, semibold, ink, 0.04em tracking, uppercase, 12px
below.

## 4. Bugs and trust details

| Audit item | Change |
|---|---|
| Purple focus ring and "Try a sample" | Terracotta field focus, `TextAction` |
| Empty SAT bars on desktop | `FillBar` watches with amount 0 and fills after 1.2s whatever happens |
| Mixed number colours in SAT cards | Numbers ink, colour on bars only |
| Three CTA patterns | One button anatomy (section 2) |
| Wellesley / Middlebury mismatch | One college, Middlebury, in both aid cards |
| Two SAT icons, one calendar for three things | One icon per meaning (section 2) |
| Unlabelled SAT preview | "Sample report" pill on the stage |
| "practise", missing periods | US spelling, list items without end punctuation |
| Textarea resize corner, no Grade button | `resize-none`, an action bar with words left, Try a sample and Grade draft |
| IB 39 → 3.47 | Anchored IB curve in `ibTotalToGpa` (39 → 3.90), explained under the field |
| Footer heads | Section 3 |
| MIT ribbon logo 2.5x the others, rainbow crests | Monochrome ribbon (grayscale, 55%, colour on hover), sized by optical area |
| AS / MS tiles, Berea clipping | One frame, 6px padding; monograms in warm stone |
| Essay picker logos | Fixed 24px logo slot plus the plain name for each application |
| English converter wordmarks in rows | Plain UI text in data rows ("TOEFL iBT · Band score") |
| Tiny Common App logo in the essay mock | A text pill "Common App · Personal Statement" |

## 5. Desktop layouts

- All five tools use `Workbench` and `Pane`: a 1080px, 12-column grid from
  768px up. GPA, English and Round checker: inputs 5, live result 7 (sticky
  where it helps). Essay grader: editor 7, rubric 5 sticky. SAT check: what
  you get 5, labelled sample report 7.
- Landing rhythm: aid is copy 5 and demo 7; deadlines flips it; SAT prep is a
  centred header over a full-width 7 + 5 bento; essays a centred header over
  one wide split mock.
- Free tools: a 6-column grid, two featured cards (3 + 3) and three compact
  ones (2 + 2 + 2), so no slot is empty. The gap before the dark card is 96px.
- Mobile: 16px gutters, 20px card padding, 48px before the footer, college
  status badges on the name's line, the round checker's jump bar says
  "View note" with a down arrow.

## 6. Showcases (live, not static)

Built on `components/landing/demo.tsx`: every mock is real UI, a soft pointer
plays one short story once when the demo scrolls into view (never an endless
loop, per Daler's motion rule), and pointing at or focusing the demo hands
control to the visitor at once. Reduced motion: no pointer, still interactive.

1. Hero, My colleges: filter pills (All, Full need met, Early Decision), a
   sortable Est. net column and rows that open inline. Story: open Amherst,
   sort by net cost, filter to full need.
2. Financial aid: Middlebury's aid policy and a family income slider
   ($30k to $150k); the grant and share bar and figures roll as it moves.
   Story: the slider glides from $85k to $55k.
3. Deadlines: a time zone switcher (Tashkent, New York, London, Seoul) that
   flips each 11:59 pm Eastern deadline to local time with a short blur.
4. SAT prep: a 27-question module grid (click to mark for review, the count
   rolls) and priority skills that open their next drill.
5. Essays: the student's paragraph with two highlighted sentences; a tap
   lights the rubric part and shows the one question it raises.

The static SAT mocks (`components/landing/previews.tsx`) sit on the same
stage (`ShowcaseStage`: warm well, faded dot grid, translucent bezel).
