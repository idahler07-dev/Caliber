# 08 Cal, settings, tools, public pages, landing

## Cal `/cal` (approved: before and after, then OK)

File: `components/cal-chat.tsx`. Keep the page.

**CAL-01 Greeting.** Cal at 112, "What would you like to work on?". After the first message, Cal shrinks away; replies carry a 28px Cal only at the start of a group.
**CAL-02 Suggestions.** Four rows, 56 high. Remove the up arrows; `ArrowUp` is only for Send. The questions come from the student's own state: no list yet, "Which colleges fit me?".
**CAL-03 Message box.** Grows from 56 to 200 high, radius 20. Send: 44 circle, graphite, off until there's text. While answering it becomes Stop, a square.
**CAL-04 Coming from a page.** A chip above the box: "Amherst College" with `Close`.
**CAL-05 Answers.** 15/24, measure 640, lists allowed, colleges shown as rows with an add button. Under each: Copy and "Try again", icons 16 in 40 targets.
**CAL-06 New chat.** Quiet button at the top right with `Plus`.
**CAL-07 Limit.** At the last free message: "1 message left today". At zero, the box shows "Back tomorrow" and "See plans".

## Settings `/settings` (#120)

Aside is not used. Left column 220 with the four pages as rows, right column 640. Phone: tabs with equal padding; today the targets run from 28 to 86px wide.

**SET-01 General.** Name, email (read only), time zone (search select), "Use my device's time zone" as a switch instead of a 24px link. Each saves on its own (SYS-30). Remove the grey Save bar.
**SET-02 Billing.** Current plan in one row: "Free", "20 questions a day, 8 colleges". Then two cards 310 wide: Plus with `flag` bold corner, and the pass. Each: name, the same price as the landing page, four short lines with `Check`, one button. Now: "Join the waitlist" turns into "You're on the list". Both cards use the same button words. "Ask a parent to pay" is a row below with "Copy link".
**SET-03 Parent access.** `voices` quiet corner in the top box: "Share your progress", "They see colleges, steps and dates. Never essays or budget." Fields Name and Email, button "Create link". Links as rows: name, "Active until Mar 22", "Copy", `More` with "Turn off".
**SET-04 Your data.** `shield` quiet corner: "Download my data", button "Download". At the end, separate, "Delete account": one line, button in `danger` that opens the dialog where you type your email. The email field isn't on the page.
**SET-05 Sign out** as a row at the bottom on phone.

## Parent page `/parent/[token]`

**Seen:** plain text lists with "reach" in lowercase, no logo, no header.

**PAR-01** Header with the Caliber logo. "Dana's college plan", "Read only, until Mar 22, 2027".
**PAR-02** Three boxes: Next dates (rows with date blocks), Applications (logo, name, bar, "3 of 8 done"), Colleges (three groups with SYS-21). Phone first; most parents open it there.
**PAR-03** Foot: "Questions? Ask Dana." No sign-up push.
**PAR-04** Expired link: `voices` open, "This link has ended", "Ask Dana for a new one."

## Pay page `/pay/[token]`

**PAY-01** Header with the logo. One box 480 wide with what's included in three lines. While paid plans are closed: "Not open yet" and no disabled button. Don't change price or payment code.

## Sign in `/sign-in` and `/login`

**SIGN-01** Two halves on laptop. Left 480: logo, "Welcome back" or "Start free", email field, "Continue with email", Google if it's on. Right: `surface-2` panel with `campus` bold at 420px, cropped by the bottom and right edges. Phone: form only.
**SIGN-02** Code step: six boxes 48×56, paste works, moves on by itself, "Send again in 30s", "Use another email".
**SIGN-03** Terms line in `small`, links 44 high on phone. "Sign in as demo student" only shows when demo mode is on.
**SIGN-04** Errors under the field: "That code didn't work. Check it or send a new one."

## Free tools `/tools/*`, `/free-sat-test` (#121)

**Seen:** the input and the answer are in separate cards, the icon floats above the title, buttons differ per tool.

**Idea: one instrument.** Input on the left, answer on the right, one box.

**TOOL-01 Shared layout.** `tools/tool-page.tsx`. Title in 40/48, one line. One box 1040, radius 20, white: left half inputs, right half `surface-2` with the answer and the tool's big icon (bold, corner). Phone: inputs, then answer. The answer changes as you type.
**TOOL-02 After the answer.** One main button that carries the result into sign-up ("Save my GPA"), and one secondary. Then three colleges as rows (EXP-06), 56 high; today those links are 18px high. Then the other tools as four small tiles with quiet icons.
**TOOL-03 GPA.** `scales`. Scale select, grade field. Answer: "3.9" in 64px, "on the US 4.0 scale", the beam level.
**TOOL-04 English.** `voices`. Segmented IELTS, TOEFL, Duolingo, score field. Answer: the two other scores as equal rows. "Accepted at 41 of our colleges" if the data supports it.
**TOOL-05 Rounds.** `rounds`. College rows: search, round, `Close`. "Restrictive" gets an `Info` with one sentence, and a 20px checkbox. Answer: "These rounds work together" with a green check, or the exact clash in one sentence. "Add a college" secondary.
**TOOL-06 Essay.** `dial`. Text field 300 high, three selects in one row, "Load sample" as a quiet button, 40 high. Answer: needle at the score, then the parts as rows with bars, open by default. Before text: the dial at rest, "Paste a draft to see your score".
**TOOL-07 SAT check.** `answers`. "10 questions, 12 minutes", three short lines, main button. Runs in the practice player. Result: score range, two sections, "Save my result".
**TOOL-08 Remove** the disclaimers under each tool. Sources go behind `Info`.

