# Architecture

## In plain language
MCAT OS is a website that runs in your browser (the **frontend**). It stores
your data in **Supabase**, a hosted PostgreSQL database with built-in logins.
Database rules (Row Level Security) guarantee that only you can read or change
your rows, even though the browser talks to the database directly. Anything
that needs a secret key (AI, Google) will run in **Supabase Edge Functions**
on the server so the key never reaches the browser.

If Supabase is not configured, the app runs in **local mode**: no login, data
kept in this browser only, and a banner says so.

## Stack
| Layer | Choice | Why |
| --- | --- | --- |
| UI | React 19 + TypeScript | Widely known; both Claude Code and Codex work well with it |
| Build | Vite | Fast, simple, produces a static site any host can serve |
| Styling | Tailwind CSS v4 with design tokens | Consistent design, easy dark mode |
| Routing | React Router 7 | Standard |
| Icons | lucide-react | Consistent, tree-shaken |
| Backend | Supabase (Auth, Postgres, Storage, Edge Functions) | Free tier, RLS, open source, self-hostable |
| Tests | Vitest + Testing Library; plain PostgreSQL for RLS tests | Fast, no extra services |

No server of our own is required. The built site (`dist/`) can be hosted on
any static host (Cloudflare Pages, Netlify, Vercel, GitHub Pages…).

## Folder layout
```
src/
  App.tsx                 providers + routes
  index.css               Tailwind + design tokens (light/dark)
  auth/                   AuthProvider (Supabase or local), RequireAuth
  theme/                  ThemeProvider (light/dark/system)
  data/
    repository.ts         Repository interface (the only persistence API)
    supabaseRepository.ts Supabase implementation
    localRepository.ts    Browser-storage implementation (local mode)
    DataProvider.tsx      picks the implementation; useRepoQuery / useMutation hooks
    types.ts              row types mirroring the database
    catalog.ts            fixed lists: sections, subjects, task/activity types
    curriculum.ts         AAMC foundational concepts, content categories, CARS skills
    validation.ts         shared validation rules
  components/
    ui/                   Button, Card, Field/Input/Select, Badge, Alert, Stat, EmptyState…
    layout/               AppShell, Sidebar, Topbar, PageSearch, nav.ts (pages + 4 menu groups)
  features/
    dashboard/            DashboardPage, widgets, stats (pure functions)
    planner/              Study tasks
    sessions/             Study log + timer
    settings/             Profile, exam goals, appearance, account, integrations, backup + restore (src/data/backup.ts)
    topics/               Subjects & Topics outline, topic workspace, category picker
    notes/                Personal notes
    auth/                 Login / sign up / reset
    modules/              Honest placeholders for planned modules
    resources/            Library, Drive import, uploads, duplicates
    reading/              PDF read & tag flow, sections, "Where to read"
  lib/                    env, supabase client, dates, ids, googleDrive, pdfText, hash
supabase/
  migrations/             SQL migrations (source of truth for the schema)
  functions/ai/           Edge Function: Gemini calls with server-side key
  tests/                  RLS tests + auth shim for plain PostgreSQL
scripts/test-db.sh        applies migrations to a temp DB and runs RLS tests
```

## Key decisions
1. **Repository pattern.** All reads/writes go through one interface with two
   implementations. This lets the app work before Supabase is set up, keeps
   UI code independent of Supabase, and makes moving to another backend a
   contained change.
2. **Direct-to-database with RLS** instead of a custom API server. Fewer
   moving parts and free. Security lives in the database policies, which are
   tested in `supabase/tests/rls_test.sql`.
3. **Secrets only server-side.** Future AI and Google integrations run as
   Supabase Edge Functions with keys stored as function secrets.
4. **Simple data hooks** (`useRepoQuery`, `useMutation`) instead of a data-
   fetching library. Every mutation invalidates queries. Replace with
   TanStack Query if caching needs grow.
5. **Reference data vs. user data.** The official AAMC outline is shared,
   read-only reference data (tables + an identical TS constant). Topics are the
   user's own rows, linked to categories many-to-many, so one concept can sit
   in several sections. Disciplines and task types remain code constants.
6. **Dashboard layout stored in the browser** for now (localStorage). It can
   move to a `user_settings` table when syncing across devices matters.
7. **Times:** timestamps are stored as `timestamptz` (UTC); planned dates are
   plain `date` values in the user's local calendar. The profile stores the
   user's time zone for future calendar features.
8. **Sandbox mode** (`src/data/sandboxRepository.ts`, page `/sandbox`). A
   third repository wraps the real one when the switch in `src/data/sandbox.ts`
   is on. Study activity (tasks, sessions, answers, sets, exams, attempts,
   mistakes, reviews, scores, goals, reflections) goes to a separate
   `LocalRepository` store (`mcat-os:sandbox-db:v1:<user>`), so real stats never
   see it. Topics, notes, flashcards and mnemonics are copy-on-write; the
   library (files, books, notebooks, videos, decks) is read-only there.
   Profile settings are copied in once, minus `ACTIVITY_PREFERENCES` (add new record-type preference keys there). New
   repository methods must be routed in `SandboxRepository` too.
9. **Side by side** (`src/features/split`). Each side is the whole app in a
   same-site `<iframe>`, so every page lays out for its own width with the
   usual breakpoints (no per-page split code). `isEmbedded()` (window ≠ top)
   hides the music dock, scratch pad and local-mode banner inside a side.
   Sides talk to the page around them with `postMessage` (same origin only,
   app paths only): `split-where` (a side moved) and `split-open` (open a page
   on the other side). Outside a split, `openBeside(url)` fires a window event
   that starts one. Each side has its own data cache, so a change in one side
   shows in the other after it reloads that page.
10. **Load on demand.** Every page except Home and Login is a separate file
   (`page()` in `App.tsx`), and so is every Learn subtopic. Lists and maps read
   `features/learn/content/outline.json`, a generated summary of the lessons
   (`npm run outline`); only a page that shows a lesson loads it, through
   `useLessons(codes)`. App code must not import `content/index.ts` (it pulls in
   every lesson; tests may). `PageFrame` shows the spinner and any error, and
   `reloadOnce.ts` reloads once if a file from an older version is gone.
11. **Reads.** `shareReads` wraps the Supabase repository: the same read made
   twice at once goes out once, and any write clears it. Lists that can grow
   past 1,000 rows must use `everyRow`, because Supabase cuts responses there.
12. **Combined pages.** Overlapping pages share one menu entry through `HUBS`
   in `nav.ts`. A tab is a normal page with its own route, so links, pins and
   search need no redirects. `PageFrame` draws the tabs above the page.

## Auth flow
- Email + password via Supabase Auth; sign-up may require email confirmation.
- A database trigger creates the `profiles` row on sign-up.
- `RequireAuth` guards all app routes; `/login` handles sign in, sign up and
  password reset.
