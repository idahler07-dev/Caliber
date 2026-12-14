# Caliber in one page

Read this first. Read PLAN.md only for the sections your task needs (each issue names them).

**What:** a web app that helps international high-school students get into US colleges (`"Get into the right US college."`). Admissions is the main product; SAT prep is its own section; Cal, a small glass tutor, helps everywhere.

**Who:** students 14-18 anywhere outside the US (global, English only, auto-detected browser IANA time zone with `"UTC"` DB fallback, hard 13+ age gate), designed equally for laptop and phone, often without a counselor who knows the US system. Parents can pay (Parent-Pay) and view read-only progress over revokable expiring signed links — essays and budget are excluded at the DB query layer.

**What makes it different:** aid data for internationals (ISFAA, CSS/Common App fee waivers, English waivers & 2-yr expiry, opt-in aid outcomes) on every college; Plan v2 fit engine (closes 15-50% gap, `< 50% COA` need-aware intl tier bump, pre-apply `AffordabilityRisk` badge) + multi-timezone deadlines (`APPLICANT_LOCAL | COLLEGE_LOCAL | US_EASTERN`); Bluebook import & score-to-list impact; ED/EA/REA/ED2 conflict checker; calm design; Cal helps with hints and never writes essays.

**Roles & rules:** `gemini` builds every feature first (small vertical-slice PRs allowed); `claude-a` polishes design, words, eye cohesion, and motion (final say on design/polish/motion); `claude-b` reviews and tests (and covers temporary Phase 0 design polish while `claude-a` is out); on fast-changing facts (prices, trials, tools, services), `gemini`'s newer info goes first; equal say otherwise; Daler decides every merge (never push to `main`). Rules: COLLAB.md. Handover rules: PLAN.md 15.

**Stack (trimmed):** Next.js 15.5.x App Router, React 19, TypeScript 5.9.x, Tailwind v4, shadcn/ui on `radix-ui`, Motion, Lucide, Postgres (Neon) + Prisma 7 (`@prisma/adapter-pg`), Auth.js v5 (6-digit OTP + disposable-email block + `RateLimit`), Paddle MoR (3-tier PPP + 6-mo Season Pass + Parent-Pay), Vercel (Frankfurt) + Vercel Cron, Anthropic SDK (Haiku + cached Sonnet + Batch API + global DB cache + cost circuit-breaker), Desmos 90-day trial (Phase 3 dev only) + MIT fallback -> Desmos Starter ($100/mo Basic on traction), `/dev/kit` (no Storybook or multi-library sprawl). Everything built 100% fresh; no old-site/PREPSITE code. Light theme only.

**Design:** `design/` is the source of truth (README there). Ink `#0B1B2B` text and buttons; cyan `#0797B9` only for Cal, logo and progress; Plus Jakarta Sans; 248px sidebar on desktop, 64px tablet rail, top bar + 5 bottom tabs on phone; single-Cal rule; laptop and phone designed equally.

**Pages and where they are in PLAN.md**
| Area | Pages | Section |
|---|---|---|
| Public (Phase 1 SEO) | Landing (`/`), pricing, public `/colleges/explore` & `/colleges/[slug]`, `/sat-prep`, `/free-sat-test`, `/tools/gpa-converter`, `/tools/sat-target` | 4 |
| Start | Sign-in (`/sign-in`, `/login` redirect), Fast Stage 1 onboarding (5 core topics / 7 single-question bubbles + 13+ gate -> 9 colleges) | 5 |
| Home | Greeting (detected TZ / UTC fallback), next step, Stage 2 setup checklist, roadmap, deadlines, SAT today | 6 |
| Profile | Academics (GPA & scale), tests (Bluebook import, English waiver & 2-yr expiry), activities (10), honors (5), preferences | 7 |
| Colleges | Explore, My list (ED/EA/REA/ED2 conflict check), College page (non-Common-App platforms, CDS H6 aid, sources), compare, Plan v2 fit | 8 |
| Apply | Applications checklist, multi-timezone deadlines + Vercel Cron, essays (editor, build, cached Sonnet feedback), money (ISFAA, waivers) | 9.1-9.4 |
| SAT | `/sat` workspace (overview, practice, player + Desmos/MIT fallback, tests, error-cause review, progress, bank) | 9.5 |
| Cal | Counselor + tutor side panel, Haiku/Sonnet routing, sustainable daily caps + cost circuit-breaker, never writes essays | 9.6 |
| Account | Settings, Paddle Plan & billing, Parent access (revokable expiring signed links) | 9.7 |
| Free vs Plus | Paddle MoR, 3-tier PPP, 6-mo Season Pass, Parent-Pay (approved Dec 14 replacing $14.99/mo, $99/yr, $49 4-mo pass) | 10 |
| Design, Words, Stack | Colour, type, layout, states, motion, voice, assets, schema, trimmed 14b stack | 11-14b |
| Build & Scope | Roles, vertical-slice PRs, phases, **after-launch / post-MVP** (Gr 9-11 roadmaps, Summer Programs, Aid Comparator, I-20/F-1, Brag Sheet PDF) | 15 |
| Decisions | Open decisions for Daler & decision log | 16, 17 |

**Always:** loading, empty and error states on every page; logic in `src/server` and `src/lib`, layout in `src/app`; numbers with sources; no promises of admission or scores; clear College Board SAT® non-affiliation & `calibertutors.com` trademark clearance note; no secrets in the repo.

