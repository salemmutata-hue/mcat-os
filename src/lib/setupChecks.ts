/**
 * Setup health check: every database update (migration) the app needs, what
 * it adds, and how to tell from the browser whether it has been run.
 *
 * Add an entry here with every new file in supabase/migrations (a test checks
 * that each migration has one). `file` is the copy Salem pastes into the
 * Supabase SQL editor.
 */

import type { SetupSnapshot } from '@/data/types'

export type { SetupSnapshot }

export type SetupProbe =
  | { kind: 'table'; table: string }
  | { kind: 'column'; table: string; column: string }
  /** A CHECK constraint whose definition must mention `includes` (e.g. a newly allowed kind). */
  | { kind: 'constraint'; name: string; includes: string }
  | { kind: 'function'; name: string }
  | { kind: 'bucket'; id: string }
  | { kind: 'marker'; name: 'faster_search' }
  | { kind: 'notify_grants' }

export interface SetupStep {
  /** Migration file name prefix in supabase/migrations. */
  migration: string
  /** The SQL file to paste into the Supabase SQL editor. */
  file: string
  /** What it sets up, in plain words. */
  label: string
  probes: SetupProbe[]
}

export type CheckState = 'ok' | 'missing' | 'unknown'

export interface StepResult {
  step: SetupStep
  state: CheckState
  /** Plain-language reasons for each failed or unknown probe. */
  problems: string[]
}

const t = (table: string): SetupProbe => ({ kind: 'table', table })
const c = (table: string, ...columns: string[]): SetupProbe[] => columns.map((column) => ({ kind: 'column', table, column }))
const f = (name: string): SetupProbe => ({ kind: 'function', name })

