# Database

PostgreSQL on Supabase. The schema is defined **only** by files in
`supabase/migrations/` (applied in filename order). This document explains it.

## Security model
- Row Level Security (RLS) is enabled on every table.
- Policies allow the `authenticated` role to read/insert/update/delete only
  rows where `user_id = auth.uid()` (`id = auth.uid()` for profiles).
- Table privileges are granted explicitly to `authenticated` only (new Supabase
  projects do not auto-expose SQL-created tables). Anonymous visitors cannot
  reach the tables at all. **Every new table's migration must include its
  own `grant` statements.**
- `user_id` defaults to `auth.uid()`; deleting an auth user cascades to all
  of their rows.
- Tested by `supabase/tests/rls_test.sql` (run `scripts/test-db.sh`).

## Tables

### `profiles` (one per user)
| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | = `auth.users.id` |
| display_name | text | ≤ 80 chars |
| exam_date | date | MCAT date |
| target_score | smallint | 472–528 |
| timezone | text | IANA name, e.g. `America/New_York` |
| weekly_hours_goal | numeric(5,1) | 0–100 |
| preferences | jsonb | Your colors and icons (`{ personal: { v, at, looks } }`), < 64 KB. Migration 002500 |
| created_at / updated_at | timestamptz | `updated_at` maintained by trigger |

Created automatically by the `on_auth_user_created` trigger.

### `study_tasks` (planned study)
| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| user_id | uuid | FK auth.users, cascade |
| title | text | 1–200 chars |
| subject | text | discipline id from `src/data/catalog.ts` (e.g. `biochem`) |
| topic | text | free text until the curriculum tables exist |
| task_type | text | content_review, practice_questions, flashcards, practice_exam, exam_review, cars_passages, video, rest, other |
| priority | text | high, medium, low |
| status | text | todo, in_progress, done, skipped |
| scheduled_date | date | local calendar date |
| estimated_minutes / actual_minutes | integer | 0–1440 |
| resource_note | text | free-text resource reference until the Resource Library exists |
| notes | text | |
| completed_at | timestamptz | |
| created_at / updated_at | timestamptz | |

Index: `(user_id, scheduled_date)`.

### `study_sessions` (time actually studied)
| Column | Type | Notes |
| --- | --- | --- |
| id | uuid PK | |
| user_id | uuid | FK auth.users, cascade |
| task_id | uuid | optional FK study_tasks, set null on delete; must belong to same user (trigger) |
| subject, topic | text | |
| activity_type | text | practice_questions, flashcards, cars_passages, practice_exam, exam_review, active_recall (active); reading, video, note_taking, other (passive) |
| started_at | timestamptz | required |
| ended_at | timestamptz | ≥ started_at |
| planned_minutes | integer | 0–1440 |
| actual_minutes | integer | 1–1440, required |
| questions_completed / questions_correct | integer | correct ≤ completed |
| focus_level | smallint | 1–5 |
| resource_note, notes, learning_outcome | text | |
| created_at / updated_at | timestamptz | |

Index: `(user_id, started_at desc)`, `(task_id)`.

### `exam_sections`, `content_categories` (shared reference data)
Read-only for users. Seeded from the official AAMC outline; mirrored in
`src/data/curriculum.ts` (a test keeps them identical). `exam` column allows
other exams later. Categories: `1A`…`10A` with `section_id` and
`foundational_concept`; CARS skills `CARS-1`…`CARS-3`.

### `topics` (user's own topics / subtopics / concepts)
| Column | Type | Notes |
| --- | --- | --- |
| id, user_id | uuid | RLS per user |
| parent_id | uuid | optional parent topic (same user, enforced by trigger); set null on delete |
| kind | text | topic, subtopic, concept |
| name | text | 1–120 chars |
| subject | text | discipline id |
| summary, objectives | text | user-written |
| sort | integer | display order |
| learned_at | timestamptz | when checked off as learned (content review); null = not yet |
| outline_code | text | AAMC outline subtopic this topic stands for (`1A.2` = category 1A, 2nd heading); unique per user; null = free topic |
| study_status | text | Content Map workflow: `not_started`, `learning`, `practicing`, `review` (null = derive from learned_at) |
| review_due | date | next spaced review (3, 7, 14, 30, 60 days) after Ready to Review |
| review_step | smallint | reviews done (0–20) |
| covered_items | smallint[] | positions of covered outline bullet points (≤200) |
| attachments | jsonb | list (≤30) of `{kind: video/chapter/deck, ref, label, page?}` |

