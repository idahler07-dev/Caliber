# 01 System: the parts every page shares

Why pages look cheap today: each page uses 5 to 15 text styles, up to 8 corner radii, 5 button heights, 4 arrow styles and its own left edge. Fix the parts once and most pages improve without a redesign.

## A. Colour

**SYS-01 Palette.** In `src/app/tokens.css`, #131 changed the approved warm palette to cool blue. RULES.md calls the warm palette final. Put it back, in this one file:

| Token | Now | Set to |
|---|---|---|
| paper | `#f6f8fb` | `#faf9f5` |
| surface-2 | `#eef2f7` | `#f3f1eb` |
| surface-3, line, line-subtle, line-strong | cool greys | warm greys from the version before `4cb8e3b` |
| ink / ink-2 / ink-muted | `#15181d` / `#394454` / `#525f73` | `#111` / `#4a4843` / `#6b6862` |
| brand / brand-deep / brand-tint | `#ff641a` / `#c93700` / `#ffeadd` | `#ea580c` / `#c2410c` / `#fdf1e8` |
| night, viz-*, art-*, tint-* | navy and blue | graphite and warm greys from the version before `4cb8e3b` |

Read the old values with `git show 4cb8e3b^:src/app/tokens.css`. Then run the contrast test.

**SYS-02 Remove raw colour.** Replace raw hex in page components with tokens. Start with `home/hero.tsx`, `home/card-heading.tsx`, `landing3/*`, `sat/bank-art.tsx`, `sat/vocab-deck.tsx`, `profile/profile-editor.tsx`, `money/cost-calculator.tsx`, `colleges/explore-view.tsx` and `icons/print.tsx`. Leave Cal's own shading, flags, brand logos and Bluebook colours alone.

**SYS-03 Where each colour goes.**
- Tangerine: Cal, the logo, the page's one main action, progress fill, the active nav icon's accent, the orange part of a big icon. Nothing else.
- Graphite: text, Save and confirm buttons, icons.
- Red, yellow, green: answer states and Reach, Match, Safety dots only.
- No gradients on cards or headers. A card is white on paper. One box per page may use `surface-2`. A big icon set into a box is the decoration.

## B. Type

**SYS-04 Eight styles, no others in the app.**

| Name | Laptop | Phone | Weight | Use |
|---|---|---|---|---|
| title | 32/40 | 28/36 | 600 | one per page |
| section | 20/28 | 18/26 | 600 | section heads |
| card | 16/24 | 16/24 | 600 | card and row names |
| body | 15/24 | 16/24 | 400 | reading text |
| ui | 14/20 | 14/20 | 500 | buttons, tabs, labels |
| small | 13/18 | 13/18 | 400 | supporting line |
| meta | 12/16 | 12/16 | 500 | tags, axis labels |
| number | 40/44 | 32/36 | 500 | one main figure per page |

Numbers in tables, timers and scores use tabular figures. Remove 11, 12.5, 14.04, 15.6, 17, 22, 24 and 28px one-offs from app pages. Landing keeps its `l-*` steps only.

## C. Space and frame

**SYS-05 One page frame.** Build `PageFrame` in `ui/layout.tsx` and use it on every app page. Width 1040, centred in the panel. The title sits at the same x and y on every page: 40px below the top bar on laptop, 20px on phone. Two layouts inside it:
- `full`: content uses 1040. For Explore, Compare, Applications, the college page, Home.
- `aside`: main column 712, gap 40, side column 288. For Profile, Essays, the editor, SAT overview, Money, Deadlines. On phone the aside goes below, unless the page order says otherwise.

Forms stop at 640 wide and start at the left edge. Never centre a form under a left-aligned title.

**SYS-06 Page head.** Title, then one optional line in `body` `ink-muted`, max 60 characters. Actions sit on the right of the title on laptop, and below it at full width on phone. No artwork beside the title. Pictures live inside the boxes (`02-ICONS.md` section D).

**SYS-07 Rhythm.** 4px grid. Title to first block 28. Between sections 40 laptop, 32 phone. Card padding 24 laptop, 20 phone. Row height 56 minimum. Inside a card, separate rows with a hairline, not with more cards.

**SYS-08 Four radii.** 8 for small tags and menu rows, 12 for inputs, menus and tiles, 20 for cards and sheets, full for buttons and chips. Checkbox is 5. Remove 10, 14, 16, 18, 24 and 28.

**SYS-09 Card diet.** A card holds one job. No card inside a card. If a page has more than four cards the same size, use a list with hairlines instead.

## D. Controls

**SYS-10 Buttons.** `ui/button.tsx` stays the only source. Four roles:

| Role | Look | Rule |
|---|---|---|
| Main | `brand-deep` fill, white label | At most one per screen. Starts the page's real work. |
| Confirm | graphite fill, white label | Save, Add, Apply, dialogs, sign-in |
| Secondary | white, 1px `line`, ink label | Everything else worth a button |
| Quiet | no box, `ink-2` label, `surface-2` on hover | Cancel, Skip, Clear |

Sizes: 32 (dense rows, with a 44px touch area), 40 on laptop and 44 on phone (default), 48 (the main action). Padding 14, 20, 24. All are pills. Delete the 36, 34 and 30px versions and the rounded-rectangle ones.

States, for all: hover darkens the fill or line within 120ms. Press scales to 0.98. Focus is a 2px ink ring with a 2px gap. Loading keeps the width and shows a 16px spinner before the label. Disabled is `surface-3` with `ink-faint`, and the reason is written next to it.

