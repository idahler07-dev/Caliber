# Reference library (read this before any page)

ChatGPT can't browse right now, so everything worth seeing from the sites we
studied is saved here. Read-only research: nothing here is ours to copy. We
copy the craft (layout, spacing, sizes, structure, motion), never their art,
mascot, text or colours. Our colours stay Graphite + Tangerine.

**Sizes.** Laptop shots were taken in a 1440 × 992 window and saved at 0.92
scale (1323 × 911). Multiply anything you measure on them by 1.087 to get CSS
pixels. Phone shots are 500 wide at 1:1.

**Motion.** See `MOTION.md` (GIF + MP4 frame sequences with notes).

**Privacy.** Daler's email and one budget line are blurred in the 1609 shots.
Account and billing pages were not captured.

## Which files to open for each issue

| Issue | Page | Open these |
|---|---|---|
| #108 | SAT practice player | `oneprep/player-1440.png`, `oneprep/player-phone.png`, `oneprep/app/question-bank-rw-selected-pill-bar-1440.png` (how practice starts), `oneprep/phone/question-bank-math-topics-phone.png` |
| #109 | Answer explanation | `oneprep/player-explanation-1440.png` |
| #110 | Progress and analytics | `oneprep/app/analytics-1-top-1440.png`, `oneprep/analytics-2-1440.png`, `oneprep/analytics-3-1440.png`, `oneprep/analytics-4-calendar-1440.png`, `oneprep/phone/analytics-phone.png`, `oneprep/app/question-bank-02-analytics-locked-1440.png` |
| #111 | SAT overview, tests, review, vocab | `oneprep/full-length-tests-1440.png`, `oneprep/phone/full-length-tests-phone.png`, `oneprep/app/question-rush-1440.png`, `oneprep/app/challenge-questions-1440.png`, `oneprep/app/mistakes-log-1440.png`, `oneprep/app/vocab-explore-1440.png`, `oneprep/app/vocab-library-1440.png`, `oneprep/app/cheatsheets-1440.png`, `oneprep/app/masterclass-course-syllabus-1440.png` |
| #112 | Bluebook test runner | `bluebook/*` + `bluebook/NOTES.md`, `oneprep-test-rw-1440.png` |
| #113 | Colleges explore | `oneprep/college/intro-2-college-fit-list-1440.png`, `oneprep/motion/college-intro-list-fill-1440.*`, `oneprep-landing/college-*`, `others/collegevine-*` |
| #114 | My list and compare | `1609/college-list-suggested-1440.png`, `1609/motion/college-list-skeleton-1440.*`, `others/lumisource-college-tracker-1440.png` |
| #115 | College page | `oneprep-landing/college-06-chance-mock-1440.png`, `oneprep-landing/college-09-cost-receipt-1440.png`, `oneprep-landing/college-07-profiles-1440.png` |
| #116 | Applications and deadlines | `oneprep/college/intro-5-keep-together-1440.png` (deadline timeline), `others/lumisource-college-tracker-1440.png`, `1609/dashboard-1440.png` (Upcoming deadlines card) |
| #117 | Essays | `oneprep/college/intro-3-profiles-1440.png` ("Essays that worked"), `others/collegize-story-1440.png` |
| #118 | Money and aid | `oneprep/phone/college-intro-4-scholarships-phone.png`, `oneprep/college-intro-scholarships-phone.png`, `oneprep-landing/college-09-cost-receipt-1440.png` |
| #119 | Profile and onboarding | `oneprep/app/planner-intro-step1-1440.png`, `oneprep/app/planner-intro-step2-1440.png`, `oneprep/app/planner-intro-step4-calendar-sync-1440.png`, `oneprep/motion/planner-intro-steps-1440.*`, `oneprep/phone/planner-intro-step1-phone.png`, `oneprep/college/intro-*`, `1609/dashboard-1440.png` (profile completion + "Get started 2 of 4" checklist), `1609/dashboard-phone.png` |
| #120 | Settings, plan, account | No shots (personal pages). Use our spec `spec/09-account-auth-tools-public.md`. Shell parts: `oneprep/phone/nav-drawer-phone.png`, `oneprep/app/sidebar-flyout-masterclass-1440.png` |
| #121 | Free tools and public pages | `oneprep-landing/*` + `oneprep-landing/NOTES-landing.md`, `oneprep/app/cheatsheets-1440.png` |

