# College page review

Source is Claude’s college branch at 5dc1fb521d6e7f005d76b2ef1354f9a5cdb29da4. This work stays on codex/college-page-review until Daler reviews the previews.

## Current review standard

Students should be able to decide whether to apply, what to prepare and what they may pay before opening a disclosure. Keep the solid graphite hero, single logo tile and Cal. Use Geist, a cobalt underline for section selection and one illustrated header per tab. Match the sidebar and phone navigation only on this route.

- **Applying** pairs requirements with deadlines and admissions benchmarks. Sort open rounds first. Keep the date, countdown and binding status visible. Put the exact time and terms in a tappable explanation. Show the highest reported importance group first, then offer the remaining factors and source. Put profile tips and English minimums below the admissions factors in separate disclosures.
- **Cost & aid** keeps the calculation intact. Expose aid policy and forms. Keep recipient statistics inside International aid details. Group nearby rent by apartment size in one disclosure. Keep aid information visible even without a cost figure.
- **Campus** promotes the student's matching major before the eight-item cutoff. Show the first four majors and let students expand the rest. Use the same scale and color for retention and graduation.

Use the same information button for secondary admission, price and deadline explanations. Check touch, Escape, focus return and collisions with the mobile navigation. [Early Decision example](early-decision.png).

Reference observations from the 1609 and Lumisource captures informed column alignment and navigation. The original folder, cash and campus SVGs share a baseline and one restrained entrance motion. Respect reduced motion. Avoid artwork in repeated rows.

Review the [phone](applying-390.png) and [desktop](applying-1440.png) sample captures with the [design checklist](DESIGN-60.md). The local seed has 20 schools. Missing data and saved states use fixtures. The sample deadlines are illustrative. Pending owner approval.

## Earlier review history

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