export const SETUP_STEPS: SetupStep[] = [
  { migration: '20261208000100', file: 'supabase-setup.sql', label: 'Accounts, study planner and study log', probes: [t('profiles'), t('study_sessions'), t('study_tasks'), f('handle_new_user')] },
  { migration: '20261208000200', file: 'supabase-fix-access.sql', label: 'Access to your own data (grants)', probes: [t('profiles'), t('study_sessions'), t('study_tasks')] },
  { migration: '20261208000300', file: 'supabase-topics-notes.sql', label: 'Subjects, topics and notes', probes: [t('exam_sections'), t('content_categories'), t('topics'), t('topic_categories'), t('notes'), ...c('study_tasks', 'topic_id')] },
  { migration: '20261208000400', file: 'supabase-questions-mistakes.sql', label: 'Question log and Mistake Notebook', probes: [t('question_attempts'), t('mistakes')] },
  { migration: '20261208000500', file: 'supabase-resources.sql', label: 'Resource Library', probes: [t('resources')] },
  { migration: '20261208000600', file: 'supabase-resources-and-drive.sql', label: 'Google Drive import', probes: c('resources', 'source', 'external_id', 'folder_path', 'mime_type', 'subject') },
  { migration: '20261208000700', file: 'supabase-uploads-duplicates.sql', label: 'File uploads and duplicate check', probes: [...c('resources', 'checksum', 'size_bytes', 'storage_path'), { kind: 'bucket', id: 'resources' }] },
  { migration: '20261208000800', file: 'supabase-reading.sql', label: 'Read & tag (book pages and chapters), AI usage log', probes: [t('ai_usage'), t('resource_pages'), t('resource_sections'), ...c('resources', 'text_status', 'page_count')] },
  { migration: '20261208000900', file: 'supabase-practice-sets.sql', label: 'Practice sets', probes: [t('practice_sets'), t('practice_questions')] },
  { migration: '20261208001000', file: 'supabase-question-files.sql', label: 'Question files (question bank)', probes: [t('bank_questions'), ...c('resources', 'bank_status'), ...c('practice_sets', 'origin'), ...c('practice_questions', 'bank_question_id')] },
  { migration: '20261209001100', file: 'supabase-notebooks.sql', label: 'Notebooks and AI Tutor page search', probes: [t('notebooks'), t('notebook_sources'), t('notebook_items'), f('search_pages')] },
  { migration: '20261209001200', file: 'supabase-handwritten-notes.sql', label: 'Handwritten notes (canvas)', probes: [t('canvas_notes')] },
  { migration: '20261209001300', file: 'supabase-note-links.sql', label: 'Links between notes, topics and books', probes: [t('note_resources'), ...c('canvas_notes', 'topic_id')] },
  { migration: '20261209001400', file: 'supabase-notebook-games.sql', label: 'Notebook games (match, order, sort)', probes: [{ kind: 'constraint', name: 'notebook_items_kind_check', includes: 'activity' }] },
  { migration: '20261209001500', file: 'supabase-topic-learned.sql', label: 'Mark a topic as learned', probes: c('topics', 'learned_at') },
  { migration: '20261209001600', file: 'supabase-flashcards.sql', label: 'Flashcards', probes: [t('flashcards'), t('flashcard_reviews')] },
  { migration: '20261209001700', file: 'supabase-exams.sql', label: 'Full-length exams', probes: [t('exams')] },
  { migration: '20261209001800', file: 'supabase-flashcard-decks.sql', label: 'Flashcard decks', probes: [t('flashcard_decks'), ...c('flashcards', 'context', 'extra'), f('postpone_flashcards'), f('rename_flashcard_deck')] },
  { migration: '20261209001900', file: 'supabase-delete-account.sql', label: 'Delete my account', probes: [f('delete_my_account')] },
  { migration: '20261209002000', file: 'supabase-milestones.sql', label: 'Goals and milestones', probes: [t('milestones')] },
  { migration: '20261209002100', file: 'supabase-fast-search.sql', label: 'Fast page search', probes: c('resource_pages', 'tsv') },
  { migration: '20261209002200', file: 'supabase-daily-checkins.sql', label: 'Daily check-ins and reflections', probes: [t('reflections')] },
  { migration: '20261210002300', file: 'supabase-score-log.sql', label: 'Score Log', probes: [t('score_logs')] },
  { migration: '20261210002400', file: 'supabase-faster-search.sql', label: 'Faster AI Tutor search on big libraries', probes: [{ kind: 'marker', name: 'faster_search' }] },
  { migration: '20261210002500', file: 'supabase-personal-colors.sql', label: 'Saved preferences (colors, games, music, rewards…)', probes: c('profiles', 'preferences') },
  { migration: '20261210002600', file: 'supabase-fl-debrief.sql', label: 'Full-length debrief', probes: [t('debrief_items')] },
  { migration: '20261210002700', file: 'supabase-book-reader.sql', label: 'Book reader bookmarks and highlights', probes: [t('book_marks')] },
  { migration: '20261210002800', file: 'supabase-push-notifications.sql', label: 'Phone notifications', probes: [t('push_subscriptions')] },
  { migration: '20261210002900', file: 'supabase-videos.sql', label: 'Video library', probes: [t('videos')] },
  { migration: '20261210003000', file: 'supabase-notify-grants.sql', label: 'Hourly phone reminders (access for the notify function)', probes: [{ kind: 'notify_grants' }] },
  { migration: '20261210003100', file: 'supabase-video-notes.sql', label: 'Video notes', probes: c('videos', 'notes', 'notes_at', 'notes_from', 'notes_model') },
  { migration: '20261213000100', file: 'supabase-buddy-links.sql', label: 'Study buddy links', probes: [t('buddy_links'), f('buddy_progress')] },
  { migration: '20261214000100', file: 'supabase-mnemonics.sql', label: 'Mnemonics', probes: [t('mnemonics')] },
  { migration: '20261214000200', file: 'supabase-aamc-content-map.sql', label: 'AAMC Content Map', probes: c('topics', 'outline_code', 'study_status', 'review_due', 'review_step', 'covered_items', 'attachments') },
  { migration: '20261214000300', file: 'supabase-buddy-messages.sql', label: 'Study buddy nudges', probes: [t('buddy_messages'), ...c('buddy_links', 'allow_messages'), f('buddy_send')] },
  { migration: '20261214000400', file: 'supabase-mistake-mastery.sql', label: 'Mistake to mastery ladder', probes: c('mistakes', 'mastery_step', 'mastery_log') },
  { migration: '20261215000100', file: 'supabase-question-training.sql', label: 'Question Training (predict, traps, blind review, reverse cards)', probes: [t('question_training')] },
  { migration: '20261215000200', file: 'supabase-answer-changes.sql', label: 'Answer-change tracking (Point Recovery)', probes: [{ kind: 'constraint', name: 'question_training_kind_check', includes: 'answer_change' }] },
  { migration: '20261220000100', file: 'supabase-cars-training.sql', label: "CARS Evidence mode, Author's chair, trap training, reading performance", probes: [{ kind: 'constraint', name: 'question_training_kind_check', includes: 'reading' }] },
  { migration: '20261220000200', file: 'supabase-setup-check.sql', label: 'This health check (lets it see every update)', probes: [f('setup_check')] },
]

