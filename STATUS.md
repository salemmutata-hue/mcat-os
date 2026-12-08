# Status

_Last updated: 2026-12-08 (v0.1.0)_

## Working now
- App shell, navigation, light/dark/system theme, mobile layout.
- Local mode (no Supabase keys): fully usable, data saved in this browser only.
- Supabase mode: sign up, sign in, password reset, sign out, change password.
- Settings: profile, exam date, target score, weekly goal, time zone; JSON export.
- Dashboard: countdown, target score, today's plan, weekly time + streak,
  question totals/accuracy (from logged sessions), upcoming tasks, recent
  activity; widgets can be hidden and reordered. Modules not built yet show
  honest placeholders.
- Study Planner: add/complete/delete tasks by day, overdue handling.
- Study Log: timer (survives reloads) and manual session logging.
- Tests: 23 Vitest tests (logic + UI flows) and database RLS tests pass.

## Blockers / needs Salem
- **Run the database migration** in the Supabase SQL editor
  (see INTEGRATIONS.md §Supabase step 2). Until then, Supabase mode shows an
  error explaining the tables are missing.
- Set Supabase Auth Site URL / redirect URLs once hosting is chosen.
- Choose a free host (recommended: Cloudflare Pages or Netlify) and sign in to
  it with GitHub so deploys can be connected.

## Not verified yet
- Live Supabase end-to-end (cloud development sandbox cannot reach
  `*.supabase.co`). The same SQL was tested on PostgreSQL 16 with a Supabase
  auth shim.

## Next steps
See ROADMAP.md → "First release".
