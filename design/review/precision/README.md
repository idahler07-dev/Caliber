# Caliber design review · PR #157

**Draft. Review the previews before merging.** This records the owner's direction and the changes made on codex/subject-art. The screenshots use local demo data.

![Home at desktop width](home-1440.png)

## Owner's design notes

- Keep Cal's familiar face and proportions. No hands, glow, or floating over a painting. Give Cal a place beside the action. Keep the clock, growth and paper plane entrances subtle.
- Borrow the clarity of the math plot. Use precise ink lines, strong orange accents and breathing room. A plot grid belongs on a graph. Avoid emoji, decorative boxes, dotted answer sheets and detailed scenery.
- Use simple silhouettes in navigation. Reserve larger illustrations for a job the student recognizes. Group related information and keep primary actions reachable on phones.
- Review the public landing page and individual workflows as carefully as Home. Check real content, empty states, small screens and motion before approving.

## Independent critique and corrections

The critic rated the preceding pass **6.5/10**. The biggest weakness was visual polish that broke down with real data. That rating predates the fixes below.

| What looked unfinished | What changed |
| --- | --- |
| Home repeated a graph motif even when there was nothing to measure. | Cal and the plane share a single route. Removed excess grid lines from the supporting artwork. |
| A daily graph implied activity with zero answers. | The dial reads actual quota usage. The SAT score uses a distribution curve. Test setup uses a pencil and check. |
| Progress could open with the active tab outside the visible strip. | Verified the active tab in the narrow hydrated view. The laptop navigation now discards the stale submenu when switching layouts. |
| Only one school fit on a phone. Rates mixed fractions and percentages. | Two schools fit next to pinned labels at 320 px. Rates use percentages. Additional schools scroll horizontally. |
| A wide empty Applications banner and blank Parent Access card looked like missing content. | Show application steps and suppress the empty parent card. |
| Deadline times made students translate time zones. | Show local time first and keep the source time on its own line. |
| Test tools competed for space with the timer. | Adjusted the narrow test header. Check longer labels with the browser zoomed. |

## Walkthrough

| Home | Cal | SAT |
| --- | --- | --- |
| ![Home](home-390.png) | ![Cal](cal-390.png) | ![Daily practice](sat-390.png) |

| Comparison at 320 px | Deadlines | Progress at 320 px |
| --- | --- | --- |
| ![Comparison](colleges-compare-320.png) | ![Deadlines](deadlines-390.png) | ![Progress](sat-progress-320.png) |

| Landing | Flashcards | Applications |
| --- | --- | --- |
| ![Landing](landing-390.png) | ![Flashcards](sat-vocab-390.png) | ![Applications](applications-390.png) |

## Checks and open questions

Local checks covered 321 passing unit tests, four marked todo and 35 contrast pairs. The previous hosted browser run failed at laptop SAT navigation. A local reproduction found duplicate submenu targets after resizing. Four local navigation attempts passed after the fix. Check the latest hosted run before merging.

The comparison still needs horizontal scrolling for three or more schools. The SAT tab strip can show a partial adjacent label. Review both gestures on a physical phone. Static captures cannot verify the timing of Cal's chat transition. Live payments and live AI responses were outside this visual review.