Shell and Home (already approved, for reference): `oneprep/app/home-1440.png`,
`oneprep/phone/home-1-top-phone.png`, `oneprep/phone/home-2-bottom-phone.png`,
`oneprep/phone/nav-drawer-phone.png`. Cal page (approved): `1609/plusy-*`,
`oneprep/app/chat-empty-1440.png`, `oneprep/phone/chat-empty-phone.png`.

## What to notice (quick list)

- **OnePrep page head:** 24px grey icon + H1 ~34px, content column ~880 wide centred in the white panel. Same on every page.
- **Card heroes:** two big illustrated cards side by side (Question Bank, Challenge Questions, Question Rush). Title + count top-left, white "Open" pill bottom-left, art on the right. Ours: `bank-card.tsx`.
- **Stats strip:** 4 cells in one bordered card split by hairlines, grey label over a big number, a faint large glyph bottom-right (analytics, bank).
- **Locked content:** real-looking content blurred under a small centred "Upgrade to Pro to unlock" panel. Never an empty box.
- **Filters:** grey chip buttons with icon + label + chevron (Difficulty, Completed, Order, Filters). Menus are small white popovers with checkboxes.
- **Tables:** topic rows grouped under domain headings, checkbox + name, thin progress bar + "1/55", accuracy right. Phone hides the bar and the accuracy.
- **Intro carousels:** dots on top, big centred title, one grey line, black pill Next + text Back, then a big framed preview of the real feature.
- **1609 dashboard:** 2x2 cards radius 20, mascot message bubble, "Next steps" list with time estimates, floating "Get started 2 of 4" checklist bottom-right.
- **1609 loading:** first load = mascot + thin progress line; later = skeleton blocks in the shape of the page.

## Every file

