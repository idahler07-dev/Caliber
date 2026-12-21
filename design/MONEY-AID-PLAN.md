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

## What good products do
- College Scorecard and BigFuture compare: one shared scale, the net price as the headline number.
- CFPB aid-offer comparison: cost, aid and "what you pay" in one column per college, aid shown as a subtraction.
- OnePrep's cost receipt: list price, then aid in green as "- $20,000", then the net price, bold.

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
4. Laptop (1024+): a table, columns College · Cost bar · Cost · Avg aid · You pay · Forms and calculator.
   Phone and tablet: one card per college: name and the payment on top, the bar, a 3-up receipt, then links.
5. One short note under the list: estimate = cost minus the college's average international award; your award can differ.
   "Share an award anonymously" stays.

## Checks
- e2e test at 320, 390 and 1440 wide: no sideways scroll, every college shown, the calculator and CSS Profile links
  point where they should, sorting reorders the rows. Screens saved by the CI "screens" artifact.
- Unit test for the payment, sorting and scale maths.