/** Table → columns the fallback probe should ask for (used when setup_check() is not installed). */
export function probeColumns(steps: SetupStep[] = SETUP_STEPS): Record<string, string[]> {
  const out: Record<string, string[]> = {}
  for (const s of steps) {
    for (const p of s.probes) {
      if (p.kind === 'table') out[p.table] ??= []
      if (p.kind === 'column') (out[p.table] ??= []).includes(p.column) || out[p.table].push(p.column)
    }
  }
  return out
}

const NEEDS_FULL_CHECK = 'Can be checked once supabase-setup-check.sql has been run.'

function checkProbe(p: SetupProbe, s: SetupSnapshot): { state: CheckState; problem?: string } {
  switch (p.kind) {
    case 'table': {
      const row = s.tables.find((x) => x.name === p.table)
      if (!row) return { state: 'missing', problem: `Table "${p.table}" is missing.` }
      if (!row.granted) return { state: 'missing', problem: `Table "${p.table}" exists but the app isn't allowed to use it (missing grants).` }
      return { state: 'ok' }
    }
    case 'column': {
      if (!s.tables.some((x) => x.name === p.table)) return { state: 'missing', problem: `Table "${p.table}" is missing.` }
      return s.columns.includes(`${p.table}.${p.column}`) ? { state: 'ok' } : { state: 'missing', problem: `Column "${p.table}.${p.column}" is missing.` }
    }
    case 'constraint': {
      if (!s.constraints) return { state: 'unknown', problem: NEEDS_FULL_CHECK }
      const row = s.constraints.find((x) => x.name === p.name)
      if (!row) return { state: 'missing', problem: `Rule "${p.name}" is missing.` }
      return row.def.includes(`'${p.includes}'`) ? { state: 'ok' } : { state: 'missing', problem: `Rule "${p.name}" doesn't allow "${p.includes}" yet.` }
    }
    case 'function':
      if (!s.functions) return p.name === 'setup_check' ? { state: 'missing', problem: 'The health check can only see tables and columns until this is run.' } : { state: 'unknown', problem: NEEDS_FULL_CHECK }
      return s.functions.includes(p.name) ? { state: 'ok' } : { state: 'missing', problem: `Database function "${p.name}" is missing.` }
    case 'bucket':
      if (!s.buckets) return { state: 'unknown', problem: NEEDS_FULL_CHECK }
      return s.buckets.includes(p.id) ? { state: 'ok' } : { state: 'missing', problem: `Private file storage "${p.id}" is missing.` }
    case 'marker':
      if (!s.markers) return { state: 'unknown', problem: NEEDS_FULL_CHECK }
      return s.markers[p.name] ? { state: 'ok' } : { state: 'missing', problem: 'The older, slower page search is still installed.' }
    case 'notify_grants':
      if (s.notifyGrants === null) return { state: 'unknown', problem: NEEDS_FULL_CHECK }
      return s.notifyGrants ? { state: 'ok' } : { state: 'missing', problem: 'The notify function cannot read what it needs for reminders.' }
  }
}

/** Compares what the database reported with every step the app needs, oldest first. */
export function evaluateSetup(snapshot: SetupSnapshot, steps: SetupStep[] = SETUP_STEPS): StepResult[] {
  return steps.map((step) => {
    const checks = step.probes.map((p) => checkProbe(p, snapshot))
    const state: CheckState = checks.some((x) => x.state === 'missing') ? 'missing' : checks.some((x) => x.state === 'unknown') ? 'unknown' : 'ok'
    const problems = [...new Set(checks.filter((x) => x.state === state && x.problem).map((x) => x.problem as string))]
    return { step, state, problems: state === 'ok' ? [] : problems }
  })
}
