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

---

# Round 2 plan: Daler's phone review (Dec 14, 13:08)

Daler checked the preview on his phone and sent 7 screenshots. Same order: plan, design, review, polish rounds.

## What the screenshots show

| Problem | Where |
|---|---|
| Two different Cals: small flat ones and a big glossy one; "Cal reacts" shows no visible reaction | Brand, Cal reacts |
| Tags look pastel and washed out; Reach, Overdue, Due tomorrow and Due today are the same red | Status and progress |
| Progress rings look like broken arcs: the fill starts at the bottom and the track is almost invisible | Rings and bars |
| Stat cards feel loose; "1420–1540" breaks over two lines; "Possibly affordable" wraps beside its tag | Data |
| College "logos" are only initials in circles | Data |
| Toggle feels stiff: the switch thumb slides on a CSS curve while also stretching | Choices |
| Long list rows are cut off ("Ask Ms. Karimova…") | Data |
| Sign-in wording sounds unfinished ("Use another way", a preview tip inside the card) | Sign-in |
| Code entry: heavy red borders, no success or checking state | Sign-in, Forms |
| Preview tabs cut "Home" off on a phone | Preview bar |

## How top products handle the same things

- **Colour (Linear, Stripe, Vercel Geist, GitHub Primer, Duolingo):** the interface stays mostly neutral; colour comes in small, saturated doses: a solid dot, an icon, one filled badge for the one state that needs attention. Large pale fills everywhere read as washed out. So: **more vibrant, in smaller doses**. Tints get a firmer border and darker text; categories (Reach, Match, Safety) become neutral pills with a solid coloured dot, so they never look like warnings; only "overdue" is a solid red badge.
- **Mascot (Duolingo, Headspace):** one drawing everywhere, at every size, with the same light and the same eyes; reactions are big enough to see (a hop and smiling eyes, a wobble and drooping eyes).
- **Stats (Stripe dashboard, Linear insights):** one card holding a grid of figures split by hairlines; label small and grey, figure large, one line of context; nothing wraps.
- **Logos (Common App, Niche, College Board BigFuture):** the college's own logo in a square tile with a hairline; a monogram tile when there is none.
- **Toggles (iOS, Radix Themes, Linear):** a spring on the thumb's position, nothing else moving.
- **Sign-in (Linear, Vercel, Notion, Google's own branding rules):** "Continue with Google" exactly, a divider, email on the same screen, then "Check your inbox" with the address shown, an "Open Gmail" shortcut for Gmail addresses, a resend timer, and one line of legal text.

## What changes

1. **Cal:** one drawing at every size, using the hero's light (gradient, rim, highlight, ground shadow on large sizes). `CalHero` becomes the same component, large and floating. Reactions: right answer = spring hop + smiling eyes + small sparkle; wrong answer = side wobble + drooping eyes. They stay until the next answer so they can be seen.
2. **Tags:** `Badge` gets firmer tints (border step 6, text step 11 or darker) and an optional dot; `CategoryTag` becomes a neutral pill with a coloured dot; `DeadlinePill` uses neutral, amber, red tint, and solid red for overdue.
3. **Rings:** the fill starts at the top tip of the C and runs round like writing the letter; track slate 4; fill a half-step deeper cyan (`--cal-strong`, 3.3:1 on the track).
4. **Stats:** new `StatGroup`: one card, 2×2 on phone and 4 across on desktop, hairline dividers, figures that never wrap; fit shows its bar and tag on their own line.
5. **Logos:** `CollegeLogo` becomes a rounded square tile that shows the official logo with its source, or a clean monogram. Where logos come from is still Daler's call (PLAN 13); see the PR.
6. **Motion:** Switch thumb on a Motion spring; Chip tick grows with a spring without pushing the text; one shared spring for Segmented, tabs, nav pill and toggles.
7. **Sign-in and code:** rewritten copy; code slots with a calm error (red outline, light red fill, shake once), a checking state, and a success state.
8. **Lists and preview:** rows wrap to two lines instead of cutting; shorter preview tabs.

Tools stay the same: shadcn/ui on Radix, Tailwind v4, Motion, Lucide, Sonner, input-otp.

## Round 2 log

- **Design:** done as planned above, plus Daler's later notes on Cal: livelier (breathing, random blinks, glances, pointer follow) and correct turning (eyes ride a sphere: they foreshorten and close up on the far side, the head tips a few degrees, the light stays fixed; eye shine brightens a little toward the light and each eye sits in a faint shadow, all kept small).
- **Review:** rendered Cal at 12 poses to an image (resvg) and looked at them. Found: eyes too small next to the logo and hero, gaze too far (eyes reached the rim), smile read as eyebrows, a glint sat on the right eye. Rendered the rings: they now read as a C being written.
- **Polish:** eyes 20% larger and a little wider apart; gaze range cut to about 29° sideways and 19° up or down; smile rounder; glints moved off the eyes. Type-check, build, contrast (28 of 28) and axe (0 on every page) all clean.
- **Still not checked in a real browser:** layout of the HTML parts (tags, stat group, sign-in) and the motion itself. Daler's next look on his phone is the check.

---

# Round 3: Cal quality, category colours, email wording (Dec 14, 13:24)

Daler: round 2's Cal looked low quality, the eyes floated, the shine went flat white; Reach, Match and Safety still looked odd; the email wording should be concise, formal and professional.

**Plan.** Use the original glossy Cal (`brand/cal-hero.svg`) as the quality bar and rebuild from its own artwork rather than redraw it. Diagnosis of round 2: the redraw dropped the original's blurred highlight, the two crescent rim lights and the soft specular, and drew a white dot on each eye above the glass, so the eyes sat on top. Fix: draw the original layers exactly, put the eyes under the glass, keep only the gaze geometry from round 2, and check stills against the original before pushing. Category tags: keep the red, orange and green that college tools use, but set them like Linear and GitHub labels (clear tint, darker border, near-black text in the same hue) and add an icon for each. Email copy: follow Stripe and Google ("Email address", "Enter a valid email address.").

**Log.**
- Cal now reuses the original's gradients, bottom shade, crescents, blur and speculars, layer for layer; eyes are the original's round-capped pills under the glass. Gaze uses the original's own look poses, slightly gentler (yaw 0.42 rad, pitch 0.28 rad, head tip 2.5°). Movement is written into SVG attributes, never CSS scaling, so it stays sharp. Breathing on small sizes dropped; CalHero floats 3px like the original.
- Rendered the original and the rebuild side by side at 132px, plus 64, 48, 40, 30 and 24px, 8 poses and 5 moods (`cal-original-vs-new.png`). At 132px they match. First pass of poses tilted the eyes too much and the far eye slid under the rim light; tip and range reduced and re-rendered.
- Category tags: before/after image (`category-tags-before-after.png`). New tokens `--reach-*`, `--match-*`, `--safety-*`; 34 of 34 colour pairs pass AA.
- Email: "Email address", placeholder "name@example.com", errors "Enter your email address." / "Enter a valid email address.", code screen "Enter the 6-digit code sent to …", "Incorrect code. Try again or request a new one.", "Verifying…", "Didn't receive it?".

- **Daler, 13:58:** round 2 colours were better. Category tags back to round 2 (white pill with a coloured dot); round 3 tag tokens removed. Round 3 Cal and wording stay.

# Round 4: Cal attached and calmer (Dec 14, 13:59)

Daler: Cal's eyes still look wrong when he turns, and he moves too much; "properly attach" the eyes. Also improve Cal overall.

**Plan.** Treat the face as one rigid piece fixed to the ball: one transform moves both eyes together round the sphere, foreshortens them by the same angle and tips them a few degrees, so they never slide against each other. Smaller turns (17° sideways, 13° up or down), slower turns, rare small glances, no bobbing. Clearer expressions without new decoration: worried brows for a wrong answer, one half-closed eye for thinking. Natural blinks (fast close, slightly slower open). Compare stills at seven turn angles against round 3 and keep the original as the quality floor.

**Log.**
- Face transform replaces the per-eye math; eyes clipped inside the ball.
- Idle: looks at you most of the time; a small glance every 5 to 9 seconds, back after 1 to 2.5. Blinks every 3 to 7 seconds. CalHero no longer floats.
- Tried a soft pink blush on smiles and hearts: on the cyan glass it read as a grey smudge, so it was dropped.
- Stills: `cal-turns-and-expressions.png` (round 3 above, now below, expressions with the original for reference).

## Round 4b (Daler, 14:01): loader back, moves, one question per page

Plan
- Bring back Cal's loader. It was the original logo loop in `brand/cal-hero.svg` (the eyes slide together, melt into a dot, open into a ring, close into the C and spin), lost in round 2 when the hero became the live Cal. Rebuild it from the same keyframes as a `loading` prop on Cal, and play it backwards when loading ends.
- Moves, only on events, calm at rest: hop (answer lands), cheer (goal done), oops, roll back (going back a page; three quick ones make Cal dizzy), roll across (off one edge, in from the other, then dizzy). Anticipation, squash on push-off and landing, stretch only going up, springy settle. Rolling turns the face only; the glass light stays fixed. Reduced motion: expressions only. Built with Motion `animate` sequences (`components/cal-stage.tsx`).
- Onboarding: one question per page. Pages slide in the direction you move (Back slides the other way), big tap targets, one tap answers and moves on. After the last answer Cal rolls across, turns into the loader on a "Finding colleges" page, then cheers on the recap.

Log
- `cal.tsx`: `loading` (loader from the original keyframes, reverses into the eyes), `roll` (face turn), `react="dizzy"` (spiral eyes turning opposite ways, small wobble), `mood="happy"`.
- `cal-stage.tsx`: `useCalStage(size)` + `CalStage` with a contact shadow that shrinks as Cal leaves the ground.
- Onboarding rewritten; kit has a "Cal's moves" demo with each move and the loader.
- Checked: stills of loader keyframes, roll and dizzy (resvg); types, build, axe (0 failing on all four pages), contrast (28 pairs pass). Motion timing still needs a look on a real phone.

## Round 5 (Daler, 15:27 and 15:30): varied moves, page jumps, smooth dizzy, real eye turns, sizing

Plan
- Eyes as points on a real sphere: each eye has its own angle, so the eye nearer the edge narrows and the one nearer the middle widens a touch; looking up or down flattens both and moves them along the curve; a combined turn leans them like meridians. Face stays one piece.
- Head turn moderate: 24° side, 17° up and down (round 4 was 17° and 13°).
- No more "hop for everything": ten in-place reactions (hop, nod, wiggle, spin, lean, peek, bounce, look around, shimmy, stretch) picked at random, never the same twice in a row.
- Jumps are trips across the page: leap, skip, drop (hop to the edge, gravity fall, two bounces) and flip, all on true parabolas, with anticipation, stretch in flight, landing squash.
- Roll into dizzy as one motion: the face turns by exactly the distance rolled, Cal overshoots home and rocks to a stop, and the dizziness starts during the rocking. The calm eyes close like a blink and spirals grow out of them; the head circles and slows; no blinks while dizzy.
- Sizing: one named type scale in tokens (overline 11, caption 12, label 13, body-sm 14, body 15, field 16, lead 17, title 20, h3 22, h2 24, h1 32, display 44), inputs 16px and 44px tall on phones.
- Transitions: screens cross-fade with a small rise (out 140 ms, in 300 ms); onboarding pages slide the way you go and their parts rise in one after another.

Log
- `cal.tsx`: per-eye sphere projection, `turn` and `dizzy` inputs, wider turn, blink-then-grow eye swap.
- `cal-stage.tsx`: reactions, journeys, rolling tied to distance, dizzy spell, `offsetOnto(element)` to land on any element.
- Onboarding: Cal reacts after answers 1 and 3 in place (random), and after answers 2 and 4 leaps down onto the picked answer and back up once the next page is in. Last answer: roll across into dizzy, loader, cheer.
- Review: a real browser was not allowed here, so I sampled every move in jsdom at 10 to 20 frames a second and drew the frames (strips and onion skins). Fixes from that: leap and flip arcs were too flat, drop slid instead of falling, the dizzy eyes looked muddy when cross-faded, blinks interrupted the spirals, the far eye got too thin at the edge (turn limit lowered), the nod was too small.

## Round 6 (Daler, 16:42): planned moves, eyes part of the body, clearer expressions, C loader

### Choreography map (no random moves)
Every move answers an event, goes somewhere for a reason, and the kind of jump follows from the distance and direction.

| Event | Move | Where | Why |
|---|---|---|---|
| A page appears | looks at the question, then down at the answers | in place | reads along with the student |
| Student points at or focuses an answer, or types | eyes follow it | in place | he is paying attention |
| Name submitted | content nod, happy eyes | in place | "nice to meet you" |
| Grade picked | small nod at the pick | in place | a plain fact, no fuss |
| Country picked | jumps onto the picked country, looks at it, rides back up with the next page | onto the answer | the country changes which aid he can show, so he goes to it |
| SAT "Yes" | wow peek | in place | impressed |
| SAT "It's booked" | nod | in place | noted |
| SAT "Not yet" | soft lean toward the student, content face | in place | reassuring, no pressure |
| Major picked | jumps onto the pick, then rolls off toward where the results come from | onto the answer, then off screen | the last answer starts the search |
| Results loading | the C loader | home | busy |
| Recap | drops down next to "Show my colleges" and looks at it | beside the main button | points at the next step |
| Back | rolls back (the way the page moves); three quick backs make him dizzy | in place | the page goes back, so does he |
| Skip | thinking face | in place | thinking about the missing answer |
| No input for 8 s | looks at the answers, then at you | in place | a gentle nudge |
| No input for 20 s | one idle move (stretch or look around), once | in place | only after real quiet |

Jump kind by geometry: far below → drop (hop to the edge, fall, bounce); near → skip; above or far sideways → leap; flip only for celebrations.

### Eyes and expressions
- Eyes take the ball's shading: one shading layer over the face, darker toward the rim and lit from the top-left like the ball, so an eye near the edge darkens with the body instead of floating on top. Slightly smaller turn limits and a softer squash near the edge.
- Expressions beyond two pills: lids (content, sleepy), squints, happy arcs, giggle eyes, wink, soft blush that stays warm on cyan. The wiggle gets the giggle face.

### C loader
- Anticipation before the eyes slide, easing per stage, a short ring "breath", spins that speed up and settle, and a springy return to the eyes.

Round 6 log
- `cal.tsx`: each eye's ink colour comes from its place on the ball (lit top-left, darker toward the rim); turn limits 22° and 15°, softer squash near the edge; new faces content, giggle, wink; lids for focused and thinking; oops has small eyes and a sweat drop; warm coral blush (opaque core, soft edge) on happy, giggle, wink, love; arcs and closed eyes no longer blink. Loader: anticipation, staged easing, a swell at full spin speed, spring finish, and it no longer flashes the face for a frame when loading ends.
- `cal-stage.tsx`: `lookAt(element)` gaze; jump kind chosen from the distance; per-move faces (wiggle giggles, lean winks, nod and stretch are content).
- Onboarding follows the choreography map: each question has its own beat; Cal reads each new page, follows the answer you point at or the field you type in, goes onto the country and major you pick, rolls off to search, and drops onto "Show my colleges" on the recap. Idle only after 8 s and 20 s of quiet.
- Review: sampled every move and the loader frame by frame; fixed a one-frame flash at the end of loading, blinks on closed eyes, a mask-based shading that rendered ghost eyes (replaced by per-eye ink colour).

## Round 7 (Daler, 17:00 and 17:01; he is away, so these are my calls)

1. **Blush:** a glass ball can't blush like skin, and a flat pink patch reads as a sticker. I try one version that is lit and shaded like the ball (soft, wide, fading toward the rim); if it still reads as a sprite in the stills, I drop it and let the eye shapes carry the warmth.
2. **Loader:** the spinning C is a rigid shape turning, which looks like a generic spinner. New direction: the eyes melt into one dot that rises to the top of the face and grows into an arc that stretches and shrinks as it travels round the inside of the ball (the motion pattern of Material's indeterminate progress, the most tested loader on the web), then shrinks back to the dot and splits into the eyes. Same ink, same thickness as the logo's C, so the brand stays.
3. **Expressions:** eye size is part of the expression now. Surprise and excitement get bigger eyes, sadness droops, focus narrows; new faces excited and sad. Eyes also squint in anticipation of a jump and squash on landing.
4. **Jumps:** follow-through. Cal leans into the direction of travel in the air, the face looks where he is going, the eyes squash and the face dips on landing, then springs back; deeper crouch before take-off.
5. **Onboarding beats with meaning instead of plain nods:** name gets a small bow and a happy pop ("nice to meet you"); grade 12 or gap year gets a determined face and a ready crouch (time matters), grades 9 to 11 a light happy bounce (plenty of time); SAT booked gets a focused nod; the rest stay as mapped in round 6.
6. **Sign-in gets Cal:** he watches the email field and follows the text as you type; an invalid address gets a worried look; while you type the code he turns away and closes his eyes (privacy); a wrong code gets oops; success gets a cheer.
7. **Buttons:** one radius per size (10, 12, 14), a lit top edge and soft depth on the primary, crisper secondary, clearer ghost hover, the same pressed feel everywhere, icon sizes per size.
8. **Overall look:** spacing and sizing pass on the sign-in, onboarding and home screens with the type scale from round 5.
9. **Onboarding look (17:04):** a two-part layout on laptop (Cal and the question on the left, answers on the right) so the page feels designed rather than a centred form; a slimmer step header with a numbered step; answer cards with a leading letter key and a clearer selected state; a soft tinted backdrop behind Cal.
10. **Home look (17:04):** a clearer hierarchy: a greeting with Cal, one "next step" hero card, then setup progress, deadlines and colleges as even cards with one heading style; fewer borders, more spacing.

Round 7 log
- Blush tried once more, lit and blurred; on cyan glass any pink at partial strength turns grey, so it is gone. Warmth comes from eye shapes.
- Loader rebuilt: melt to a dot, the dot rises with a small overshoot, grows into an arc that stretches and shrinks as it travels round (real dash lengths, so every browser draws one arc), then shrinks and glides straight back to the middle and splits into the eyes.
- Expressions: eye size and squash are inputs now; new excited and sad; wow is bigger.
- Jumps: crouch with a squint and a beat, lean and wide eyes in flight, landing squash with the face dipping and the eyes squashing, spring back.
- New moves: bow, ready, excited (a quick three-bounce burst).
- Sign-in: Cal perches on the card's top edge; reads along as you type the email, worried on a bad address, turns away with closed eyes while you type the code, thinks while it checks, oops on a wrong code, cheers on success.
- Buttons: radius 10/12/14, lit primary with a soft drop that deepens on hover, crisper secondary, ghost labels medium weight, one press for all (down 1px, 98.5%).
- Onboarding: two columns on laptop (Cal and question left, answers right), segmented step header, step pill, larger heading, lettered answer cards (press A to E), soft glow behind Cal, skeleton college cards while searching, name field in a card.
- Home: next-step hero with a cyan glow, Cal looking at the button, essay progress and a second quiet action; an at-a-glance row (list, deadlines, SAT estimate, essays); one heading style; Ask Cal card tinted and with Cal.
- Review: sampled loader, jumps and the new moves frame by frame; fixed two arcs showing at once, a dot size jump, slow closing, a too-long excited move.

## Round 8 (Daler's phone check, 17:18)

- **Labels vanishing on dark buttons:** the class merger read the kit's named text sizes (`text-body`, `text-label`) as colours and dropped `text-white`. Fixed by teaching it the size names; the app's `@/lib/utils` needs the same (README).
- **Eyes wrong after loading:** the left eye's calm shape in the loader had a broken path, so the left eye drew wrong at the start and end of every load. The eye shapes are now generated in code. The face also only takes over once the loader has fully finished, and the loader starts and ends from calm, level eyes.
- **Cal covering content:** new rule, Cal never stands on text, values or buttons. A "go to" move lands in free space beside the thing; with no free room (phones) Cal stays where he is, leans toward it and looks at it.
- **Glows and neon:** removed the round-7 glows, the gradient bar and the lit gradient on buttons; the home page is back to the calmer round-6 version.
- **Painted highlights:** status tags are now white with a firm outline in the status colour and a solid dot, no fill. The college card's stats are no longer boxed: an open grid with a short rule above each fact.
- **Faces matched to their triggers:** looking at a button means open eyes (excited) not closed arcs; a bad email or wrong code gets the worried face, not the sheepish oops; the reassuring lean smiles instead of winking; focused brows are flatter so "ready" reads determined, not angry.
- **Sign-in:** Cal sits inside the card's top corner, level with the logo, clear of the heading and fields; looks at Google when you point at it, nods when you continue, rolls back when you go back, turns away for the code, worries at a wrong code, cheers when you're in.
- Onboarding: the step label is plain text again and the selected answer is a clean outline without a coloured glow.

## Round 9 (Daler, 17:42)

- **Moves across pages are back**, and never over content: after the grade and SAT answers Cal rolls off with the old page and rolls back in with the new one (he lives in his own empty row, so nothing is covered). Picking a country or a major sends him to the answer: beside it on a laptop, or along his own row to its far end on a phone, where he looks down at it.
- **Peeking:** `CalPeek` wraps any card; Cal stands behind its top edge and holds on with two small mitts in his own glass colour, lit like the ball. He rises when the card appears, glances at the card then at you, follows the pointer over the card, ducks and pops up when tapped (giggling), and peeks again after a minute of quiet. Used on the home page's next-step card and the sign-in card.
- **Ask Cal:** Cal is bigger than the button and only his top half shows, as if standing behind it; he rises and looks at the words on hover; pressing rolls him across the button and the chat opens as he arrives.
- **Green:** a clear green (#15803d) instead of the teal-leaning jade; white text 5.0:1.
- **Button motion:** the tick only appears when an answer is actually right (Check answer now shows "Not quite" with a red shake when it isn't). Navigation buttons shoot their arrow ahead before the spinner; Save fills the bookmark; Reset spins; Delete drops the lid.
- **Sign-in:** a plain line icon (no tinted tile), fewer words ("Enter the code we sent to …", "Resend in 0:26", shorter legal line), Cal peeking over the card instead of sitting under the preview's Kit button, which now sits at the bottom left; Cal turns away while you type the code.

## Round 10 (Daler, 17:53): purposeful leaps, a peek pose, better hands, bold faces

- Rolls stay as they were. Small jumps are gone: the default jump is a big leap (or a drop when the target is far below); the "excited" move is now a tall stretch with a shimmy instead of three little hops; "cheer" is one big leap straight up with the face spinning round.
- **Peek pose:** Cal leaps over what is in between and drops in behind the top edge of a card, so only his top shows; his hands land on the edge and he looks down at the card. Popping out takes the hands off and lifts him clear before the next move. In onboarding he leaps into a peek over the answer list when you pick a country (then pops out and leaps home as the next page arrives), and when you pick a major (then pops out and rolls off to search); on the summary he leaps down to peek over it, eyes on "Show my colleges". This covers a little of the space above the card for a moment, which is the one cover we allow.
- **Hands:** a single soft rounded nub each, in Cal's own glass, lit from the top-left, with a faint contact shadow; no fingers, no outlines.
- **Faces:** bold and minimal, no brows, no sweat, no tiny eyes. Worried is a tall eye with a lid slanting down to the outer corner; focused is a flat lid; oops is a wince of two bold bars; sad sits low with heavy lids.

## Round 11 plan (Daler, 18:11 and 18:12)

What was wrong, and the fix for each.

1. **Peek to the next page snapped.** The cards slid away while Cal was still holding the old edge, then he popped and jumped after the new page was in. Fix: one continuous move. His hands press on the edge, he pushes off out of the peek, and the page changes at that push-off, so the old cards leave under him while he is in the air and he lands home as the new page settles. The clip lets go on its own once he is above the edge. Same for the last answer (he pushes off, then rolls off to search) and for Back and Change answers.
2. **Pointing.** When he peeks at something on a card, the hand nearer it lets go of the edge, lifts a little, turns toward it and a short finger slides out of the mitt, with two small pokes, then goes back. Minimal: the same glass mitt plus one capsule finger, no thumb, no outline.
3. **Varied peeks.** Each peek picks, never the same twice in a row:
   - **Spot:** left, centre or right along the edge, only where nothing above the edge would be covered (checked against the text and buttons on the page).
   - **Entry:** leap in from above; dive in behind the card and rise up at the spot like a periscope; or land on the edge further along and roll along it, sinking in at the spot.
   - **Pose:** two hands; one hand with the head tilted; chin on the edge (lower, hands close together under the chin).
   - The home and sign-in peeks (`CalPeek`) also vary their spot, rise (spring, slow rise, quick pop) and head tilt.
4. **Ask Cal.** Cal fills the button's round end, the full height of the button. Pressing: he rolls across the button and the label is wiped away behind him as he goes; at the far end the button grows into the chat panel (one surface morphing from pill to panel, from ink to white) while Cal hops up to his seat in the chat header; the chat content fades in last. Closing reverses it. Escape and a tap outside close it; focus moves into the message box and back to the button.

Tools: Motion (`animate`, motion values, `AnimatePresence`), the existing stage, Lucide for the close icon. Review: frame sampling of each new move, then polish.

Round 11 log
- Peek to the next page is one move now: hands press, push-off, the page changes at the push-off and he lands home as the new page settles (sampled: push-off at 3.45 s, page change one frame later, landing about 0.8 s after). Back, Change answers and the last answer use the same push-off.
- Pointing: the nearer hand lets go, lifts, comes forward a little and a finger slides out; two small pokes, then it goes back. The angle is kept between 40° up and 50° down so it always reads as pointing.
- Varied peeks: spot (only free ones, else a corner), entry (leap, dive and rise, roll along the edge) and pose (two hands, one hand with a tilt, chin on the edge), never the same twice in a row. Sampled each entry; raised the chin pose so the eyes stay clear of the edge. `CalPeek` (home and sign-in) also varies its spot, its rise (spring, slow, pop with a wobble) and tilt, and points at the card's task (`data-cal-point`).
- Ask Cal: Cal fills the round end of the button; he rolls across and wipes the label; the button grows into the chat (ink to white early, so no grey in between) while Cal hops into his header seat; Escape, a tap outside or the close button reverse it and focus goes back to the button. Checked the open and close sequence step by step in a test page.

## Round 12 plan (Daler, 18:35, two phone screenshots)

What I took from the screenshots, and how good products handle the same thing.

**Seen on the phone**
- Step 5: Cal peeked over the answers and covered the question ("What do you want t…y?"). The rule was "only free spots", but with no free spot it fell back to a corner anyway. He is also big there (84 px).
- The hands read as separate glossy pills with a light rim and a white highlight, not as part of Cal. The pointing hand was a pill with a stick.
- The cut where Cal goes behind the card can slant: the clip sat on the same layer as his tilt, so any lean tilted the cut line too. That is the "abrupt cut" mid move.
- Some moves stack eye growth on top of each other (excited eyes × in-flight eyes) and squash the body hard, so eyes get too big and the body goes out of shape.
- Home: the preview's own switch (Sample / New student / Loading) sits in the page and makes it look unfinished; decorative icons (target, sparkles, clock) are sprinkled about; university logos are single letters.

**How others do it** (Duolingo for a mascot that lives in the UI; Linear, Stripe and Apple's tab bars for restraint)
- A mascot never sits on the question or the answers; it has its own place and gestures from there.
- One icon set, one stroke weight, one size per context; the selected tab uses the filled version of the same icon. Icons only where they help you scan or act, never as decoration next to a label.
- Flat brand marks: one solid colour, no gradient, no glints.
- Monograms for logos we cannot use: same shape, same size, the school's own colour, two letters.

**Plan**
1. **Never cover.** A peek only happens where nothing above the card would be covered; with no free spot Cal stays in his own row and a hand pops out beside him to point at your answer. Onboarding Cal shrinks to 72 px on phones (96 on laptops).
2. **Clean cut.** The clip moves to a layer that never tilts or squashes, so the edge is always exactly the card's straight top edge.
3. **Hands, redrawn.** One flat shape in Cal's mid cyan with a soft lower shade, no outline, no highlight, no rim. Pointing: the same mitt with one rounded finger as a single shape (no seams), proportioned like a cartoon glove (finger about 0.45 of the palm's height, a little longer than the palm is wide). Hands live beside him too, so he can wave and point from anywhere.
4. **Eyes and body in shape.** Eye growth is capped (never more than 1.12× however moves stack) and squash and stretch are gentler.
5. **Home moves, varied.** The peeking Cal on the next-step card does different things: rises at different spots and speeds, waves, points at the task, looks around, ducks and giggles when tapped, re-peeks somewhere else.
6. **Icons.** Phosphor Icons (regular weight, filled when selected) across the kit: rounded ends that match Plus Jakarta and Cal. Decorative icons removed.
7. **Logos.** Flat Caliber mark (solid cyan, no gradient, no glints); university monograms in each school's colour.
8. **Layout.** Home on a phone: a real header (greeting and date), the preview switch moved into the preview's floating bar, the next step as the one hero, deadlines as clean rows with monograms and a plain due label, a tab bar with filled selected icons. Onboarding: the question left aligned under the step bar, answers right under it, Cal in his own row.
9. Review in rounds: sample every move frame by frame, then fix and sample again.

Round 12 log
- Never cover: a peek needs a free spot above the card; without one (most phones) Cal points from his own row with a hand beside him. The step 5 cover from the screenshot can't happen any more.
- Clean cut: the clip is on a still layer (no tilt, squash or roll), so the edge is always straight; the pale "bounced light" rim under the ball is switched off while he is behind a card (that rim was the white outline).
- Hands: flat mitts, no outline or highlight; pointing closes into a rounded fist with one finger and a small thumb, held near level (25° up to 32° down) so it never dangles. Sampled up close at rest, pointing from a peek, pointing from his row and waving; the edge shadow only shows while a hand rests on the edge.
- Eyes and body: eye growth capped at 1.12× whatever stacks, excited and wow eyes smaller, crouch and landing squash gentler; onboarding Cal 72 px on phones, 96 on laptops.
- Home: the peeking Cal does something different each time (wave, look around, point at the task, duck and re-peek elsewhere; on tap a duck and giggle, a face spin or a wave), 25 to 40 s apart.
- Icons: Phosphor, regular, filled when selected; target, sparkles and clock icons removed; tags and due dates use dots.
- Logos: flat Caliber mark and app icon (no gradients, glints or shadows); school monograms in the school's colour.
- Layout: the preview's controls moved out of the page into a thin preview bar at the top (no more Kit button on top of content); home header greets and says what matters; Ask Cal sits in the top bar and grows into the chat from there; deadlines are shorter rows; the tab bar shows the selected tab with a filled icon; onboarding questions are left aligned.

## Round 13 (Daler, 18:53)

- **One Cal on home:** the peeking Cal on the next-step card is gone; Cal on home is the one in Ask Cal.
- **Onboarding, one planned move per step, each a different kind:** name, a bow; grade, a peek over the answers pointing at yours (from his own row when there is no free room) and a push-off home as the page changes; country, a roll off with the page and back in with the next; SAT, a big leap over to the answer you chose, a bounce on its top edge at the empty right end, and a leap home (only where that landing covers nothing; otherwise he points from his row); major, a roll off with the page that comes back in and turns straight into the loader, then the summary. The summary keeps its peek and point at "Show my colleges".
- **Step bar:** one segment per question, and the current question's segment fills fully (question 2 of 5 shows two full segments); the half-filled segment is gone. Segments fill with a short ease instead of a spring that overshot.
- Follow-up (18:57): Cal is centred again on onboarding pages (the question centred with him on phones, left on laptops). Country's roll now comes back in dizzy, rocking to a stop. On phones, where there is no room above the answers, the grade peek goes over the chosen answer itself, at its empty right end, so the peek happens on phones too.
- Follow-up (18:58 and 18:59), speed and leaps: the next page now comes about 0.2 s after an answer (0.55 s for the leap, at the moment he lands), and Cal's move runs alongside the page change instead of in front of it; you can answer again while he is still moving. Grade: a nod as the page changes, then a quick peek over the new answers. SAT: a clearly visible big leap down to the answer you chose (on its top edge at the empty right end, or partly over the card's own right end when the edge above isn't free), varied every time: a high arc, a spinning flip or a long flat dive, landing either stuck or with one bounce, then a leap home. The loader before the summary is shorter (1.8 s).
- Follow-up (19:02): timing set between the two: the next question comes about 0.45 s after an answer (0.65 s for the leap, just after he lands). The SAT leap is now never skipped: it takes over from any move still running (on a fast answer the country roll and dizziness were still going, so the leap was refused, which is why it never showed on the phone), and every variant is a tall arc. "Big leap" button added under Cal's moves in the kit.
- Follow-up (19:04): after the SAT leap the page now waits for Cal: he lands on your answer, holds a beat (0.38 s), and the page changes only as he pushes off for home, so he is never left sitting on the next page's answers. The other steps keep about 0.45 s.
- Follow-up (19:23): the pointing hand is a plain one-finger point now (the thumb is gone). Before the summary the loader starts as soon as Cal rolls back in: no 1.3 s hold and a quick settle instead of the long rock.
- Follow-up (19:25): no pointing hand on the summary any more (he looks at "Show my colleges" from his row when there's no free room). Cal now sits on the top layer (above the sticky header and every card; dialogs and sheets moved above him), so a leap is never cut off by a white layer, and the top of every leap is kept on screen.

## Logo polish plan (Daler, 19:37)

How strong marks and lockups are built (Stripe, Linear, Duolingo, Notion, Airbnb's guidelines): one flat colour per part; the symbol and the word share a stroke weight so neither looks bolder; the symbol sits on the wordmark's baseline and reaches its ascender line (optical, a touch over, because round shapes look smaller); the gap between them is a fixed share of the symbol (about a third); letter spacing tightened for display sizes; small sizes get their own cut (fewer details, bigger eyes) rather than a shrunk copy; and the files are generated from one source so the app, the icons and the PNGs never drift.

What I'll check and change:
1. **Wordmark:** compare the current Outfit ExtraBold with Outfit Bold and Plus Jakarta Sans (our UI font) in ExtraBold and Bold, at a few letter spacings; pick by weight match with the C, the "r" ending (the current slanted cut reads odd) and legibility at 24 px.
2. **Mark:** check the C's opening, its weight against the letters, and the eyes' size and spacing; no glints.
3. **Lockup:** mark height from the wordmark's baseline to its ascender line (plus a small optical overshoot), gap about a third of the mark, coral i-dot kept as the one accent and sized to the letter's own dot.
4. **Small cuts:** favicon (16, 32), top bar (24 px high), app icon; each checked at real size.
5. **One source:** a script that writes every file in `design/brand/` (SVG and PNG) from `caliber-brand.ts`.
6. Review at real sizes, fix, review again.

Logo log
- Compared four wordmarks (Outfit 800 and 700, Plus Jakarta Sans 800 and 700, each at 0 and -3% spacing). Picked Plus Jakarta Sans ExtraBold at -2.5%: it is the app's own font, its weight sits right next to the heavy C, and its r ends cleanly (Outfit's slanted r cut read odd).
- The first lockup (ascender at 1/1.1 of the mark) made the word overpower the C; settled on an ascender of 0.74 of the mark with the word's x-height band centred on the C, at a gap of 0.3 of the mark.
- Jakarta's own i-dot is square; the logo uses a round coral dot of the stem's width, which echoes Cal.
- Tried redrawing the C as an even ring at four weights; the original C (a heavier back and a counter shifted toward the opening, like a head turned toward the word) reads better, so it stays, flat.
- `design/brand/make-brand.mjs` now writes every brand file (logo, dark logo, marks, app icon, favicons, PWA and Apple icons, maskable icon with the 80% safe zone, email logo, social image) from `caliber-brand.ts`, and can rebuild the wordmark paths.

## Wordmark directions plan (Daler, Dec 15, 02:22: "Go all")

Five directions on top of the polished wordmark (Plus Jakarta Sans ExtraBold, round coral i-dot, the C kept). Explorations only: the shipped logo files stay as they are until Daler picks.

How others carry a mascot or an idea into a wordmark without breaking it: a single, small move in one letter (Duolingo's owl only in the mark, Amazon's smile under the word, Google Photos' pinwheel, Nest's leaf). Rules I'll hold to: one idea per direction; the wordmark still reads at 16 px; anything detailed (eyes, ticks) only appears from a size where it is visible, and drops out below; motion only on first load, once, and never with reduced motion.

1. **The dot is Cal:** the coral dot gets two ink eyes from 40 px up; on screen it blinks now and then and glances toward the pointer.
2. **The dot drops in:** on first load the dot falls onto the i, squashes, bounces once and settles (about 0.7 s), like Cal's leaps. Shown alone and combined with 1.
3. **Measuring marks:** fine ruler ticks under the word (a long tick under each letter, short ones between), in the C's cyan, from 32 px up.
4. **Rising letters:** each letter sits a little higher than the last (about 4% of the x-height by the r), like a score going up.
5. **Custom cuts:** letter ends softened to match the C's round ends, and the l and i joined at the foot into one shape.

Shown in the kit's Brand section: each direction at 16, 24, 32 and 56 px, on light and dark, with the C, next to the current logo.

Wordmark directions log
- Built all five as live variants in the kit's Brand section (`preview/src/logo-explore.tsx`, from per-letter paths in `brand/wordmark-letters.ts`), each at 16, 24, 32 and 56 px and on dark, with the C. Shipped files untouched.
- Round 1 review: Cal's eyes in the dot were too small to read and the bigger dot ran into the i's stem; the rise (10% of the x-height) was invisible; the softened corners made the letters heavier; the l–i link read as a u.
- Round 2: the Cal dot is 1.5× the plain dot, sits closer to the stem and stays inside the logo's height, with bigger eyes (shown from 40 px); the rise is 18% of the x-height; corner softening halved; the l–i link is a low foot.
- Recommendation: 1 + 2 together on screen (Cal drops onto his i, then blinks and watches), with the plain coral dot in the files and at small sizes, where it is the same logo. 3 works as a calmer variant for print and reports. 4 reads like a printing error at small sizes, and 5 costs legibility for little gain.

## Wordmark polish plan: ruler + Cal dot (Daler, Dec 15, 02:35: "Polish it here")

Daler picked the ruler ticks plus Cal as the i-dot. Rising letters and custom cuts are dropped.

What good logos do that we borrow:
- **One mark under the word** (Amazon's smile, Nike's swoosh under early wordmarks): the ruler sits under the word like that, quiet, in one colour, never competing with the C.
- **Responsive logo sizes** (Joe Harrison's responsive logos; Stripe, Apple and Google ship separate small and large cuts): one design, three cuts by size, so detail appears only where it can be seen.
- **Optical sizing in type** (SF Pro Text vs Display, Inter's opsz): small sizes get fewer, thicker details, large sizes get finer ones.

The cuts (by rendered logo height):
1. **Small, under 28 px** (footer, favicons, app icon, small files): the C and the plain word with the round coral dot. No ticks, no eyes, no motion.
2. **Medium, 28 to 43 px** (app header, sign-in): ruler with fewer, wider ticks; plain coral dot that drops in once.
3. **Large, 44 px and up** (landing hero, emails, social image, big files): finer ruler. (Cal on the dot was tried and dropped in round 5: two faces in one logo.)

Ruler rules:
- Starts under the c's left edge and ends under the r's right edge; ticks evenly spaced, every 5th one longer, so the long ones fall at both ends.
- Hangs from a hairline 0.15 of the x-height below the baseline; short ticks about 1/3 and long ones about 2/3 of the space left, and the whole ruler stays inside the logo's height.
- Brand cyan at reduced strength (about 55% on light, 65% on dark), so the word stays the first thing you read.
- Lines are drawn about 1 px on screen at every size (thicker in logo units when small), never thicker than the letter strokes, and with flat ends.

Cal dot rules:
- 1.4× the plain dot, centred on the i's stem, with the gap to the stem kept and its top kept inside the logo box.
- Two upright ink eyes, flat (no shine), a little above the centre and leaning toward the word, like Cal's eyes on the C.
- Motion (Motion library): falls onto the i, squashes, one small bounce, settles (about 0.7 s), once per visit; a blink every 4 to 8 s, paused when the tab is hidden. Reduced motion: still, no drop, no blinks.

Files: `caliber-brand.ts` builds the logo for a given height, so the React logo and `make-brand.mjs` draw the same thing. logo.svg and logo-dark.svg become the large cut; new logo-small.svg and logo-small-dark.svg keep the plain cut; email logo and social image use the large cut; favicons and app icons stay as they are.

Checks: render every cut at 16, 24, 28, 32, 40, 44, 48, 64 and 96 px on light and dark at 1× and 2×, look at each, and fix over several rounds; type-check and build the kit; show before and after at real sizes in the kit's Brand section.

Wordmark polish log
- Round 1: 21 and 31 ticks with short ticks a third of the space read as a dotted underline at 28 to 32 px, and as busy at 44 px.
- Round 2: medium cut down to 11 ticks with longer short ticks (half the space): now reads as a scale. Ticks still blurred across two pixels at 1×.
- Round 3: large cut down to 21 ticks (calmer at 44 px, still a ruler at 96 px); ticks drawn crisp below 64 px; no hairline along the top (it read as a link underline).
- Round 4: ticks a touch heavier on very big logos; Cal's eyes in the dot a little bigger (0.21 × 0.37 of the dot) so they read at 44 px. The Cal dot is 1.29× the plain dot, its top level with the top of the C, 2.35 units above the stem.
- Built: `caliber-brand.ts` (logoCut, logoDot, rulerInner, logoInner with a height), `components/logo.tsx` (CaliberLogo measures itself or takes `height`; the dot is a Motion element: drop once per visit via sessionStorage, blink every 4 to 8 s while the tab is visible, nothing with reduced motion), `make-brand.mjs` (logo.svg and logo-dark.svg are the large cut; logo-small.svg and logo-small-dark.svg the plain cut; email logo and social image use the large cut; favicons and app icons unchanged).
- Checked: the React logo rendered on the server matches the files; jsdom: only the first large-enough logo drops, it settles in place, eyes only on the large cut, nothing moves with reduced motion. Not watched in a real browser here.
- Round 5 (Daler, 02:48: two sets of eyes, in the C and on the dot, is too much): the dot is the plain coral dot at every size again, no eyes, no blink; it still drops in once per visit on the medium and large cuts. Cal's face stays only in the C.
- Round 6, ruler: ticks now spaced from the i outward, so a long tick sits right under the i and its dot, like the reading on a scale; on the large cut the spacing (11.5 units) is about the i's stem width (11.7), so the ruler follows the letters' rhythm. It runs from under the c to under the r's stem. Long ticks now end level with the bottom of the C, so the ruler and the C share a bottom line; short ticks 40% (large) and 50% (medium) of that. A touch heavier on hero sizes (1.3 units from 96 px), and a bit stronger on dark (75%).
- Round 7 (Daler, 02:52: one C with eyes, one motion; "decide all yourself"): the dot no longer drops; it is still at every size. The one motion is Cal's eyes opening in the C, once per visit (sessionStorage), on the medium and large cuts: shut (a soft line, 15% height; 8% looked like a stray dash and vanished at 28 px) for 0.32 s, open to 106% in 0.16 s, settle in 0.14 s; then a 0.2 s blink every 5 to 9 s while the tab is visible. Reduced motion: eyes simply open. Only the C has a face; the wordmark's c and the files carry none.
- Round 8 (Daler, 02:56: "plain caliber word, no extra C, eyes in the c of caliber, appearing out of nowhere"): the separate C mark is gone. The logo is the word; Cal's two eyes sit in the counter of its lowercase c (upright ovals a little above centre, leaning toward the opening, like Cal's eyes in his big C). Tried the c in cyan: it split the word into "c" + "aliber", so the c stays in the word's colour (ink, white on dark) and the eyes do the work.
- Sizes: one box (80 high) for every cut, so the x-height sits in the middle and the logo doesn't jump in size between cuts. Small (under 28 px) is the plain word, no eyes (they'd be under a pixel). Medium shows the eyes 15% bigger so they read at 28 to 43 px.
- Motion: on first load the eyes appear out of nothing, each scaling from zero to 114% in 0.17 s and settling in 0.13 s, the second 70 ms after the first; then a 0.2 s blink every 5 to 9 s while the tab is visible. Once per visit (sessionStorage). Reduced motion: eyes simply there. The dot and ruler never move.
- Mark, app icon and favicon: the c with eyes on its own (ink c on light; white c with ink eyes on the cyan tile). Eyes grown 1.3× on the app icon and 1.45× on the favicon, spread about the counter's middle, so they read at 16 px. Social image logo enlarged to 88 px since the word alone is narrower.
- Round 9 (Daler, 03:16: "use the logo C with the eyes instead of the c in the word"): Cal's own blue C, eyes and all, is now the word's first letter in place of the plain c. Scaled to 1.08× the c's height (stands on the baseline, rises a little above the x-height, stroke close to the letters' weight); right end 1.5 units left of where the c ended, so the second colour has room before the a. Tried 1.0× too: it matched but Cal's face got lost. Eyes from 28 px (15% bigger on the medium cut), popping in once per visit as before. Small cut: the blue C without eyes. Mark, app icon and favicon are back to Cal's C on its own.

## Grown-up logo plan (Daler, Dec 15, 08:21 his time, with a 1609SAT screenshot: "ours looks bold, more childish… logo is weird too")

What the reference does: 1609SAT's logo is the name alone in a regular-weight sans with a small "SAT" beside it, ink on white, about the size of the nav links' cap height times 1.5. No mascot, no colour, no decoration; the calm comes from light weight, generous space and one accent (their blue button). Linear, Stripe, Notion and Brilliant work the same way: a medium or semibold wordmark, normal spacing, at most one small mark, and the mascot or illustration lives inside the product, not in the logo.

Plan:
1. The logo becomes the word "caliber" in Plus Jakarta Sans SemiBold (600; was ExtraBold 800), lowercase, letter spacing -2%, ink. No eyes, no ruler, no motion in the logo.
2. One accent: the i-dot in brand cyan (round), the only colour in the logo. Coral leaves the logo.
3. Cal stays as the mascot in the product and as the app icon and favicon (his C on the cyan tile), so the brand still has its character where it helps.
4. Size: the logo's box is the word itself (ascender to baseline), and headers use it at 20 px tall (x-height about 14 px), close to the reference.
5. Compare three versions in a real header like the reference (word only with cyan dot; Cal's small C beside the word; medium weight all ink), pick one, polish over rounds, regenerate all files, show before and after.

Grown-up logo log
- Round 1: compared in a real header (nav links, dark button): A word only in SemiBold with a cyan dot; B Cal's small C beside the word; C Medium weight, all ink; and the current logo. B brings back two C's, which Daler ruled out at 02:52; C reads thin next to the button; the current one reads busy and loud. Picked A.
- Round 2: built A from one source: the logo box is now the word itself (ascender to the round letters' overshoot), so the header size is 20 px (h-5). Callers in the kit and screens moved to h-5/h-6. Coral, eyes, ruler, cuts and the logo motion removed from the brand code. logo-small files dropped (same as logo now). Email logo 160 px wide. Social image headline moved from ExtraBold to SemiBold to match.
- Kept: Cal's C on the cyan tile for the app icon, favicon and mark (CaliberMark), and Cal the tutor in the product.
- Round 3 (Daler, 08:28 his time: "main logo with eyes… C is too bold and weird looking, it doesn't fit in. Improve it overall"): Cal's eyes come back, but the C is no longer Cal's heavy mascot C: it's the word's own SemiBold c, in cyan, with two eyes in its counter (placed like Cal's eyes in the old C, the second near the opening). So the C has the same weight, height and spacing as the letters and fits in. The i-dot goes back to the word's colour, so the cyan c is the one accent. Eyes read as two dots down to 14 px at 1×, so they show at every size.
- Motion: the eyes pop in once per visit (scale from zero to 112%, settle, second eye 70 ms later), then blink every 6 to 10 s while the tab is visible; still with reduced motion.
- App icon, favicon and mark: the same c with eyes (white on the cyan tile; cyan on its own), replacing Cal's heavy C there too. Cal the tutor in the product is unchanged.

---

# Calm restyle plan (Dec 15): from bold and playful to calm and grown-up

Daler, Dec 15, with a screenshot of 1609SAT: ours looks too bold and childish. The logo is redone in its own thread; this plan covers everything else in the kit and the preview screens.

## 1. What we studied

Live sites can't be opened from this session, so the study uses Daler's 1609SAT screenshot, the 1609plus app screenshots in `research/references/2026-12-14` (17-32), and the published design systems of Linear, Stripe, Vercel (Geist) and Notion.

| Source | What makes it read as grown-up |
|---|---|
| **1609SAT** (marketing) | Inter-like sans at 400-500, never heavy; near-black text; light grey page (#f5f6fa) with white cards and 1px borders; small buttons (28-36px) with 6-8px corners; one blue for the main action; product shown as calm mini-UIs |
| **1609plus** (app) | Medium-weight 22-24px page titles, 13-14px everything else, overline labels in small caps, empty states as a small icon tile + one line + outline button, no shadows |
| **Linear** | Inter at 13-14px, weights 400-510, hairlines not boxes, colour only for status |
| **Stripe dashboard** | 600 max weight, tabular numbers, 6px radius, quiet shadows only on floating things |
| **Vercel Geist / Notion** | Neutral greys, one accent, radius 6-8, plain dots for status instead of coloured pills |

## 2. What makes ours look childish (measured in the preview)

1. Plus Jakarta Sans at 700-800 with round geometric letters: headings shout.
2. Large rounded corners (12-24px) and chunky 40-48px buttons with a tactile lip and drop shadows.
3. A big near-black "Next step" card on Home: the loudest thing on the screen is a box.
4. Saturated coloured tiles (college initials) and pills with coloured borders on every row.
5. Pure white page: cards have nothing to sit on, so borders and shadows work harder.
6. Cal large and glossy in many places.

## 3. The new rules

- **Type:** Inter Variable (`@fontsource-variable/inter`, the font Linear, Vercel and many product teams use). Body 15px/400. Headings 500-600, never 700+, tracking -0.01 to -0.02em. Scale down one step: H1 28/36, H2 20/28, display 40/48.
- **Shape:** radius 8px on buttons and inputs, 12px on cards, 16px only on dialogs. Buttons 32 / 36 / 44px tall.
- **Depth:** hairline borders, no shadows on cards. Shadows only on things that float (menus, dialogs, toasts).
- **Colour:** keep the Ink palette Daler chose (near-black actions, white surfaces). App pages sit on a light grey (slate 2) with white cards, like 1609. Status as a small dot + text, not coloured outlined pills. College tiles in quiet tints.
- **Motion:** the tactile lesson key keeps a 2px lip, not 4-5px; hover lifts and springs only on learning moments, as before.
- **Cal:** artwork unchanged (Daler's choice); shown smaller and in fewer places so he reads as a guide, not decoration.

## 4. Tools

Inter Variable via Fontsource, Tailwind CSS v4 theme tokens, shadcn/ui on Radix, Phosphor/Lucide icons, Radix Colors slate, Motion. Screens checked in headless Chromium (Playwright) at 1280 and 390 wide.

## 5. Rounds

1. Tokens (font, weights, radii, scale, shadows, page grey).
2. Components (button, inputs, cards, pills, tiles, chat bubbles, page header).
3. Screens (Home, Onboarding, Sign-in) and kit page copy.
4. Review at real sizes, desktop and phone, against the 1609 screenshot; fix; repeat until a round finds nothing new.

## 6. Log
- **Round 1, tokens and components (Dec 15):** Inter Variable (Fontsource) replaces Plus Jakarta Sans; weight tokens capped (bold and extrabold land on 600); H1 28/36, H2 20/28, display 40/48 with slight negative tracking; radius 8 (cards 12, dialogs 16); card shadows removed; buttons flat, 32/36/44 tall; tactile lip 2px; tags with a hairline and a 6px dot; college monograms as light tints; sidebar white beside a grey canvas, sentence-case group labels; Home's Next step a light card.
- **Round 1, review (headless Chromium, 1280 and 390):** chained radius replacements had shrunk cards to 8px and bubbles to 6px: fixed to 12. Onboarding question and sign-in titles still at 600: now 500. Ask Cal button was a heavy dark pill: now a white secondary button sized to the new heights. Play button 56px with a spring: 44px, plain. Spaced capitals left in kit labels and the onboarding step: sentence case.
- **Round 2, polish:** gap between page header and first card too big on phone (56px): 32px. Dotted sign-in background read as playful: plain grey canvas. Active nav pill a shade too dark: slate 3. Kit demo boxes lost their dots.
- **Round 3, check:** merged the wordmark thread's calmer logo; type-check and build clean; screens re-shot. No new findings at 1280 or 390. Before and after added to the top of the kit page.
- **Not changed:** Cal's artwork and moves (Daler's choice); the app's own copies in `src/` (sync once Daler approves this look).