### `topic_categories` (many-to-many topic ↔ content category)
`(topic_id, category_code)` primary key, `user_id` for RLS. Lets one topic
belong to several categories and sections.

### `notes`
`id, user_id, topic_id (optional, set null on topic delete), title (≤200), body (≤100k), created_at, updated_at`.

### Topic links on tasks and sessions
`study_tasks.topic_id` and `study_sessions.topic_id` (optional, set null on
delete). The free-text `topic` column remains for quick entries.

### `question_attempts` (manually logged practice questions)
Source, question ID, section, subject, topic, content category, question type,
selected and correct answer (A–D), `is_correct`, `confidence` (certain,
mostly, between_two, unsure, guessed), changed answer, time in seconds,
reasoning / confusion / learning text, needs-review flag. A CHECK keeps
`is_correct` consistent with the two letters when both are present.

### `mistakes`
Optional `attempt_id` and `topic_id`, `mistake_type` (16 categories from
PROJECT.md §18), description, lesson, `review_on` date, status (open,
reviewed, resolved). Ownership of linked attempt and topic enforced by triggers.
Since 20261214000300: `mastery_step` (0 logged, 1 fixed, 2 redone, 3 mastered) and
`mastery_log` (jsonb list of tries: at, step, ok).

### `resources` (links to the user's own study materials)
`id, user_id, topic_id (optional, set null on topic delete), title (1–200),
url (http/https only, ≤2000), kind (textbook, pdf, slides, video, notes,
question_bank, practice_exam, flashcards, folder, other), description (≤10k),
favorite, last_opened_at, created_at, updated_at`. Only the link is stored,
never file contents. Topic ownership enforced by `check_topic_owner`.
Since 000600 also: `source` (manual, google_drive), `external_id` (Drive file
id; unique per user and source), `folder_path`, `mime_type`, `subject`.
Since 000700: `url` may be null for uploads; `storage_path` (in the private
`resources` bucket, under `<user id>/…`), `size_bytes`, `checksum`
(`md5:` from Drive or `sha256:` computed in the browser for uploads);
source may be `upload`. Storage policies let each user reach only their own
folder.
Since 000800: `text_status` (none, read, tagged, no_text, unsupported,
failed), `text_error`, `page_count`, `text_read_at`.

### `resource_pages` (extracted text, one row per PDF page)
`resource_id, user_id, page, text (≤30k)`; primary key (resource_id, page).
Text is the user's own material and only visible to them.

### `resource_sections` (chapter-sized page ranges tagged to AAMC categories)
`id, resource_id, user_id, start_page, end_page, heading, category_codes
text[] (≤10), tagged_by (ai, user), model, created_at`. Resource ownership
enforced by `check_resource_owner`.

### `ai_usage` (one row per AI call, for the cost card)
`id, user_id, action, model, input_tokens, output_tokens, ok, created_at`.
Users may read and insert their own rows only (no update/delete).

### `practice_sets` (practice sets)
`id, user_id, title (1–200), category_codes text[], status (in_progress,
done), model, origin (ai = written by AI from the user's books, files = taken
from the user's own question files), created_at, updated_at, completed_at`.

### `practice_questions`
`id, user_id, set_id (cascade), position (unique per set), question_type
(passage, discrete), passage_title, passage (≤20k), stem, options text[4],
answer 0–3, explanation, skill 1–4, category_codes (≤5), resource_id (set
null), cited_pages int[], selected, confidence, is_correct, time_seconds,
attempt_id (→ question_attempts, set null), answered_at, created_at`.
`bank_question_id` (→ bank_questions, set null) for sets made from files.
Set, resource, attempt and bank-question ownership enforced by
`check_practice_question_refs`.

