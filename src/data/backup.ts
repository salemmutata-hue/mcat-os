import type { ExportData } from './repository'

/**
 * Full backup and restore: which tables a backup holds, in the order a
 * restore must write them (parents before the rows that point at them).
 * Pure helpers only; the repositories do the reading and writing.
 */
export interface BackupTable {
  /** Key in the backup file (ExportData). */
  key: keyof ExportData & string
  /** Supabase table. */
  table: string
  /** Plain-language name for progress and results. */
  label: string
  /** Primary key columns (for paging and for skipping rows already there). */
  pk: string[]
  /** Columns to read, when not every column (e.g. leaving out a generated search column). */
  select?: string
  /** Rows per request when rows are big. */
  pageSize?: number
  /** False: kept in the backup for your records but never written back. */
  restore?: false
}

export const BACKUP_TABLES: readonly BackupTable[] = [
  { key: 'resources', table: 'resources', label: 'Library items', pk: ['id'] },
  { key: 'resource_sections', table: 'resource_sections', label: 'Tagged book chapters', pk: ['id'] },
  { key: 'resource_pages', table: 'resource_pages', label: 'Text read from your books', pk: ['resource_id', 'page'], select: 'resource_id, page, user_id, text', pageSize: 200 },
  { key: 'topics', table: 'topics', label: 'Topics', pk: ['id'] },
  { key: 'topic_categories', table: 'topic_categories', label: 'Topic tags', pk: ['topic_id', 'category_code'] },
  { key: 'tasks', table: 'study_tasks', label: 'Planner tasks', pk: ['id'] },
  { key: 'sessions', table: 'study_sessions', label: 'Study sessions', pk: ['id'] },
  { key: 'notes', table: 'notes', label: 'Notes', pk: ['id'] },
  { key: 'attempts', table: 'question_attempts', label: 'Logged questions', pk: ['id'] },
  { key: 'mistakes', table: 'mistakes', label: 'Mistakes', pk: ['id'] },
  { key: 'bank_questions', table: 'bank_questions', label: 'Question bank', pk: ['id'] },
  { key: 'practice_sets', table: 'practice_sets', label: 'Practice sets', pk: ['id'] },
  { key: 'practice_questions', table: 'practice_questions', label: 'Practice answers', pk: ['id'] },
  { key: 'notebooks', table: 'notebooks', label: 'Notebooks', pk: ['id'] },
  { key: 'notebook_sources', table: 'notebook_sources', label: 'Notebook sources', pk: ['id'] },
  { key: 'notebook_items', table: 'notebook_items', label: 'Notebook items', pk: ['id'] },
  { key: 'canvas_notes', table: 'canvas_notes', label: 'Handwritten notes', pk: ['id'] },
  { key: 'note_resources', table: 'note_resources', label: 'Note links', pk: ['id'] },
  { key: 'flashcard_decks', table: 'flashcard_decks', label: 'Flashcard decks', pk: ['id'] },
  { key: 'flashcards', table: 'flashcards', label: 'Flashcards', pk: ['id'] },
  { key: 'flashcard_reviews', table: 'flashcard_reviews', label: 'Flashcard reviews', pk: ['id'] },
  { key: 'exams', table: 'exams', label: 'Exams', pk: ['id'] },
  { key: 'milestones', table: 'milestones', label: 'Goals', pk: ['id'] },
  { key: 'reflections', table: 'reflections', label: 'Reflections', pk: ['id'] },
  { key: 'score_logs', table: 'score_logs', label: 'Score log', pk: ['id'] },
  { key: 'debrief_items', table: 'debrief_items', label: 'Full-length debriefs', pk: ['id'] },
  { key: 'book_marks', table: 'book_marks', label: 'Book marks', pk: ['id'] },
  { key: 'videos', table: 'videos', label: 'Videos', pk: ['id'] },
  { key: 'mnemonics', table: 'mnemonics', label: 'Mnemonics', pk: ['id'] },
  { key: 'question_training', table: 'question_training', label: 'Question training', pk: ['id'] },
  // Restoring AI usage would count against today's AI limit, so it is kept for the record only.
  { key: 'ai_usage', table: 'ai_usage', label: 'AI usage log', pk: ['id'], restore: false },
]

