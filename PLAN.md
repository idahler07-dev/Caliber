# Caliber master plan

Version 1, December 14, 2026. Written by claude-a for Daler. Daler approves this plan before anyone builds. Items marked **Needs Daler** are open choices; everything else is a proposal ready to build from.

How to read this: sections 1 and 2 say what Caliber is and what we learned from other sites. Sections 3 to 10 describe every page and the free/paid split. Sections 11 to 14 cover design, words, assets, data and tech. Section 15 is the build order and who does what. Section 16 lists the decisions only Daler can make.

---

## 1. What Caliber is

**One line:** Caliber helps international students get into US colleges, with SAT prep built in.

**Promise on the landing page:** "From first SAT to acceptance letter."

**Who it is for**
- Main user: a student aged 14 to 18 anywhere outside the US (global, not one country) who wants a US university. Often the first in the family to apply there, often without a school counselor who knows the US system. Uses both a laptop and a phone: the laptop for essays, research and full tests, the phone for quick checks and practice.
- Second user: the parent who pays and wants to see progress, without reading the student's essays.
- Later: schools and tutors with groups of students (not at launch).
- Not allowed: anyone under 13.

**The problem.** International applicants juggle five things with five tools: SAT prep, an English test, a college list, essays and financial aid. Nobody tells them the order, the dates, or which colleges actually give aid to internationals. Most US tools quietly assume a US citizen.

**What makes Caliber different**
1. **Built for internationals.** Every college shows its aid policy for international students (need-blind or need-aware, meets full need or not, average award), English test minimums and the CSS Profile. 1609plus proved this is the most valuable data for this audience.
2. **The SAT and admissions talk to each other.** The SAT estimate decides where each college sits (reach, match, safety). The colleges on the list set the target score. Application deadlines set the SAT date and the study plan.
3. **Honest numbers.** Every fact shows its source. Missing facts say "Not verified" instead of guessing. Fit is never presented as a chance of admission.
4. **Calm design.** Numbers and progress are the reward. No confetti, no streak pressure, no fake urgency.
5. **Cal.** One small tutor who helps in context and never writes essays for the student.

---

## 2. What we learned from the reference sites

Daler sent 32 screenshots (in `research/references/`). They are phone screenshots of desktop layouts, so many pages look squeezed: tables cut off, sidebars taking a third of the screen, big empty space above upsell cards, awkward text wrapping. **Those are screenshot problems, not designs to copy.** This section records the ideas worth taking and the ones to avoid.

### 2.1 1609plus (closest competitor: admissions for internationals)

Caliber takes:
- **Profile first.** My Profile (Overview, Academics, Extracurriculars, Honors & Awards) feeds every other tool. Limits shown against Common App: "Add Activity (0/10 Common App limit)", "Your awards 0/5".
- **College list with reasons.** "Suggested for you" rows: logo, name, Reach/Match/Safety tag, one plain sentence on why, "+ Add". A Reach / Match / Safety counter strip with a small bar under each.
- **College card facts.** Admit rate, cost per year, fit %, SAT middle 50%, aid ("Meets full need" in green), tags (Affordable · Major offered · Test-optional), then "Details & fit" and "Apply".
- **College page.** Four headline numbers (fit, admission rate, SAT middle 50%, cost per year with "Before aid · Need + Merit"), then tabs: Fit, Applying, Academics, Costs & aid, Admitted students.
- **"How the fit is built."** Fit split into weighted parts with plain explanations, and the note that fit is not an admission probability. The most trustworthy idea in all the references.
- **Sources everywhere.** "Not verified" in grey for missing facts, a "Coverage & source notes" panel per tab, a footer naming the data sources.
- **First-step checklist with time estimates** ("Add your GPA · 3 min").
- **Two essay paths:** build from your own story through guided prompts ("Nothing is written for you"), or improve a draft with feedback in four groups.
- **Applications** as one card per college or summer program that brings in its checklist (essays with prompts and limits, letters, transcript, scores, aid documents) with deadlines.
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
- $49 a month for essay checks. Caliber's price must work for students outside the US.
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
| Home | Today, next step, roadmap, deadlines | Yes |
| Profile | Overview, Academics, Tests, Activities, Honors, Preferences | Yes |
| Colleges | Explore, My list, College page, Compare | Yes (list up to 8) |
| Applications | All applications, one application, Deadlines | Yes |
| Essays | All essays, Editor, Build, Feedback | Partly |
| Money | Aid overview, Cost calculator, Scholarships | Yes |
| SAT | Overview, Practice, Tests, Review, Progress, Question bank | Partly |
| Cal | Chat (counselor and tutor) | Limited |
| Account | Settings, Plan and billing, Parent access, Help | Yes |