### `bank_questions` (questions from the user's own question files)
`id, user_id, resource_id (cascade), answer_resource_id (the separate answers
file, set null), position (unique per resource), question_ref (≤100, e.g.
"Question Id: 12345"), passage (≤20k), stem (1–5000), options text[2–10],
answer (null when the file doesn't say), explanation (≤20k), source_pages
int[], category_codes (from the Read & tag sections covering the page),
parsed_by (parser, ai), created_at`. Private per user; never shared and never
used as a source for AI-written questions. `resources` gained `bank_status`
(none, imported, partial, failed, paired), `bank_count`, `bank_error`.

### `notebooks` (NotebookLM-style study notebooks)
`id, user_id, parent_id (→ notebooks, set null: deleting a subject keeps its
subtopics), title (1–200), subject (biochem, biology, gen_chem, orgo, physics,
psych_soc, cars, other), description (≤2000), category_codes text[] (AAMC
codes; read chapters tagged with them are sources automatically), sort,
created_at, updated_at`.

### `notebook_sources`
`id, user_id, notebook_id (cascade), resource_id (cascade), start_page,
end_page` (both null = all pages). One row per notebook and resource.

### `notebook_items` (chat turns and generated teaching)
`id, user_id, notebook_id (cascade), kind (question, answer, explain,
study_guide, mind_map, audio_script), title (≤300), body (Markdown, 1–100k;
AI text marks sources as [n]), citations jsonb ([{n, resource_id, page}]),
data jsonb (e.g. not_covered), model, pinned, created_at`. Ownership of the
parent notebook and resources enforced by `check_notebook_refs`.

### `search_pages(p_ranges jsonb, p_query text, p_limit int)` (function)
Full-text search (English stemming, any word matches) over `resource_pages`
inside the given page ranges, best first, at most 40. `security invoker`, so
RLS limits it to the caller's own pages; only `authenticated` may run it.

### `canvas_notes` (handwritten notes)
`id, user_id, notebook_id (cascade; null = in Personal notes), topic_id
(set null; null = general note), title (1–200), layout (infinite,
portrait, landscape), paper (blank, lined, grid, dotted), content jsonb
({version, pages [{w, h, bg?}], strokes [{id, tool, color, size, points:
flat x,y,pressure}], texts, images, links [{id, x, y, label, target:
{kind: resource, id, page?} | {kind: topic, id} | {kind: note, id, note:
handwritten|typed} | {kind: url, url}}]}; ≤20 MB), created_at, updated_at`.
Pictures and imported PDF pages are files in the private `resources` bucket
under `<user id>/canvas/<note id>/`, referenced as `storage:<path>`.

### `note_resources` (which book a note was written from)
`id, user_id, canvas_note_id | note_id (exactly one; cascade), resource_id
(cascade), page (optional), created_at`. One link per note and resource.
A trigger checks the note and resource belong to the same user. The Resource
Library and topic pages list the notes linked to each resource.

### `flashcards` (spaced repetition)
`id, user_id, deck (1–300 chars, default 'My cards'; "A::B" nests B under A), front (≤5,000), back
(≤10,000), subject, category_code, topic_id (set null on topic delete),
source ('manual' | 'mistake' | 'anki' | 'ai'), source_ref (e.g.
'practice:<id>' or 'bank:<id>' for a missed question), tags, suspended,
FSRS state: due, stability, difficulty, elapsed_days, scheduled_days,
learning_steps, reps, lapses, state (0 new, 1 learning, 2 review, 3
relearning), last_review, context (≤20,000: the passage a missed question came
with, shown while studying), extra (≤10,000: a note at the bottom of the back),
created_at, updated_at`. Field names follow the ts-fsrs library. A trigger
checks the topic belongs to the same user.