**Art from GPT:** `scales`, `voices`, `rounds`, `dial`, `answers` with movable parts so they react to the answer.

## SAT prep page `/sat-prep`

**PREP-01** Five sections, not ten: head with one real player preview, how practice works, tests, results, closing button. The same score card appears once.
**PREP-02** Preview screens are real screenshots of the finished pages, at readable size, one per section.
**PREP-03** One main button label everywhere: "Take the free SAT check".

## 404, errors, loading, legal

**ERR-01** 404: site header, `signpost` open, "This page isn't here", buttons "Go home" and "Explore colleges".
**ERR-02** App error: `plug` open, "Something went wrong", "Try again".
**ERR-03** Offline: a strip under the top bar, "You're offline. We'll save when you're back."
**ERR-04** Terms and Privacy: measure 640, a table of contents at the left on laptop. Wording stays.

## Admin `/manage` and `/design`

**ADM-01** `/manage` is for staff. Only swap in shared parts. No layout work.
**ADM-02** `/design` shows every shared part and big icon. Not linked for students.

## Public header and footer

**PUB-01 Header.** 64 high, white, hairline after scroll. Logo; Colleges, SAT, How it works, Pricing, Free tools (`ChevronDown`, opens five rows with icons); search icon; "Sign in" quiet; "Start free" graphite. Remove the "Ctrl K" box. Phone: logo, "Start free" 40 high, `Menu`.
**PUB-02 Footer.** Four columns, links 14px and 32 high (44 on phone), trademark line once.

## Landing `/` (approved: before and after, then OK)

File: `components/landing3/*`. Reference: `oneprep-landing/*`, PLAN-v3 sections 3 and 6.

**Seen:** 10,129px long on laptop and 13,015 on phone, 40 text styles, 8 radii, and a different background on nearly every section: navy, mint, blue, orange.

**LAND-01 Length and backgrounds.** Aim for about 7,000px and 8,500px. Backgrounds: `paper`, white, one `surface-2` section, and one `night` section near the end. No navy, mint or blue.
**LAND-02 Type and radii.** Only the `l-*` steps plus SYS-04. Radii from SYS-08.
**LAND-03 Hero.** Headline, one line, "Start free", quiet "Explore colleges". The preview below is a real screen at full size, bleeding off the bottom edge. No gradient behind it.
**LAND-04 Mess to calm section.** Keep the idea and motion. Recolour from tokens; replace the small drawings with big icons (`folder`, `calendar`, `receipt`, `nib`), and drop any that overlap on phone.
**LAND-05 Three areas** (Colleges, Essays, SAT). Tabs as SYS-17, lined up with the left edge of the box below. Each opens one box, 1160×520: text at the left 40%, a real screen at the right. No panel inside a panel. Phone tabs 48 high, screen shown at readable size, cropped rather than shrunk.
**LAND-06 Big icon boxes.** A grid of four boxes, two wide and two narrow: "Know your chances" `dial`, "Know the cost" `receipt`, "Never miss a date" `calendar`, "Practice like the real test" `graph`. White boxes, bold corner icons at 260px, one sentence each. This replaces the mint cost panel and the blue panels, and is where the new icons show best.
**LAND-07 Bluebook preview.** One real test screen. On phone, show one question, not the whole window at tiny size.
**LAND-08 Cal section.** One example chat. Chips wrap instead of being cut off.
**LAND-09 Free tools.** Five tiles with quiet tile icons, 160 high. Delete the separate band that says "4 Free tools".
**LAND-10 Proof numbers.** Show 72% and 88% once at most, and only if they come from real data; otherwise remove them and tell Daler.
**LAND-11 Compare table.** Phone: two columns that fit, one row per point.
**LAND-12 Pricing.** Segmented Monthly, Yearly, 40 high. Three cards of equal height. Keep the prices. Call the one-time plan "Season Pass" and the free limit "20 questions a day". While paid plans are closed, both paid buttons say "Join the waitlist".
**LAND-13 Questions.** Five rows, SYS-25, one open at a time.
**LAND-14 Closing.** `night` box, `flag` in tone night at 320px, side. "Start your plan", button "Start free".
**LAND-15 Motion.** Each section comes in once: 16px up, 400ms, 60ms between parts. One scroll-driven section only (LAND-04). Nothing loops.

**Art from GPT:** the four LAND-06 icons at 260px with their moves, `flag` in night.
