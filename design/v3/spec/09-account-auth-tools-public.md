# 09 Profile, settings, sign-in, free tools, public pages, errors

## 1. Profile (`/profile`)

### 1.1 Desktop (content column 960)
- Title "Profile", description none. Right: nothing (fields save as they change; a toast "Saved" confirms).
- Profile strength card at the top (1609plus pattern): left a ring 120 with `num-l` "72" + `caption` "out of 100"; right, 4 dimension rows (Academics, Testing, Activities, Essays), each label `body-sm` + bar 200 + value `caption` tabular; under them two short lists side by side: "Strengths" (2 rows with `--ok` dots) and "Work on" (2 rows with `--warn` dots), one sentence each. No "badges", no "Affordability Risk" labels; cost wording is "Can you afford it".
- Below: sections as cards, each with a header `title` + one-line description `body-sm` muted, and an inline-edit form inside (2-column field grid, 24 column gap, 20 row gap):
  1. "About you": first name, last name, class year (segmented), high school name, country of school (select with flags).
  2. "Grades": grading scale (select), grade, curriculum (IB, A-levels, national, US, other), live US GPA result row (as onboarding step 3).
  3. "Tests": SAT status (segmented "Taken" / "Not yet"), current SAT (number 400–1600 step 10), target SAT, next SAT date; English test select + score.
  4. "Activities": a list (02 section 9 rows, 64 tall): activity title 15/22 500, organisation and role `body-sm` muted, hours/week and weeks/year right `caption` tabular; drag to reorder (top 10 matter, a thin divider labelled `caption` muted "Common App shows the first 10" after row 10); "Add activity" ghost S opens a modal with the fields (Activity type, Position, Organization, Description with 150-character counter, Grades, Timing, Hours/week, Weeks/year).
  5. "Honors": list like activities ("Add honor"), fields Title, Level (School, State/Regional, National, International), Grades.
  6. "College preferences": intended majors (chips), campus size (option chips), setting (option chips), US regions (chips), budget per year (slider, the same number as Money & aid; helper "Private. Only you see this.").
- Section save behaviour: fields save on blur; the section header shows `caption` muted "Saved" for 1.2 s.

### 1.2 Phone
Ring card stacked (ring 96 left, dimensions right as a compact list); sections as collapsible cards (closed by default except the first incomplete one); field grid single column.

## 2. Settings (`/settings`, `/settings/plan`, `/settings/data`, `/settings/parent`)

### 2.1 Layout (desktop)
- Title "Settings". Left sub-nav 200 wide (vertical list, items 36, radius 10, active bg `--surface-2`, text `--ink`): "Account", "Plan & billing", "Your data", "Parent access". Content column 640 to its right, 48 gap.
- Settings rows (02 section 9 variant): label `body` 500 + description `body-sm` muted left; control right (switch, select, button). Grouped in cards with `title` headers.

### 2.2 Account
- Card "Account": Email (read-only text + "Change" link), Name, Time zone (select with search; default from the browser, shows the current local time `caption` muted "Now 3:27 PM"), Date format (select), Week starts on (segmented "Sunday"/"Monday").
- Card "Notifications": switches: "Deadline reminders" (with a select "7 days and 1 day before"), "Weekly plan email", "Practice reminders".
- Card "Danger zone" is not titled that way: title "Delete account", body `body-sm` muted "Deletes your profile, lists, essays and practice history.", Danger button M "Delete account" (opens a modal requiring typing the email).

### 2.3 Plan & billing
- Current plan card: plan name `h3` "Free" or "Plus", price line, renewal or end date `body-sm` muted ("Renews Nov 16" / "Ends Dec 6"), button secondary M "Change plan" or "Cancel plan" (ghost, `--bad-ink` text).
- Plans: the three pricing cards from the landing page (03 section 9), compact (padding 24), with the current plan's button replaced by a disabled "Current plan".
- Billing history: table (Date, Description, Amount, Invoice link ↗).
- If checkout isn't live, buttons open the same "Notify me" modal; no paragraph about plans not being open.

### 2.4 Your data
- Card "Download your data": `body-sm` muted one line + secondary M "Download (.zip)".
- Card "What Caliber stores": a 5-row list (Profile, Lists, Essays, Practice history, Cal chats), each with a right-aligned "Delete" link `--bad-ink` (confirm modal).

### 2.5 Parent access
- Card "Invite a parent": email field + primary M "Send invite"; helper `caption` "They get a read-only link to your plan. You can turn it off anytime."
- List of active links: email, "Last viewed 2 days ago" `caption`, switch "Active", ghost "Remove".

### 2.6 Phone
Sub-nav becomes the Settings home list (52 rows with chevrons); each opens its page with a back link.

## 3. Sign in (`/sign-in`, `/login` redirects here)