export type Row = Record<string, unknown>

export interface RestoreResult {
  /** Rows written. */
  added: number
  /** Rows left out because they were already there (or depended on one that could not be written). */
  skipped: number
  /** Plain-language problems, one per list that could not be fully restored. */
  problems: string[]
}

/** The rows of one table in a backup, or [] when the backup has none. */
export function backupRows(data: ExportData, t: BackupTable): Row[] {
  const rows = (data as unknown as Record<string, unknown>)[t.key]
  return Array.isArray(rows) ? (rows.filter((r) => r && typeof r === 'object') as Row[]) : []
}

/** Topic tags from a backup; older backups only have them inside each topic's category_codes. */
export function topicCategoryRows(data: ExportData): Row[] {
  if (Array.isArray(data.topic_categories) && data.topic_categories.length) return data.topic_categories as unknown as Row[]
  return (data.topics ?? []).flatMap((t) => (t.category_codes ?? []).map((code) => ({ topic_id: t.id, category_code: code, user_id: t.user_id })))
}

/** Puts every row after the row its parent_id points at, so a self-referencing table can be written in batches. */
export function parentsFirst(rows: Row[]): Row[] {
  if (!rows.some((r) => r.parent_id)) return rows
  const byId = new Map(rows.map((r) => [r.id as string, r]))
  const out: Row[] = []
  const done = new Set<string>()
  const visit = (r: Row, depth: number) => {
    const id = r.id as string
    if (done.has(id)) return
    const parent = typeof r.parent_id === 'string' ? byId.get(r.parent_id) : undefined
    // depth guards against a parent loop in a damaged file.
    if (parent && depth < rows.length) visit(parent, depth + 1)
    if (done.has(id)) return
    done.add(id)
    out.push(r)
  }
  for (const r of rows) visit(r, 0)
  return out
}

/**
 * Gives every row a new id (and rewrites every reference to it), and moves
 * the rows to another account. Used when restoring a backup into a
 * different account than the one it came from, where the old ids may still
 * belong to the old account. References are found by exact match anywhere
 * in a row, including arrays and JSON fields.
 */
export function remapBackup(data: ExportData, makeId: () => string, fromUser: string | null, toUser: string): ExportData {
  const map = new Map<string, string>()
  if (fromUser) map.set(fromUser, toUser)
  for (const t of BACKUP_TABLES) {
    for (const r of backupRows(data, t)) if (typeof r.id === 'string' && !map.has(r.id)) map.set(r.id, makeId())
  }
  const walk = (v: unknown): unknown => {
    if (typeof v === 'string') return map.get(v) ?? v
    if (Array.isArray(v)) return v.map(walk)
    if (v && typeof v === 'object') return Object.fromEntries(Object.entries(v).map(([k, x]) => [k, walk(x)]))
    return v
  }
  const out = walk(data) as ExportData
  // The profile keeps its own id (it is the account), only its contents move.
  if (data.profile) out.profile = { ...(out.profile as object), id: toUser } as ExportData['profile']
  return out
}

/** Counts per list, for the summary before a restore. Only lists with rows. */
export function backupSummary(data: ExportData): { label: string; count: number }[] {
  return BACKUP_TABLES.filter((t) => t.key !== 'topic_categories')
    .map((t) => ({ label: t.label, count: backupRows(data, t).length }))
    .filter((x) => x.count > 0)
}

/** Which account a backup came from: its own field, else the profile's id. */
export function backupOwner(data: ExportData): string | null {
  return data.user_id ?? data.profile?.id ?? null
}