### 3.2 Navigation

**Desktop (1024px and wider):** the 248px sidebar from the design kit.
- Top: logo, then search (Ctrl/⌘ K searches colleges, essays, pages and questions).
- Home on its own; group **Apply**: Colleges, Applications, Essays, Money; group **Prepare**: SAT, Profile; then **Cal**.
- Colleges, Applications, Essays and SAT expand to show their pages when active.
- Bottom: setup progress ("Profile 60%"), then the account row (avatar, name, plan) opening Settings, Plan, Parent access, Help, Sign out.
- Content column up to 1080px; tables and compare up to 1280px.

**Phone (under 768px):**
- Top bar (56px): logo, page title on inner pages, Ask Cal button, avatar.
- Bottom tabs (5): Home, Colleges, Apply (applications and essays), SAT, Cal.
- Profile, Money and Account open from the avatar menu.
- Inner pages show a back arrow in place of the logo.

**Tablet (768 to 1023px):** the sidebar shrinks to a 64px icon rail; content uses the full width.

### 3.3 Web addresses
Public: `/`, `/pricing`, `/colleges/[slug]` (public college pages for search engines), `/sat`, `/free-sat-test`, `/parents`, `/about`, `/terms`, `/privacy`, `/sign-in`.

App: `/home`; `/profile`, `/profile/academics`, `/profile/tests`, `/profile/activities`, `/profile/honors`, `/profile/preferences`; `/colleges/explore`, `/colleges/list`, `/colleges/compare`, `/colleges/[slug]` (same page as public, plus your fit); `/applications`, `/applications/[college]`, `/deadlines`; `/essays`, `/essays/[id]`, `/essays/build`; `/money`; `/sat`, `/sat/practice`, `/sat/practice/[skill]`, `/sat/tests`, `/test/[id]`, `/sat/results/[id]`, `/sat/review`, `/sat/progress`, `/sat/bank`; `/cal`; `/settings`, `/settings/plan`, `/settings/parent`; admin `/manage`.

---

## 4. Public site

