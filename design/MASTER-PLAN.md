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

---

# Numbers plan (Dec 15): which numbers show, and how

Daler, Dec 15: the "9 days" and word count look plain, "2 days" and other counts look random, too much going on; plan which numbers deserve to show before styling them. Built on this morning's design (the calm restyle was reverted at his request).

## Audit of the preview (Home, Onboarding, Sign-in, kit)

| Where | Numbers now | Problem |
|---|---|---|
| Home, Next step | "120 of 250 words · due in 9 days" | Two key facts buried in one grey line |
| Home, Deadlines | date in the row ("Jan 4") and a coloured pill ("2 days left") | Every row says the time twice; three pill colours and lengths look random; the sample dates don't match today (Dec 14: Nov 1 is "9 days left") |
| Home, SAT today | "Estimate 1310–1380", "12 questions · 15 min" | The estimate floats in the header with no scale |
| Home, Profile | 60% ring in the card and 60% bar in the sidebar | Same number twice on one screen |
| Home, new student | "2 of 5" plus a minute count on every row | Five small numbers where one total would do |
| Onboarding | "STEP 1 OF 5" over a 5-part step bar | Says the same thing twice |

Gemini (issue #42, PR #41, Dec 15) audited the live site, not the kit: the real pages still use the older skeleton screens; it asks for Home's summary boxes as one open stat grid, the setup checklist in one card, and one consistent deadline tag everywhere. Nothing in it conflicts with this plan.

## Rules

1. A number shows only if it changes what the student does next. Everything else goes one tap deeper.
2. One number per row, never the same number twice on a screen.
3. Time: within 14 days say "in N days"; further out show the date only. Colour only under 3 days (red) and under 14 (amber). Never date and countdown side by side.
4. Progress is drawn (bar or ring) with the count next to it, not written as "x of y" in a sentence.
5. Each kind of number has one look everywhere: due-date tile, progress bar, score range bar.
6. Colour: red only for "due within 3 days" and wrong answers; everything else neutral ink and grey. No amber or coloured outline pills for ordinary dates.
7. Weight: inside cards, titles and numbers at semibold (600), labels at medium; extra-bold only for the page greeting. The font and the rest of this morning's look stay.
8. Layout (from Gemini's issue #42): fewer boxes, related rows grouped in one card, at most two buttons per block, Cal in one or two key spots only.

## Treatments

- **Next step card:** two clear blocks under the title: Words (big "120", small "/ 250", bar) and Due (big "9", small "days left", the date under it). Button below.
- **Deadlines:** a small calendar tile (month over day) replaces the letter tile; the right side shows only "in 2 days" when within 14 days. Sample dates fixed to match Dec 14.
- **SAT today:** estimate as "1310–1380" on a thin 400–1600 bar; today's set as "12 questions" with "about 15 min" under it.
- **Profile:** ring stays in the card; the sidebar bar goes.
- **New student:** one segmented bar "2 of 5 done · about 10 min left"; no minutes per row.
- **Onboarding:** step bar stays; "Step 1 of 5" stays only for screen readers.

## Tools

Existing kit parts (CRing, MeterBar, Badge, Motion), Phosphor icons, Plus Jakarta Sans tabular figures, Radix Colors for the urgency tones. Checked in headless Chromium at 1280 and 390.

## Log

## Plan update (Dec 15, after "why does it look cheap" and "improve onboarding")

Why it looks cheap, concretely: Cal is rendered as shiny glass (sharp white glint, rim glow, floor shadow) at large sizes; five accent colours (cyan, coral, amber, red, orange) plus saturated college tiles; extra-bold type on every heading; tinted boxes inside cards and drop shadows; numbers shown a different way on each card.

Changes, all on this morning's design (Plus Jakarta Sans, ink and white, same layouts):
- **Colour:** cyan only for Cal and progress; red only for "due in 3 days or less" and wrong answers; ink and greys for everything else. No amber, no orange, no coloured monogram tiles, no tinted tag backgrounds.
- **Type:** page greeting stays bold; card titles and numbers semibold; labels medium. No spaced capitals except the one date line.
- **Cal:** same shape, colour and moves. Satin finish instead of glass: softer gradient, no sharp glint, no rim glow, lighter floor shadow. A little smaller on onboarding (92 to 76 px). On Home he only lives in the Ask Cal button.
- **Fewer boxes:** one dark card per screen (Next step); other rows sit straight in their card, no tinted inner boxes; shadows only on the dark card and floating things.
- **Onboarding (from Daler's 1609 screens):** grade as a row of tiles with one line under it ("You'd apply in fall 2027"); country with real flag icons; SAT answers with a small icon and one line each; if "Yes", a tap-a-bar score picker like 1609's goal step; summary page as a simple timeline from today to applying, with the four answers as small chips. Progress bar at the top as now. Cal's tuned timing and the leap after the SAT question stay.

# Built (Dec 15, claude-a): the plan update and numbers plan, in the kit

Rated 8 of 10 and approved; built in `design/` only (the app is untouched until this is merged). Three changes of my own on top of the plan:

1. **Cal's finish:** satin is the default (two cyan tones, one soft highlight, no glint, no rim glow, lighter floor shadow). Flat (drawn, one cyan with a darker crescent, no shine) and the old glass stay as finishes: `setCalFinish()`, the `finish` prop, the switch in the kit's Cal section, or `?finish=flat` on the preview. Picking one is a one-word change.
2. **Due dates:** red for 3 days or less, plain grey otherwise. No amber anywhere (the plan's numbers rules still mentioned amber under 14 days; the plan update wins).
3. **Flags:** real flag pictures (`country-flag-icons`, MIT) in place of emoji, because emoji flags don't draw on Windows.

What changed:
- **Colour:** amber and orange gone from badges, the offline banner and the kit page; college monograms always grey; Reach, Match and Safety show a small 3-step chance mark in ink instead of coloured dots.
- **Type:** numbers and card titles semibold, labels medium, greeting bold; no spaced capitals except the date line over the greeting.
- **Boxes:** cards keep the hairline and lose their shadow; only the dark Next step card and floating things have shadows; SAT today loses its tinted inner box.
- **Home numbers:** the preview's today is Monday, Dec 14, and every countdown matches its date. Deadlines use a calendar tile (month over day) and show only "in N days" within 14 days, nothing further out. Next step: Words "120 / 250" with a bar; Due "9 days left" with the date under it. SAT today: "12 questions" with the topic and "about 15 min" under it, the estimate on a 400 to 1600 bar.
- **Onboarding (from the 1609 screens):** Cal is smaller (76px, 64px on phones). Grade is a row of five tiles with one line under it that says when you'd apply ("You'd apply in fall 2027"). Country has flags. SAT answers have an icon and one line each. "Yes" adds a score step: a tap-a-bar picker (800 to 1600, steps of 50; a slider to screen readers, arrow keys and Page Up/Down) that shares the SAT segment of the progress bar. The summary shows the answers as chips and a timeline from today to starting college. Cal's timing, the leap after the SAT question and the peek over the summary are unchanged.

From Gemini's audit (issue #42), taken here: rows inside one card instead of many small cards, no boxes inside boxes, one deadline look. The rest of #42 (wiring the kit into the app pages, the landing page's two buttons and three live sections) comes in the app pass after this merges.

## Dec 15, later (claude-a, on Daler's notes)
- Onboarding plans every answer: country searches every country (flags load on demand) with five quick picks led by a time-zone guess; grade adds "In college" (transfer); SAT adds "I'm not taking it" (test-optional) and asks the month when it's booked; scores go 400 to 1600 in 10s with - and +; a new budget question drives aid; major searches 60 subjects or takes what you type. The timeline follows every answer.
- New kit parts: `SearchPick` (combobox, rows in one card) and `countries` (`Flag`, `searchCountries`).
- Cal's default finish is now **soft**: matte like a vinyl toy, three tones for a real sphere, edge shading, a faint floor bounce on the lower right, a broad sheen, and a small catchlight on open eyes. No glint, no rim glow. Satin, flat and glass stay switchable. Cal is bigger on onboarding (120 laptop, 92 phone).

## Dec 15, Home cues (claude-a, on Daler's notes)
Daler: Home on phone should be more organised and appealing, with "proper visual cues, but modern and minimalistic", and a better score estimate card.
- Every card opens with `CardTitle`: a small grey icon tile, the title, an optional action. The icon is the card's only decoration.
- Next step (dark card): icon tile, "Next step" and a "Brown · RD" chip; the due date sits on one line with a calendar icon ("Wed, Dec 23"); the button fills the width on phone.
- Deadlines: the date tile turns pale red in the last 3 days, every row ends in a chevron.
- SAT today: topic chips and minutes under the count; a 7-day practice row (cyan ticks, today ringed). The play button is 48px on phone.
- Score estimate is its own card (`ScoreEstimate`, redone the same day on Daler's note: "not overcrowded, proper appealing visual, not random lines"): one half-ring gauge (`ScoreGauge`) on 400-1600, filled in a cyan gradient with a soft glow up to the middle of the estimate, a white knob there, the goal as a small ink dot; the score (1345) big inside the ring with the range under it; one row of two chips ("+40 since Dec 1", "Goal 1450 · 105 to go"); the two sections side by side with no bars. No ticks or grid lines.
- Profile strength: ring, "3 of 5 parts done", and the top fix as a row with its minutes.
- Phone tabs: the current tab sits on a soft pill that slides between tabs.
- Green only for a rise (`Change`); a dip stays grey, never red.

## Dec 15, premium palette and score card (claude-a, on Daler's notes)
Daler: "Don't make glowing neons ... change colour palette, ours doesn't look premium, too AI neon blue", "Think of a better SAT score card", "More premium colours". Reference: 1609's What's new page.
- Neutrals move from cool slate to warm sand (Radix sand): sidebar #FAF9F7, tiles #F2F1EE, borders #E5E3DF.
- Ink moves from navy #0B1B2B to a warm near-black #1C1B18 (text, main button, the dark card, shadows).
- The one accent is Caliber blue #2B4A7A, deep and quiet, for progress (rings, bars, practice ticks) and Cal-only bits. No cyan in the UI, no glow anywhere.
- Cal and the logo keep their cyan for now (brand artwork); toning them is Daler's call.
- Score estimate is a typographic card like a coach's read, not a chart: "Likely by your March test", the range 1310–1380 as the headline with a quiet verdict pill ("Ambitious for 1450"), "↑ 40 since Dec 1", the two sections side by side with their own change, then "Where you stand" and "What it takes" in one sentence each. The gauge is gone.

### Dec 15 pm, visual score card and iris accent

Daler: "too much text, make it visual and easy to read", colour "not generic", learn from top sites beyond 1609 (OnePrep, Linear).

- Score card: range as the headline, change as a small green pill, one smooth trend line (Dec 1 to today) with the goal as a dashed line, then Reading and Writing and Math, each with a thin 200-800 bar. The two paragraphs are gone.
- Colour, after Linear: neutrals move from warm sand to Radix mauve (grey with a faint violet cast), ink #211f26, and the one accent becomes iris #5b5bd6 (bars #5151cd, text #4f4bc0). Flat, no glow. This replaces the denim #2b4a7a and the sand notes above.

### Dec 15 pm, Graphite with Tangerine (Daler's picks)

Daler set aside blue and purple as overused and picked from drawn options: Graphite for the whole kit, Tangerine for Cal and the logo.

- Neutrals: plain greys (#fafaf9 to #d0d0cd), ink #171717. Progress, rings, the score line and bars are graphite (--cal-strong is ink).
- Tangerine: --cal #ee6a0e (3.1:1, for dots and small marks), Cal's body and the logo in #ff7a1a tones, --cal-text #a84300 on --cal-bg #fff1e6. Tangerine is only for Cal, the logo and Ask Cal.
- The streak flame moves to ink so tangerine stays Cal's. Green stays for gains, red for urgent.
- This replaces the iris and mauve notes above.
- Logo (Dec 15, Daler: "change whole logos too"): every logo file is tangerine now. The C, the app icon and the i-dot are tangerine, the wordmark and eyes are ink #171717. design/brand/ rebuilt with make-brand.mjs; public/brand/ (the app's files) rebuilt from src/lib/caliber-brand.ts; the app's own Cal in src/components/ui/cal.tsx is tangerine too. The social image moved to graphite greys.

### Dec 15 pm, macOS window dots (Daler: "apple macbook three dot colors… exact colors")

- Status dots use Apple's exact window colours: --bad-dot #FF5F57 (urgent, 3 days or less, late), --warn-dot #FEBC2E (due in 4 to 14 days), --ok-dot #28C840 (done). Dots only, never text: text keeps the darker ok, bad and warn tones for contrast.
- DueIn now shows a yellow dot for 4 to 14 days and a red one for 3 or less. Practice days in WeekDots are green.
- WindowDots: the three dots with their exact rims (#E0443E, #DEA123, #1AAB29), only on surfaces that are real windows. First use: the Ask Cal panel header on laptop (hidden on phone). Decorative; the panel keeps its close button.

### Dec 15 pm, MacBook colours on answers, kept calm

- Daler kept Tangerine for Cal and the logo, and asked for the MacBook colours on every fitting button.
- New tokens: `--ok-fill #28c840`, `--bad-fill #ff5f57`, `--warn-fill #febc2e` (exact, for small marks only), each with Apple's own edge as a hairline edge (`#1aab29`, `#e0443e`, `#dea123`) and a dark Apple-style glyph colour for labels (`--ok-ink #003a0c`, `--bad-ink #4d0000`, `--warn-ink #5c3b00`). White text never sits on these fills.
- Daler then said the coloured buttons looked like childish Duolingo: "Make it modern, minimal, futuristic." So, test-like, after Bluebook: answer rows stay white with the letter in an outlined circle; after checking, the right row gets a thin green outline and "Correct answer", a wrong pick a thin red outline and "Your answer", each with a small round `ResultMark` in the exact macOS colour (check or cross in Apple's glyph colour). No coloured fills, no shake. "Check answer" keeps its ink colour and shows the same mark with "Correct" or "Not quite". The green and red tactile variants are gone.
- The darker text and border shades (`--ok`, `--bad`, `--destructive`) moved to the same Apple hues so text still passes AA. Contrast check: 35 pairs.

### Dec 15 pm, Quiet style (Daler picked direction 1)
- One font, Geist (Geist Mono for code and keys). The wordmark stays as drawn paths.
- No pills or sticker tags: Badge and the Reach/Match/Safety tag are a small dot or 3-bar mark with plain text.
- Numbers in medium weight, labels in grey regular; bold weights stepped down one level across the kit.
- College card: 44px monogram, name at 20px, 2 by 2 stats on hairlines, one green-dot line for full need, underline tabs, hairline fact rows.
- Underline tabs with a thin ink line; the focus ring shows for keyboard only, never on a tap.
- Sign-in card and choice tiles keep only a hairline: no drop shadow, no lift on hover. Onboarding recap is plain text, not chips.
- College page in the preview (#college, and the Colleges link on Home): back link, college header, four numbers, full-need line, tabs with hairline facts, your SAT on the middle-50% band in Fit, a plain deadlines column on laptop that stacks under the card on phone. Page kickers are sentence case, not spaced capitals.
- College page, fewer words (Daler: "crowded"): one meta line, four numbers with no sub lines (full need sits under cost as one green-dot note), three tabs (Fit, Applying, Money) of three or four short rows, one "Sample figures" line, deadlines as date tiles.
- College page, middle ground (Daler: "removed too much, too much empty space"): no tabs; everything on one page as short sections (Admissions, Cost and aid, Academics, Students), each a compact label-over-value grid, 2 across on phone and 3 on laptop. Your fit (SAT band, GPA, major) and Deadlines sit in a side column on laptop, and in the flow on phone. Tighter spacing.
- College page as a bento of visual tiles (Daler: "Apple, Stripe, Spotify level visuals, small engaging details, not lines of text, no generic icons or emoji"): Your fit (C-ring plus your SAT dot sliding onto the range), What families pay (net cost large, split bar of aid vs you pay, 2 small figures), Admit rate (100 dots, 17 filled), Deadlines (month track with dots), Class size (1 to 6 dots), Popular majors (bars), Students (share bar). Bars and dots ease in once on scroll; static with reduced motion. 3 across on laptop, 2 on tablet, 1 on phone.
- Round 2 of the bento (Daler: "show 1 in something, not out of 100; fill charts to their true percentage; better tests and essays part"): admit rate as "1 in 6" with six tall shapes, one filled. Every bar fills to its real share: majors as one 100% bar split by major plus other, international 12%, aid 81%. Deadlines track fills to a Today marker, dates grouped in two columns (passed vs days left), nothing cut off. New tile "What they ask for": 4 cells (tests, essays, interview, fee), each with a small drawing made for it (bubble sheet, two pages, dashed talk shapes, ticket), not stock icons. Tiles use 16px padding on phone.
- Round 3 (Daler: "more readable at a glance; the icons look sloppy"): drawn marks removed. "What they ask for" uses one cue only: a filled dot means required, a ring means optional, with a small legend. Admit rate shows six small dots, one filled, not heavy pills. Deadlines read as rows: date, what, and "Passed" or "In 18 days"; passed rows are struck through. Tile titles darker, captions 13px.
- Home dashboard in the same style (Daler: "clean up main dashboard, same principles"): a bento like the college page. Next step is the one dark tile (title, words written as a true-scale bar, days left, Open essay). Score estimate tile (number, trend line, section bars; the change is plain green text, no pill). Deadlines as rows: date, what and college, "In N days" with a red dot when 3 days or fewer. SAT today: 12 questions and the last 7 days as seven bars. Profile strength: ring, 3 of 5 parts, and the top fix as one line. No icon boxes or stock icons; the lede line is gone.
- Charts and icons round (Daler: "not a font change; better visuals, proper bar charts, the best ways to show data"; "icons too, just not an emoji look, use them moderately"): Geist and the Quiet look stay. One shared column chart: bars rise from a baseline to their true value, the bar that matters in ink, the rest light grey, values only where they help, an optional dashed goal line. Used for practice scores with the goal (Home), minutes per day this week (Home), admitted students' SAT with your bin dark (college fit), net price by family income (cost), and admit rate by year (admit). One thin Phosphor line icon beside each tile title, in grey, nowhere else.

## Dec 15, logos and illustrations (Daler: "wherever needs proper logo or illustration add")

Plan: audit every page for a spot where a real logo or a picture says more than an icon, keep it to one per spot, and keep the Quiet look (greys, hairlines, one accent for Cal).
- **Illustrations, not cartoons.** Empty, error and not-found states take a spot illustration in place of the icon tile: GitLab's Pajamas set (`@gitlab/svgs`, MIT), a maintained design system's line drawings on a round grey tile, no people. Every colour in it is a token, so `design/illustrations/build.mjs` maps them to our greys exactly; no tangerine (that stays Cal's). 96 px on a page, 72 px inside a Home tile. Twelve chosen to mean the thing: search (not found, no matches), saved tags (college list), calendar (deadlines), chart (score estimate), test sheets, pie (costs), pick-to-compare, path with a tick (nothing to review), book (vocab), lock (daily limit), private lock (admin), retry alert (errors). List in `design/illustrations/README.md`.
- **Organisation logos, small and sourced.** College Board (official questions, score import), Bluebook (practice switch), CSS Profile (aid rows that require it), TOEFL, IELTS and Duolingo English Test (English converter choices and results, profile English proof). Official files from each site, 64 px PNGs, sources in `public/brand/orgs/SOURCES.md`, a "not affiliated" line wherever they show. Wide lockups get an optical size so all read alike at 14 to 18 px.
- **Left to other threads:** college logos (1,520 colleges) and Common App, Coalition, UC and ApplyTexas logos (essay pages). Landing and onboarding keep Cal as their picture.
- Review: rendered the illustrations as a sheet in the kit's greys and mocked the empty states, Home tile, English test choices and official tile at real sizes; round 2 evened out the logo sizes (Duolingo English Test up, IELTS down).