Labels start with a verb and name the thing: "Add GPA", "Start 5 questions". Never "Open", "Submit", "OK" or "Open section".

**SYS-11 Icon button.** 40 laptop, 44 phone, circle, 20px icon, no border at rest, `surface-2` on hover, tooltip on laptop, `aria-label` always.

**SYS-12 Arrows. One meaning each.**
- `ChevronRight` 16px: a row or link goes to another page in the app. Moves 2px on hover.
- `ChevronDown` 16px: opens a menu or section. Turns 180° when open.
- `ExternalLink` 16px: leaves Caliber.
- `ArrowRight`: only the forward button in onboarding and on landing buttons.
- `ArrowUp`: only Send in chat.
- Remove `↗`, `→` and `▶` typed as text, and the native `<details>` triangle.

**SYS-13 Text link.** Ink text with a 1px underline 3px below. Touch area 44 high on phone through padding. Fixes the 17 to 24px high links on Profile, Money, Bank, tools and sign-in.

**SYS-14 Input.** 44 high, radius 12, 1px `line`, 16px text, 14px side padding. Label above in `ui`, 8px gap. The placeholder shows a format only, in `ink-faint`. Focus: 1px ink border and the ring. Error: red border, message below with the fix, `aria-describedby`. A counter appears only in the last 20%.

**SYS-15 Select and menus.** One `SelectSheet`: a popover on laptop, a bottom sheet on phone. Trigger looks like the input with a `ChevronDown`. Rows 44 high, a check on the chosen row, type-to-find above 8 options. Replace native selects in Compare, My list, Applications, the essay editor, Vocab, SAT and the tools.

**SYS-16 Filter chip.** 36 high laptop, 44 phone, pill, 1px line. With a value it shows the value ("Hard, Medium"), a `surface-2` fill and an `x`. "Clear all" appears only when something is set.

**SYS-17 Segmented control.** Track `surface-2`, radius full, height 40 laptop and 44 phone, white thumb that slides in 180ms. For 2 to 4 choices that swap a view. Arrow keys move it.

**SYS-18 Tabs.** Text with a 2px ink underline that slides. 44 high, 24px gaps, equal side padding. On phone, scroll sideways with a fade at the cut edge and scroll the active tab into view.

**SYS-19 Checkbox and switch.** Checkbox 20px, ink fill, white check drawn in 160ms; the whole row is the target. Switch 44×26 with a white 22px thumb. Replaces the 18px boxes and the 36×20 switch.

**SYS-20 Date and time.** One date field: shows "Dec 22, 2026", opens a month grid with keyboard control, starts on today. Time is optional, behind "Add a time". Replaces the native fields on Deadlines, SAT and Profile.

**SYS-21 Reach, Match, Safety.** One tag everywhere: 8px red, yellow or green dot plus the word in `small`. No pill, no peach, no capitals. The dot always comes with the word. Landing says "Target" and "Likely" today; use the app's words there too.

**SYS-22 Progress.** Bar 6px high, `surface-3` track, tangerine fill, always beside a real count ("12 of 32"). Never show a bar at 0; show the first action instead.

**SYS-23 College logo.** 40px in rows, 56 on the college page, white tile, 1px line, radius 12, logo at 70%. Fallback is initials on `surface-2`, never a different style.

**SYS-24 Avatar.** `surface-3` circle, ink initials. Replaces the mint circle.

**SYS-25 Disclosure.** One component: 56px row, `card` label, summary at the right, `ChevronDown`. Opens in 200ms. It must have a name; five on `/sat` and `/sat/progress` have none today.

## E. Messages

**SYS-26 Zeros and dashes.** Never show "0", "—" or "n/a" as a stat. If there's no data, hide the number and show the one action that creates it.

**SYS-27 Empty state.** Left-aligned, inside the space the content will fill. One big icon from `02-ICONS.md` (anchor `open`), one title, one line under 60 characters, one button. No box around it.

**SYS-28 Loading.** A skeleton in the shape of the page after 150ms. Buttons show their own spinner. No full-page spinner.

**SYS-29 Error.** Say what happened and what to do, with a "Try again" button. Keep what the student typed.

**SYS-30 Saving.** Save fields on their own where the change is small, and show "Saved" for 2 seconds beside the field. Use a Save button only for a group. Deleting shows a 6 second "Undo" toast; account deletion keeps its typed confirmation.

**SYS-31 Fine print.** Delete disclaimers and explaining sentences on app pages. A source goes behind one `Info` button per section titled "Where this comes from". Legal pages and the footer trademark line stay.

## F. Motion

**SYS-32 Four movements only.** 120ms for hover and press. 180ms for thumbs, tabs and checks. 240ms for sheets and disclosure. 400ms, once, for a number or bar when real data first appears. Ease `cubic-bezier(.2,.8,.2,1)`. Move `transform` and `opacity` only. No loops, no floating, no blur-in on app pages. Reduced motion jumps to the end.

## Prompt to build this file

> Build SYS-01 to SYS-32 as shared components and tokens. Show every one on `/design`: each control in rest, hover, focus, pressed, loading, disabled and error, at 1440 and 390. Then replace the old versions across `src/components`, one component per commit. Don't redesign any page in this PR. After it, `grep` finds no `<select`, no `<details`, no `type="date"` and no `→` or `↗` in app pages.
