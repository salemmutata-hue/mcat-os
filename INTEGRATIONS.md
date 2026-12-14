# Integrations

Status of each external service and how to set it up. The app's
**Settings → Integrations** page shows the real, verified status.

| Service | Status | Cost |
| --- | --- | --- |
| GitHub (private repo `salemmutata-hue/mcat-os`) | Active | Free |
| Supabase (project `pkkcfuwcrmcmgwsejsrv`) | Project created; migration must be run (see below) | Free tier |
| Hosting (Vercel, https://mcat-os.vercel.app) | Active, deploys from `main` | Free (Hobby) |
| Google Drive | Folder import (read-only), book reader downloads, uploads into a "MCAT OS" folder (`drive.file`); Client ID configured 2026-12-08 | Free |
| Google Calendar | Sync to a dedicated calendar + busy times (scopes `calendar.app.created`, `calendar.freebusy`, `calendar.calendarlist.readonly`); same Client ID as Drive | Free |
| YouTube | Planned | Free API |
| OpenAI API | Optional AI provider (OPENAI_API_KEY secret) | Paid |
| Claude API (Anthropic) | Optional AI provider, approved by Salem 2026-12-10 (ANTHROPIC_API_KEY secret; CLAUDE_MODEL optional; Sonnet 5.5 default, Opus 5.5 / Haiku 5.5 in Settings) | Paid, usage-based |
| Speech-to-text / text-to-speech | Built: browser speech-to-text (voice typing) and device voices are free; expressive Gemini voices are opt-in and priced | Web Speech API; Gemini TTS via `ai` |
| Anki (.apkg and plain-text import, text export) | Ready (no AnkiConnect sync) | Free |

## Google Calendar
Same OAuth Client ID as Google Drive. In the Google Cloud project "MCAT OS":
1. APIs & Services → Library → **Google Calendar API** → Enable.
2. Google Auth Platform → Data access → Add or remove scopes → add
   `https://www.googleapis.com/auth/calendar.app.created`,
   `https://www.googleapis.com/auth/calendar.freebusy` and
   `https://www.googleapis.com/auth/calendar.calendarlist.readonly` → Update → Save.
   (While the app is in Testing mode, Google still asks for these on the
   consent screen even if they are not listed.)

The app creates one calendar, "MCAT OS study plan" (its id is remembered in
this browser), writes tasks there after showing the changes (as timed blocks placed in
free time, or as all-day free events), and reads only busy start/end times
from every calendar shown in Google Calendar (calendar names are read to
list them; event titles and details never are). The
access token is kept in memory for the visit.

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

**Folder import (read-only):** Resource Library → Import from Drive. The
browser asks Google for a 1-hour read-only token (`drive.readonly`) using
Google Identity Services, lists the folder tree (names, types, links) and
saves each file as a resource. The token stays in memory and is never stored.
Nothing is downloaded yet; reading file text arrives in the next phase.

**Uploads go to Drive (Salem's choice, 2026-12-10):** Resource Library →
Upload, "My Google Drive" (default). The browser asks once for
`drive.readonly` + `drive.file`. `drive.file` only lets MCAT OS see and change
files it created itself, not the rest of the Drive. Files go into a folder
named "MCAT OS" at the top of My Drive (its id is remembered in this
browser), with a resumable upload so large books work. The library row is a
normal Drive book (source google_drive). "App storage" (private Supabase
bucket, 1 GB total, 50 MB per file) is still available as the other choice.
In Testing mode Google shows the scope on the consent screen even when it
isn't listed under Data access. Adding it there is optional:
`https://www.googleapis.com/auth/drive.file`.

Setup (once, free, done by Salem in the Google account that owns the files):
1. console.cloud.google.com → create project "MCAT OS".
2. APIs & Services → Library → enable **Google Drive API**.
3. OAuth consent screen: External, app name MCAT OS; add Salem as a **test
   user** and leave the app in Testing (no Google review needed for one user).
4. Clients → Create client → Web application. Authorized JavaScript origins:
   `https://mcat-os.vercel.app`, `http://localhost:5173`.
5. The Client ID is in `GOOGLE_CLIENT_ID_DEFAULT` in `src/lib/env.ts` (it is
   public, like the Supabase anon key) or set `VITE_GOOGLE_CLIENT_ID`.

## Gemini (AI tagging)
Decided 2026-12-08: Gemini API with a $5/month budget. Google's prepay turned
out to need a $30 minimum, so the free tier (no billing) is the starting
point. Free-tier limits are per minute and per day; the app waits on the
minute limit and pauses until the next run on the daily one. Note: on the
free tier Google may use the text sent to it to improve its products (only
short chapter samples are sent). Paid tier can be turned on later. Model `gemini-3.5-flash-lite` (free tier; paid: $0.30 / 1M input, $2.50 / 1M output, checked 2026-12-08; override with the `GEMINI_MODEL` secret). Was `gemini-2.5-flash-lite` When that model is busy, `gemini-3.5-flash` is tried once at once (costs more per token than Flash-Lite; only used then; change or turn off with the `GEMINI_FALLBACK_MODEL` secret, `none` = off).
($0.10 / 1M input tokens, $0.40 / 1M output, checked 2026-12-08).

How it works: the browser extracts PDF text itself (pdf.js), then sends short
section samples (≤3000 characters each, ≤40 per call) to the Supabase Edge
Function `ai` (`supabase/functions/ai/index.ts`). The function checks the
user's login, calls Gemini with the server-side key and logs tokens in
`ai_usage`. The key never reaches the browser or git.

Setup (once, done by Salem):
1. aistudio.google.com → Get API key → create key in the "MCAT OS" project;
   set up billing with a $5 prepay.
2. Supabase → Edge Functions → Secrets → add `GEMINI_API_KEY`.
3. Supabase → Edge Functions → Deploy a new function → Via editor → name
   `ai` → paste `supabase/functions/ai/index.ts` → Deploy.
4. Run migration 000800 in the SQL editor.

Notebooks (`teach` action, 2026-12-09): the browser finds the best-matching
pages inside a notebook's sources with the `search_pages` database function,
then sends up to 18 numbered pages (≤6000 characters each, ≤80,000 in all)
plus the question and the last few chat turns. Gemini must answer only from
those pages and mark each claim [n]; the function drops markers that point to
pages it was not sent. At paid prices one answer costs roughly one cent
(about 20k input + 1.5k output tokens). Salem moved to paid Gemini ($30
prepay, auto-reload off) on 2026-12-09. Audio lessons (`mode: audio_script`)
return a two-host script as lines; the browser reads them aloud with the Web
Speech API (`speechSynthesis`), so there is no text-to-speech service or cost.
Optional expressive voices (`speak` action, only when the student taps "Make
it expressive" and confirms the shown price): Gemini text-to-speech through
the Interactions API, model `gemini-3.8-flash-tts` (override with the
`GEMINI_TTS_MODEL` secret), two speakers (Sam = Puck, Riley = Leda), raw
16 kHz PCM. $0.50 / 1M text tokens in and $9 / 1M audio tokens out (25 per
second), so about 9¢ for a 7-minute lesson; Google doubles these prices on
2027-01-01 (checked 2026-12-09). The browser records in parts of up to 14
lines, builds one WAV and stores it in the private `resources` bucket under
`<user id>/audio/<notebook id>/<item id>.wav`, so replays cost nothing.

Disconnect: delete the `ai` function or the secret; Read & tag then shows a
"not set up" error and nothing else changes.

## OpenAI (second AI provider)
Added 2026-12-09 at Salem's request (they also pay for ChatGPT; that
subscription does not include API use, which OpenAI bills separately as
prepaid credit at platform.openai.com → Billing). The same `ai` Edge Function
calls the Responses API with strict JSON Schema output (the Gemini schemas
are converted). The browser sends `provider` with each call; the choice is
saved per device in Settings → AI provider. Default model `gpt-6.1-terra`
($1 / 1M input, $5 / 1M output, checked 2026-12-09; about 3 cents per notebook
answer); override with the `OPENAI_MODEL` secret.

Setup (Salem): platform.openai.com → Billing → add credit; API keys → create
key; Supabase → Edge Functions → Secrets → add `OPENAI_API_KEY`.
Disconnect: delete the secret; OpenAI calls then show a "not set up" error.

## Phone notifications (Web Push)
Added 2026-12-10. Free: uses the browser's own push services (Apple, Google,
Mozilla) with VAPID keys; no paid service. The app is already installable
(manifest + icons); `public/sw.js` only shows notifications and opens the app
when one is tapped (no offline caching).

How it works: Settings → Notifications subscribes this device and saves it in
`push_subscriptions`. A pg_cron job calls the `notify` Edge Function every
hour; for each device whose chosen hour it is (in the profile's time zone) it
sends the morning plan or evening nudge built from the user's own data. The
same hourly run also pushes new study buddy nudges (buddy_messages, opt-in per
link) to all of the user's devices.

Setup (Salem, once):
1. SQL Editor: run `supabase-push-notifications.sql` (migration 002800).
2. Edge Functions → Deploy a new function → Via editor → name `notify` →
   paste `notify-edge-function.ts` → Deploy. In its Details, turn **off**
   "Verify JWT" (the function checks the cron secret or your sign-in itself).
3. Edge Functions → Secrets: add `VAPID_PUBLIC_KEY`, `VAPID_PRIVATE_KEY` and
   `CRON_SECRET` (values were given privately; never commit them).
4. SQL Editor: run `supabase-push-schedule.sql` (turns on pg_cron/pg_net and
   schedules the hourly call; it holds CRON_SECRET, so it is not in git).
5. iPhone/iPad: Safari → Share → Add to Home Screen, open MCAT OS from the
   icon, then Settings → Notifications → Turn on.

The VAPID public key is in `src/lib/env.ts` (override with
`VITE_VAPID_PUBLIC_KEY`); if the keys are ever replaced, every device must
turn notifications on again.
Disconnect: Settings → Notifications → Turn off (per device); to stop all,
`select cron.unschedule('mcat-os-notify');` in the SQL Editor.

## YouTube (video library)
Added 2026-12-10. Uses the YouTube Data API v3 from the browser with a
Google sign-in token (scope `youtube.readonly`), the same way as Drive: no API
key, nothing stored on the server. Free daily quota (10,000 units; a
50-video page costs about 1 unit, so normal use is far below it).
Videos play through the privacy-enhanced embed (youtube-nocookie.com).
Sorting into AAMC areas reuses the `ai` function's `tag_sections` action with
only the title, channel, playlist and description (no redeploy needed).

Setup (Salem, once): Google Cloud console → project "MCAT OS" → APIs &
Services → Library → "YouTube Data API v3" → Enable. Optionally add the
`youtube.readonly` scope on the OAuth consent screen (Data access).
Disconnect: remove the app's access at myaccount.google.com → Security →
Third-party access; saved videos stay until you remove them.

Video notes (`ai` action `video_notes`): without a transcript, the function
passes the public watch URL to Gemini (`fileData.fileUri`, media resolution
low, about 100 tokens per second of video; Gemini's free tier allows a few
hours of YouTube video a day). Private or unlisted videos can't be read this
way: paste the transcript instead, which any provider can use. Only Gemini
watches videos, so this needs GEMINI_API_KEY even if another provider is
the main choice.

## Europe PMC (experiment passages)
- Free public REST API (https://www.ebi.ac.uk/europepmc/webservices/rest/search), no key or account.
- Called only from the `ai` Edge Function: `find_abstracts` (search; no AI, nothing logged in ai_usage) and
  `experiment_passage` (fetches the chosen paper's abstract again by id, then asks the AI for a passage).
- Only titles, journal, year, DOI/PMID and abstracts are read. Searches are limited to MEDLINE papers
  with an abstract from the last two years.
- Honesty check: the function throws away any passage, table, question or explanation that states a number
  (other than small counts 0–10) that is not in the abstract. Every passage ends with a source line (title,
  journal, year, DOI).

## Future integrations
Each will be documented here when built, with: what it does, what access it
needs, where credentials are stored (always server-side), cost, and how to
disconnect. Nothing is marked as connected in the app until it has been
configured and tested.

## Anki (AnkiConnect)
Added 2026-12-13. The browser talks straight to the AnkiConnect add-on
(code 2055492159) at http://127.0.0.1:8765 on the same computer; nothing
goes through a server. The first connect calls `requestPermission`, which
makes Anki ask to allow the site. Chrome may also ask to allow access to
devices on the local network. Phones and iPads can't do this (AnkiMobile
has no AnkiConnect); they get the changes through AnkiWeb after Anki syncs.
Only card text syncs (front/back, deck for new cards); review history and
scheduling stay in each app. The last-synced text per link is kept in this
browser (`mcat-os:anki-sync`); without it, any difference is shown as a
choice instead of guessed.
