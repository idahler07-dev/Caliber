> **Dec 20, 2026: `../PLAN-v3.md` is now the single source for look, layout, motion and copy. It wins over this folder wherever they differ; this folder still defines page features and data.**

# Caliber pixel spec: read this first

You are redesigning Caliber, a web app that helps international high-school students apply to US colleges, with SAT prep as one section. You have no other context, so everything you need is in this folder. Treat every number here as a requirement, not a suggestion. If a value is missing, derive it from the tokens in 01-foundations.md; never invent a new colour, size, radius, shadow or duration.

## Files, in the order to read and build them

| File | What it fixes |
|---|---|
| 01-foundations.md | Palette, type, spacing, grid, breakpoints, radius, borders, shadows, motion, icons, copy rules |
| 02-components.md | Every shared component with exact sizes, padding, colours and every state |
| 03-landing.md | The public landing page, section by section, at 1440 px and 390 px, with the scroll timeline |
| 04-shell-home-onboarding.md | Sidebar, top bar, phone tab bar, command search, Home, first-run onboarding |
| 05-colleges.md | Explore, My list, Compare, college page |
| 06-deadlines-applications-money.md | Deadlines, Applications tracker, Money & aid |
| 07-sat.md | SAT overview, question bank, Focus player, practice tests list, Bluebook mock shell, review, progress, vocab, official scores, free SAT score check |
| 08-essays-cal.md | Essays library, essay builder, essay editor with feedback, Cal chat |
| 09-account-auth-tools-public.md | Profile, settings, plan, data, parent access, sign-in, the four free tools, SAT prep page, legal pages, payment and parent pages, 404, error |
| ../image-prompts.md | Every illustration, icon tile and mascot pose to generate |

## Stack (do not change)
Next.js 15.5 App Router, React 19.1, Tailwind CSS 4 (tokens in `src/app/tokens.css` via `@theme inline`), shadcn/radix primitives, Motion (`motion/react`) for animation, Geist and Geist Mono fonts, Prisma + Postgres, deployed on Vercel. Replace tokens and component styles; keep routes, data and server logic.

## Owner rules that override everything
1. Global product, English only. Never mention a country, city or time zone as a default. Times show in the user's own browser time zone.
2. Quiet, premium, Apple/Stripe/Linear level. No neon, no glow, no gradients on text, no AI-blue or purple, no glassmorphism, no emoji, no childish game styling (no chunky 3D answer buttons, no confetti, no XP).
3. One brand colour per screen does one job. Everything else is ink on paper.
4. No strikethrough anywhere. Done = muted text + small check.
5. No disclaimers in the UI ("Beta", "Sample figures", "not on yet", "Basic mode", "for illustration only"). Unfinished features are hidden, not labelled. One legal line lives in the footer.
6. Every number a student reads is big, tabular and labelled once. No icon sits next to a number.
7. Laptop (1440) and phone (390) are designed equally; neither is a squeezed copy of the other.
8. Fonts: Geist for everything, Geist Mono only for code-like values (IDs, keyboard keys). The serif is allowed only inside SAT reading passages (Bluebook parity).

## Palette decision
Decided by the owner on Dec 20, 2026 (final): keep only the colours (warm stone, ink, the logo orange #EA580C), the existing vector icons, the current logo and the round orange Cal. Everything else (spacing, layout, structure, lists, copy, motion) is redone by this spec. No new art, mascot, logo, palette or icon metaphors. Copy is short: few words, no disclaimers, no extra warnings. Ivy and the gauge-shaped Cal were tried and dropped. Every component uses tokens only.

## How to work
1. Replace `tokens.css` with 01-foundations.md exactly. Delete every unused token. Target: no more than 40 colour tokens, 5 radii, 6 shadows.
2. Build 02-components.md as a `/design` route that shows every component in every state, at 1440 and 390. Get it right before touching pages.
3. Build the pages in file order. After each page, screenshot it at 1440x900 and 390x844 and check it against the acceptance list at the end of its section.
4. Never ship a page that shows placeholder copy, lorem ipsum, a "coming soon" label or a disabled feature.

## Global acceptance (every page, both widths)
- [ ] Only tokens from 01-foundations.md are used (grep for `#`, `rgb(`, `text-[`, `rounded-[` in components: zero hits outside tokens.css).
- [ ] One primary button per screen at most.
- [ ] Brand colour appears in at most one role per screen (primary action OR active state OR one chart series, never all).
- [ ] No text under 12 px. No body text under 15 px on phone.
- [ ] Every interactive element: hit area at least 40x40 on desktop and 44x44 on phone; visible focus ring; hover, pressed and disabled states as specified.
- [ ] Every list, table and chart has an empty state, a loading state (only after 300 ms) and an error state, as specified in 02-components.md.
- [ ] Lighthouse accessibility 100; text contrast at least 4.5:1, large text and icons at least 3:1.
- [ ] `prefers-reduced-motion: reduce` turns every transform off (see motion rules).
- [ ] No horizontal scroll at 360 px.
