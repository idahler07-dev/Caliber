# Caliber design kit

The starting point for the fresh Caliber site. Collected on Dec 14, 2026 from Daler's two design pages:

- **UI kit page** (first page): layout, colours, type, spacing, buttons, form controls, components, motion and Cal the tutor.
- **Brand kit page** (second page): the logo, the app icon, favicons and the social image.

Nothing here is wired into a site yet. It is the source to plan and build from.

## Picks where the two pages differed

| Part | Taken from | Why |
|---|---|---|
| Colours, type, buttons, forms, layout | UI kit | Daler's choice. Ink `#0B1B2B` on white, Radix slate greys, cyan only for Cal and progress. |
| App logo, wordmark, icons, favicon | Brand kit | Daler's choice. The cyan C with ink eyes and "caliber" with a coral i-dot. The UI kit's own logo (C with a graduation cap and orange tassel) is not used: the cap blurs at 24px and adds a second accent colour. |
| Cal the tutor | UI kit, plus the brand kit's extra moods | The UI kit Cal is the same glass orb with ink eyes, but it comes as working code: blinks, looks toward you, smiles and hops on a right answer, drops its eyes on a wrong one, and the large version's eyes melt into the C and spin. The brand kit's moods (thinking, wow, focused, oops, love) are added to it for the AI counselor. |
| Brand cyan | Both | Cal and progress use the UI kit's `#0797B9`. The logo keeps its own gradient (`#16B3DB` to `#0590B8`), which reads the same. |

## Files

```
tokens.css                 Tailwind v4 theme: colours, shadows, radius, easing, keyframes
components/button.tsx      Button: default, secondary, soft, ghost, destructive, link, tactile (+ ok / bad)
components/confirm-button.tsx  Button that loads, then confirms ("Saved", "Deleted"), and the round Play button
components/controls.tsx    Input, Textarea, Label, FieldError, Checkbox, Switch, Progress, Segmented switch,
                           filter Chip, status Badge, Kbd, Card, Tile, Overline, ListRow, AnswerChoice
components/c-ring.tsx      C-ring (progress, mastery, % label) and the C spinner
components/cal.tsx         Cal at every size (3D gaze, blinks, breathing, reactions, moods) and CalHero (the same Cal, large and floating)
components/cal-chat.tsx    Ask Cal button, the chat panel, and QuickReplies (onboarding answer chips)
components/layout.tsx      App frame (248px sidebar, 64px tablet rail, phone top bar + 5 bottom tabs), PageHeader, Section
components/overlays.tsx    Dialog, Sheet (right on desktop, bottom on phone), Tooltip
components/feedback.tsx    Skeleton, Loading, EmptyState, ErrorState, OfflineBanner, Toaster + toast (Sonner)
components/data.tsx        StatGroup, MeterBar, FactRow ("Not verified"), CategoryTag, DeadlinePill, CollegeLogo, CollegeHeader, SourceNote, Tabs
components/code-input.tsx  6-digit sign-in code box (input-otp)
components/logo.tsx        Logo and mark components (artwork in brand/caliber-brand.ts)
preview/                   Live sheet of every component and the Phase 0 screens (npm install, npm run dev)
MASTER-PLAN.md             Design plan and review log for the Phase 0 polish (#12)
brand/                     logo.svg, logo-dark.svg, mark.svg, mark-dark.svg, app-icon.svg, cal.svg (flat iris Cal, Dec 15), cal-hero.svg (the original glossy Cal, kept for reference),
                           favicons, PWA icons, apple-touch-icon, og.png, logo-email.png, caliber-brand.ts
```

Stack the code expects: Next.js + React 19, Tailwind CSS v4, shadcn/ui on Radix (the `radix-ui` package), `class-variance-authority`, `motion`, `@phosphor-icons/react` (through `components/icons.tsx`), `sonner`, `input-otp`, and `cn()` from `@/lib/utils` (clsx + tailwind-merge). Wrap the app in Motion's `<MotionConfig reducedMotion="user">` and mount `<Toaster />` once. Font: Plus Jakarta Sans, weights 400 to 800. In `components/logo.tsx`, point the import at wherever `caliber-brand.ts` lands.

## Foundations

**Colour roles.** Use the named roles, never raw hex in screens.

| Role | Value | Use |
|---|---|---|
| ink | `#0B1B2B` | Headings, body, the main button |
| muted text (slate 11) | `#60646C` | Hints, meta, captions |
| tile (slate 3) | `#F0F0F3` | Tiles, inputs, table heads |
| border (slate 5) | `#E0E1E6` | Hairlines and dividers |
| subtle (slate 2) | `#F9F9FB` | Sidebar, hovered rows |
| correct (jade 11) | `#208368` fill; text on its tint `#17604C` on `#E6F7ED` | Right answers |
| wrong (tomato 11) | `#D13415` fill; text on its tint `#A82A10` on `#FEEBE7` | Wrong answers, delete |
| due soon (amber) | `#A25F00` on `#FFF7C2` | Due soon, Match tag |
| streak (orange 10) | `#EF5F00` | Once per screen at most |
| cal (cyan 10) | `#0797B9` | Cal, the logo and progress rings only |

**Type** (Plus Jakarta Sans):

| Style | Size / line · weight · tracking |
|---|---|
| Display | 44/48 · 800 · −3% (34/40 on phone) |
| Heading 1 | 32/40 · 800 · −2.5% |
| Heading 2 | 24/32 · 700 · −2% |
| Heading 3 | 18/26 · 700 · −1% |
| Body | 16/26 · 400 · ink-2 |
| Label | 14/20 · 600 |
| Small | 13/20 · 500 · muted |
| Overline | 12/16 · 600 · +6% · uppercase · muted |

