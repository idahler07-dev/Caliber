# Money & aid page plan (Dec 21)

Scope, from Daler (split with GPT, who owns shared UI and motion): this page's code only.
Make each college's yearly cost, average international aid and estimated payment easy to compare;
keep the net price calculator and aid-form links; check 320, 390 and 1440 px.

## What is wrong today
- Three numbers per college sit in three narrow columns of grey text. You read them, you don't see them.
- Nothing shows how colleges compare to each other or to the family budget at a glance.
- Phone rows pack policy, cost and aid into one grey "·" sentence that wraps at 320 px.
- The forms (CSS Profile, ISFAA) are plain tags; nothing tells you where to fill them in.
- No way to sort by what matters (lowest payment, most aid).

## What competitors do (studied Dec 21, round 2 at Daler's ask: "learn from competitors, all of them")
- OnePrep: college rows are bordered cards (radius 14) with value-over-label stats, no table header;
  the cost receipt shows the list price, then aid in green as "- $20,000", then the net price, bold.
- BigFuture (College Board): "Average per year after aid" is the headline; the aid application due date sits
  next to it; "Apply for aid with CSS Profile" is a direct link to College Board.
- Niche: net price "per year" with a comparison to the national average; a link to the college's aid website.
- CollegeVine: results as a bar per college; the formula stated plainly (sticker price minus aid).
- 1609: each college row carries one short badge (Reach / Match / Safety) so the list reads at a glance.
- CFPB aid-offer comparison: cost, aid and what you pay per college, aid as a subtraction.
- College Scorecard compare: turned our browser away (403), so not studied.

Taken from them: OnePrep's row cards and value-over-label stats, its green "−" aid; BigFuture's plain
"after aid" wording and direct CSS Profile link; a budget badge like 1609's fit badge ("Within budget" /
"$8,000 over"); the college's own aid note (forms, deadlines) under its name; a Per year / 4 years switch.

## Design
1. Budget strip stays (one field, saves to the profile). Next to it three facts:
   lowest estimated payment (and which college), how many fit the budget, largest average aid.
2. Sort: List order · Lowest payment · Most aid (a small segmented control).
3. One row per college, all on one shared scale (the most expensive college = full width):
   - a cost bar: the part the college's average aid covers in green, the part you'd pay in graphite;
   - a dashed budget line through every bar, so "fits / doesn't fit" is visible without reading;
   - numbers as a receipt: Cost, minus Avg aid (green), Est. you pay (bold; green when within budget, orange when over).
   - aid policy under the name (Need-blind, Need-aware, Limited aid, No need aid, Not confirmed; "Meets full need").
   - links: Net price calculator (the college's own), CSS Profile (College Board's official site), ISFAA tag
     (each college's own form, so no single link).
4. 1280 and up: one row card per college: name, budget badge, policy and aid note · cost bar · Cost / Avg aid /
   Est. you pay as value over label · links. Under 1280: cards (two across from 768): name and the payment on top,
   the bar, cost and aid with the budget badge, the aid note, then the links.
5. One short note under the list: estimate = cost minus the college's average international award; your award can differ.
   "Share an award anonymously" stays.

## Checks
- e2e test at 320, 390 and 1440 wide: no sideways scroll, every college shown, the calculator and CSS Profile links
  point where they should, sorting reorders the rows. Screens saved by the CI "screens" artifact.
- Unit test for the payment, sorting and scale maths.

## Round 2 (Dec 21, Daler: "I don't understand it at a glance")
What made it hard: a stacked two-colour bar with a dashed budget line, three numbers per college, two switches and a
three-number strip all asked to be read before anything made sense.
Now:
1. One answer in words on top: "Berea College costs you the least: about $3,700 a year." and "2 of 3 colleges fit your
   budget of $30,000 a year." The budget field sits beside it.
2. Colleges cheapest first, numbered. One big number each: what you'd pay a year, green when it fits the budget,
   orange when it doesn't, with "fits" or "$8,000 over" under it.
3. Under the name, the sum in plain words: "$84,600 cost − $58,900 avg aid".
4. One plain bar per college showing what you'd pay, same colours. No legend needed.
5. Removed: the sort and Per year / 4 years switches, the stacked bar, the budget line, the three-number strip.
Links stay (net price calculator, CSS Profile, ISFAA form tag) as quiet text links under each college.

## Round 3 (Dec 21, Daler: "make it more illustrative")
1. A receipt for the cheapest college beside the answer, after OnePrep's cost receipt: it prints out of a dark slot,
   shows the logo, "What you'd pay a year" big, then Full cost, Average aid (green, minus) and You pay, with a torn edge.
2. Each college's bar is now the whole cost, split in two: green for what its average aid covers, dark for what's left
   for you (orange when that is over budget). The labels sit right under their part ("Aid covers $58,900",
   "You pay $25,700"), so no key is needed.
3. The fit shows as a chip under the big number: "Fits budget" or "$8,000 over".
