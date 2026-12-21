# 08 Essays and Cal

## 1. Essays library (`/essays`)

### 1.1 Desktop
- Title "Essays". Right: primary M "New essay" (one button; the old second "Build my essay" button is removed; "Build" is a choice inside the new-essay modal).
- Filter chips 24 below: "College" (multi-select with logos), "Status" (Not started, Drafting, Reviewing, Final), "Type" (Personal statement, Supplement, Activity, Scholarship).
- Group by college: a group header row 44: logo 24 + college name `title` 15/22 600 + `caption` muted "2 of 3 done"; "Common App" group first with the platform logo.
- Essay cards in a 3-column grid under each group (16 gap), each 352 x 184, radius 16, border, padding 20:
  - Top: prompt shortened to 2 lines `body-sm` `--ink-muted` ("Why Rice? Describe what draws you…").
  - Middle: title `title` 17/24 `--ink` (1 line) "Why Rice".
  - Bottom row: status chip; word count `caption` tabular "248 / 250" (turns `--warn-ink` within 5% of the limit, `--bad-ink` over); score if reviewed `body-sm` 600 tabular "86" with a 16 ring; due relative `caption` muted right.
  - A one-line AI note on reviewed essays (LumiSource pattern), under the title, `body-sm` `--ink-2` with a sparkle 14 `--ink-muted`: "Paragraph 2 is too general." Max 60 characters.
  - Hover: border `--line-strong`, cursor pointer; whole card opens the editor.
- Empty: empty state art (image-prompts.md 2.6) "Your essays will live here." + primary "New essay".

New essay modal (M 640)
- Step 1: "What are you writing?" as three option cards (each 186 x 120): "From my colleges' prompts" (prompt picker with prompts of colleges on the list, grouped by college, each row = prompt text 2 lines + word limit chip), "Personal statement" (the 7 Common App prompts as rows), "Something else" (title, paste prompt, word limit).
- Step 2: "How do you want to start?" two option cards: "Blank page" / "Build it with Cal" (the guided builder, section 3).
- Footer: Back / primary "Create".

### 1.2 Phone
- Groups as sections with sticky headers; cards full width, 160 tall; "New essay" secondary L at the top under the title (primary in the page header is replaced by this button).

## 2. Essay editor (`/essays/[id]`)

### 2.1 Desktop
- Breadcrumb "Essays › Why Rice". Panel header right side: status select (chip-style), "Versions" ghost S (opens a popover listing saved versions with time and word count; clicking one previews it in a read-only overlay with "Restore" button), and primary M "Get feedback".
- Layout: editor column 720 centred when feedback is closed; when feedback is open, editor 640 left + feedback panel 400 right (docked, border-left 1px `--line`), 32 gap. Panel toggled by "Get feedback" or the "Feedback" ghost button once a review exists.
- Prompt block above the editor: `caption` 600 `--ink-muted` "Prompt", then the prompt `body` `--ink-2`, collapsible after the first 3 lines ("Show full prompt").
- Editor: borderless, `body-lg` 18/30 `--ink` (line-height 30 for writing), Geist, max 640, padding 24 0. Placeholder "Start with a moment only you could write about." `--ink-faint`. Paragraph spacing 16. Caret `--action`. Selection bg `--action-tint`.
- Bottom status bar (sticky inside the column, height 40, top hairline): left `caption` muted "Saved" / "Saving…"; right word count `caption` 500 tabular "248 / 250 words" with a 64 mini bar.
- Feedback panel:
  - Header: `num-l` "86" + `caption` "out of 100", status chip (Warn) "3 things to fix", ghost S "Re-check" (disabled until text changes).
  - Rubric: 4 rows (Specific to the college, Your voice, Structure, Grammar), each label `body-sm` + mini bar 120 + score `caption` tabular "7/10". Bars `--ink`.
  - "Fix first" list, ranked by severity: each item a card (radius 16, border, padding 16): severity dot (bad = "Must fix", warn = "Should fix", neutral = "Polish") + `caption` 600 label; title `body` 500 "Too general in paragraph 2"; one sentence `body-sm` muted; "Fix:" line `body-sm` `--ink` ("Name one Rice program you'd join, and why."); actions: "Show in essay" link S (scrolls and highlights the sentence in the editor with `--warn-bg` and a 2px `--warn` underline for 3 s), and when a rewrite exists, a suggestion block: original `body-sm` muted, suggested on `--ok-bg` radius 10 padding 10, buttons S "Use this" (secondary), "Keep mine" (ghost), "Why?" (link). Using a suggestion replaces the text with a 400 ms `--ok-bg` flash.
  - Footer: Ask Cal inline bar "Ask Cal about this essay".
- Cal never writes a whole essay: the "Use this" rewrites are limited to one sentence each.

