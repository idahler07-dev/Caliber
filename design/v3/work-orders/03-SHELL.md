# 03 Shell: sidebar, top bar, phone tabs, search, account

Files: `src/components/app-shell.tsx`, `command-search.tsx`. Reference: `oneprep/app/home-1440.png`, `oneprep/phone/nav-drawer-phone.png`.

**Seen today:** a black "Ask Cal" pill with Cal's face sits on nearly every page and overlaps the panel edge. Cal is also in the sidebar and tabs. The SAT section opens seven sub-links. The Get Plus card never leaves. Phone and laptop group pages differently.

## Sidebar, laptop

**SHELL-01 Frame.** 248 wide on `paper`, no border. Collapsed rail 64. Content panel is white, radius 20, 8px from the window edge.

**SHELL-02 Logo.** Wordmark 101×28 at 20px from the left. Links to Home. The collapse button (`SidebarToggle`, 40 circle) sits right, shown on hover or focus of the sidebar.

**SHELL-03 Search button.** 40 high, radius 12, white, 1px line, `Search` 16px, the word "Search", and `⌘K` or `Ctrl K` at the right in `meta`. Opens SHELL-14.

**SHELL-04 Nav row.** 40 high, radius 12, 20px UI icon, 12 gap, label in `ui`. Rest: `ink-2`. Hover: `surface-2`. Active: white fill, 1px line, ink label, icon shows its orange part. The active row is marked with `aria-current="page"`.

**SHELL-05 Nav order and icons.** Home `home` · Colleges `campus` · Applications `checklist` · Essays `essay` · Money & aid `cost` · 20px space · SAT `book` · Cal `chat`. Colleges uses `GraduationCap` today; change it to `campus`, so the cap means grades only.

**SHELL-06 Sub-links.** Indented 44, 36 high, no icons, no vertical line. Show only for the section you're in. Colleges: Explore, My list, Compare. Applications: Tracker, Deadlines. SAT, cut from seven to six: Overview, Question bank, Practice tests, Review, Vocab, Progress. "Focus practice" leaves the menu; its page opens from Overview and the bank. The active one is ink weight 500 with a 6px tangerine dot at the left.

**SHELL-07 Get Plus.** Not a card. One row above the account: `flag` icon and "Get Plus". Hide it for Plus students. Links to `/settings/plan`.

**SHELL-08 Account row.** 48 high: 32px avatar (SYS-24), name in `ui`, plan in `small`, `ChevronDown`. Opens SHELL-15.

## Top bar

**SHELL-09 Bar.** 56 high inside the panel, white, no shadow. A hairline appears only after scrolling. Left: breadcrumb, only on pages two levels deep. Right: Ask Cal.

**SHELL-10 Breadcrumb.** "Explore / Amherst College": parent in `ink-muted` as a link, `/` in `ink-faint`, current page in ink. Use the college, essay or test's real name, not "College" or "Essay". Remove the second "← Explore colleges" link on the college page. Fix `TITLES` so `/sat/official` says "Official questions" and `/essays/build` says "Build my essay".

**SHELL-11 Ask Cal.** Quiet button, 40 high, `chat` icon 16px and the words "Ask Cal". No black fill, no Cal face. It passes the page to Cal ("Asking about: Amherst College"). Hide it on Home, Cal, Settings, the player and tests. Cal's face then appears in three app places only: the Home greeting, the Cal page, and onboarding.

## Phone

**SHELL-12 Top bar.** 56 high: page title at the left once you've scrolled past it, then search and the avatar, 44 each. Nothing else. No Ask Cal pill.

**SHELL-13 Tabs.** Five: Home, Colleges, Apply, SAT, Cal. 24px icons with 11px labels, 56 high plus the safe area, white, hairline on top. The active one has an ink label and the icon's orange part. No pill behind it. Second-level tabs (SYS-18) sit under the title:
- Colleges: Explore, My list, Compare
- Apply: Tracker, Deadlines, Essays, Money
- SAT: Overview, Bank, Tests, Review, Vocab, Progress. This replaces three tabs plus a native "More" select.

## Search

**SHELL-14 Search box.** 640 wide, 96 from the top, radius 20; full-screen sheet on phone. Input 56 high, no border, a hairline below. Before typing: "Go to" with six pages, then recent. While typing: colleges with logos first, then pages, then tools. Rows 48 high, the chosen row `surface-2`. Arrows, Enter and Esc work. The hint line in the footer shows on laptop only. Nothing found: "No match for 'xyz'" and the button "Search all colleges".

## Account

**SHELL-15 Account menu.** Popover 280 wide, bottom sheet on phone. Name and email, then rows: Profile `person`, Settings `Settings`, Plan `flag`, Parent access `people`, a hairline, Sign out `LogOut`. 44 high each.

## Art from GPT

UI icons only: `campus`, `checklist`, `chart`, `sat`, `layers`, `review`, `flag`. Shown in the real sidebar and tabs at 20 and 24px, rest and active.