### `flashcard_decks` (deck options)
`id, user_id, name (1–300, unique per user), target_date (finish new cards by;
new cards a day are spread to fit), new_per_day (0–9,999; null = 20),
created_at, updated_at`. A deck exists if a card or a row names it.
Functions (security invoker, so RLS applies): `postpone_flashcards(card_ids,
days)` moves due dates back 1–365 days; `rename_flashcard_deck(old, new)`
renames a deck and its nested decks.

### `flashcard_reviews` (one row per rating)
`id, user_id, card_id (cascade), rating 1–4 (Again, Hard, Good, Easy), state
and FSRS values before the review, duration_ms, review (time), created_at`.
No updates; undo deletes the row and restores the card.

### `exams` (full-length exams)
`id, user_id, title, sections (subset of cp, cars, bb, ps, in the order
taken), set_ids (one practice set per section, same order), status
('in_progress' | 'done'), created_at, updated_at, completed_at`. A trigger
checks every set belongs to the same user. Scores are computed from the
sections' practice questions (raw percent only).

### `milestones` (goals and milestones)
`id, user_id, title, kind ('full_length' | 'content' | 'score' | 'other'),
due_date, target_score (score goals only, 472–528), notes, done_at,
created_at, updated_at`. Per-user RLS.

### `reflections` (daily check-ins)
`id, user_id, day (unique per user), mood (1–5 or null), learned, confused,
to_review, focus (each ≤2000 chars), created_at, updated_at`. Per-user RLS.
Saved with upsert on (user_id, day).

### `score_logs` (Score Log)
`id, user_id, taken_on, exam_name (1–120 chars), source ('aamc' | 'third_party'),
chem_phys, cars, bio_biochem, psych_soc (each 118–132 or null), total (472–528;
the app requires it to equal the sum when all four sections are entered),
notes (≤2000), created_at, updated_at`. Per-user RLS. Only scores the user
types in; nothing is estimated.

### `debrief_items` (full-length debrief)
`id, user_id, score_log_id (→ score_logs, cascade), section ('cp'|'cars'|'bb'|'ps'),
question_ref (≤40), topic (≤200), kind ('content'|'misread'|'timing'|'reasoning'),
pick_reason ('sounded_right'|'outside_knowledge'|'two_left'|'guessed'|'changed_answer'|'rushed' or null),
why, fix (each ≤2000), fixed (bool), created_at, updated_at`. Per-user RLS; the
score log must also be the user's. Typed in by the user.

### `book_marks` (book reader highlights, notes and ink)
`id, user_id, resource_id (→ resources, cascade), page (1–20000), kind ('highlight'|'note'|'ink'),
color (≤20, a hex colour), data (jsonb ≤1 MB: highlight {rects: [[x,y,w,h]…]} as page fractions;
note {x, y}; ink {strokes: [{points [x,y,pressure…] as fractions of page width, size, color, tool}]}),
quote (≤5000, the highlighted words), note (≤4000), created_at, updated_at`. Per-user RLS;
the book must also be the user's. Ink is one row per page. The PDF itself is never stored here:
Drive books stay in Drive, and the reader keeps a copy in the browser's Cache Storage on each device.

### `push_subscriptions` (phone notifications)
`id, user_id, endpoint (unique, https, ≤1000), p256dh, auth (the browser's push keys), device (≤60),
morning (bool), morning_hour (0–23, default 8), evening (bool), evening_hour (0–23, default 21),
last_morning_on, last_evening_on (dates, so each reminder goes once a day), created_at, updated_at`.
Per-user RLS. The `notify` Edge Function reads it with the service role once an hour (pg_cron)
and deletes rows the push service says are gone (404/410).

### `videos` (video library)
`id, user_id, youtube_id (11-char YouTube id, unique per user), title (1–300), channel, channel_id,
playlist_id, playlist_title, position (order in the playlist), duration_s, thumbnail_url (https),
published_at, description (≤5000), category_codes (text[] ≤6, AAMC areas), tag_source ('ai'|'you'),
topic_id (→ topics, set null), watched_at, created_at, updated_at`. Per-user RLS; a linked topic must
be the user's. Details come from the YouTube Data API; nothing is downloaded. Refreshing a video
keeps your areas, topic and watched mark. Migration 003100 adds `notes` (jsonb object ≤200 kB: summary,
key_points {t, point}, terms, questions, not_covered), `notes_model`, `notes_at` and `notes_from`
('video' = Gemini watched it, 'transcript' = from a pasted transcript): AI study notes, made once.