### 3.1 Desktop
- Split screen: left half form on `--surface`, right half `--tint-sage` panel with Cal 200 (pose "wave") centred and one line under it `body-lg` `--ink-2` "Your plan is waiting." No product screenshot, no testimonial.
- Form column 360 centred vertically in the left half: logo lockup 28 at the top (48 above the title), title `h1` 36/44 "Sign in to Caliber", `body` muted "New here? Signing in creates your account." 32 below: "Continue with Google" secondary L full width with the Google "G" mark 18 (only rendered when Google sign-in works; otherwise this button and the divider are absent; never a disabled button with an explanation). Divider "or" (`caption` muted between two hairlines), email field (44), primary L full width "Continue with email". Footer `caption` muted "By continuing you agree to the Terms and Privacy Policy." with links.
- Code step: title "Check your inbox", `body` muted "We sent a 6-digit code to alex@email.com." Six boxes 48 x 56 radius 10, gap 8, `num-s` centred, auto-advance, paste fills all, Backspace moves back; on a wrong code (no shaking) boxes turn `--bad-ink` border and a message appears below. Link S "Resend code" (disabled with countdown "Resend in 0:42"), link S "Use a different email".
- Loading: primary button shows the spinner and "Sending code".

### 3.2 Phone
Single column, no art panel; Cal 64 above the title; buttons full width; the code boxes 44 x 52.

## 4. Free tools (public, `/tools/*`)

Shared tool page frame (desktop): public header; tool hero: icon tile 48 (image-prompts.md section 4) + `h1` 36/44 + one line `body-lg` muted, left-aligned in a 960 column; the tool in a card (radius 24, padding 32); under it, one "Save your results" card (tinted `--tint-sage`, Cal 64, `body` "Save this to your plan and get a college list that fits.", primary M "Create free account"). No "Account" tags, no ads, no long SEO paragraphs above the tool (any explanatory text goes below the tool as a 3-question FAQ accordion).

### 4.1 GPA converter
- Inputs row: Country (select with flags), Grading scale (select, prefilled), then a dynamic grade entry: either one overall grade field, or a table of subjects (Subject, Grade, Credits) with "Add subject" ghost S.
- Result panel right (desktop) / below (phone): `num-xl` "3.8" + `caption` "US GPA (unweighted, 4.0 scale)", and a 4.0 scale bar with the value marked; a one-line note on how US colleges read it.

### 4.2 English test converter
- Segmented "IELTS" / "TOEFL" / "Duolingo"; score input with stepper; result: a 3-column comparison card (the other two tests' equivalents `num-l`) and a list "Meets the minimum at" with up to 8 colleges from the student's list (signed in) or popular colleges (logo 28 + name + minimum).

### 4.3 Round checker
- Inputs: citizenship (select), school country, need financial aid (switch), list of colleges (search multi-select with logos).
- Result: per college a row: logo + name, then round chips that are allowed (Action variant) and those that aren't (Neutral, `--ink-faint` text) with a one-line reason on hover/tap ("ED is binding; you need to compare aid offers."). No page-level disclaimer; remove "Each college's own rules come first."

### 4.4 Essay grader
- Prompt (optional) textarea + essay textarea (min 240 tall, word counter); primary L "Grade my essay".
- Result: the same feedback panel as the editor (08 section 2.1) laid out full width: score, rubric bars, 3 ranked fixes. Then the "Save your results" card.

## 5. SAT prep landing (`/sat-prep`, public)
A shorter version of the landing page focused on the SAT: hero ("Raise your SAT score with less guesswork."), the SAT and Focus states of the scroll story (2 steps, 200vh), the Focus/Bluebook showcase (03 section 6), numbers band (questions, tests), pricing (test-date pass highlighted), final CTA. Same specs as 03.

## 6. Legal pages (`/terms`, `/privacy`)
Reading column 720, `h1` title, `caption` muted "Last updated Dec 1, 2026", table of contents card (links to h2 anchors), body `body` 16/26 `--ink-2`, h2 24/32 with 48 top margin, lists with 8 gaps. No colours.

## 7. Parent view (`/parent/[token]`) and pay link (`/pay/[token]`)
- Parent view: public header without nav links; banner line `body-sm` muted "Alex shared this read-only view of their plan." then Home's cards (countdown, My list, SAT, next steps) without any edit controls.
- Pay link: centred card 480: logo, `h3` "Plus for Alex", price `num-l`, plan line, primary L "Pay $99", payment provider's secure badge text `caption` muted, nothing else.

## 8. 404 and errors
- 404: centred, Cal 160 (pose "oops"), `h1` "This page wandered off.", `body` muted "Check the address or head back.", primary M "Go home" + secondary M "Search" (opens command search). Public header/footer when signed out; inside the shell when signed in.
- 500: same layout, Cal "oops", `h1` "Something went wrong on our side.", `body` muted "Try again in a moment.", primary M "Try again" (reload), link "Go home".
- Offline banner: a 36 tall bar under the top bar, bg `--warn-bg`, text `body-sm` `--warn-ink` "You're offline. Changes will save when you're back." No dismiss.
