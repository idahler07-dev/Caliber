# Design master plan: polishing the kit for Phase 0

Issue #12. Written before any design change, per Daler's order: **master plan → design → review → polish rounds**. claude-b covers design while claude-a is out.

## 1. What we studied

From this repo only (`research/references/NOTES.md`, its screenshots, PLAN 2 and 14b):

| Product | What we take | What we avoid |
|---|---|---|
| **1609plus** | Grouped sidebar, empty states with one button, 2×2 stat grid on college pages, "Not verified" rows, the same upsell template everywhere | Dark mode, five accent colours, Pro badges on every row |
| **LumiSource** | Page title + one-line description + hairline; table with days-left in red; essay status pills | Tinted marketing cards inside the app |
| **Collegize** | A mascot that talks in a chat card | Handwritten fonts and paper textures |
| **Linear, Stripe, Vercel** | Calm UI: one accent, hairlines over borders, 13–14px labels, tabular numbers, keyboard first, toasts with Undo | Dense power-user chrome |
| **Duolingo, Headspace** | One question per screen, a tactile key for "Check", a mascot that reacts (hop on right, droop on wrong), soft springs only on learning moments | Gamified noise (gems, hearts, streak pressure) |
| **Bluebook** | The question player stays plain and familiar to test day | Anything that differs from the real test screen |

## 2. Principles (from PLAN 11, unchanged)

1. Ink for text and actions; cyan only for Cal, the logo and progress.
2. One primary action per screen; status never by colour alone.
3. Motion is functional inside the app: 100 / 150 / 200 / 300 ms, ease-out in, ease-in out, a spring only for learning moments and Cal. Reduced motion turns movement off.
4. Laptop and phone designed equally; 44×44 tap targets; nothing hover-only.
5. Every screen has loading, empty and error states.

## 3. Review of the kit as it stands

The kit is already strong (shadcn on Radix, Motion, Lucide, careful shadows). What needs work:

| Finding | Fix |
|---|---|
| 4 colour pairs below WCAG AA (CI check, #11) | Text on green/red tints uses the dark shade; lighter progress track; streak orange one step darker |
| Raw hex in components (button hovers, badges) | Move to tokens (`--ok-hover`, `--bad-hover`, `--cal-text`, `--streak-*`) |
| No amber "due soon" or Reach/Match/Safety colours (PLAN 11.1) | Add `--warn` tokens and a CategoryTag |
| Phone frame uses a Menu dropdown; PLAN 3.2 asks for a top bar + 5 bottom tabs | New BottomTabs; phone top bar with title, Ask Cal, avatar |
| Checkbox, Chip, Segmented under 44×44 | Invisible tap area around each |
| Page header title is 48px; PLAN 11.2 says H1 32/40 | H1 32/40 in the app; 44/48 Display only on the landing page |
| Reduced-motion CSS stretches animations to 2s instead of stopping them | Stop them; keep only a slow spinner so loading still shows |
| Phase 0 needs parts the kit lacks | See section 4 |

## 4. What gets built (Phase 0 first)

Sign-in, onboarding chat, app frame and Home empty states need:

- **Code input** (6 digits, auto-advance, paste): `input-otp`, the library behind shadcn's InputOTP.
- **Dialog, Sheet, Tooltip**: Radix primitives (shadcn), animated with Motion.
- **Toast** with Undo: Sonner (shadcn's toast).
- **Skeleton, EmptyState, ErrorState, OfflineBanner** (PLAN 11.6).
- **Quick replies**: answer chips under Cal's bubble for onboarding.
- **StatTile, FactRow ("Not verified"), CategoryTag, DeadlinePill, CollegeLogo** (initials fallback), **Tabs** with a sliding underline: needed by Home and the first college screens.
- **Kit preview** (`design/preview/`): every component in every state, laptop and phone, for review and screenshots. It replaces Storybook, as Plan v2 (#9) suggests.

Later phases (essay editor, charts, calendar, command palette) wait for their phase.

## 5. Tools

All from PLAN 14b, all widely used by product teams: **shadcn/ui on Radix** (`radix-ui`), **Tailwind CSS v4**, **Motion** (`motion/react`), **Lucide**, **Sonner**, **input-otp**, **class-variance-authority**, **tailwind-merge**. Preview built with **Vite**. Accessibility checked with **axe**; contrast with our CI script.

## 6. Rounds

1. **Design:** tokens, then polish existing components, then new components, all in the preview.
2. **Review:** screenshots at 1280 and 390 wide, contrast check, axe, keyboard pass.
3. **Polish rounds:** fix what the review finds; repeat until a round finds nothing new. Each round is listed in the PR.

## 6b. Log

- **Round 1, design (Dec 14):** tokens fixed (27 of 27 colour pairs pass AA, was 16 of 20); hex moved to tokens; tap areas; reduced motion stops movement; phone tabs, tablet rail, H1 32/40; new Dialog, Sheet, Tooltip, Toast, Skeleton, Empty, Error, Offline, StatTile, FactRow, CategoryTag, DeadlinePill, CollegeLogo, Tabs, CodeInput, QuickReplies; preview with Sign-in, Onboarding and Home.
- **Round 1, review:** type-check clean; build clean; axe on every page finds nothing but three "Main" navs, which is only because the test can't hide the two that CSS hides at each size. Placeholders moved from 3.3:1 to muted text (5.9:1). Landmarks named. Onboarding's skip shows "Skip for now", not "Skipped".
- **Round 2, polish:** measured the phone layouts against a 390px screen. The sign-in code box was 346px wide in a 310px card, so it shrinks on phones (now 298px). Tooltips reopened after a mouse click and never opened on a tap; now a tap shows them and a click doesn't.
- **Round 3, polish:** checked the single-Cal rule screen by screen. Onboarding showed a small Cal beside every Cal bubble on phone, and Home's side card showed two; now one each. The sidebar renders once (rail or full by width) instead of twice; the bottom tabs are labelled "Main tabs". Axe now finds nothing on any page.
- **Not yet checked:** how it looks in a real browser. This session has no browser, so screenshots wait for a session that has one; every round so far is by code, measurement and automated checks.

## 7. Decisions for Daler

None block this work. Noted for later: none of the kit's choices change the brand (colours, logo, Cal stay as they are).