### `buddy_links` (study buddy links)
`id, user_id, token (64 hex chars, unique, random), label (1–40, the name the page shows), created_at,
revoked_at`. Per-user RLS; anon has no table access. `buddy_progress(p_token)` is `security definer`
and the only function granted to `anon`: for an active link it returns numbers for the last 7 days
(minutes, answered/correct, cards reviewed, tasks done, daily minutes), the streak and days to the exam,
plus planner task titles (title, day, done) for today and the next 6 days,
in the user's time zone. Unknown, malformed or turned-off tokens return null.
Migration 20261214000300 adds `allow_messages` (default false) and `messages_on` in buddy_progress.

### `buddy_messages` (study buddy nudges)
`id, user_id, link_id (→ buddy_links, cascade), from_name (≤40), body (1–280), created_at, read_at,
pushed_at`. Owner can select/update/delete; there is no insert policy. Buddies write only through
`buddy_send(p_token, p_from, p_body)` (security definer, granted to anon): it returns `sent`, `off`
(unknown/turned-off link or messages not allowed), `limit` (5 an hour, 20 a day per link) or `invalid`.
service_role can select/update (the `notify` function pushes new ones and sets `pushed_at`).

### `mnemonics` (Mnemonics page)
`id, user_id, title (1–160), phrase (1–500), parts (jsonb array ≤40 of {cue, meaning}), notes (≤4000),
category_codes (text[] ≤8, AAMC areas), topic_id (→ topics, set null), flashcard_id (→ flashcards, set null),
source ('mine'|'library'|'ai'), library_key (≤80; one copy per built-in mnemonic, partial unique index),
status ('learning'|'known'), created_at, updated_at`. Per-user RLS; a linked topic or flashcard must be
the user's. The built-in library lives in `src/features/mnemonics/library.ts`; only your copies are stored.