| File | Size (px) | Weight |
|---|---|---|
| `1609/college-list-suggested-1440.png` | 1323x911 | 390 KB |
| `1609/dashboard-1440.png` | 1323x911 | 261 KB |
| `1609/dashboard-phone.png` | 500x992 | 94 KB |
| `1609/motion/app-load-mascot-skeleton-content-1440.gif` | 661x455 | 155 KB |
| `1609/motion/app-load-mascot-skeleton-content-1440.mp4` | video | 145 KB |
| `1609/motion/college-list-skeleton-1440.gif` | 661x455 | 138 KB |
| `1609/motion/college-list-skeleton-1440.mp4` | video | 151 KB |
| `1609/motion/plusy-skeleton-to-answer-1440.gif` | 661x455 | 109 KB |
| `1609/motion/plusy-skeleton-to-answer-1440.mp4` | video | 109 KB |
| `1609/plusy-answer-1440.png` | 1323x911 | 206 KB |
| `1609/plusy-empty-1440.png` | 1323x911 | 182 KB |
| `bluebook/break-and-finished-screens.png` | 1389x868 | 1168 KB |
| `bluebook/math-question-zoomed.png` | 1389x868 | 984 KB |
| `bluebook/rw-notes-q27-1440.png` | 1389x868 | 1044 KB |
| `bluebook/rw-question-1440.png` | 1389x868 | 781 KB |
| `icon-style-daler/activities.jpg` | 2048x2048 | 107 KB |
| `icon-style-daler/essay-grader.jpg` | 2048x2048 | 129 KB |
| `icon-style-daler/gpa.jpg` | 2048x2048 | 127 KB |
| `icon-style-daler/recommendations.jpg` | 2048x2048 | 118 KB |
| `icon-style-daler/sat-check.jpg` | 2048x2048 | 128 KB |
| `oneprep-landing/college-01-hero-a-1440.png` | 1389x868 | 573 KB |
| `oneprep-landing/college-02-hero-b-1440.png` | 1389x868 | 582 KB |
| `oneprep-landing/college-03-steps-1440.png` | 1389x868 | 630 KB |
| `oneprep-landing/college-04-stats-band-1440.png` | 1389x868 | 818 KB |
| `oneprep-landing/college-05-logo-band-1440.png` | 1389x868 | 640 KB |
| `oneprep-landing/college-06-chance-mock-1440.png` | 1389x868 | 611 KB |
| `oneprep-landing/college-07-profiles-1440.png` | 1389x868 | 787 KB |
| `oneprep-landing/college-08-final-read-1440.png` | 1389x868 | 711 KB |
| `oneprep-landing/college-09-cost-receipt-1440.png` | 1389x868 | 615 KB |
| `oneprep-landing/college-10-icon-carousel-1440.png` | 1389x868 | 573 KB |
| `oneprep-landing/sat-01-hero-1440.png` | 1389x868 | 765 KB |
| `oneprep-landing/sat-02-1440.png` | 1389x868 | 661 KB |
| `oneprep-landing/sat-03-1440.png` | 1389x868 | 621 KB |
| `oneprep-landing/sat-04-1440.png` | 1389x868 | 550 KB |
| `oneprep-landing/sat-05-1440.png` | 1389x868 | 620 KB |
| `oneprep-landing/sat-06-1440.png` | 1389x868 | 735 KB |
| `oneprep-landing/sat-07-1440.png` | 1389x868 | 684 KB |
| `oneprep-landing/sat-08-1440.png` | 1389x868 | 717 KB |
| `oneprep-landing/sat-09-1440.png` | 1389x868 | 699 KB |
| `oneprep-landing/sat-10-footer-1440.png` | 1389x868 | 969 KB |
| `oneprep-landing/sat-11-hero-phone.png` | 500x900 | 101 KB |
| `oneprep-landing/sat-12-steps-phone.png` | 500x900 | 74 KB |
| `oneprep-landing/sat-13-features-phone.png` | 500x900 | 57 KB |
| `oneprep-test-rw-1440.png` | 1389x868 | 550 KB |
| `oneprep/analytics-2-1440.png` | 1389x868 | 695 KB |
| `oneprep/analytics-3-1440.png` | 1389x868 | 633 KB |
| `oneprep/analytics-4-calendar-1440.png` | 1389x868 | 661 KB |
| `oneprep/app/analytics-1-top-1440.png` | 1323x911 | 281 KB |
| `oneprep/app/challenge-questions-1440.png` | 1323x911 | 250 KB |
| `oneprep/app/chat-empty-1440.png` | 1323x911 | 195 KB |
| `oneprep/app/cheatsheets-1440.png` | 1323x911 | 429 KB |
| `oneprep/app/home-1440.png` | 1323x911 | 468 KB |
| `oneprep/app/masterclass-course-syllabus-1440.png` | 1323x911 | 454 KB |
| `oneprep/app/mistakes-log-1440.png` | 1323x911 | 290 KB |
| `oneprep/app/planner-intro-step1-1440.png` | 1323x911 | 590 KB |
| `oneprep/app/planner-intro-step2-1440.png` | 1323x911 | 557 KB |
| `oneprep/app/planner-intro-step4-calendar-sync-1440.png` | 1323x911 | 625 KB |
| `oneprep/app/question-bank-01-top-1440.png` | 1323x911 | 314 KB |
| `oneprep/app/question-bank-02-analytics-locked-1440.png` | 1323x911 | 337 KB |
| `oneprep/app/question-bank-rw-difficulty-menu-1440.png` | 1323x911 | 250 KB |
| `oneprep/app/question-bank-rw-selected-pill-bar-1440.png` | 1323x911 | 277 KB |
| `oneprep/app/question-bank-rw-topics-1440.png` | 1323x911 | 254 KB |
| `oneprep/app/question-rush-1440.png` | 1323x911 | 302 KB |
| `oneprep/app/sidebar-flyout-masterclass-1440.png` | 1323x911 | 288 KB |
| `oneprep/app/vocab-explore-1440.png` | 1323x911 | 234 KB |
| `oneprep/app/vocab-library-1440.png` | 1323x911 | 272 KB |
| `oneprep/chat-empty-1440.png` | 1389x868 | 586 KB |
| `oneprep/college-intro-1-1440.png` | 1389x868 | 870 KB |
| `oneprep/college-intro-2-1440.png` | 1389x868 | 888 KB |
| `oneprep/college-intro-profiles-1440.png` | 1389x868 | 912 KB |
| `oneprep/college-intro-scholarships-phone.png` | 500x900 | 108 KB |
| `oneprep/college/intro-2-college-fit-list-1440.png` | 1323x911 | 507 KB |
| `oneprep/college/intro-3-profiles-1440.png` | 1323x911 | 459 KB |
| `oneprep/college/intro-5-keep-together-1440.png` | 1323x911 | 482 KB |
| `oneprep/full-length-tests-1440.png` | 1389x868 | 725 KB |
| `oneprep/math-topic-list-1440.png` | 1389x868 | 653 KB |
| `oneprep/motion/bank-select-topic-pill-bar-1440.gif` | 661x455 | 122 KB |
| `oneprep/motion/bank-select-topic-pill-bar-1440.mp4` | video | 141 KB |
| `oneprep/motion/college-intro-list-fill-1440.gif` | 661x455 | 178 KB |
| `oneprep/motion/college-intro-list-fill-1440.mp4` | video | 138 KB |
| `oneprep/motion/planner-intro-step2-transition-1440.png` | 1323x911 | 495 KB |
| `oneprep/motion/planner-intro-steps-1440.gif` | 661x455 | 444 KB |
| `oneprep/motion/planner-intro-steps-1440.mp4` | video | 299 KB |
| `oneprep/motion/planner-load-phone.gif` | 250x496 | 82 KB |
| `oneprep/motion/planner-load-phone.mp4` | video | 58 KB |
| `oneprep/phone/analytics-phone.png` | 500x992 | 59 KB |
| `oneprep/phone/chat-empty-phone.png` | 500x992 | 43 KB |
| `oneprep/phone/college-intro-4-scholarships-phone.png` | 500x992 | 89 KB |
| `oneprep/phone/full-length-tests-phone.png` | 500x992 | 81 KB |
| `oneprep/phone/home-1-top-phone.png` | 500x992 | 126 KB |
| `oneprep/phone/home-2-bottom-phone.png` | 500x992 | 65 KB |
| `oneprep/phone/nav-drawer-phone.png` | 500x992 | 81 KB |
| `oneprep/phone/planner-intro-step1-phone.png` | 500x992 | 144 KB |
| `oneprep/phone/question-bank-math-topics-phone.png` | 500x992 | 68 KB |
| `oneprep/phone/question-bank-phone.png` | 500x992 | 121 KB |
| `oneprep/planner-intro-1-1440.png` | 1389x868 | 930 KB |
| `oneprep/planner-intro-2-1440.png` | 1389x868 | 894 KB |
| `oneprep/player-1440.png` | 1389x868 | 543 KB |
| `oneprep/player-explanation-1440.png` | 1389x868 | 665 KB |
| `oneprep/player-phone.png` | 500x900 | 74 KB |
| `oneprep/question-bank-1440.png` | 1389x868 | 718 KB |
| `oneprep/sat-home-1440.png` | 1389x868 | 862 KB |
| `others/1609-college-list-1440.png` | 1389x868 | 792 KB |
| `others/1609-dashboard-1440.png` | 1389x868 | 669 KB |
| `others/collegevine-agent-focus-1440.png` | 1389x868 | 577 KB |
| `others/collegevine-hero-1440.png` | 1389x868 | 1911 KB |
| `others/collegize-story-1440.png` | 1389x868 | 1887 KB |
| `others/lumisource-college-tracker-1440.png` | 1389x868 | 622 KB |
