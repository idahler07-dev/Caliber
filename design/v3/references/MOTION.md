# Motion references

ChatGPT can't open these sites, so motion is shown as frame sequences.
Each clip comes as a `.gif` (half size, for a quick look) and an `.mp4` (full size).

**How they were made:** screenshots of the real page taken one after another
while it changed. The browser takes about one frame per second, so the clips
show the **states** the motion moves through, not its exact speed. The
"Use for Caliber" column uses our own motion tokens (`enter` = 500 ms, 12 px
rise, 80 ms stagger, ease-out cubic-bezier(.16,1,.3,1); `micro` = 160 ms), from
PLAN-v3.md and spec/01-foundations.md §5. Nothing there is measured from the sites.

| Clip | What happens on the site | Use for Caliber |
|---|---|---|
| `oneprep/motion/planner-load-phone` | Page opens on the background art, then an empty white card fades in, then the calendar fills in and the mascot slides in from the bottom right. | Page enter: card uses `enter`; its content follows one stagger step later. Cal comes in last. |
| `oneprep/motion/planner-intro-steps-1440` | 5-step intro. Next swaps the title and the preview card (the old one fades out, the new one fades and rises in), the dots move. Step 4 swaps Next for "Connect Google Calendar" + Skip. | Onboarding steps (#119): crossfade title + preview with `enter`; the active dot widens to a pill with `micro`. |
| `oneprep/motion/planner-intro-step2-transition-1440.png` | One frame caught mid-change between step 1 and 2. | Shows that both cards overlap during the crossfade. |
| `oneprep/motion/college-intro-list-fill-1440` | Preview list shows one row, then the rest of the rows appear and the chance rings draw from 0 to their value with a colour (red / amber / green). | Lists (#113): rows use `enter` with the 80 ms stagger; chance rings draw on enter (plan point 39: counters 1.2 s). |
| `oneprep/motion/bank-select-topic-pill-bar-1440` | Ticking a topic shows a floating black bar at the bottom: "1 topic selected · 55 questions · Shuffle · Start". | Already built in our bank. Bar comes up with `enter`. |
| `1609/motion/app-load-mascot-skeleton-content-1440` | Full-screen dark loader with the mascot and a small progress line, then the shell with grey skeleton cards, then real content. | App first load (#119/#120): Cal loader only on the very first load; every later page uses skeleton blocks the same shape as the content. |
| `1609/motion/college-list-skeleton-1440` | Skeleton (title bar, search bar, 3 cards) swaps to the suggested list. | Skeletons must match the real layout so nothing jumps. |
| `1609/motion/plusy-skeleton-to-answer-1440` | Chat opens with grey bubbles in the shape of the last exchange, then the real messages. | Cal chat history load. (The live "thinking" motion is already in our Cal page, approved.) |

Already in the repo from before: `oneprep-landing/NOTES-landing.md` and
`others/NOTES-others.md` describe landing-page motion in words (fade-up
16px with ~80 ms stagger, marquee ~40 s, bars fill on enter).

Personal details (an email address and a budget line) are blurred in the
1609 frames.