Numbers use tabular figures everywhere.

**Spacing** steps by 4: 4, 8, 12, 16, 20, 24, 32, 48. **Corners** grow with size: 6 key caps and chips, 8 to 10 small buttons and inputs, 12 buttons and choices, 14 large buttons and menus, 20 cards and tiles, 28 to 32 phone sheets and chat, full for badges and the play button.

**Elevation.** Soft neutral shadows plus a 1px hairline. xs buttons and inputs, sm cards at rest, md raised cards and menus, lg sheets and dialogs. Shadows show height, never colour.

**Motion.** 100ms hovers and colour, 150ms press and anything leaving, 200ms state changes and expanding, 300ms sheets and page moves. Ease-out `cubic-bezier(.16,1,.3,1)` to enter, ease-in to leave. One spring, kept for learning moments (the lesson key, the play button, Cal). Only position and fade animate, never size. Everything switches off for reduced motion.

**Icons.** One set: Phosphor Icons (`@phosphor-icons/react`), regular weight everywhere, the filled weight only for the selected tab. Screens import from `components/icons.tsx` (the kit's own names), never from the library, so the set changes in one place. Icons are for scanning and acting; none sit next to a label as decoration. Status tags and due dates use the coloured dot, not an icon. Sizes: 16 in text and small buttons, 18 to 24 in navigation. Icons next to a label are hidden from screen readers. College logos we can't use are monograms: two letters, white, on the school's own colour.

## Component rules

- **Buttons.** One primary per screen; everything else steps down (secondary, soft, ghost, link). Labels start with a verb, one to three words, sentence case. Never two primaries side by side, never "OK" or "Submit". Sizes: sm 32px for rows and toolbars, md 40px default, lg 48px for onboarding, end of a set and phone footers. Every button has a 44×44 tap area. Icon-only buttons get a label and a tooltip.
- **Tactile key.** Only for Check answer and Continue in a lesson: ink with a 4px solid edge (5px on lg), sinks in 34ms, springs back in 300ms. Once per lesson screen, never in menus. After checking, the feedback sheet slides up from the bottom in green ("Nice work") or red ("Not quite"), and its button turns green or red to match.
- **Confirming.** Buttons that go somewhere only load. Buttons that change something show their own icon and a past-tense word, then return. Destructive actions always confirm first in a dialog.
- **Forms.** Label above the field. Error shows on leaving the field and clears the moment it is fixed. Disabled fields say why they are locked.
- **Checkbox** for picking several things; **Switch** for settings that apply at once; **Segmented switch** for two or three options (Math / Reading and Writing) instead of a tab bar; **Chips** filter a list and show a tick when on; **Badges** only show a status.
- **Progress.** Cyan fills mastery. A set strip keeps each answer's colour (green right, red wrong, pulsing grey for the current one).
- **Answer choices** are a radio group: arrow keys move, the letter tile fills ink when picked, green or red after checking, and a wrong one shakes.
- **Cal.** Small Cal in the Ask Cal button, chat header and feedback sheet. Large animated Cal on the landing page, onboarding and empty states. Never more than one Cal on a screen.

## Layout

- **Desktop:** 248px sidebar on the left (slate 2 background, hairline on its right): logo block on top, grouped links with an uppercase overline per group, a white pill that slides to the current page, small text pinned at the bottom. Content column up to 1080px wide with 56px side padding.
- **Phone (under 768px):** a sticky top bar (white 92% with blur) holding the logo and a Menu button that drops the same navigation as a floating panel. Content padding 18px. Grids fall to one column.
- **Pages:** a header with overline, 48px extra-bold title and one-line lede; sections separated by hairlines with 56px of air (40px on phone).

## Type scale

Use the named sizes, never a pixel value: `text-overline` 11, `text-caption` 12, `text-label` 13, `text-body-sm` 14, `text-body` 15, `text-field` 16 (inputs; phones zoom into anything smaller), `text-lead` 17, `text-title` 20, `text-h3` 22, `text-h2` 24, `text-h1` 32, `text-display` 44. Each carries its line height. On phones, h1 and display step down one size.

## Cal on the move (`components/cal-stage.tsx`)

`const cal = useCalStage(size)` and `<CalStage stage={cal} />`. Then `cal.play("react")` for a random in-place reaction, `cal.jumpTo(cal.offsetOnto(element))` to leap onto any element and `cal.jumpTo({ x: 0, y: 0 })` to come home, `cal.play("rollAcross")`, `cal.play("rollBack")`, `cal.play("cheer")`, `cal.setLoading(true)` for the loader. Play moves on events only; Cal is calm at rest. Reduced motion turns every move into an expression change.

Peeking: `cal.peekOver(card, { point: element })` gets him in behind the card's top edge (a varied free spot, entry and pose; pass `spot`, `entry` or `pose` to fix one) and points at `element`. `cal.leaveTo({ x: 0, y: 0 }, { onLift })` is the way out: hands press, he pushes off and leaps; `onLift` fires at the push-off, so change the page there and he lands as it settles. `CalPeek` wraps a card for the home and sign-in peeks; put `data-cal-point` on the card's task to have him point at it.

Ask Cal: `<AskCal chat={{ messages, typing, onSend }} anchor="left|right" />` rolls Cal across, wipes the label and grows into the chat panel; without `chat` it calls `onOpen` and rolls back. `AskCalButton` is the same component.

## Class merging (important for the app)

The kit's components merge classes with `cn()` from `@/lib/utils`. That helper must use `extendTailwindMerge` with the kit's named text sizes (see `preview/src/lib/utils.ts`). With plain `twMerge`, `text-body` or `text-label` is read as a colour and the real colour beside it is dropped, so button labels go dark on dark buttons.
