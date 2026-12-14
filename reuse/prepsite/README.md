# Reusable code from PREPSITE

Copied as-is from the old site (`idahler07-dev/PREPSITE`, branch `main`) so builders don't start from zero. **Reference code: copy what you need into `src/`, adapt it, and keep the tests passing.** Nothing here is imported directly by the app. Import paths (`@/lib/...`, `@/server/...`) are the old site's; some point to files not copied here (db client, http helpers, billing, analytics, mail, AI client). Rewrite those small helpers in the new app.

| Area | Files | What it does | Plan section |
|---|---|---|---|
| Sign-in | `src/lib/auth.ts` | Auth.js with Google and email code/link, sessions, admin accounts via `OWNER_EMAILS` | 5.1 |
| SAT taxonomy | `src/lib/taxonomy.ts` | Sections, domains and the 29 skills | 9.5 |
| Questions | `src/lib/questions/*` | Question schema, grading (incl. student-produced answers), codes, duplicate fingerprints, flags | 9.5 |
| Practice | `src/lib/practice/*` | Diagnostic and drill set builders | 5.3, 9.5 |
| Tests | `src/lib/mock/*`, `src/config/mock-blueprint.ts`, `src/config/test-structure.ts`, `src/server/mock/service.ts` | Adaptive test assembly (module 2 from module 1) and scaled scoring | 9.5 |
| Score estimate | `src/lib/scoreEstimate.ts` | Estimated score range from answers | 9.5 |
| Spaced review | `src/lib/srs/*` | SM-2 schedule and mistake patterns | 9.5 |
| Attempts | `src/server/attempts/*` | Saving answers, annotations | 9.5 |
| SAT dates | `src/config/sat-dates.ts` | Official test dates | 5.2, 9.2 |
| Admissions logic | `src/lib/admissions/*` | Fit, aid, deadlines, essays, profile strength, ranking, requirements, roadmap, Scorecard parsing, search, tracker, calendar export | 6-9 |
| Admissions server | `src/server/admissions/*`, `src/config/admissions.ts` | Colleges, applications, deadlines, essays, aid, counselor, parent view, admin, jobs | 6-9, 14.5 |
| Old database | `prisma/schema.prisma` | 58 models; reference for the new schema (section 14.1), not to copy whole | 14.1 |
| Tests | `tests/unit/*` | Unit tests for admissions, test assembly and score estimate | 14.4 |

Note: the old fit formula differs from the plan's (section 8.5: academic 35, affordability 25, major 20, preferences 20). Follow the plan.
