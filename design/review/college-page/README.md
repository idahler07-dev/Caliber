# College page review

Source is Claude’s college branch at 5dc1fb521d6e7f005d76b2ef1354f9a5cdb29da4. This work stays on codex/college-page-review until Daler reviews the previews.

## Current review standard

Latest pass · The desktop mark sits next to the school name. A local DM Sans variable face separates headings, numbers, labels and controls by weight. The three tab illustrations now have distinct backgrounds and share cobalt #4559D9, tangerine #FF7829 and pale blue #E9EEFF. Requirements lands below the navigation with the first rows visible. The shared app shell and Cal are unchanged.

Use the [60 design checks](DESIGN-60.md) for every college detail pass. This section supersedes previous visual proposals. Keep the solid graphite hero, neutral fit text, single logo tile and Cal. Give each tab one paper object in its tinted section. The folder anchors requirements, the receipt anchors annual cost and the catalog anchors majors. Cobalt marks navigation and data. The orange action has a 3 px lower edge that compresses on press.

Reviewed [OnePrep](https://oneprep.xyz/), [Linus Prep](https://linusprep.com/) and [Duolingo](https://www.duolingo.com/) at two viewport sizes, plus the OnePrep app references in design/v3. Keep artwork near a choice, reduce decoration beside numbers and let the product lead on narrow screens.

Amherst review covered all three tabs at 320, 390, 768 and 1440 px. Keyboard selection followed focus, no document overflow appeared, and axe reported no violations in main. Hero faces measure 44 px. Primary label contrast is 6.46 to 1 and secondary is 11.13 to 1. The 320 px hero stacks the actions. At 390 px the unsaved pair shares a row.

See the [current 60-point audit](AUDIT-60.md). Each illustrated heading uses a cobalt sweep. Only the heading art moves on entry. A receipt replaces the printer, and the application and course catalog artwork now fits each panel independently. Added and Remove share a minimum width to prevent a focus shift. Saved, existing and missing states used local fixtures. The signed-out label still leaves sign-in implicit. Pending owner review.

## College detail

- Keep the graphite hero and use the college’s actual mark as the single illustration. A neutral bevel separates the logo from the dark panel. Fit colors remain paired with text.
- Shorten the hero and summary to expose tabs at 390 px. Keep mobile controls at least 44 px high. Allow long names and secondary facts to wrap.
- Label the school’s admit rate separately from the student’s fit. Show average aid and full price separately and reserve policy details for Cost & aid. Suppress personal affordability predictions without budget data.
- Show requirements for an unsaved college. Start an application for the selected saved college and reopen it by ID. The existing onboarding gate still applies.

## Scope and follow-up

Only work on /colleges/[slug] here. My List belongs to a separate Codex session on a separate branch. See [handoff](MY-LIST-HANDOFF.md). Preserve Cal, shared navigation and every other route. Never merge or deploy without Daler's approval.

## Second review

- The old cost bars used minimum widths. A 21% slice looked like a third of the total. The strip now draws the exact share, separate from the labels. The net estimate follows the average aid deduction. A known total stays visible if tuition is missing, and tuition-only data has an explicit label.
- Campus majors now read as static rows. Applying identifies English minimums and links to Profile. The tab list supports Home and End plus wrapping arrow keys.
- Inspect the same screen at 320, 390, 768 and 1440 px. Test controls with keyboard and touch. Look for concrete issues in long college names, missing facts and signed-out views. Avoid cosmetic churn once the review is clean.

| Tab | Phone | Desktop |
|---|---|---|
| Applying | [390](applying-390.png) | [1440](applying-1440.png) |
| Cost & aid | [390](aid-390.png) | [1440](aid-1440.png) |
| Campus | [390](campus-390.png) | [1440](campus-1440.png) |

## Visual review

- Keep the mark inside one white tile. Use padding to inset the logo without a second scale transform. Keep the graphite hero and Cal unchanged in character.
- Use Caliber’s own arrows and chevrons at a consistent weight. A light edge keeps expanded rows distinct on hover.
- Give the SAT range more weight alongside cost and deadline. Use slimmer English score tracks and quieter numbered steps so secondary details compete less with the summary.
- Compare Applying at 320 px for the aid label and at 1440 px for the score bars. This pass changes presentation only.

## Minimal college detail

The latest visual direction supersedes the earlier badge and illustration notes. Use solid graphite, a plain fit label, and one school mark in the hero. The four answers sit directly on the page. Phone facts pair each label with its value in a row. Keep the book illustration with Popular majors only. Preserve the original wording, behavior, and Cal.

The updated screenshots use twice the display resolution for zoom. Checked Applying, Cost & aid and Campus at 320, 390, 768 and 1440 CSS pixels.

## Narrow screens

At 320 px, [MIT](mit-320.png) now keeps Massachusetts together. [Purdue](purdue-320.png) wraps West Lafayette while keeping Public and Undergrads intact. The three captions share a baseline. Checked these schools, Drexel and Amherst at nine widths from 320 to 1440 px. The title keeps its previous size once the content width reaches 315 px.

## Three-tab visual review

The full-page captures above now show the graphite header and the complete active panel. The header, school mark, and Cal are unchanged. Each tab uses a single unboxed paper illustration. The two existing list labels “What they ask for” and “Life there” are now visible headings.

- Applying pairs requirements with language scores. A folder identifies the requirements. Admission factors read as text grouped by importance.
- Cost & aid uses a receipt and a larger after-aid amount. The chart keeps the exact tuition share.
- Campus pairs outcomes with the bookmarked course catalog. At narrower widths the two sections stack.

Reviewed the rendered layouts twice. Checked all three tabs for overflow and automated accessibility issues at 320, 390, 768 and 1440 px. Awaiting Daler’s review.
