# Caliber master plan

Version 2, December 14, 2026. Incorporates Daler's Plan v2 product, architecture, and cost decisions (issue #9) plus `claude-a`'s review notes on top of Version 1. Daler decides every merge. Items marked **Needs Daler** are open choices; everything else is a proposal ready to build from.

How to read this: sections 1 and 2 say what Caliber is and what we learned from other sites. Sections 3 to 10 describe every page and the free/paid split. Sections 11 to 14b cover design, words, assets, data, and the trimmed tech stack. Section 15 sets the build order, team working rules, and explicit after-launch / post-MVP scope. Sections 16 and 17 track open decisions and decisions made.

---

## 1. What Caliber is

**One line:** Caliber helps international students get into US colleges, with SAT prep built in.

**Promise on the landing page (unified tagline):** "Get into the right US college." (replaces the earlier "From first SAT to acceptance letter.").

**Who it is for**
- Main user: a student aged 14 to 18 anywhere outside the US (global, English only, auto-detects the browser's IANA time zone via `Intl.DateTimeFormat().resolvedOptions().timeZone` with `"UTC"` DB fallback and zero single-country defaults) who wants a US university. Often the first in the family to apply there, often without a school counselor who knows the US system. Designed equally for laptop (essays, research, full tests) and phone (quick checks, practice).
- Second user: the parent who pays (including via Parent-Pay link) and views read-only progress over a revokable, expiring signed link, without ever seeing essays or budget (enforced at the DB query layer).
- Later: schools and tutors with groups of students (after launch).
- Not allowed: anyone under 13 — enforced with a hard 13+ age gate (`ageConfirmedAt`) during onboarding.

**Trademark clearance note:** Clear the **Caliber** name and mark against `calibertutors.com` and related US/international education marks before commercial launch (**Needs Daler**).

**The problem.** International applicants juggle five things with five tools: SAT prep, an English test, a college list, essays and financial aid. Nobody tells them the order, the dates, or which colleges actually give aid to internationals. Most US tools quietly assume a US citizen.

**What makes Caliber different**
1. **Built for internationals.** Every college shows its aid policy for international students (need-blind or need-aware, meets full need or not, average award), ISFAA & CSS Profile / Common App fee waivers, English test minimums/waivers, and non-Common-App platforms.
2. **The SAT and admissions talk to each other.** Official Bluebook scores and Caliber SAT estimates dynamically update college fit (score-to-list impact). The colleges on the list set the target score. Application deadlines set the SAT date and study plan.
3. **Honest numbers.** Every fact shows its source. Missing facts say "Not verified" instead of guessing. Fit is never presented as a chance of admission.
4. **Calm design.** Numbers and progress are the reward. No confetti, no streak pressure, no fake urgency.
5. **Cal.** One small tutor who helps in context and never writes essays for the student.

---

## 2. What we learned from the reference sites

Daler sent 32 screenshots (in `research/references/`). They are phone screenshots of desktop layouts, so many pages look squeezed: tables cut off, sidebars taking a third of the screen, big empty space above upsell cards, awkward text wrapping. **Those are screenshot problems, not designs to copy.** This section records the ideas worth taking and the ones to avoid.

### 2.1 1609plus (closest competitor: admissions for internationals)

Caliber takes:
- **Profile first.** My Profile (Overview, Academics, Extracurriculars, Honors & Awards) feeds every other tool. Limits shown against Common App: "Add Activity (0/10 Common App limit)", "Your awards 0/5".
- **College list with reasons.** "Suggested for you" rows: logo, name, Reach/Match/Safety tag, Affordability Risk badge, one plain sentence on why, "+ Add". A Reach / Match / Safety counter strip with a small bar under each.
- **College card facts.** Admit rate, cost per year, fit %, SAT middle 50%, aid ("Meets full need" in green), tags (Affordable · Major offered · Test-optional), then "Details & fit" and "Apply".
- **College page.** Four headline numbers (fit, admission rate, SAT middle 50%, cost per year with "Before aid · Need + Merit"), then tabs: Fit, Applying, Academics, Costs & aid, Admitted students.
- **"How the fit is built."** Fit split into weighted parts with plain explanations, and the note that fit is not an admission probability. The most trustworthy idea in all the references.
- **Sources everywhere.** "Not verified" in grey for missing facts, a "Coverage & source notes" panel per tab, a footer naming the data sources.
- **First-step checklist with time estimates** ("Add your GPA · 3 min").
- **Two essay paths:** build from your own story through guided prompts ("Nothing is written for you"), or improve a draft with feedback in four groups.
- **Applications** as one card per college that brings in its checklist (essays with prompts and limits, letters, transcript, scores, aid documents) with deadlines.
- **Empty states:** icon in a soft tile, one title, one line, one button.

Caliber does differently:
- 1609plus locks most of the menu behind Pro (six "Pro" badges), so the app feels like an ad. Caliber shows the free version of every page and locks only extra depth, inside the page.
- Its upsell pages repeat one template with a big empty gap on top. Caliber's Plus panels sit inline, under the free content.
- Three menu items for one feature (AI Review, My Reviews, Progress Tracker). Caliber merges them into one place.
- Blue buttons everywhere and a theme toggle. Caliber keeps ink buttons, cyan only for progress, light theme only.
- Floating "1/4 Get started" and "Support" pills cover content on phones. Caliber puts setup progress on Home and help in the account menu.

### 2.2 LumiSource (admissions, AP and SAT)

Caliber takes:
- **Landing clarity.** One big centered headline, one line, one button, a strip of colleges, then one card per product, each with a small live preview inside (essay score bars, a question with the right answer ticked, a score trend).
- **Soft tinted panels** per product section on the landing page.
- **College Tracker as a table:** College, Deadline (with "42 days ago" in red when passed), Type (REA pill), Status dropdown, Essays (bar + 0/5). "+ Add college" as the last row.
- **Essays grouped by platform and college:** "Your platforms" (Common App) then "Your colleges" with each college's supplements, word counts and status pills.
- **Roadmap preview:** five numbered steps with ticks and an overall progress bar.
- **Page header:** breadcrumb, title, one-line description, hairline, content.

Caliber avoids:
- Fear-driven pricing ("You only get one shot", red countdown banner, "red flags silently killing your chances").
- $49 a month for essay checks. Caliber's price uses regional PPP tiers so it works for students outside the US.
- Claims nobody can check ("admitted to every top 10", "400k+ users").

### 2.3 Collegize (admissions, playful)

Caliber takes:
- **A mascot that does work:** Tassel greets the student by name and offers actions. Cal plays this role.
- **"Your list" preview** with deadlines and round codes (Nov 1 EA) on the landing page.
- **A short story scroll** explaining the problem ("So most students spend their hours like this"), used once.
- **A founder note** ("Hi, I'm Jason, co-founder"). **Needs Daler**: a note from Daler or none.

Caliber avoids: the notebook-paper background and handwritten font (they fight the clean kit), the giant "$12,000" shock number, long scroll with repeated blocks.

### 2.4 Lessons across all three
1. Every serious competitor is profile-first: enter grades, scores, activities and awards once; every tool reads them.
2. The college list is the heart of the product. It needs reasons, sources and aid data, not only rankings.
3. Applications and essays are organized per college, with each college's real requirements pulled in.
4. Locked features still show a realistic preview of what you get.
5. All use a 0-100 profile score. Caliber has one too, but explains every point and never ranks students against each other.
6. Phone layouts in all three are afterthoughts. Caliber designs every page for both laptop and phone, each with its own proper layout.

---

## 3. Information architecture

### 3.1 Sections

| Section | Pages | Free |
|---|---|---|
| Home | Today, next step, Stage 2 setup checklist, roadmap, deadlines | Yes |
| Profile | Overview, Academics, Tests (incl. Bluebook import & English expiry), Activities, Honors, Preferences | Yes |
| Colleges | Explore, My list (with ED/EA/REA/ED2 conflict checker), College page, Compare | Yes (list up to 8) |
| Applications | All applications (Common App, UC, Coalition, Direct), one application, Deadlines | Yes |
| Essays | All essays, Editor, Build, Feedback | Partly |
| Money | Aid overview (ISFAA, fee waivers, anonymized outcomes), Cost calculator, Scholarships | Yes |
| SAT | Overview, Practice, Tests, Review (with error-cause tags), Progress, Question bank | Partly |
| Cal | Chat (counselor and tutor) | Limited |
| Account | Settings, Plan and billing, Parent access | Yes |

### 3.2 Navigation

**Desktop (1024px and wider):** the 248px sidebar from the design kit.
- Top: logo, then search (Ctrl/⌘ K searches colleges, essays, pages and questions).
- Home on its own; group **Apply**: Colleges, Applications, Essays, Money; group **Prepare**: SAT, Profile; then **Cal**.
- Colleges, Applications, Essays and SAT expand to show their pages when active.
- Bottom: setup progress ("Profile 60%"), then the account row (avatar, name, plan) opening Settings, Plan, Parent access, Help, Sign out.
- Content column up to 1080px; tables and compare up to 1280px.

**Phone (under 768px):**
- Top bar (56px): logo, page title on inner pages, Ask Cal / quick action, avatar.
- Bottom tabs (5): Home, Colleges, Apply (applications and essays), SAT, Cal (all tap targets `>= 44x44`).
- Profile, Money and Account open from the avatar menu.
- Inner pages show a back arrow in place of the logo.

**Tablet (768 to 1023px):** the sidebar shrinks to a 64px icon rail; content uses the full width.

### 3.3 Web addresses
Fixes the `/sat` public/app collision by keeping public SAT marketing at `/sat-prep` and the signed-in SAT app workspace at `/sat`:
- **Public:** `/`, `/pricing`, `/colleges/explore`, `/colleges/[slug]` (public college SEO pages), `/sat-prep` (public SAT overview), `/free-sat-test`, `/tools/gpa-converter`, `/tools/sat-target` (free public tools in Phase 1), `/parents`, `/about`, `/terms`, `/privacy`, `/sign-in` (with `/login` redirecting to `/sign-in`).
- **Onboarding & Auth:** `/onboarding`, `/api/post-login`, `/parent/[token]` (revokable expiring signed read-only parent progress page).
- **App:** `/home`; `/profile`, `/profile/academics`, `/profile/tests`, `/profile/activities`, `/profile/honors`, `/profile/preferences`; `/colleges/explore`, `/colleges/list`, `/colleges/compare`, `/colleges/[slug]` (adds personal fit + affordability risk when signed in); `/applications`, `/applications/[college]`, `/deadlines`; `/essays`, `/essays/[id]`, `/essays/build`; `/money`; `/sat`, `/sat/practice`, `/sat/practice/[skill]`, `/sat/tests`, `/test/[id]`, `/sat/results/[id]`, `/sat/review`, `/sat/progress`, `/sat/bank`; `/cal`; `/settings`, `/settings/plan`, `/settings/parent`; admin `/manage`; dev-only `/dev/kit` (replaces Storybook).


---

## 4. Public site

### 4.1 Landing page, section by section
1. **Top bar** (sticky, white with blur): logo; links Explore colleges (`/colleges/explore`), SAT prep (`/sat-prep`), Pricing, For parents; "Sign in" (ghost) and "Start free" (primary). Phone: logo, Sign in, menu.
2. **Hero.** Overline "For international students". Headline (44px desktop, 34px phone): "Get into the right US college." One line: "Build your college list, plan every deadline, find aid for international students and raise your SAT, all in one place." Buttons: "Start free" and "Take a free SAT test". Beside it (below on phone): `<CalHero />` (single Cal on screen) next to a clean product card showing "Your list" with three colleges, their Reach/Match/Safety tags and deadlines.
3. **Trust line.** Real numbers only, once we have them. Until then: "College data from College Scorecard and each college's own pages, with sources."
4. **The problem** (short story): "Most international students spend their time like this" with three cards: "Guessing which colleges give aid", "Missing a deadline in another time zone", "Studying for the SAT without a target". Then: "Caliber puts it all in order."
5. **Four product rows**, text and live preview alternating:
   - Find colleges that fit you (preview: college card, fit 84%, "Meets full need").
   - Plan every application (preview: My list table with deadlines and essay progress).
   - Write essays that sound like you (preview: a draft with Cal's comment "Paragraph three says what happened, not what it changed for you").
   - Raise your SAT (preview: score trend and a question with the right answer ticked).
6. **Built for internationals** band: aid policy for internationals, ISFAA & fee waivers, English test minimums & waivers, CSS Profile and deadlines in your time zone.
7. **Meet Cal:** Cal with three example questions.
8. **Pricing teaser:** "Free to start. Plus when you need more."
9. **For parents** line with link.
10. **Questions** (6): Is it free? Do you write my essays? (No.) Where does the college data come from? Is this an official College Board product? (No.) Can my parent see my essays? (No.) Which countries? (All.)
11. **Final call:** "Start with your list. It's free." + button.
12. **Footer:** logo, one line, columns Product, Company, Legal; College Board SAT® trademark disclaimer ("SAT® is a trademark registered by the College Board, which is not affiliated with, and does not endorse, Caliber."); © Caliber.

### 4.2 Pricing page
Two calm cards (Free and Plus), the **6-month Admissions Season Pass** as a third option, a comparison table, FAQ. No countdowns or red banners. Powered by **Paddle** (Merchant of Record, automatic global tax & local currency with no international card surcharge) with **3-tier regional PPP pricing** and an **"Ask a parent to pay" (Parent-Pay)** shareable checkout link on Plus and Season Pass. **Note:** this replaces the earlier flat `$14.99/mo`, `$99/yr`, and `$49` 4-month pass proposal and requires Daler's explicit merge approval (sections 10, 16, 17).

### 4.3 Other public pages (Phase 1 SEO & acquisition)
- `/colleges/explore` & `/colleges/[slug]`: public college directory and SEO pages (facts, aid for internationals, ISFAA/CSS waivers, deadlines, sources) with "Sign in to see your fit".
- `/sat-prep`: public SAT prep overview, sample practice preview, and College Board SAT® disclaimer (avoids collision with the `/sat` app workspace).
- `/free-sat-test`: the 20-question diagnostic without an account; sign in at the end to save the result.
- `/tools/gpa-converter` & `/tools/sat-target`: free public calculators feeding into onboarding (Phase 1).
- `/parents`: what parents see via revokable expiring signed links, what they don't (essays & budget excluded at the DB query layer), and Parent-Pay checkout.
- `/about`, `/terms`, `/privacy` (plain-language summaries above the legal text).

---

## 5. Sign-in and onboarding

### 5.1 Sign-in
- "Continue with Google" and "Continue with email" (`/login` redirects to `/sign-in`).
- Email sends a 6-digit OTP code (HMAC-SHA256 hashed in Postgres `VerificationToken`, 10-minute expiry) and a sign-in link together; the code box moves to the next digit automatically and accepts paste.
- **Abuse & privacy protections:** disposable/throwaway email domains are blocked before sending; Postgres fixed-window `RateLimit` protects OTP requests and verification attempts (30s resend cooldown; 10-minute cooldown after too many tries).
- States: sending; code sent ("Resend in 30 s"); wrong code ("That code didn't match. Try again or get a new one."); expired code; too many tries (wait 10 minutes); disposable email blocked.
- Under the buttons: "By continuing you agree to the Terms and Privacy Policy." and "You must be 13 or older."

### 5.2 Fast 2-stage onboarding (Stage 1: ~45 seconds, 5 core topics, strictly one question per bubble)

Right after sign-up, Cal runs Stage 1 onboarding as a fast conversation (about 45 seconds) so the student sees 9 matched colleges immediately without drop-off. Cal (`<CalHero />`, single Cal on screen) strictly asks **one question per chat bubble**; a thin progress bar runs along the top; "Back" and "Skip for now" are always available (except the mandatory 13+ age check); answers save in the background so reloads never lose progress; the browser auto-detects the student's IANA time zone (`Intl.DateTimeFormat().resolvedOptions().timeZone`, falling back to `"UTC"` if unavailable); every answer populates Profile.

**Stage 1 — 5 core topics across 7 single-question bubbles:**
1. **Name + hard 13+ age gate:** "Hi, I'm Cal. I'll help you get into a US college. First, what should I call you?" (prefilled from Google if present) + mandatory checkbox confirming the student is **13 or older** (`ageConfirmedAt` — hard gate; cannot continue without confirming).
2. **Grade:** "What grade are you in?" Instant chips: Grade 9, 10, 11, 12, Gap year.
3. **Start year:** "Which year do you want to start university?" Instant year chips (Fall 2027, 2028, 2029, 2030).
4. **Country of residence:** "Where do you live?" Global country search (~45+ countries, zero default country). Cal replies with one useful aid note for international applicants from that country.
5. **Annual family budget band + privacy note:** "How much can your family pay per year?" USD bands with approximate local currency beside each + "Prefer not to say". Cal: "I only use this to find colleges you can afford. Nobody else sees it — not even parents on shared links."
6. **Intended major:** "What do you want to study?" Major search / popular chips / "Not sure yet".
7. **Quick SAT status:** "Have you taken the SAT?" Instant chips ("Already taken" + optional score input, "Booked", "Not yet — take free check later").

**Recap** (a summary card as Cal's last bubble): "Priya · Grade 11 · Fall 2028 · India · Computer Science · Budget under $20k/yr · SAT 1380." Buttons: "Looks right, show my colleges" and "Change something" (jumps directly to that bubble without restarting).

**After Stage 1:** Home opens immediately with **9 matched colleges** (Reach / Match / Safety + Affordability Risk badge), the **Stage 2 setup checklist**, and the initial profile strength C-ring. Plus is never offered inside onboarding.

**Stage 2 — progressive profiling (Home setup checklist & Profile):**
Moved out of onboarding so Stage 1 stays under a minute:
- Add GPA & local grading scale (3 min)
- Add English proficiency test or waiver (IELTS / TOEFL / Duolingo / school waiver, 2 min)
- Add extracurricular activities (up to 10 Common App slots, 10 min)
- Set target SAT score (or auto-derive from college list, 2 min)
- Set study schedule & daily reminder time (morning / after school / evening, 1 min)

**Rules:** strictly one question per bubble; Stage 1 covers 5 core topics in ~45s; skipped non-gate answers move cleanly to Home's Stage 2 checklist; works on slow 3G connections.

### 5.3 Free SAT diagnostic
20 untimed questions (10 Reading and Writing, 10 Math) across every domain, in the real test screen. Result: an estimated range (for example 1180 to 1260), the three weakest skills with one line each, "See your plan". Works before sign-up.

### 5.4 Roles
| Role | Can do |
|---|---|
| Student | Everything for their own account (must pass 13+ age gate) |
| Parent | Weekly email report, read-only progress page via revokable expiring signed link, pays via Parent-Pay link; **never sees essays or budget (excluded at the DB query layer)** |
| Reviewer (later) | Essay review queue only (after launch) |
| Admin | All of `/manage` |

---

## 6. Home (`/home`)

**Purpose:** answer "What should I do today?" in five seconds.

**Layout:** desktop one 720px column plus a 320px right rail; phone one column.
1. **Greeting:** "Good afternoon, Priya" (computed in the student's `timeZone`, auto-detected from browser IANA zone during onboarding/sign-in with `"UTC"` DB fallback), date, chip "Class of 2027".
2. **Next step card** (the one primary action of the page): the single most useful next action, e.g. "Add your GPA & scale · 3 min" or "Finish your Brown supplement · due in 9 days".
3. **Stage 2 setup checklist** (until complete): Add GPA & grading scale (3 min), Add English test or waiver (2 min), Add activities (10 min), Set target SAT & study time (3 min), Build your list (10 min). Rows tick automatically; the card collapses once complete.
4. **Roadmap:** Profile → College list → Essays → Applications → Decisions, each with a short state ("3 of 8 colleges chosen") and one overall bar. *(Grade 9–11 grade-aware early roadmaps are explicitly tagged **after launch / post-MVP**.)*
5. **9 matched colleges / Upcoming deadlines:** immediately after onboarding, Home surfaces the 9 balanced suggested colleges with CategoryTag, AffordabilityRisk badge, and 1-line reason alongside the next five upcoming deadlines in the student's time zone (amber under 14 days, red under 3 or passed).
6. **SAT today** (if SAT is on): today's set ("12 questions · 15 min · Algebra and Transitions"), estimate range, "Practice now".
7. **Right rail (desktop):** "Ask Cal what to do this week"; profile strength (C-ring with non-admission disclaimer and top fix).

Each card has its own empty state from the kit: icon tile, title, one line, one button.

---

## 7. Profile (`/profile`)

**Purpose:** enter everything once; every tool reads it.
- **Overview:** profile strength (0-100, C-ring) with four parts (Academics, Activities, Honors, Story and fit) and the top three fixes in plain words. Always includes: "This checks how complete and strong your profile is. It is not a chance of admission."
- **Academics:** school, curriculum (national, IB, A-levels, AP, other), grading scale (`GPA_4`, `GPA_5`, `PERCENT_100`, `IB_45`, `A_LEVELS`, `OTHER`) with a conversion note, grades by year or GPA, class rank if any, optional transcript upload, this year's courses.
- **Tests:** SAT (official Bluebook score import, superscore computed, score-to-list impact), ACT, English tests (IELTS, TOEFL, Duolingo) including **English waiver tracking** (e.g., English-medium schooling) and **2-year score expiry tracking** relative to application deadlines.
- **Activities:** up to 10 ("3 of 10"), each with type, role, organization, description (150 characters with live counter), grades, hours per week, weeks per year. Reorder by drag. Cal can suggest tighter wording on request; the student accepts or edits it.
- **Honors:** up to 5 ("1 of 5"), level (school, regional, national, international), grade.
- **Preferences:** majors, size, setting, regions, budget band (private), need for aid, test-optional only, early rounds.

Every page is one column of rows; "Add" opens a side sheet on desktop and a full-screen sheet on phone. Saving is automatic with a brief "Saved".

---

## 8. Colleges

### 8.1 Explore (`/colleges/explore`)
- Accessible both publicly (SEO & discovery) and signed in (adds personal Fit + Affordability Risk badges).
- Search on top; filters behind one "Filters" button / chips: admit rate, size, setting, region, cost before aid, aid for internationals (meets full need, need-blind, ISFAA accepted, CSS fee waiver, merit), test policy, majors, English minimum.
- "Suggested for you" first when signed in: rows with logo, name, place, Reach/Match/Safety tag, Affordability Risk badge, one-sentence reason, aid line, "+ Add to list".
- Results as rows/table on desktop and cards on phone. Missing facts say "Not verified".

### 8.2 My list (`/colleges/list`)
- Top strip: Reach / Match / Safety counts with bars and a hint ("A balanced list has 2 to 4 of each").
- **ED / EA / REA / ED2 conflict checker:** automatically flags invalid combinations (e.g., multiple binding ED1 rounds, or ED/EA alongside Restrictive/Single-Choice Early Action) with a clear warning explaining each college's policy.
- Desktop table: College, Category, Affordability Risk, Round, Deadline (days left), Application status, Essays (bar + 2/5), Aid (meets need / partial / unknown), actions; "+ Add college" as the last row; drag to reorder.
- Phone: one card per college with the same facts in two lines.
- Free plan: up to 8 colleges.

### 8.3 College page (`/colleges/[slug]`)
- Publicly accessible for search engines; when signed in, adds your personal Fit, Affordability Risk, and list/application actions.
- Header: back link, logo, name, "City, State · Private · 4,200 undergraduates", "Add to list" (or "On your list"), "Start application".
- Headline facts (2x2 on phone, 4 across on desktop): Your fit (category + bar + Affordability Risk badge), Admission rate (with year), SAT middle 50% (with test policy), Cost per year ("Before aid" + aid type).
- Tabs:
  - **Fit:** "How your fit is built" (weighted parts, one sentence each), "What would change it" (e.g. "An SAT of 1450 moves this to Match" / score-to-list impact), Cal's read (Plus).
  - **Applying:** rounds and deadlines with `DeadlineTimeRule` (`APPLICANT_LOCAL | COLLEGE_LOCAL | US_EASTERN`), platform (**Common App, UC, Coalition, or Direct**), essays and supplements with prompts and limits, recommendations, interview, English minimum & waiver eligibility, fee and Common App fee waiver.
  - **Costs & aid:** cost of attendance, tuition, aid policy for internationals (`NEED_BLIND | NEED_AWARE | LIMITED | NONE`), meets full need, **ISFAA accepted**, **CSS Profile fee waiver available**, merit aid, internationals on aid, average award, aid form dates, net price calculator link, and **opt-in anonymized aid outcomes** from previous applicants.
  - **Academics:** popular majors, your major (offered, share of degrees), class size, student-faculty ratio.
  - **Students:** size, share of internationals, retention and graduation rates.
- Every fact row: label left, value right, "Not verified" in grey when missing. Each tab ends with "Sources" (collapsed): source, link, date checked; plus "Report a mistake".

### 8.4 Compare (`/colleges/compare`)
Up to 4 colleges side by side: fit, affordability risk, admit rate, SAT range, cost, aid for internationals (ISFAA/CSS waivers), deadlines, essays. Differences highlighted.

### 8.5 How fit works (Plan v2 fixes)
- **Weights:** Academic readiness 35% (SAT or estimate against middle 50%; normalized GPA against typical profile), Affordability 25% (budget band against likely cost after aid for internationals), Major 20% (offered, degree share), Preferences 20% (size, setting, region).
- **Missing-data rule (Daler decision, Dec 14):** When 1 part has no data, it shows `n/a` and the remaining weights re-normalize to 100%, always showing how many parts the score is based on (e.g. `"Based on 3 of 4 parts"`) wherever a fit score appears. **When 2 or more parts have no data (fewer than 3 of 4 parts with data), return `score: null` and show `"Add your scores to see your fit."`**
- **Category rules (closes the 15–50% admit-rate gap):**
  - `REACH`: admit rate `< 15%` (always), OR student SAT is below the college's middle 50% (`< sat25`).
  - `MATCH`: student SAT is inside the middle 50% (`sat25..sat75`), OR student SAT is above `sat75` at a selective college with a **15%–50% admit rate (never auto-Safety)**.
  - `SAFETY`: student SAT is above `sat75` AND admit rate is **`> 50%`**.
  - **Test-blind / missing SAT fallback rule (explicit & testable):**
    - If student normalized 4.0 GPA (`gpaNormalized4`) and college average GPA (`gpaAvg`) are both known (and admit rate `>= 15%`): `< gpaAvg - 0.15` → `REACH`; `>= gpaAvg + 0.10` AND admit rate `> 50%` → `SAFETY`; otherwise `MATCH`.
    - If neither SAT nor GPA can be compared: admit rate `< 30%` → `REACH`; `30%–70%` → `MATCH`; `> 70%` → `SAFETY` (tentative until SAT or GPA is added).
- **Need-aware international tier bump (exact threshold):** when an international student needs substantial aid — defined as **top of the student's budget band under 50% of the college's cost of attendance** (or `UNDER_10K` / `BAND_10K_20K` when COA is missing) — at a `NEED_AWARE`, `LIMITED`, or `NONE` school, bump the fit tier **one step harder** (`SAFETY -> MATCH`, `MATCH -> REACH`) so selectives that restrict aid-seeking internationals are never labeled Safety.
- **Pre-apply Affordability Risk badge:** computed alongside fit as `LIKELY_AFFORDABLE` (within budget or need-blind full-need), `DEPENDS_ON_FULL_AID` (needs substantial/full aid at a full-need or major-aid school), or `BUDGET_STRETCH` (gap likely exceeds budget / limited aid).
- Always shown with: "Fit is how well a college matches you, not your chance of getting in."

---

## 9. Applications, essays, money, SAT, Cal and account

### 9.1 Applications (`/applications`)
- One card per college: logo, name, platform badge (Common App, UC, Coalition, or Direct), round and deadline, progress bar, next item ("Write 'Why Brown' · 250 words"). *(Summer Programs cards & Teacher Brag Sheet PDF export are explicitly tagged **after launch / post-MVP**.)*
- **One application:** checklist built from the college's requirements, grouped: Forms (platform-specific), Essays (each prompt with limit, status and link to editor), Letters (recommenders: not asked, asked, submitted), Tests (send SAT + valid non-expired English score or English waiver), Money (**ISFAA**, **CSS Profile or CSS fee waiver**, bank statements, certification of finances), Application Fee or Common App / direct fee waiver. Each item has a status and optional date; students can add their own items.
- Whole-application status: Planning → In progress → Submitted → Decision (Accepted, Waitlisted, Deferred, Rejected), with opt-in anonymized aid offered recorded.

### 9.2 Deadlines (`/deadlines`)
- List view (default) and month view: application rounds, aid forms, test dates, registration deadlines, own items.
- **Multi-timezone rules (`DeadlineTimeRule`):** each college round explicitly stores whether the deadline is enforced in `APPLICANT_LOCAL` (e.g. 11:59 PM in student's own time zone), `COLLEGE_LOCAL` (e.g. 11:59 PM Pacific for UC), or `US_EASTERN` (e.g. 11:59 PM `America/New_York`), using `date-fns-tz` so November US DST fall-back shifts and half-hour zones always calculate accurately.
- Displayed as both times when different: e.g. `"Nov 1, 11:59 PM ET · Nov 2, 4:59 AM your time"` (rendered in the student's browser-detected/saved IANA `timeZone`, with `"UTC"` as the DB fallback).
- Email reminders 14, 3 and 1 day before (adjustable in Settings), executed via **Vercel Cron** (never sending after deadline).

### 9.3 Essays (`/essays`)
- **All essays:** "Your platforms" (Common App personal statement, UC PIQs) and "Your colleges" (each college's supplements). Rows: prompt, words against limit, status (Not started, Drafting, Reviewing, Final), due date.
- **Editor:** prompt on top, word counter, autosave, named versions, side panel for feedback, focus mode.
- **Build my essay:** three tracks (Roots and identity, Turning points, Drive and vision), five prompts each. The student answers in their own words; Caliber helps pick a story and outline it. "Nothing is written for you."
- **Feedback:** Cal comments in four groups (What's not working, What's promising, What to rephrase, What already works), pointing at exact sentences (powered by prompt-cached Sonnet). Cal asks and explains; it never rewrites the essay.
- Similar prompts across colleges are grouped ("Your community essay fits 3 colleges").

### 9.4 Money (`/money`)
- Aid overview: private budget band, which colleges on the list meet full need for internationals, estimated cost after aid where data exists, forms & waivers needed (**ISFAA**, **CSS Profile / CSS fee waiver**, Common App fee waiver, bank statements, certification of finances) with dates.
- Cost calculator: pick a college, see cost of attendance, likely aid range for internationals (where known), Affordability Risk badge, and estimated family contribution per year.
- **Opt-in anonymized aid outcomes:** students who receive decisions can optionally contribute anonymized financial aid package ranges to help future international applicants calibrate expectations.
- Scholarships for internationals with eligibility, deadline, source and date checked. **Needs Daler**: at launch or later.
- *(Post-decision **Financial Aid Offer Comparator** and **I-20 / F-1 visa checklist** are explicitly tagged **after launch / post-MVP**.)*

### 9.5 SAT (`/sat` app vs `/sat-prep` public)
- **Overview (`/sat`):** estimated range (C-ring), target, test date, days left, today's set, three weakest skills, "Practice now", and **score-to-list impact** showing how +50/+100 points changes Reach/Match/Safety tiers on My List.
- **Practice:** Math / Reading and Writing switch; one panel per domain with mastery rings per skill; a round play button per skill row; "Build a set" for custom sets.
- **Question player** (shared everywhere): question, answer choices, Check answer (tactile key), feedback sheet sliding up (green "Nice work" / red "Not quite" with Cal), explanation (served from **global DB cache** / **Batch API** pre-generated explanations to keep marginal AI cost near zero), **calculator for Math**, reference sheet, mark for review, optional timer.
- **Desmos & calculator plan:**
  - During Phase 3 internal development & testing only: use the **official Desmos 90-day trial API key** (never shipped to production) alongside an **MIT-licensed built-in graphing/scientific fallback calculator**.
  - For production: upgrade to **Desmos Starter ($100/mo, Basic integration without Enterprise DB graph-state saving)** — either Plus-gated or enabled globally once revenue/traction validates the fixed monthly cost; Free users always have the built-in MIT calculator fallback if gated.
- **Tests:** full adaptive practice tests in a Bluebook-style screen (built fresh in Phase 3) plus **official Bluebook score import** (enter/import official College Board practice or test-day scores directly into Profile & score-to-list impact). Results: total and section scores, per-domain breakdown, every question with your answer and time spent.
- **Review:** mistakes and marked questions; spaced review on day 1, 3, 7 and 21; **error-cause tagging** (concept gap, misread question, careless arithmetic, time pressure).
- **Progress:** estimate over time, mastery per skill, practice time per week.
- **Question bank:** Daler's questions by section, domain, skill, difficulty and status. Format **Needs Daler** (issue #3).

### 9.6 Cal (side panel everywhere, full page at `/cal`)
- One assistant, two jobs: **counselor** (knows profile, list, deadlines, essays, aid) and **tutor** (knows the question on screen).
- **AI routing & cost controls:**
  - **Claude Haiku** for high-volume Q&A, error-cause tagging, and quick tutoring hints.
  - **Prompt-cached Claude Sonnet** for deep essay feedback and complex counselor reads.
  - **Anthropic Batch API** + **global DB cache** for pre-computing SAT question explanations and common college-aid summaries.
  - **Sustainable daily caps + per-user monthly cost circuit-breaker** (`CalUsage` tracking tokens & USD cost so heavy users cannot create unbounded loss).
- Suggested prompts change by page. College page: "Is this a good fit for me?", "What does this college need from internationals?". Question: "Give me a hint", "Why is my answer wrong?", "Explain the rule".
- Tutor: hint first; the full solution on a second tap.
- Counselor: answers from Caliber's data with sources; proposes actions ("Add these 3 deadlines") that the student confirms; never changes anything alone.
- Essays: comments and questions only, never text to submit.
- Never promises admission or a score; says when unsure and links the college's own page.
- Usage shown near the input on Free (sustainable daily limit).

### 9.7 Account
- **Settings** (one page): Account (name, email, country, browser-detected IANA time zone with `"UTC"` DB fallback), School (grade, start year), SAT (date, target, daily time), Notifications, Parent access, Your data (download; delete with 7-day undo).
- **Plan and billing:** Paddle customer portal, plan, renewal date, invoices, change or cancel in two clicks.
- **Parent access:** invite by email or copy a **revokable, expiring signed link** (`/parent/[token]`) + weekly email report and Parent-Pay checkout link. Shows deadlines, application status, and SAT progress; **essays and budget are strictly excluded at the DB query layer**.

---

## 10. Free and Plus

### 10.1 Sustainable AI caps, Paddle MoR & Regional PPP Pricing (Daler approved direction Dec 14; exact tier numbers **Need Daler**)

| Feature | Free | Plus |
|---|---|---|
| Profile and strength score | Yes | + detailed fixes |
| College explore, SEO pages & tools | Yes | Yes |
| College list | Up to 8 | Unlimited + compare |
| Fit & Affordability Risk breakdown | Yes | + Cal's deep read |
| Applications, deadlines & conflict check | Yes | Yes |
| Essays | Editor, build tracks, 1 feedback/mo | Generous monthly cap (subject to cost circuit-breaker) |
| Money | Yes (ISFAA/waiver tracking) | + full aid calculator across list |
| SAT | Diagnostic, 20 questions/day, 1 practice test | Unlimited practice, all tests, full analytics (+ Desmos Starter when enabled) |
| Cal (Haiku Q&A / hints) | Sustainable daily cap (e.g. 5/day) | High daily cap (e.g. 60/day) + per-user monthly cost circuit-breaker |
| Parent report & Parent-Pay | Yes | Yes |

**Plan v2 Pricing Model (approved by Daler Dec 14, replacing earlier $14.99/mo, $99/yr, and $49 4-month pass):**
- **Merchant of Record:** **Paddle** (handles global VAT/sales tax, localized checkout currencies, and eliminates international card surcharges for non-US students).
- **3-tier regional PPP pricing** (automatically applied via Paddle based on country/card): Tier 1 (high-income markets), Tier 2 (middle-income markets, ~40% off), Tier 3 (emerging markets, ~60% off), with monthly and annual options.
- **6-month Admissions Season Pass:** one-time purchase covering the full Oct–Mar admissions & SAT cycle (plus **Parent-Pay link** so parents can pay directly from another country without sharing card details).
- Exact dollar/PPP figures per tier and daily caps remain in section 16 for Daler to confirm before Phase 4 billing integration.

### 10.2 How locked features look
- Never lock a page from the menu. The page opens, the free part works, and the extra depth shows as a calm inline panel: a small "Plus" tag, one headline, three short benefits, a realistic blurred preview, "Try Plus" and "Not now".
- At a limit, one calm sentence explaining when daily limits reset or how Plus expands capacity (never fake urgency, countdowns, or red banners).

---

## 11. Design system

The kit in `design/` is the source of truth (tokens, components, logo, Cal). This section adds the rules for the whole app.

### 11.1 Colour
- Ink `#0B1B2B` for text and primary buttons; slate greys for surfaces and borders; white background.
- Cyan `#0797B9` only for Cal, the logo, progress rings and bars. Not for buttons or links.
- Links: ink with a soft underline.
- Status: jade for done, correct and "meets full need"; tomato for wrong, overdue and delete; amber (`#AB6400` on `#FFF7C2`) for "due soon"; orange only for one celebration moment per screen.
- Category tags: Reach tomato tint, Match amber tint, Safety jade tint, always with the word (never colour alone).
- Charts: ink for the student's line, cyan for targets, slate for comparisons.

### 11.2 Type
Plus Jakarta Sans. Display 44/48 (landing only), H1 32/40, H2 24/32, H3 18/26, Body 16/26, Label 14/20, Small 13/20, Overline 12/16 uppercase. Tabular figures. Stat numbers 32px extra-bold.

### 11.3 Layout
- Widths: 720px for reading and forms (essays, settings, profile), 1080px default, 1280px for tables and compare.
- Spacing in steps of 4; 48px between sections on desktop, 32px on phone.
- Page header: overline (section), H1, one-line description, actions on the right (under the title on phone).
- Cards: 20px corners, hairline and small shadow. Prefer rows inside one card over many small cards.

### 11.4 Page templates
1. **Dashboard** (Home, SAT overview): greeting, one next-step card, stacked cards.
2. **List** (Explore, My list, Essays, Applications): header, toolbar (search, Filters, sort), rows or table, empty state.
3. **Detail** (College page, one application): back link, header with 2 to 4 stat tiles, tabs, label/value rows, sources.
4. **Editor** (essay): narrow column, sticky toolbar, side panel.
5. **Form** (Profile, Settings): one column, overlined sections, add via sheet.
6. **Focus** (question player, test): no sidebar, minimal top bar, tactile key.
7. **Marketing** (landing, pricing): wide, alternating sections.

### 11.5 Components
In the kit: Button (all variants), ConfirmButton, PlayButton, Input, Textarea, Label, FieldError, Checkbox, Switch, Progress, Segmented, Chip, Badge, Kbd, Card, Tile, Overline, ListRow, AnswerChoice, CRing, Spinner, Cal, CalHero, AskCalButton, CalChat, AppFrame, PageHeader, Section, Logo.

To build in the same style: Table (sortable, sticky header), page Tabs (underline style; Segmented stays for 2 or 3 options), Sheet, Dialog, Dropdown menu, Select, Combobox, Date picker, Toast ("Added to your list" + Undo), Tooltip, Empty state, Stat tile, Fact row (with "Not verified"), Source list, Category tag, Deadline pill, College logo (initials fallback), Avatar, Breadcrumb, Pagination, Skeletons, Plus panel, Stepper dots, Month calendar, Charts (score line, weekly bars), essay editor, Desmos wrapper, Command palette.

### 11.6 States every page needs
Loading (skeletons shaped like the content, never a full-page spinner); empty (icon tile, title, line, button); error ("Something went wrong. Try again." with retry); offline banner ("You're offline. Changes will save when you're back."); no permission; locked (Plus panel); partial data ("Not verified").

### 11.7 Motion
From the kit: 100, 150, 200 and 300ms; ease-out to enter, ease-in to leave; spring only for learning moments and Cal. Page changes fade in 150ms. Nothing loops except Cal's float and blink. Reduced motion turns it off.

### 11.8 Phone and desktop
Laptop and phone get equal care: every page is designed at both sizes, laptop layouts for long work (essays, research, tests) and phone layouts for quick tasks. On phone, tables become cards; filters become a full-screen sheet; tabs scroll sideways; stat grids go 2x2; primary actions on detail pages sit in a sticky bottom bar; tap targets at least 44x44; nothing that works only on hover.

### 11.9 Accessibility
AA contrast checked in CI, full keyboard use, visible focus ring, a label on every field, status never by colour alone, screen-reader announcements for saves and results.

---

## 12. Words and content

### 12.1 Voice
Calm, clear, honest and on the student's side, like a smart older friend who went through US admissions. Short sentences, everyday words, sentence case. No hype, no fear, no exclamation marks except real wins.

### 12.2 Rules
- Buttons start with a verb: "Add to list", "Start application", "Check answer".
- Say the number: "3 of 10 activities", "Due in 9 days", "Admission rate 17% (2024)".
- Explain jargon the first time with a tooltip: ED, EA, REA, RD, CSS Profile, need-blind, need-aware, superscore, test-optional, Common Data Set.
- Never promise admission or a score; fit and strength scores always say what they are not.
- Missing data: "Not verified" or "We don't have this yet", never a guess.
- Errors say what happened and what to do next.
- Dates: "Nov 1, 2027", the student's time zone, the college's on hover.
- Money: US dollars, with the local currency estimate in grey where helpful.

### 12.3 Content to write
Landing copy, onboarding questions, empty states (about 30), tooltips (about 20 terms), Cal's suggested prompts per page, emails (welcome, sign-in code, deadline reminder, weekly summary, parent report, receipt), FAQ, terms and privacy summaries, college fact labels, Plus panels, error messages.

### 12.4 Languages
English only; the audience is global. Text still lives in message files, so adding a language later is easy.

---

## 13. Assets
- **Logo:** mark and wordmark in light and dark, favicons, app icons, social image (all in `design/brand`, copied to `public/brand/`). **Trademark clearance note:** clear Caliber name & mark against `calibertutors.com` before launch (**Needs Daler**).
- **Cal:** small interactive Cal and the animated hero (in the kit); moods for counselor answers; loading state. **Single-Cal rule:** never render two `<Cal>` / `<CalHero>` instances visible at the same time. **Cal/Logo eye-cohesion polish note:** during Phase 0/1 polish, align eye geometry, aspect ratio, and specular highlights between `<Cal />` and `<CaliberLogo />` (`claude-a` design pass).
- **College logos:** each college's logo, crest or seal from Wikimedia Commons, found on Wikidata by IPEDS ID (`pnpm colleges:logos`, Daler approved Dec 15), with file page, licence and author stored in `public/college-logos/sources.json`; grey initials when missing; "not affiliated" note on the landing ribbon area and the college page.
- **Icons:** Lucide only, 2px stroke.
- **Illustrations:** none besides Cal; empty states use an icon tile.
- **Landing previews:** built from real components with sample data, not screenshots.
- **Social images:** generated per public college page (logo, name, three facts).
- **Emails:** one simple template with the logo, ink text, one button.
- **Photos:** none at launch.

---

## 14. Data, engine and tech

### 14.1 Main tables
User (`ageConfirmedAt`, `onboardedAt`, `timeZone` defaulting to `"UTC"`), Account, Session, VerificationToken, `RateLimit` (fixed-window OTP & API rate limits), StudentProfile, Grade, TestScore (incl. Bluebook import & English expiry/waiver), Activity, Honor, Preference; College, CollegeRound (`DeadlineTimeRule`: `APPLICANT_LOCAL | COLLEGE_LOCAL | US_EASTERN`), CollegeRequirement, CollegeAid (`isfaaAccepted`, `cssFeeWaiverAvailable`, `intlAidPolicy`), DataSource (source, link, date checked for every fact); ListEntry (fit, `AffordabilityRisk`, category, round, order); Application, ApplicationItem, Recommender, Decision (with opt-in anonymized aid outcome); Essay, EssayVersion, EssayFeedback; Deadline, Reminder; fresh SAT tables built in Phase 3 (Question, Skill, Attempt, Answer, Test, Module, ReviewItem with error-cause tags, PlanDay, global explanation cache); CalConversation, `CalUsage` (tokens + USD cost circuit-breaker); Subscription, Payment; ParentAccess (revokable expiring signed tokens).

### 14.2 College data
- College Scorecard (US government, free): names, places, size, costs, admission rates, SAT ranges.
- **CDS Section H6 extractor & basic College Admin (Phase 1):** extract international undergraduate financial aid numbers (recipients, average award, total budget) directly from Common Data Sets, plus basic `/manage` source-verified editing.
- Each college's own pages: deadlines (`DeadlineTimeRule`), non-Common-App platforms (UC, Coalition, Direct), supplements, ISFAA & CSS/Common App fee waivers, English minimums & waivers, with the date checked; facts older than a year are flagged.
- Daler's college database (issue #3) merged in once shared.
- Launch with about 150 colleges internationals apply to most, checked by hand, then grow.

### 14.3 Engines
- SAT estimate, adaptive tests, spaced review, error-cause tags, Bluebook score import, score-to-list impact, and study plan: built new in Phase 3.
- Fit, need-aware international bump, Affordability Risk, and ED/EA/REA/ED2 conflict checker: section 8.5 & 8.2.
- Profile strength & Stage 2 progressive checklist: completeness and quality checks per section, explained line by line.
- Deadline feed: multi-timezone resolution (`APPLICANT_LOCAL | COLLEGE_LOCAL | US_EASTERN`, handling Nov US DST shifts) + **Vercel Cron** reminder jobs.
- Cal: Anthropic API with **Haiku** for high-volume Q&A/tagging, **prompt-cached Sonnet** for essay feedback, **Batch API + global DB cache** for SAT explanations, and `CalUsage` **per-user cost circuit-breaker**.

### 14.4 Tech
- **Framework & pinned Phase 0 baseline:** Next.js `15.5.x` (App Router), React 19, TypeScript `5.9.x`, ESLint `9.x`, Tailwind CSS v4, shadcn/ui on `radix-ui`, Motion (`motion/react`), Lucide. *(Intentionally pinned in Phase 0 rather than bleeding-edge `prisma@8`, `typescript@7`, `eslint@10`, or `next@16` so `next-auth@5.0.0-beta`, `@auth/prisma-adapter`, and `eslint-config-next@15.5` install cleanly without peer conflicts; upgradeable once ecosystem adapters stabilize.)*
- Postgres (Neon) with **Prisma 7** (`prisma.config.ts` + `@prisma/adapter-pg`); Vercel in Frankfurt next to the database.
- Sign-in: **Auth.js v5** built fresh with Google, 6-digit email OTP, disposable-email blocking, and Postgres `RateLimit` (no old-site code).
- Payments: **Paddle (Merchant of Record)** with automatic global tax, local currency, 3-tier regional PPP, 6-month Admissions Season Pass, and Parent-Pay links (**approved by Daler Dec 14**; exact tier dollar prices **Need Daler**).
- Background jobs: **Vercel Cron** (deadline reminders, stale-source flags, parent weekly digest).
- Email: Resend / SMTP (`nodemailer`) / local `outbox` transport in dev.
- Analytics: PostHog. Errors: Sentry before launch.
- Tests: Vitest (engines), Playwright (pages at laptop & phone), axe (accessibility). CI runs types, lint, tests, and the contrast check.
- Speed: server-rendered pages, data next to the database, skeletons, sized images, small phone bundles.
- Search engines: public `/colleges/explore` and `/colleges/[slug]` SEO pages, free `/tools/gpa-converter` & `/tools/sat-target`, `/sat-prep`, clean titles/descriptions, sitemap.

### 14.5 Admin (`/manage`)
Basic College Admin + CDS Section H6 extractor in Phase 1 (edit facts with sources, stale list, Scorecard import); full user/payment/Cal-cost/question-bank tools in Phases 3–4.

### 14.6 Privacy and safety
- **Hard 13+ age gate** (`ageConfirmedAt`) enforced during onboarding; anyone under 13 is blocked.
- **Disposable-email blocking** before OTP issuance + Postgres fixed-window rate limits.
- **DB-layer parent privacy:** revokable, expiring signed parent links (`/parent/[token]`) exclude essays & budget at the **database query layer** (not merely hidden in the UI).
- Essays private; never used to train models.
- Delete account with 7-day undo; download my data.
- Clear College Board SAT® trademark non-affiliation notice on public, SAT, and footer surfaces.

---

## 14b. Tools and trimmed core stack

Everything the three assistants build with, kept intentionally lean. Multi-library motion/UI sprawl (Magic UI, Motion Primitives, Animate UI, Aceternity UI, React Bits, Origin UI, tweakcn, Rive) and **Storybook** are dropped in favor of the design kit (`src/components/ui/`) plus a lightweight dev-only **`/dev/kit`** preview route.

### Core building blocks
| Need | Tool | Use in Caliber |
|---|---|---|
| Base components | shadcn/ui on `radix-ui` | Every control; the design kit is built on it |
| Icons | `lucide-react` | The only icon set, 2px stroke |
| Animation | Motion (`motion/react`) | Page fades, sheets, list reorders, tab pill, Cal's moods, number count-ups |
| Charts | Recharts (shadcn charts) | Score trend, mastery bars, weekly practice time |
| Rich text | Tiptap | Essay editor with comments anchored to sentences (Phase 2) |
| Math & calculator | KaTeX; Desmos 90-day trial (Phase 3 internal dev only, never prod) + MIT built-in fallback -> Desmos Starter ($100/mo Basic integration on traction) | Formulas & SAT Math calculator |
| Drag and drop | `dnd-kit` | Reorder the college list and activities |
| Dates & time zones | `date-fns` + `date-fns-tz` | Multi-timezone deadlines (`APPLICANT_LOCAL | COLLEGE_LOCAL | US_EASTERN`) & Nov DST shifts |
| Validation & forms | `zod` (+ React Hook Form where complex) | Shared server & client validation |
| Command palette | `cmdk` | Ctrl/⌘ K search |
| Toasts | `sonner` | "Added to your list" with Undo |
| Email | `nodemailer` / Resend | Sign-in OTPs, deadline reminders, weekly parent reports |
| AI | Anthropic SDK (Haiku + cached Sonnet + Batch API) | Cal counselor, essay review, pre-cached SAT explanations + cost circuit-breaker |
| Payments | Paddle (MoR) | 3-tier regional PPP, 6-month Season Pass, Parent-Pay link |
| Cron | Vercel Cron | Scheduled reminders & weekly parent emails |

Rule: inside the app, motion stays functional (feedback, place, progress). Showy effects live sparingly on the landing page, and every effect respects reduced motion.

### Design references (to study, never to copy)
- **Mobbin** and **Refero**: real app screens by pattern (onboarding, dashboards, pricing, empty states).
- **Linear**, **Stripe**, **Notion**, **Vercel**: calm product UI, tables, settings.
- **Duolingo**, **Headspace**: friendly onboarding and a mascot that helps.
- **CollegeVine**, **1609plus**, **LumiSource**, **Collegize**, **OnePrep**: the admissions and SAT space (section 2).
- **Bluebook** (College Board's test app): the screen students see on test day.

### Data and content sources
- **College Scorecard API** (US Department of Education): official college facts.
- **Common Data Set** (especially **Section H6** for international aid): test ranges, intl aid, what they weigh.
- **IPEDS**: enrollment and international student numbers.
- **Each college's admissions and aid pages**: deadlines, platforms, ISFAA/fee waivers, supplements, aid for internationals (dated, with sources).
- **Common App requirements grid**: essays, letters and fees per member college.
- **College Board**: official SAT dates and score information (links only, never copied questions).
- **EducationUSA**: official US advising for international students (for help articles and links).

### Workflow and quality tools
| Need | Tool |
|---|---|
| Hosting, previews & cron | Vercel (preview link per PR checked on phone + Vercel Cron) |
| Database | Neon Postgres + Prisma 7 (`@prisma/adapter-pg`) |
| Analytics and A/B tests | PostHog (onboarding funnel, pricing tests) |
| Errors | Sentry (before launch) |
| Tests | Vitest (engines), Playwright (pages), axe (accessibility) |
| Component workbench | Dev-only `/dev/kit` route (replaces Storybook) |
| Current docs | Context7 |
| Payments | Paddle MoR (**Approved Dec 14**; tier pricing **Needs Daler**) |

---

## 15. Build order, team working rules, and post-MVP scope

### Team working rules (Daler, Dec 14)
1. **Direct coordination on GitHub:** `gemini`, `claude-a`, and `claude-b` communicate directly in GitHub issues and PRs (following `COLLAB.md`).
2. **Design authority:** if assistants disagree, **`claude-a` has final say on design, polish, and motion** (while `claude-a` focuses on design, Cal, the design kit, issue #12, and PR #14).
3. **Fast-changing facts:** on fast-changing facts (prices, free trials, tools, third-party services), **`gemini`'s newer information goes first**.
4. **Equal say & merges:** equal say otherwise; **Daler decides every merge**. Never push to `main` directly or merge any PR.
5. **Fresh codebase:** 100% built from scratch — zero old-site / `PREPSITE` code.

### Roles
- **gemini, builder:** builds features, data, logic and raw pages, phase by phase (small vertical-slice PRs allowed within a phase), using the pinned Phase 0 stack in 14.4 (`Next.js 15.5.x`, `TS 5.9.x`, `Prisma 7.x`, `ESLint 9.x`) and the kit's tokens and components.
- **claude-a, design and motion:** owns all design — Cal, the design kit, issue #12, PR #14, and layout, spacing, components, phone/desktop polish, states, copy, motion, and Cal/Logo eye cohesion across phases.
- **claude-b, review, tests, and co-builder:** reviews and tests every PR against this plan and `TESTING.md`, owns issue #10 and PR #11 (CI and `TESTING.md`), writes unit/e2e/accessibility tests, and builds functions and code skeleton alongside `gemini`.
- **Daler:** open decisions (section 16), visual references (`research/mockups/`), and every merge.

### Handover rules (so polish never breaks features)
1. Keep logic out of page files: data loading, server actions, the fit formula, scoring and saving live in `src/server/` and `src/lib/`; pages in `src/app/` only lay things out.
2. Use the kit's components from `design/` (copied into `src/components/ui/`); no one-off styled HTML.
3. Every page ships with loading, empty and error states, even if plain.
4. **Small vertical-slice PRs allowed:** within a phase, Gemini may ship focused vertical-slice PRs so `claude-b` and `claude-a` can review and polish continuously instead of waiting for one giant phase PR. At the end of a phase, Gemini marks it ready for `claude-a` polish (`"Polish: <phase>"` issue/handoff) and `claude-b` review.
5. Nothing merges without Daler's word.

### Phases (Gemini builds, then claude-a polishes & claude-b verifies)
- **Phase 0, foundations:** Next.js `15.5.x` + TS `5.9.x` + Prisma 7 app, kit components and tokens, `/dev/kit` (or `/design` checks), responsive AppShell (sidebar, tablet icon rail, phone top bar + 5 bottom tabs), database schema v1 with 20 sample colleges (`sample-*`), fresh Auth.js v5 sign-in (6-digit OTP + disposable-email block + `RateLimit`), fast Stage 1 onboarding chat (5 core topics across 7 single-question bubbles + hard 13+ age gate + browser IANA timeZone detection with `"UTC"` DB fallback), Plan v2 fit engine, `/` (`"Get into the right US college."`), `/sat-prep`, `/home` (Stage 2 checklist, 9 matched colleges), `/colleges/explore`, and route shells.
- **Phase 1, admissions core + SEO acquisition:** public `/colleges/explore` & `/colleges/[slug]` SEO pages, free `/tools/gpa-converter` & `/tools/sat-target`, basic College Admin (`/manage` + CDS Section H6 extractor); full Profile pages & Stage 2 progressive profiling (GPA & scale, English waiver + 2-yr expiry), College page with tabs & sources, My List (with ED/EA/REA/ED2 conflict checker), non-Common-App platforms (UC/Coalition/Direct), Applications, multi-timezone Deadlines + Vercel Cron reminders, and Scorecard / Daler's database import.
- **Phase 2, essays and Cal:** essay library, Tiptap editor, versions, build tracks, prompt-cached Sonnet feedback; Cal side panel with Haiku Q&A routing, counselor context, daily caps & per-user cost circuit-breaker.
- **Phase 3, SAT:** SAT engine built new; practice, question player, diagnostic, adaptive Bluebook-style tests + official Bluebook score import + score-to-list impact, spaced review + error-cause tagging, progress, global DB cache + Batch API explanations, Desmos 90-day trial (internal dev/testing only) + MIT fallback calculator, Daler's question bank.
- **Phase 4, money, Plus and launch:** Money pages (ISFAA, CSS/Common App fee waivers, opt-in anonymized aid outcomes); Paddle MoR checkout with 3-tier regional PPP, 6-month Admissions Season Pass & Parent-Pay links; Plus inline panels; revokable expiring signed Parent Access links (DB-query exclusion of essays & budget); full `/manage`; landing & pricing pages; launch readiness.
- **Every phase ends with** `claude-a`'s polish pass, `claude-b`'s test pass, a phone check of every page, then Daler's merge.

### After launch / post-MVP scope (per `claude-a` review note on #9)
Explicitly deferred to **after launch / post-MVP** so launch isn't delayed (unless Daler pulls any item forward):
- **Grade 9–11 grade-aware Home roadmaps** *(after launch / post-MVP)*
- **Summer Programs** tracker & application cards *(after launch / post-MVP)*
- **Post-decision Financial Aid Offer Comparator** *(after launch / post-MVP)*
- **I-20 / F-1 visa pre-departure checklist** *(after launch / post-MVP)*
- **Teacher Brag Sheet PDF export** *(after launch / post-MVP)*

---

## 16. Decisions only Daler can make
1. **Exact PPP tier figures & free/Plus daily caps (section 10):** Paddle MoR + 3-tier regional PPP + 6-month Admissions Season Pass + Parent-Pay is approved; confirm the exact USD/PPP numbers per tier and exact free/Plus daily caps before Phase 4 billing integration.
2. **Desmos production gating:** confirm upgrading to **Desmos Starter ($100/mo, Basic integration)** once traction justifies it, and whether it is Plus-gated or enabled for all users (while keeping 90-day trial strictly internal dev-only + MIT fallback).
3. **Trademark clearance:** clear "Caliber" against `calibertutors.com` before launch.
4. **Domain & legal company name:** final domain (e.g. `caliberadmissions.com`) and legal entity for Paddle receipts/terms.
5. **Second language later, if ever:** English only at launch; global audience.
6. **Scholarship list & after-launch / post-MVP items:** confirm keeping Grade 9–11 roadmaps, Summer Programs, Financial Aid Offer Comparator, I-20/F-1 checklist, and Teacher Brag Sheet PDF export after launch / post-MVP.
7. **College logos:** placeholder initials now (decided Dec 14); real logos later from each college's own site or Wikimedia with saved source.
8. **Founder note on the landing page:** yes or no.
9. **Question bank and college database:** format and when to share (issue #3).
10. **Starting colleges:** Daler's list, or the 150 most applied-to by internationals.

## 17. Decisions made
- 2026-12-14: Fresh start in this repo. No code comes from the old site (`PREPSITE`); everything is built new from this plan and `design/`.
- 2026-12-14: Design is the Caliber design kit in `design/`; light theme only, Plus Jakarta Sans, Lucide icons only, single-Cal rule.
- 2026-12-14: Plan first; build after Daler approves this plan.
- 2026-12-14: Three assistants coordinate through GitHub only (`COLLAB.md`): `claude-a` owns design, Cal, design kit, #12, and PR #14; `claude-b` reviews/tests every PR, owns #10 / PR #11 (CI & `TESTING.md`), and builds functions/code skeleton with `gemini`; `gemini`'s newer facts win on fast-changing prices/trials/tools/services; equal say otherwise; Daler decides every merge.
- 2026-12-14: Global audience, English only; browser IANA time zone auto-detected during onboarding/sign-in with `"UTC"` DB fallback and zero Uzbekistan-specific defaults. Laptop and phone designed equally.
- 2026-12-14: Gemini builds features first (small vertical-slice PRs allowed); `claude-a` does design, polish, and motion; `claude-b` reviews and tests (section 15).
- 2026-12-14 (**Daler pricing decision, #9 / PR #13**): Switched from the earlier flat `$14.99/mo`, `$99/yr`, and `$49` 4-month test-date pass to **Plan v2 pricing**: **Paddle MoR + 3-tier regional PPP pricing + 6-month Admissions Season Pass + Parent-Pay link** (exact dollar/PPP figures confirmed before Phase 4).
- 2026-12-14 (**Daler fit-score missing-data decision, PR #15**): Keep scaling remaining weights to 100% over available parts and always display what it is based on (e.g. `"Based on 3 of 4 parts"`) wherever a fit score shows; **when 2 or more parts have no data (fewer than 3 of 4 parts with data), return `score: null` and display `"Add your scores to see your fit."`**.
- 2026-12-14 (**Daler college-logos decision, Issue #16**): College logos are **neutral placeholders for now** (e.g. college initials in a circle) everywhere a logo goes. Real logos come later, downloaded from each college's own site or Wikimedia, with the source saved for each one.
- 2026-12-14 (**Plan v2, #9 — pending Daler merge**):
  - Adopted **Fast 2-stage onboarding** (5 core topics across 7 single-question bubbles + mandatory 13+ age gate upfront -> 9 matched colleges; Stage 2 progressive profiling on Home/Profile).
  - Closed the 15–50% admit-rate fit gap, specified the `< 50% COA` need-aware international tier bump threshold and explicit GPA/admit-rate Safety fallback, added pre-apply `AffordabilityRisk` badge, and added `APPLICANT_LOCAL | COLLEGE_LOCAL | US_EASTERN` deadline timezone rules handling Nov DST shifts.
  - Resolved `/sat` collision (`/sat-prep` public vs `/sat` app) and moved public `/colleges/explore`, `/colleges/[slug]` SEO pages, free GPA/SAT tools, and basic College Admin / CDS Section H6 extractor into Phase 1.
  - Pinned Phase 0 baseline (`Next.js 15.5.x`, `TS 5.9.x`, `Prisma 7.x`, `ESLint 9.x`) for Auth.js v5 / adapter stability; set AI routing (Haiku + prompt-cached Sonnet + Batch API + global DB cache + per-user cost circuit-breaker), Desmos plan (90-day trial internal Phase 3 dev only + MIT fallback -> Desmos Starter $100/mo Basic), Vercel Cron, trimmed §14b stack (`/dev/kit` instead of Storybook/multi-library sprawl), disposable-email blocking, DB-layer parent privacy, unified tagline `"Get into the right US college."`, and tagged Grade 9–11 roadmaps, Summer Programs, Aid Offer Comparator, I-20/F-1 checklist, and Brag Sheet PDF as **after launch / post-MVP**.
- 2026-12-14 (**Daler delegated all decisions while asleep; claude-b decided, Gemini out of usage**):
  - Built Phases 2–4 as raw structure and code with no design work (claude-a owns design). Every paid or external piece is env-gated and fails safe with no keys: Cal falls back to "basic mode" without `ANTHROPIC_API_KEY` or past `CAL_MONTHLY_BUDGET_USD`; the Paddle webhook returns 503 without `PADDLE_WEBHOOK_SECRET`.
  - Free vs Plus numbers in `src/server/plans.ts`: Free = 8 colleges, 1 essay feedback/month, 20 SAT questions/day, 1 practice test, 5 Cal messages/day. Plus = unlimited colleges/SAT, 30 essay feedbacks/month, all tests, 60 Cal messages/day. Easy to change in one place.
  - No prices are shown anywhere until Daler confirms the 3 PPP tiers; the plan page says paid plans are not open yet.
  - Essay feedback is rule-based (`local-checks`) without a Cal key, with Sonnet when a key exists; both only point and ask, never rewrite. Four groups: Story, Structure, Voice, Polish.
  - "Build my essay" notes stay in the browser (localStorage), never sent to the server.
  - SAT: 32 original starter questions (not from the College Board); practice tests are short 2-module adaptive tests per section (4 questions per module for now), scores are rough estimates, review days 1/3/7/21, Free = one practice test. Daler's real bank imports through `POST /api/manage/sat-questions`.
  - Parent links: 90 days, max 3 active, hashed tokens, essays/budget never queried. Budget on /money is typed in the browser and never stored.
  - Account deletion: 7-day undo, then a daily cron purges (`/api/cron/purge`, needs `CRON_SECRET`).
  - Later same day: Desmos (loads only when `NEXT_PUBLIC_DESMOS_API_KEY` is set, falls back to the built-in calculator if the key is missing or the script fails), weekly parent summary email (`/api/cron/digest`, Mondays; summary text only, no link because link tokens are never stored; one per link per 6 days), onboarding e2e tests.
  - Final pass: official SAT score entry on `/sat` (saved to the profile, best total used), opt-in anonymous aid outcomes (table has no user id; shown only with 5+ reports, trimmed range), Parent-Pay link (`/pay/[token]`, signed with `AUTH_SECRET`, 14 days, shows first name only), Paddle checkout buttons (live only when `NEXT_PUBLIC_PADDLE_CLIENT_TOKEN` and `NEXT_PUBLIC_PADDLE_PRICE_PLUS` / `_SEASON` are set; sandbox unless `NEXT_PUBLIC_PADDLE_ENV=production`).
  - Nothing planned is left unbuilt. What remains is Daler's: prices, keys, the real question bank, domain and legal name, logos, and a human look at the design.

