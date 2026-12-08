# MCAT OS

A personal, adaptive MCAT study system: planning, study tracking, and (in
upcoming phases) a resource library, question bank, flashcards, AI tutor,
exam simulator and analytics. See [PROJECT.md](PROJECT.md) for the full vision
and [STATUS.md](STATUS.md) for what works today.

## Quick start
Requires [Node.js](https://nodejs.org) 20 or newer.

```bash
npm ci          # install
npm run dev     # open http://localhost:5173
```

Without Supabase keys the app runs in **local mode**: everything works, but
data is stored only in your browser. To sync with your account, copy
`.env.example` to `.env.local`, fill in the two values and follow
[INTEGRATIONS.md](INTEGRATIONS.md).

## Using the app
- **Settings** — set your name, exam date and target score first.
- **Study Planner** — add tasks for each day; tick them off as you go.
- **Study Log** — start the timer when you study, or log a session afterwards
  with questions done, correct answers and focus.
- **Dashboard** — your countdown, today's plan, weekly time, streak and
  accuracy, all calculated from what you entered. Click **Customize** to hide
  or reorder widgets.

## Scripts
| Command | What it does |
| --- | --- |
| `npm run dev` | Development server |
| `npm run build` | Production build into `dist/` |
| `npm run check` | Type check, lint and tests |
| `npm test` | Tests only |
| `scripts/test-db.sh` | Apply migrations to a local PostgreSQL and run RLS tests |

## Documentation
| File | Purpose |
| --- | --- |
| [PROJECT.md](PROJECT.md) | Product requirements |
| [ROADMAP.md](ROADMAP.md) | Phases and remaining tasks |
| [STATUS.md](STATUS.md) | Current state, blockers, next steps |
| [ARCHITECTURE.md](ARCHITECTURE.md) | Technical design |
| [DATABASE.md](DATABASE.md) | Schema and security |
| [INTEGRATIONS.md](INTEGRATIONS.md) | External service setup |
| [AGENTS.md](AGENTS.md) / [CLAUDE.md](CLAUDE.md) | Rules for Codex and Claude Code |
| [CHANGELOG.md](CHANGELOG.md) | Version history |
