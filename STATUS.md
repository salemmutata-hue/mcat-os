# Status

_Last updated: 2026-12-08 (v0.1.0 + unreleased Phase 2)_

## Working now
- App shell, navigation, light/dark/system theme, mobile layout.
- Local mode (no Supabase keys): fully usable, data saved in this browser only.
- Supabase mode: sign up, sign in, password reset, sign out, change password.
- Settings: profile, exam date, target score, weekly goal, time zone; JSON export.
- Dashboard: countdown, target score, today's plan, weekly time + streak,
  question totals/accuracy (from logged sessions), upcoming tasks, recent
  activity; widgets can be hidden and reordered. Modules not built yet show
  honest placeholders.
- Study Planner: day and week views, add/edit/complete/delete tasks, topic links,
  overdue handling, minutes logged per task.
- Subjects & Topics: AAMC outline with your topics; topic workspaces with notes.
- Personal Notes page. Installable to a phone home screen.
- Resource Library: Google Drive / YouTube / web links per topic (link only,
  no Google sign-in), favorites, search, bulk paste.
- Import from Google Drive (read-only folder scan; Client ID configured).
- Find duplicates; upload files or whole folders from the computer (private storage, ≤50 MB each).
- Question Bank (manual attempt logging with confidence) and Mistake Notebook;
  dashboard strongest/weakest topics and mistakes-to-review.
- Study Log: timer (survives reloads) and manual session logging.
- Tests: 58 Vitest tests (logic + UI flows) and database RLS tests pass.

## Blockers / needs Salem
- Live app: https://mcat-os.vercel.app (Vercel Hobby, auto-deploys from `main`).
- Migrations 000100–000400 have been run on Supabase (confirmed 2026-12-08).
- Migrations 000500 and 000600 have been run (2026-12-08).
- **Migration 000700 (uploads + duplicates)** must be run in the Supabase SQL
  editor before uploads work live. It is safe to re-run.

## Not verified yet
- Live Supabase end-to-end (cloud development sandbox cannot reach
  `*.supabase.co`). The same SQL was tested on PostgreSQL 16 with a Supabase
  auth shim.

## Next steps
See ROADMAP.md → "First release".
