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

## Migration history
| File | Summary |
| --- | --- |
| `20261208000100_foundation.sql` | profiles, study_tasks, study_sessions, RLS, triggers |
| `20261208000200_grant_table_access.sql` | Grants the `authenticated` role access to the tables (new Supabase projects don't do this automatically); `anon` gets nothing |

## Planned tables (not created yet)
`exam_sections`, `subjects`, `topics`, `concepts`, `concept_links`
(Phase 2) · `resources`, `resource_topics` + Storage bucket (Phase 3) ·
`questions`, `question_attempts`, `mistakes` (Phases 5–6) · `flashcards`,
`card_reviews` (Phase 5) · `exams`, `exam_attempts` (Phase 8) ·
`document_chunks` with pgvector (Phase 7) · `ai_usage` (Phase 7).
