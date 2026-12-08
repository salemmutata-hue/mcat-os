# Integrations

Status of each external service and how to set it up. The app's
**Settings → Integrations** page shows the real, verified status.

| Service | Status | Cost |
| --- | --- | --- |
| GitHub (private repo `salemmutata-hue/mcat-os`) | Active | Free |
| Supabase (project `pkkcfuwcrmcmgwsejsrv`) | Project created; migration must be run (see below) | Free tier |
| Hosting (Vercel, https://mcat-os.vercel.app) | Active, deploys from `main` | Free (Hobby) |
| Google Drive | Links only (paste in Resource Library); Google sign-in planned | Free |
| Google Calendar, YouTube | Planned | Free APIs |
| OpenAI API | Planned — needs Salem's approval (paid, usage-based) | Paid |
| Speech-to-text / text-to-speech | Planned — needs approval if paid | TBD |
| Anki / AnkiConnect | Planned | Free |

## Supabase

### 1. Keys for the app
Create a file named `.env.local` in the project folder (never commit it):
```
VITE_SUPABASE_URL=https://pkkcfuwcrmcmgwsejsrv.supabase.co
VITE_SUPABASE_ANON_KEY=<publishable / anon key from Project Settings → API Keys>
```
The anon/publishable key is meant to be public; RLS protects the data.
**Never** put the `service_role` / secret key in the app or in git.
On a hosting provider, set the same two variables in its environment settings.

### 2. Create the tables (run once per migration)
1. Open the Supabase dashboard → your project → **SQL Editor** → **New query**.
2. Open each file in `supabase/migrations/` in order, copy the entire
   contents, paste, and click **Run**. It should say "Success. No rows returned".
3. Check **Table Editor**: `profiles`, `study_tasks`, `study_sessions` should
   appear, each marked as RLS enabled.

(Developers with the Supabase CLI can instead run `supabase link` and
`supabase db push`.)

### 3. Auth settings
Dashboard → **Authentication → URL Configuration**:
- **Site URL**: the hosted app address (or `http://localhost:5173` for local use).
- **Redirect URLs**: add `http://localhost:5173/**` and the hosted address with `/**`.

Email confirmation is on by default. The free tier's built-in email sender
is rate-limited (a few emails per hour), which is fine for one user.

### 4. Backups
The free tier has no downloadable automated backups. Use **Settings → Export
data** in the app regularly; a scheduled export is on the roadmap.

## Hosting (planned)
The app is a static site (`npm run build` → `dist/`). Recommended free hosts:
Cloudflare Pages, Netlify or Vercel, connected to the GitHub repo so every
push to `main` deploys automatically. Settings: build command `npm run build`,
output directory `dist`, environment variables as above, and a rewrite of all
paths to `/index.html` (single-page app).

## Google Drive
**Now (no setup):** in Google Drive, right-click a file or folder → Share →
Copy link, then paste it in **Resource Library → Add link** (or "Add several"
for many). The app stores only the link and your title/notes. Opening a link
uses your normal Google login in the browser, and Drive sharing settings are
not changed.

**Later (needs Salem):** a "Choose from Drive" button using Google's Picker
with read-only access to files you pick (`drive.file` scope). This requires a
free Google Cloud project with an OAuth client and consent screen, which Salem
must create while signed in. Reading file contents (for search and the AI
tutor) comes with uploads in Phase 3/7.

## Future integrations
Each will be documented here when built, with: what it does, what access it
needs, where credentials are stored (always server-side), cost, and how to
disconnect. Nothing is marked as connected in the app until it has been
configured and tested.