### `question_training` (Question Training log)
One row per training step on a question: `kind` = `predict` (Predict the Answer), `distractor`
(Distractor Detective), `blind_review` (Blind Review), `reverse` (reverse flashcards) or
`answer_change` (a changed answer in a timed test: first, final and key; migration 20261215000200),
or the CARS kinds from migration 20261220000100: `evidence` (lines marked as evidence before
answering), `author_chair` (Author's chair picks), `cars_trap` (CARS trap training calls) and
`reading` (reading behaviour on one passage).
`attempt_id` → `question_attempts` (set null on delete; must be yours), `question_ref` (e.g. a
practice question id), `data` jsonb object (≤ 16 kB, shape per kind, validated in the app),
`created_at`. Per-user RLS; cascades on user delete. Migration 20261215000100.

## Migration history
| File | Summary |
| --- | --- |
| `20261208000100_foundation.sql` | profiles, study_tasks, study_sessions, RLS, triggers |
| `20261208000300_curriculum_topics_notes.sql` | AAMC reference tables, topics, topic_categories, notes, topic links on tasks/sessions |
| `20261208000400_question_attempts_mistakes.sql` | question_attempts, mistakes |
| `20261208000500_resources.sql` | resources (links library); first migration written to be re-runnable |
| `20261208000600_resource_drive_import.sql` | resources: source, external_id, folder_path, mime_type, subject |
| `20261208000700_resource_uploads_duplicates.sql` | uploads (storage bucket + policies), size and checksum for duplicates |
| `20261208000800_resource_text_and_tags.sql` | resource text status, resource_pages, resource_sections, ai_usage |
| `20261208000900_practice_sets.sql` | practice_sets, practice_questions |
| `20261208001000_question_files.sql` | bank_questions; resources bank status; practice_sets.origin; practice_questions.bank_question_id |
| `20261209001100_notebooks.sql` | notebooks, notebook_sources, notebook_items, search_pages() |
| `20261209001200_canvas_notes.sql` | canvas_notes (handwritten notes) |
| `20261209001400_notebook_activities.sql` | notebook_items.kind allows 'activity' (games) |
| `20261209001500_topic_learned.sql` | topics.learned_at (check off topics as learned) |
| `20261209001600_flashcards.sql` | flashcards, flashcard_reviews (FSRS spaced repetition) |
| `20261209001700_exams.sql` | exams (full-length exams made of practice sets) |
| `20261209001800_flashcard_decks.sql` | flashcard_decks, flashcards.context/extra, deck names to 300 chars, postpone_flashcards(), rename_flashcard_deck() |
| `20261209001900_delete_account.sql` | delete_my_account(): security definer; deletes the caller's auth.users row, which cascades to every table (the app removes Storage files first). Execute granted to authenticated only. |
| `20261209002000_milestones.sql` | milestones (dated goals with countdowns) |
| `20261209002100_page_search_index.sql` | resource_pages.tsv (stored search words) + GIN index; faster search_pages() |
| `20261209002200_reflections.sql` | reflections (daily check-ins for the coach) |
| `20261210002300_score_log.sql` | score_logs (full-length scores typed in by the user) |
| `20261210002400_faster_page_search.sql` | search_pages() searches in steps (all words → two words → any word), ranks at most 3,000 pages per step, reads text only for returned pages |
| `20261210002500_profile_preferences.sql` | profiles.preferences jsonb (your colors and icons, synced across devices) |
| `20261210002600_fl_debrief.sql` | debrief_items (each full-length miss sorted by kind, why you picked it, the fix) |
| `20261210002700_book_marks.sql` | book_marks (highlights, pinned notes and Pencil ink in the book reader) |
| `20261210003000_notify_service_grants.sql` | service_role: select on the tables the hourly reminders read; select/update/delete on push_subscriptions |
| `20261210003100_video_notes.sql` | videos: notes, notes_model, notes_at, notes_from (AI video notes) |
| `20261213000100_buddy_links.sql` | buddy_links + buddy_progress() (study buddy page: numbers + plan titles) |
| `20261220000200_setup_check.sql` | setup_check(): security-definer function returning the database's shape only (public tables + grant status, columns, CHECK rules, function names, storage buckets, faster-search marker, notify grants; no rows) for Settings → Setup health check |
| `20261220000100_cars_training.sql` | question_training: kinds `evidence`, `author_chair`, `cars_trap`, `reading` (CARS training) |
| `20261215000200_answer_changes.sql` | question_training: kind `answer_change` (first vs final choice in timed tests, for the Point Recovery Center) |
| `20261215000100_question_training.sql` | question_training (predict / distractor / blind review / reverse-card training steps) |
| `20261214000100_mnemonics.sql` | mnemonics (your own and saved built-in memory aids, linked to AAMC areas, topics, flashcards) |
| `20261210002900_videos.sql` | videos (YouTube video library sorted into AAMC areas) |
| `20261214000400_mistake_mastery.sql` | mistakes: mastery_step (0 logged … 3 mastered), mastery_log (each try) |
| `20261214000300_buddy_messages.sql` | buddy_messages + buddy_links.allow_messages + buddy_send() (opt-in study buddy nudges) |
| `20261214000200_aamc_content_map.sql` | topics: outline_code, study_status, review_due, review_step, covered_items, attachments (AAMC Content Map) |
| `20261210002800_push_notifications.sql` | push_subscriptions (devices that get phone reminders, with morning/evening times) |
| `20261209001300_note_links.sql` | canvas_notes: notebook optional, topic_id; note_resources (note ↔ book links) |
| `20261208000200_grant_table_access.sql` | Grants the `authenticated` role access to the tables (new Supabase projects don't do this automatically); `anon` gets nothing |

## Planned tables (not created yet)
`concept_links` / prerequisites (Phase 9) · `resource_topics` (many topics per resource) (Phase 3) ·
`questions` with stored content, linked to attempts (Phase 5) ·
`document_chunks` with pgvector (Phase 7).