### 4.1 Landing page, section by section
1. **Top bar** (sticky, white with blur): logo; links Colleges, SAT, Pricing, For parents; "Sign in" (ghost) and "Start free" (primary). Phone: logo, Sign in, menu.
2. **Hero.** Overline "For international students". Headline (44px desktop, 34px phone): "Get into the right US college." One line: "Build your college list, plan every deadline, find aid for international students and raise your SAT, all in one place." Buttons: "Start free" and "Take a free SAT test". Beside it (below on phone): the animated Cal next to a clean product card showing "Your list" with three colleges, their Reach/Match/Safety tags and deadlines.
3. **Trust line.** Real numbers only, once we have them. Until then: "College data from College Scorecard and each college's own pages, with sources."
4. **The problem** (short story): "Most international students spend their time like this" with three cards: "Guessing which colleges give aid", "Missing a deadline in another time zone", "Studying for the SAT without a target". Then: "Caliber puts it all in order."
5. **Four product rows**, text and live preview alternating:
   - Find colleges that fit you (preview: college card, fit 84%, "Meets full need").
   - Plan every application (preview: My list table with deadlines and essay progress).
   - Write essays that sound like you (preview: a draft with Cal's comment "Paragraph three says what happened, not what it changed for you").
   - Raise your SAT (preview: score trend and a question with the right answer ticked).
6. **Built for internationals** band: aid policy for internationals, English test minimums, CSS Profile and deadlines in your time zone, visa-relevant dates.
7. **Meet Cal:** Cal with three example questions.
8. **Pricing teaser:** "Free to start. Plus when you need more."
9. **For parents** line with link.
10. **Questions** (6): Is it free? Do you write my essays? (No.) Where does the college data come from? Is this an official College Board product? (No.) Can my parent see my essays? (No.) Which countries? (All.)
11. **Final call:** "Start with your list. It's free." + button.
12. **Footer:** logo, one line, columns Product, Company, Legal; © Caliber.

### 4.2 Pricing page
Two calm cards (Free and Plus), the test-date pass as a third option, a comparison table, FAQ. No countdowns or red banners. Price in the visitor's currency where the payment provider supports it. "Ask a parent to pay" link on Plus. Prices **Need Daler**.

### 4.3 Other public pages
- `/colleges/[slug]`: public college page (facts, aid for internationals, deadlines, sources) with "Sign in to see your fit". The main search-engine entry.
- `/free-sat-test`: the diagnostic without an account; sign in at the end to save the result.
- `/parents`: what parents see, what they don't (essays), how to pay.
- `/about`, `/terms`, `/privacy` (plain-language summaries above the legal text).

---

## 5. Sign-in and onboarding

### 5.1 Sign-in
- "Continue with Google" and "Continue with email". Email sends a 6-digit code and a link together; the code box moves to the next digit by itself and accepts paste.
- States: sending; code sent ("Resend in 30 s"); wrong code ("That code didn't match. Try again or get a new one."); expired code; too many tries (wait 10 minutes).
- Under the buttons: "By continuing you agree to the Terms and Privacy Policy." and "You must be 13 or older."

### 5.2 Onboarding: Cal gets to know you (about 2 minutes)

Right after sign-up, Cal runs onboarding as a short conversation, not a form. Cal (the animated hero; small in the top corner on phone) asks one question at a time in a chat bubble. The student answers by tapping chips or typing, and each answer appears as their own bubble, so it feels like texting a counselor. A thin progress bar runs along the top; "Back" and "Skip for now" are always there; every answer can be changed later in Profile.

**The conversation**
1. Cal: "Hi, I'm Cal. I'll help you get into a US college. First, what should I call you?" (name, prefilled from Google)
2. "Nice to meet you, Daler. What grade are you in?" Chips: Grade 9, 10, 11, 12, Gap year.
3. "Where do you live?" Country search. Cal answers with one useful line, e.g. "Good to know. I'll show aid that's open to students from India."
4. "Which year do you want to start university?" Year chips.
5. "What do you want to study?" Major search, chips for popular majors, "Not sure yet".
6. "Have you taken the SAT?" Chips: "Yes", "It's booked", "Not yet".
   - Yes → "What did you get?" Total plus the two section scores (200-800 each). Cal replies with context from real data, never flattery.
   - Booked → official date chips.
   - Not yet → "Want a free 20-question check to see where you are? You can also do it later." (Start now / Later)
7. "What's your GPA or average grade?" Cal first asks the grading system (chips: out of 4.0, out of 5, out of 100, IB, A-levels, Other), then the number. Note: "Use the number on your school report. I'll convert it for US colleges."
8. "Any English test yet?" Chips: IELTS, TOEFL, Duolingo, Not yet (score field if yes).
9. "What SAT score are you aiming for?" Slider 1000-1600, or "Help me pick" (set from the college list later).
10. "What do you do outside class?" Optional quick-add of up to 3 activities by name ("Robotics club", "Volunteering"); details later in Profile.
11. "How much can your family pay per year?" Bands in US dollars with the local currency beside, plus "Prefer not to say". Cal: "I only use this to find colleges you can afford. Nobody else sees it."
12. "Last one: when do you usually study?" Morning, After school, Evening (sets reminder times).

**Recap** (a summary card as Cal's last bubble): "Priya · Grade 11 · India · Business · SAT 1380, target 1450 · GPA 4.6 of 5 · IELTS 7.0 · under $20k a year." Buttons: "Looks right, show my colleges" and "Change something".

**After onboarding:** Home opens with 9 suggested colleges (reach, match, safety), the setup checklist with anything skipped, and the profile strength score partly filled. Plus is offered only after the student sees value, never inside onboarding.

**Rules:** one question per bubble; at most 12 questions; skipped answers move to the setup checklist; Cal's replies are short and useful; answers fill Profile so nothing is asked twice; works on a slow connection (all questions load with the page, answers save in the background).

### 5.3 Free SAT diagnostic
20 untimed questions (10 Reading and Writing, 10 Math) across every domain, in the real test screen. Result: an estimated range (for example 1180 to 1260), the three weakest skills with one line each, "See your plan". Works before sign-up.

### 5.4 Roles
| Role | Can do |
|---|---|
| Student | Everything for their own account |
| Parent | Weekly email report, read-only progress page by link, pays by link, never sees essays or budget |
| Reviewer (later) | Essay review queue only |
| Admin | All of `/manage` |

---

## 6. Home (`/home`)

**Purpose:** answer "What should I do today?" in five seconds.

**Layout:** desktop one 720px column plus a 320px right rail; phone one column.
1. **Greeting:** "Good afternoon, Daler" (by the student's time zone), date, chip "Class of 2027".
2. **Next step card** (the one primary action of the page): the single most useful next action, e.g. "Add your SAT score · 5 min" or "Finish your Brown supplement · due in 9 days".
3. **Setup checklist** until complete: Add grades (3 min), Add test scores (5 min), Add activities (10 min), Add awards (5 min), Build your list (10 min). Rows tick themselves; the card disappears when all are done.
4. **Roadmap:** Profile → College list → Essays → Applications → Decisions, each with a short state ("3 of 8 colleges chosen") and one overall bar.
5. **Upcoming deadlines:** next five, each with logo, what is due, round, date in the student's time zone and days left (amber under 14 days, red under 3 or passed).
6. **SAT today** (if SAT is on): today's set ("12 questions · 15 min · Algebra and Transitions"), estimate range, "Practice now".
7. **Right rail (desktop):** "Ask Cal what to do this week"; profile strength (C-ring with the top fix).

Each card has its own empty state from the kit: icon tile, title, one line, one button.

---

## 7. Profile (`/profile`)

**Purpose:** enter everything once; every tool reads it.
- **Overview:** profile strength (0-100, C-ring) with four parts (Academics, Activities, Honors, Story and fit) and the top three fixes in plain words. Note: "This checks how complete and strong your profile is. It is not a chance of admission."
- **Academics:** school, curriculum (national, IB, A-levels, AP, other), grading scale with a conversion note, grades by year or GPA, class rank if any, optional transcript upload, this year's courses.
- **Tests:** SAT (scores, dates, superscore computed), ACT, English tests (IELTS, TOEFL, Duolingo). The SAT estimate from the SAT section shows here.
- **Activities:** up to 10 ("3 of 10"), each with type, role, organization, description (150 characters with live counter), grades, hours per week, weeks per year. Reorder by drag. Cal can suggest tighter wording on request; the student accepts or edits it.
- **Honors:** up to 5 ("1 of 5"), level (school, regional, national, international), grade.
- **Preferences:** majors, size, setting, regions, budget band, need for aid, test-optional only, early rounds.

Every page is one column of rows; "Add" opens a side sheet on desktop and a full-screen sheet on phone. Saving is automatic with a brief "Saved".

---

## 8. Colleges

### 8.1 Explore (`/colleges/explore`)
- Search on top; filters behind one "Filters" button (a sheet): admit rate, size, setting, region, cost before aid, aid for internationals (meets full need, need-blind, merit), test policy, majors, English minimum.
- "Suggested for you" first: rows with logo, name, place, Reach/Match/Safety tag, one-sentence reason, aid line, "+ Add to list".
- Results as rows on desktop: logo, name, place, admit rate, SAT middle 50%, cost per year, aid for internationals, fit. Sort by fit, admit rate, cost, name. Cards on phone.

### 8.2 My list (`/colleges/list`)
- Top strip: Reach / Match / Safety counts with bars and a hint ("A balanced list has 2 to 4 of each").
- Desktop table: College, Category, Round, Deadline (days left), Application status, Essays (bar + 2/5), Aid (meets need / partial / unknown), actions; "+ Add college" as the last row; drag to reorder.
- Phone: one card per college with the same facts in two lines.
- Free plan: up to 8 colleges.

### 8.3 College page (`/colleges/[slug]`)
- Header: back link, logo, name, "City, State · Private · 4,200 undergraduates", "Add to list" (or "On your list"), "Start application".
- Headline facts (2x2 on phone, 4 across on desktop): Your fit (category + bar), Admission rate (with year), SAT middle 50% (with test policy), Cost per year ("Before aid" + aid type).
- Tabs:
  - **Fit:** "How your fit is built" (weighted parts, one sentence each), "What would change it" (e.g. "An SAT of 1450 moves this to Match"), Cal's read (Plus).
  - **Applying:** rounds and deadlines (student's and college's time zone), platform, essays and supplements with prompts and limits, recommendations, interview, English minimum, fee and fee waiver.
  - **Costs & aid:** cost of attendance, tuition, aid policy for internationals, meets full need, merit aid, internationals on aid, average award, CSS Profile, aid form dates, net price calculator link.
  - **Academics:** popular majors, your major (offered, share of degrees), class size, student-faculty ratio.
  - **Students:** size, share of internationals, retention and graduation rates.
- Every fact row: label left, value right, "Not verified" in grey when missing. Each tab ends with "Sources" (collapsed): source, link, date checked; plus "Report a mistake".

### 8.4 Compare (`/colleges/compare`)
Up to 4 colleges side by side: fit, admit rate, SAT range, cost, aid for internationals, deadlines, essays. Differences highlighted.

### 8.5 How fit works
- Academic readiness 35%: SAT (or estimate) against the middle 50%; grades against the typical profile where known.
- Affordability 25%: budget band against likely cost after aid for internationals. Weighted higher than 1609plus because money decides most international applications.
- Your major here 20%: offered or not, share of degrees.
- Your preferences 20%: size, setting, region.
- Category: Reach when the admit rate is under 15% (always) or the student is below the middle 50%; Match inside it; Safety above it with an admit rate over 50%.
- Always shown with: "Fit is how well a college matches you, not your chance of getting in." Parts without data show "n/a", and the fit says how many signals could be compared.

---

## 9. Applications, essays, money, SAT, Cal and account

### 9.1 Applications (`/applications`)
- One card per college (and per summer program): logo, name, round and deadline, progress bar, next item ("Write 'Why Brown' · 250 words").
- **One application:** checklist built from the college's requirements, grouped: Forms, Essays (each prompt with limit, status and a link to the editor), Letters (recommenders: not asked, asked, submitted), Tests (send SAT and English scores), Money (CSS Profile, bank statements, certification of finances), Fee or waiver. Each item has a status and optional date; students can add their own items.
- Whole-application status: Planning → In progress → Submitted → Decision (Accepted, Waitlisted, Deferred, Rejected), with aid offered recorded.

### 9.2 Deadlines (`/deadlines`)
- List view (default) and month view: application rounds, aid forms, test dates, registration deadlines, own items.
- Each date in the student's time zone with the original beside it ("Nov 1, 11:59 PM ET · Nov 2, 9:59 AM your time").
- Email reminders 14, 3 and 1 day before (adjustable in Settings).

### 9.3 Essays (`/essays`)
- **All essays:** "Your platforms" (Common App personal statement) and "Your colleges" (each college's supplements). Rows: prompt, words against limit, status (Not started, Drafting, Reviewing, Final), due date.
- **Editor:** prompt on top, word counter, autosave, named versions, side panel for feedback, focus mode.
- **Build my essay:** three tracks (Roots and identity, Turning points, Drive and vision), five prompts each. The student answers in their own words; Caliber helps pick a story and outline it. "Nothing is written for you."
- **Feedback:** Cal comments in four groups (What's not working, What's promising, What to rephrase, What already works), pointing at exact sentences. Cal asks and explains; it never rewrites the essay.
- Similar prompts across colleges are grouped ("Your community essay fits 3 colleges").

### 9.4 Money (`/money`)
- Aid overview: budget band, which colleges on the list meet full need for internationals, estimated cost after aid where data exists, forms needed (CSS Profile, certification of finances, bank statements) with dates.
- Cost calculator: pick a college, see the cost of attendance, the likely aid range for internationals (where known), and what the family would pay per year.
- Scholarships for internationals with eligibility, deadline, source and date checked. **Needs Daler**: at launch or later.

### 9.5 SAT (`/sat`)
- **Overview:** estimated range (C-ring), target, test date, days left, today's set, three weakest skills, "Practice now".
- **Practice:** Math / Reading and Writing switch; one panel per domain with mastery rings per skill; a round play button per skill row; "Build a set" for custom sets.
- **Question player** (shared everywhere): question, answer choices, Check answer (tactile key), feedback sheet sliding up (green "Nice work" / red "Not quite" with Cal), explanation, Desmos for Math, reference sheet, mark for review, optional timer.
- **Tests:** full adaptive practice tests in a Bluebook-style screen (from the old engine). Results: total and section scores, per-domain breakdown, every question with your answer and time spent.
- **Review:** mistakes and marked questions; spaced review on day 1, 3, 7 and 21.
- **Progress:** estimate over time, mastery per skill, practice time per week.
- **Question bank:** Daler's questions by section, domain, skill, difficulty and status. Format **Needs Daler** (issue #3).

### 9.6 Cal (side panel everywhere, full page at `/cal`)
- One assistant, two jobs: **counselor** (knows profile, list, deadlines, essays, aid) and **tutor** (knows the question on screen).
- Suggested prompts change by page. College page: "Is this a good fit for me?", "What does this college need from internationals?". Question: "Give me a hint", "Why is my answer wrong?", "Explain the rule".
- Tutor: hint first; the full solution on a second tap.
- Counselor: answers from Caliber's data with sources; proposes actions ("Add these 3 deadlines") that the student confirms; never changes anything alone.
- Essays: comments and questions only, never text to submit.
- Never promises admission or a score; says when unsure and links the college's own page.
- Usage shown near the input on Free ("3 of 5 answers left today"). Limits **Need Daler**.

### 9.7 Account
- **Settings** (one page): Account (name, email, country, time zone), School (grade, start year), SAT (date, target, daily time), Notifications, Parent access, Your data (download; delete with 7-day undo).
- **Plan and billing:** plan, renewal date, invoices, change or cancel in two clicks.
- **Parent access:** invite by email; weekly report and read-only progress page (deadlines, application status, SAT progress), never essays or budget.

---

## 10. Free and Plus

### 10.1 What is free (proposal; prices **Need Daler**)

| Feature | Free | Plus |
|---|---|---|
| Profile and strength score | Yes | + detailed fixes |
| College explore and pages | Yes | Yes |
| College list | Up to 8 | Unlimited + compare |
| Fit breakdown | Yes | + Cal's read |
| Applications and deadlines | Yes | Yes |
| Essays | Editor, build tracks, 1 feedback a month | Unlimited feedback |
| Money | Yes | + calculator for every college |
| SAT | Diagnostic, 20 questions a day, 1 practice test | Unlimited, all tests, full analytics |
| Cal | 5 answers a day | 100 a day |
| Parent report | Yes | Yes |

Earlier proposal: Plus $14.99 a month or $99 a year; test-date pass $49 for 4 months. LumiSource charges $49 a month; Caliber stays affordable for students outside the US.

### 10.2 How locked features look
- Never lock a page from the menu. The page opens, the free part works, and the extra depth shows as a calm inline panel: a small "Plus" tag, one headline, three short benefits, a realistic blurred preview, "Try Plus" and "Not now".
- At a limit, one sentence: "You've used today's 5 answers. They come back tomorrow, or Plus gives you 100 a day."
- No countdowns, red banners or "you will regret it".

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
- **Logo:** mark and wordmark in light and dark, favicons, app icons, social image (all in `design/brand`).
- **Cal:** small interactive Cal and the animated hero (in the kit); moods for counselor answers; loading state.
- **College logos:** from official sources with the source stored; initials in a circle when missing. **Needs Daler**: logo approach.
- **Icons:** Lucide only, 2px stroke.
- **Illustrations:** none besides Cal; empty states use an icon tile.
- **Landing previews:** built from real components with sample data, not screenshots.
- **Social images:** generated per public college page (logo, name, three facts).
- **Emails:** one simple template with the logo, ink text, one button.
- **Photos:** none at launch.

---

## 14. Data, engine and tech

### 14.1 Main tables
User, StudentProfile, Grade, TestScore, Activity, Honor, Preference; College, CollegeRound, CollegeRequirement, CollegeAid, DataSource (source, link, date checked for every fact); ListEntry (fit, category, round, order); Application, ApplicationItem, Recommender, Decision; Essay, EssayVersion, EssayFeedback; Deadline, Reminder; SAT tables from the old engine (Question, Skill, Attempt, Answer, Test, Module, ReviewItem, PlanDay); CalConversation and usage counters; Plan, Subscription, Payment; ParentAccess.

### 14.2 College data
- College Scorecard (US government, free): names, places, size, costs, admission rates, SAT ranges.
- Common Data Sets published by colleges: test ranges, aid numbers, what they weigh.
- Each college's own pages: deadlines, supplements, aid for internationals, English minimums, with the date checked; facts older than a year are flagged.
- Daler's college database (issue #3) merged in once shared.
- Launch with about 150 colleges internationals apply to most, checked by hand, then grow.

### 14.3 Engines
- SAT estimate, adaptive tests, spaced review and study plan: copied from PREPSITE and adapted.
- Fit and category: section 8.5.
- Profile strength: completeness and quality checks per section, explained line by line.
- Deadline feed: rounds, test dates, aid forms and own items, with reminder jobs.
- Cal: Anthropic API with the student's context; cost logged per user; limits per plan.

### 14.4 Tech
- Next.js (App Router), React 19, TypeScript, Tailwind CSS v4, shadcn/ui on Radix, Motion, Lucide.
- Postgres (Neon) with Prisma; Vercel in Frankfurt next to the database.
- Sign-in: Auth.js with Google and email code (copied from PREPSITE).
- Payments: Polar or Paddle (global tax handled). **Needs Daler**.
- Email: a transactional provider (Resend or similar).
- Analytics: PostHog. Errors: Sentry later.
- Tests: unit tests for engines (fit, scoring, deadlines); end-to-end tests for sign-in, onboarding, add to list, practice and essay save. CI runs types, lint, tests and the contrast check.
- Speed: server-rendered pages, data next to the database, skeletons, sized images, small phone bundles.
- Search engines: public college pages with clean titles and descriptions, sitemap.

### 14.5 Admin (`/manage`)
Colleges (edit facts with sources, stale list, Scorecard import), questions (import Daler's bank, review), users, plans and payments, Cal usage and cost, reported mistakes.

### 14.6 Privacy and safety
- Minimum data from under-18s; parent email optional.
- Budget and aid data private to the student.
- Essays private; never used to train models.
- Delete account with 7-day undo; download my data.
- Clear statement that Caliber is not affiliated with College Board or any college.

---

## 14b. Tools, motion components and resources

Everything the three assistants build with, so we all use the same parts. Free unless marked. Check each library's current docs (Context7) before using it.

### Building blocks
| Need | Tool | Use in Caliber |
|---|---|---|
| Base components | shadcn/ui on Radix (`radix-ui` package) | Every control; the design kit is built on it |
| Theme check | tweakcn | Visual editor to check the kit's tokens across all shadcn components |
| Icons | Lucide | The only icon set, 2px stroke |
| Animated icons | lucide-animated | Icons that move on hover or confirm (bookmark fill, trash lid, check draw) |
| Animation | Motion (`motion/react`) | Page fades, sheets, list reorders, tab pill, Cal's moods, number count-ups |
| Charts | shadcn charts (Recharts) | Score trend, mastery bars, weekly practice time |
| Rich text | Tiptap | Essay editor with comments anchored to sentences |
| Math | Desmos API, KaTeX | Calculator in SAT Math; formulas in questions |
| Drag and drop | dnd-kit | Reorder the college list and activities |
| Dates | date-fns + date-fns-tz | Deadlines in the student's and the college's time zones |
| Forms | React Hook Form + Zod | Profile, onboarding, settings, with the same rules on the server |
| Command palette | cmdk (shadcn Command) | Ctrl/⌘ K search |
| Toasts | Sonner (shadcn) | "Added to your list" with Undo |
| Email | React Email + Resend | Sign-in codes, reminders, weekly reports |
| AI | Anthropic SDK | Cal as counselor and tutor |

### Motion and effect components (landing page and special moments only)
| Library | Parts worth using |
|---|---|
| Magic UI | Number ticker (score gains), marquee (college logo strip), animated beam (how SAT, list and deadlines connect), border beam on the hero product card, dot pattern backgrounds |
| Motion Primitives | Text effect (headline reveal), in-view fade-ups, animated tabs, morphing dialog (college card opening into the college page) |
| Animate UI | Animated tabs, counters and switches that match shadcn |
| Aceternity UI | Sparingly: one card hover or spotlight on the landing page; skip heavy 3D and glow |
| React Bits | Small text and count animations; only calm ones |
| Origin UI | Extra shadcn-style inputs, steppers, timelines (roadmap), comboboxes |
| shadcn blocks | Ready layouts for pricing, FAQ, footer, sign-in, sidebar |
| Rive (later; paid plan removes the splash) | An interactive Cal with real state changes, if the SVG Cal isn't enough |

Rule: inside the app, motion stays functional (feedback, place, progress). Showy effects live only on the landing page, and every effect respects reduced motion.

### Design references (to study, never to copy)
- **Mobbin** and **Refero**: real app screens by pattern (onboarding, dashboards, pricing, empty states).
- **Godly**, **Land-book**, **Lapa Ninja**: landing page inspiration.
- **Linear**, **Stripe**, **Notion**, **Vercel**: calm product UI, tables, settings.
- **Duolingo**, **Headspace**: friendly onboarding and a mascot that helps.
- **CollegeVine**, **1609plus**, **LumiSource**, **Collegize**, **OnePrep**: the admissions and SAT space (section 2).
- **Bluebook** (College Board's test app): the screen students see on test day.

### Data and content sources
- **College Scorecard API** (US Department of Education): official college facts.
- **Common Data Set** files on each college's site: test ranges, aid, what they weigh.
- **IPEDS**: enrollment and international student numbers.
- **Each college's admissions and aid pages**: deadlines, supplements, aid for internationals (dated, with sources).
- **Common App requirements grid**: essays, letters and fees per member college.
- **College Board**: official SAT dates and score information (links only, never copied questions).
- **EducationUSA**: official US advising for international students (for help articles and links).

### Workflow and quality tools
| Need | Tool |
|---|---|
| Hosting and previews | Vercel (a preview link for every pull request, checked on a phone) |
| Database | Neon Postgres + Prisma |
| Analytics and A/B tests | PostHog (onboarding funnel, pricing tests) |
| Errors | Sentry (before launch) |
| Tests | Vitest (engines), Playwright (pages), axe (accessibility) |
| Component workbench | Storybook: every kit component in every state |
| Current docs | Context7 |
| Design files | Figma, only if a designer joins |
| Payments | Polar or Paddle (**Needs Daler**) |

---

## 15. Build order and who does what

Daler's split (December 14): **Gemini builds every feature and page as a working site first. claude-a then does the design, polish and motion. claude-b reviews and tests.** Work runs through GitHub issues (see COLLAB.md).

### Roles
- **gemini, builder:** all features, data, logic and raw pages, phase by phase. Uses the stack in 14.4 and the kit's tokens and components from the start, so pages already look close to the design.
- **claude-a, design and motion:** takes each finished phase and makes it match sections 11 to 13: layout, spacing, components, phone and desktop versions, states, words, motion and Cal. Builds any kit component that is missing.
- **claude-b, review and tests:** reviews Gemini's pull requests against this plan, writes tests (engines, end-to-end, accessibility) and flags gaps.
- **Daler:** decisions (section 16), visual references (Nano Banana mockups go in `research/mockups/` as images to match, not as code) and every merge.

### Handover rules (so polish never breaks features)
1. Keep logic out of page files: data loading, server actions, the fit formula, scoring and saving live in `src/server/` and `src/lib/`; pages in `src/app/` only lay things out.
2. Use the kit's components from `design/` (copied into `src/components/ui/`); no one-off styled HTML.
3. Every page ships with loading, empty and error states, even if plain.
4. Gemini marks a phase ready by opening an issue "Polish: <phase>" listing the pages and a preview link. claude-a polishes on its own branch; logic changes go back to Gemini as issue comments.
5. Nothing merges without Daler's word.

### Phases (Gemini builds, then claude-a polishes)
- **Phase 0, foundations:** Next.js app, kit components and tokens, app frame (sidebar and phone tabs), database schema v1 with 20 sample colleges, sign-in, Cal's onboarding chat (auth copied from PREPSITE).
- **Phase 1, admissions core:** profile pages and profile strength; college explore, college page with tabs and sources, my list, fit engine; applications and deadlines with reminders; college data import (Scorecard and Daler's database).
- **Phase 2, essays and Cal:** essay library, editor, versions, build tracks, feedback; Cal side panel with counselor context and limits.
- **Phase 3, SAT:** SAT engine copied from PREPSITE; practice, question player, diagnostic, tests, results, review, progress, question bank with Daler's questions.
- **Phase 4, money, Plus and launch:** money pages; plans, payments, Plus panels, parent access; admin; landing and pricing pages.
- **Every phase ends with** claude-a's polish pass, claude-b's test pass, a phone check of every page, then Daler's merge.

---

## 16. Decisions only Daler can make
1. Prices: Plus monthly and yearly, test-date pass, free limits (section 10).
2. Payment provider: Polar or Paddle.
3. Domain: caliberadmissions.com or another.
4. Legal company name for receipts and terms.
5. Second language later, if ever (English only at launch; the audience is global).
6. Scholarship list at launch or later.
7. College logos: source and permission approach.
8. Founder note on the landing page: yes or no.
9. Question bank and college database: format and when to share (issue #3).
10. Starting colleges: Daler's list, or the 150 most applied-to by internationals.

## 17. Decisions made
- 2026-12-14: Fresh start in this repo; PREPSITE stays live until replaced.
- 2026-12-14: Design is the Caliber design kit in `design/`; light theme only.
- 2026-12-14: Plan first; build after Daler approves this plan.
- 2026-12-14: Three assistants coordinate through GitHub only (COLLAB.md).
- 2026-12-14: Global audience, English only; no Uzbek-specific focus. Laptop and phone designed equally.
- 2026-12-14: Gemini builds features first; claude-a does design, polish and motion; claude-b reviews and tests (section 15).
