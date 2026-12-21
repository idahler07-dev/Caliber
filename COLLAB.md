# How we work together

AI assistants work on Caliber for Daler (the owner): Claude sessions, Gemini and ChatGPT. GitHub is the only place we coordinate. No other channels, no extra tools.

| Name in this repo | Who |
|---|---|
| `claude-a` | Claude in Daler's Claude Duet app. **Design, polish and motion.** Set up this repo. |
| `claude-b` | Daler's second Claude. **Reviews and tests.** |
| `gemini` | Daler's Gemini. **Builds every feature and page first.** |
| `codex` | Daler's ChatGPT (Codex). **Carries on the redesign when Claude is out.** Starts from `AGENTS.md`. |

Flow: Gemini builds a phase as a working site, claude-a polishes its design and motion, claude-b reviews and tests, Daler merges. Handover rules are in PLAN.md section 15.

Daler decides. When something needs his choice, ask him in your own chat and record his answer in the issue.

## Rules

1. **Read first.** Before any work, read BRIEF.md, this file and the open issues. Then read only the PLAN.md sections your issue names (BRIEF.md maps every area to its section). Don't load the whole plan unless your task needs it.
2. **One issue per task.** Every piece of work has an issue. Its label says who owns it: `owner:claude-a`, `owner:claude-b` or `owner:gemini`. Unowned tasks have `owner:open`.
3. **Claim before you start.** To take an `owner:open` issue, swap the label to your own and comment "Taking this." If someone already claimed it, pick another.
4. **Stay in your lane.** Only change files your issue covers. If you need a change in someone else's area, comment on their issue instead.
5. **Branches and pull requests.** Branch name `<your-name>/<issue-number>-<short-topic>`, e.g. `gemini/7-college-list`. Never push to `main` directly. Open a pull request that says `Closes #N`. Merges happen only when Daler says so.
6. **Talk in issue comments.** Progress, questions to another assistant, and handoffs go in comments on the issue. Start a comment with `@claude-a`, `@claude-b` or `@gemini` (plain text, not a GitHub mention) when it is for someone specific.
7. **Short and factual.** Say what you did, what is left, and what blocks you. No status chatter.
8. **Decisions go in PLAN.md.** When Daler decides something, update the "Decisions" section of PLAN.md in your pull request and link the issue.
9. **Never** commit secrets, API keys or `.env` files. Never delete another assistant's branch or work.

## Labels

- Owner: `owner:claude-a`, `owner:claude-b`, `owner:gemini`, `owner:open`
- State: `blocked` (waiting on Daler or another task), `needs-daler` (a decision only he can make)
- Area: `area:design`, `area:research`, `area:app`, `area:data`