### 2.2 Phone
- Back link "Essays". Title row with status chip. Editor full width, `body-lg` phone 17/28. Word count and save state in a bar above the keyboard (sticky bottom, 40).
- "Feedback" button in the top bar (icon button with a count badge 16 circle `--ink` white 11/16 600). Opens a sheet at 85% height with the same content.

## 3. Essay builder (`/essays/build`, "Build it with Cal")
- Two-pane: left a chat-style column (Cal asks 5 questions, one at a time: the moment, what changed, what it shows about you, why this college, the ending), right an outline that fills in as answers arrive (5 slots, each a card with the slot title `caption` 600 muted and the student's answer summarised in their own words `body-sm`). Progress segments at the top (5).
- Last step: "Turn this into a draft" primary, which opens the editor with the outline as headings to write under (not generated prose).
- Phone: chat full screen; outline in a sheet via "Outline 3/5" chip in the top bar.

## 4. Cal (`/cal`)

The best mascot page seen (1609plus Plusy) is the model: big character, warm greeting, four suggestions, input at the bottom. No disclaimers, no Beta badge.

### 4.1 Empty state (no messages yet), desktop
- Content column 720 centred, vertically centred in the panel above the input.
- Cal 120 (pose "wave" on first visit of the day, "calm" otherwise), blinking.
- 24 below: `h2` 28/36 "Hi Alex, I'm Cal." 8 below `body-lg` `--ink-muted` "Ask me anything about colleges, deadlines, essays or the SAT."
- 32 below: suggestions in one rounded list (radius 16, border 1px `--line`, overflow hidden), 4 rows of 52, divider `--line-subtle`, each: bold first words + regular rest `body` 15/24, chevron-right 16 `--ink-faint` right; hover `--surface-2`. Suggestions are personal, built from data, for example: "**Which colleges** on my list are a good fit for my budget?"; "**What's due** in the next two weeks?"; "**Plan my SAT** practice for this week"; "**Read my Rice essay** and tell me what to fix". Clicking sends it.
- Input dock at the bottom of the panel (sticky, padding 16 0 24, bg surface with a 24 px fade above it): composer 720 wide, min height 56, radius 24, bg `--surface-2`, border 1px transparent, focus border `--line-strong`. Textarea `body` 16/24, auto-grows to 200. Bottom row inside the composer (height 40): left attach icon button S (paperclip: attach an essay or file from Caliber), right send button 36 circle bg `--ink`, arrow-up 16 white; disabled bg `--surface-3`. Under the composer `caption` `--ink-faint` "Cal can make mistakes. Check important dates on the college's site." is the only disclaimer allowed in the app, 12 px, centred, and appears only on the Cal page.
- Daily limits (free plan): when 3 or fewer messages remain, `caption` muted right of the attach button "3 messages left today"; at 0 the composer is replaced by a card "You've used today's messages." + secondary S "See Plus".

### 4.2 Conversation
- Messages column 720. Student messages: right-aligned bubbles, max 560, bg `--surface-2`, radius 20 with 6 on the bottom-right (exception documented: chat bubbles), padding 12 16, `body` `--ink`.
- Cal messages: no bubble; left-aligned text column with Cal 24 avatar at the top-left (x -40 outside the column on desktop), `body` 15/26 `--ink`, paragraphs 12 apart, lists with 6 gaps, links `--action`. Inline cards when relevant (a college row card, a deadline row with date tile, a "Start drill" mini card); each inline card has at most one secondary S button.
- Under each Cal message on hover: icon buttons S "Copy", "Good answer" (thumb-up), "Bad answer" (thumb-down). No timestamps unless hovered (`caption` muted).
- Thinking state: Cal 24 in "thinking" pose + three pulsing dots. Streaming text appears word by word without a cursor block.
- Scrolling: new messages keep the view pinned to the bottom unless the user has scrolled up; then a "New message ↓" pill (height 32, radius full, `--shadow-md`) appears above the composer.
- Sidebar of past conversations: a 260 wide column on the left inside the panel (toggle with an icon button in the panel header), list of conversation titles (14/20, 1 line) grouped "Today", "This week", "Earlier"; "New chat" ghost S at the top.

### 4.3 Cal side drawer (from "Ask Cal" anywhere)
- 440 wide drawer (02 section 15) with header: Cal 24 + `title` "Cal" + context chip naming the page ("Boston University", "Question 7", "Why Rice"); body = conversation; composer at the bottom (radius 24, as above, width 100% minus 32).
- Starts with 3 suggestions related to the context.

### 4.4 Phone
- Empty state: Cal 96, greeting `h2` phone 22/28, suggestions list full width, composer pinned above the keyboard (no tab bar while typing).
- Conversation: student bubbles max 85% width; Cal avatar inside the column (16 gap above the text).
- Past chats: a list icon button in the top bar opens a sheet.
