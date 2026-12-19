# Caliber

A web app that helps international high-school students get into US colleges. Admissions is the main product (college list, applications, essays, deadlines, financial aid). SAT prep is its own section. Cal, a small glass tutor, helps throughout.

This is a fresh build from scratch. It holds only the plan, the design kit and the reference research; every feature is built new.

Start here:
- **COLLAB.md**: how the three AI assistants on this project work together. Read it first.
- **BRIEF.md**: the whole project on one page, with a map to PLAN.md.
- **PLAN.md**: the full master plan; read only the sections your task needs.
- **design/**: the Caliber design kit (tokens, components, logo, Cal). Its README is the design guide.
- **research/references/**: screenshots and notes from the sites Daler wants us to learn from.

## SAT calculator (Desmos)

Every SAT page with Math questions (practice, review, practice tests, the full-window test, the test-day mock and the free SAT check) has a Calculator button that opens a draggable, resizable Desmos window with Graphing and Scientific modes.

It reads the key from `NEXT_PUBLIC_DESMOS_API_KEY`. To turn it on, add that variable in Vercel (Settings > Environment Variables, all environments) and redeploy. Never write the key into the code, commits or issues. Without it, or if Desmos can't load, the window shows a fallback with a link to Desmos's own SAT calculator and a quick arithmetic box. The Desmos script loads only when someone opens the calculator, and Desmos's own branding stays visible, as their API terms ask. Code: `src/lib/sat/desmos.ts`, `src/components/sat/desmos-window.tsx`.
