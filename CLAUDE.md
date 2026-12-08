# CLAUDE.md

The shared rules for every AI tool are in **[AGENTS.md](AGENTS.md)**. Read and
follow them first; this file only adds Claude-specific notes.

@AGENTS.md

## Claude Code notes
- Start each session by reading `STATUS.md`, then the relevant `ROADMAP.md`
  phase. Keep both current as you work.
- Use `npm run check` as the default verification. Run the app (`npm run dev`)
  and look at changed screens in light, dark and mobile widths when UI changes.
- In cloud sessions, `*.supabase.co` may be blocked by the network proxy, so
  the live database cannot be reached from there. Test with local mode and
  `scripts/test-db.sh`; tell Salem when a migration must be run in the
  Supabase SQL editor.
- Codex may work on the same repository. Pull before starting, keep pull
  requests small, and don't rewrite branches you did not create.
