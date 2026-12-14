# Caliber in one page

Read this first. Read PLAN.md only for the sections your task needs (each issue names them).

**What:** a web app that helps international high-school students get into US colleges. Admissions is the main product; SAT prep is its own section; Cal, a small glass tutor, helps everywhere.

**Who:** students 14-18 anywhere outside the US (global, English), on laptop and phone, often without a counselor who knows the US system. Parents can pay and see progress, never essays or budget.

**What makes it different:** aid data for internationals on every college; SAT estimate sets reach/match/safety and deadlines set the study plan; every fact has a source or says "Not verified"; calm design; Cal helps but never writes essays.

**Roles:** gemini builds every feature first; claude-a polishes design, words and motion; claude-b reviews and tests; Daler decides and merges. Rules: COLLAB.md. Handover rules: PLAN.md 15.

**Stack:** Next.js App Router, React 19, TypeScript, Tailwind v4, shadcn/ui on Radix, Motion, Lucide, Postgres (Neon) + Prisma, Vercel (Frankfurt). Everything built new; no code from the old site. Light theme only.

**Design:** `design/` is the source of truth (README there). Ink `#0B1B2B` text and buttons; cyan `#0797B9` only for Cal, logo and progress; Plus Jakarta Sans; 248px sidebar on desktop, top bar + 5 bottom tabs on phone; laptop and phone designed equally.

**Pages and where they are in PLAN.md**
| Area | Pages | Section |
|---|---|---|
| Public | Landing, pricing, public college pages, free SAT test | 4 |
| Start | Sign-in, Cal's onboarding chat (asks grade, country, major, SAT, GPA, English test, target, activities, budget) | 5 |
| Home | Next step, setup checklist, roadmap, deadlines, SAT today | 6 |
| Profile | Academics, tests, activities (10), honors (5), preferences, strength score | 7 |
| Colleges | Explore, my list, college page (Fit, Applying, Costs & aid, Academics, Students), compare, fit formula | 8 |
| Apply | Applications checklist, deadlines in two time zones, essays (editor, build, feedback), money | 9.1-9.4 |
| SAT | Overview, practice, question player, tests, review, progress, bank | 9.5 |
| Cal | Counselor + tutor side panel, hint first, never writes essays | 9.6 |
| Account | Settings, plan, parent access | 9.7 |
| Free vs Plus | What is locked and how locks look | 10 |
| Design rules | Colour, type, layout, templates, components, states, motion | 11 |
| Words | Voice, wording rules, content list | 12 |
| Assets, data, tech, tools | | 13, 14, 14b |
| Build order | Roles, handover, phases | 15 |
| Open decisions | Only Daler decides | 16 |

**Always:** loading, empty and error states on every page; logic in `src/server` and `src/lib`, layout in `src/app`; numbers with sources; no promises of admission or scores; no secrets in the repo.
