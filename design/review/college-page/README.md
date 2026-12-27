# College page review

Source is Claude’s college branch at 5dc1fb521d6e7f005d76b2ef1354f9a5cdb29da4. This work stays on codex/college-page-review until Daler reviews the previews.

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
