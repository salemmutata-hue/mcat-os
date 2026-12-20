import { MCAT_SCORE_MAX, MCAT_SCORE_MIN, RESOURCE_KINDS, SUBJECTS } from './catalog'
import { ALL_CATEGORY_CODES } from './curriculum'
import type { NewMnemonic, MnemonicUpdate, NewVideo, VideoUpdate, BookMarkUpdate, NewBookMark, NewDebriefItem, NewScoreLog, NewReflection, NewMilestone, NewExam, NewFlashcard, NewNotebook, NewNotebookItem, NewNotebookSource, NewResource, NewMistake, NewNote, NewQuestionAttempt, NewStudySession, NewStudyTask, NewTopic, ProfileUpdate, TopicUpdate, MistakeUpdate } from './types'

/** Validation shared by the UI and both storage backends. Returns an error message or null. */

export function validateProfile(u: ProfileUpdate): string | null {
  if (u.target_score != null) {
    if (!Number.isInteger(u.target_score) || u.target_score < MCAT_SCORE_MIN || u.target_score > MCAT_SCORE_MAX) {
      return `Target score must be a whole number from ${MCAT_SCORE_MIN} to ${MCAT_SCORE_MAX}.`
    }
  }
  if (u.exam_date != null && !/^\d{4}-\d{2}-\d{2}$/.test(u.exam_date)) {
    return 'Exam date must be a valid date.'
  }
  if (u.weekly_hours_goal != null && (u.weekly_hours_goal < 0 || u.weekly_hours_goal > 100)) {
    return 'Weekly hours goal must be between 0 and 100.'
  }
  if (u.display_name != null && u.display_name.length > 80) return 'Name is too long.'
  if (u.preferences != null && JSON.stringify(u.preferences).length > 60000) return 'Too many personal settings to save.'
  return null
}

export function validateTask(t: Partial<NewStudyTask>): string | null {
  if (t.title !== undefined && !t.title.trim()) return 'Give the task a title.'
  if (t.title && t.title.length > 200) return 'Title is too long (200 characters max).'
  if (t.estimated_minutes != null && (t.estimated_minutes < 0 || t.estimated_minutes > 1440)) {
    return 'Estimated minutes must be between 0 and 1440.'
  }
  return null
}

export function validateSession(s: Partial<NewStudySession>): string | null {
  if (s.actual_minutes !== undefined && (!Number.isFinite(s.actual_minutes) || s.actual_minutes <= 0 || s.actual_minutes > 1440)) {
    return 'Duration must be between 1 and 1440 minutes.'
  }
  const done = s.questions_completed
  const correct = s.questions_correct
  if (done != null && done < 0) return 'Questions completed cannot be negative.'
  if (correct != null && correct < 0) return 'Questions correct cannot be negative.'
  if (correct != null && (done == null || correct > done)) return 'Questions correct cannot exceed questions completed.'
  if (s.focus_level != null && (s.focus_level < 1 || s.focus_level > 5)) return 'Focus must be from 1 to 5.'
  return null
}

export function validateTopic(t: Partial<NewTopic> | TopicUpdate): string | null {
  if (t.name !== undefined && !t.name.trim()) return 'Give the topic a name.'
  if (t.name && t.name.trim().length > 120) return 'Topic name is too long (120 characters max).'
  if (t.category_codes?.some((c) => !ALL_CATEGORY_CODES.includes(c))) return 'Unknown content category.'
  if ((t.summary?.length ?? 0) > 20000 || (t.objectives?.length ?? 0) > 20000) return 'Text is too long.'
  const u = t as TopicUpdate
  if (u.outline_code && !OUTLINE_CODE.test(u.outline_code)) return 'Unknown AAMC outline topic.'
  if (u.study_status && !(STUDY_STATUSES as readonly string[]).includes(u.study_status)) return 'Unknown study status.'
  if (u.review_due && !/^\d{4}-\d{2}-\d{2}$/.test(u.review_due)) return 'Review date must be a day (YYYY-MM-DD).'
  if (u.review_step !== undefined && (!Number.isInteger(u.review_step) || u.review_step < 0 || u.review_step > 20)) return 'Review step is out of range.'
  if (u.covered_items && (u.covered_items.length > 200 || u.covered_items.some((n) => !Number.isInteger(n) || n < 0 || n > 999))) return 'Covered points are out of range.'
  if (u.attachments) {
    if (u.attachments.length > 30) return 'A topic can have up to 30 attachments.'
    if (u.attachments.some((a) => !['video', 'chapter', 'deck'].includes(a.kind) || !a.ref || a.ref.length > 300 || (a.label ?? '').length > 300)) return 'An attachment is not valid.'
  }
  return null
}

/** Outline subtopic ids look like "1A.2" (category code + position). */
export const OUTLINE_CODE = /^[0-9]{1,2}[A-E]\.[0-9]{1,2}$/
export const STUDY_STATUSES = ['not_started', 'learning', 'practicing', 'review'] as const

export function validateNote(n: Partial<NewNote>): string | null {
  if ((n.title?.length ?? 0) > 200) return 'Title is too long (200 characters max).'
  if ((n.body?.length ?? 0) > 100000) return 'Note is too long.'
  if (n.title !== undefined && n.body !== undefined && !n.title.trim() && !n.body.trim()) return 'The note is empty.'
  return null
}

const LETTERS = ['A', 'B', 'C', 'D']

export function validateAttempt(a: Partial<NewQuestionAttempt>): string | null {
  if (a.selected_answer && !LETTERS.includes(a.selected_answer)) return 'Answers must be A, B, C or D.'
  if (a.correct_answer && !LETTERS.includes(a.correct_answer)) return 'Answers must be A, B, C or D.'
  if (a.selected_answer && a.correct_answer && a.is_correct !== undefined && (a.selected_answer === a.correct_answer) !== a.is_correct) {
    return a.is_correct ? 'You marked it correct, but your answer differs from the correct answer.' : 'You marked it incorrect, but your answer matches the correct answer.'
  }
  if (a.time_seconds != null && (a.time_seconds < 0 || a.time_seconds > 7200)) return 'Time must be between 0 and 120 minutes.'
  if ((a.source?.length ?? 0) > 120 || (a.question_ref?.length ?? 0) > 120) return 'Source or question ID is too long.'
  for (const t of [a.my_reasoning, a.what_confused, a.what_learned]) if ((t?.length ?? 0) > 10000) return 'Text is too long.'
  return null
}

export function validateMistake(m: Partial<NewMistake> | MistakeUpdate): string | null {
  if (m.description !== undefined && !m.description.trim()) return 'Describe the mistake.'
  if ((m.description?.length ?? 0) > 10000 || (m.lesson?.length ?? 0) > 10000) return 'Text is too long.'
  if (m.review_on && !/^\d{4}-\d{2}-\d{2}$/.test(m.review_on)) return 'Review date must be a valid date.'
  const u = m as MistakeUpdate
  if (u.mastery_step !== undefined && (!Number.isInteger(u.mastery_step) || u.mastery_step < 0 || u.mastery_step > 3)) return 'Mastery step is out of range.'
  if (u.mastery_log && u.mastery_log.length > 100) return 'Too many mastery checks.'
  return null
}

/** True for an absolute http(s) URL without spaces (mirrors the database CHECK). */
export function isWebUrl(url: string): boolean {
  if (!/^https?:\/\/\S+$/i.test(url)) return false
  try {
    return Boolean(new URL(url).hostname)
  } catch {
    return false
  }
}

/** Validation for a brand-new resource: a link is required unless it is an upload. */
export function validateNewResource(r: NewResource): string | null {
  return validateResource(r.source === 'upload' ? r : { ...r, url: r.url ?? '' })
}

export function validateResource(r: Partial<NewResource>): string | null {
  if (r.title !== undefined && !r.title.trim()) return 'Give the resource a title.'
  if (r.title && r.title.trim().length > 200) return 'Title is too long (200 characters max).'
  if (r.source === 'upload') {
    if (r.storage_path !== undefined && !r.storage_path) return 'The uploaded file is missing.'
  } else if (r.url !== undefined) {
    const url = (r.url ?? '').trim()
    if (!url) return 'Paste the link to the resource.'
    if (url.length > 2000) return 'That link is too long.'
    if (!isWebUrl(url)) return 'The link must start with https:// (copy it from the browser address bar or the Share button).'
  }
  if (r.kind && !RESOURCE_KINDS.some((k) => k.id === r.kind)) return 'Unknown resource type.'
  if ((r.description?.length ?? 0) > 10000) return 'Description is too long.'
  if ((r.folder_path?.length ?? 0) > 1000 || (r.external_id?.length ?? 0) > 200 || (r.mime_type?.length ?? 0) > 200) return 'File details are too long.'
  if (r.subject && !SUBJECTS.some((s) => s.id === r.subject)) return 'Unknown subject.'
  if (r.checksum && !/^(md5|sha256):[0-9a-f]{32,64}$/.test(r.checksum)) return 'Invalid file fingerprint.'
  if (r.size_bytes != null && (!Number.isFinite(r.size_bytes) || r.size_bytes < 0)) return 'Invalid file size.'
  return null
}

const NOTEBOOK_SUBJECTS = new Set(['biochem', 'biology', 'gen_chem', 'orgo', 'physics', 'psych_soc', 'cars', 'other'])

export function validateNotebook(n: Partial<NewNotebook>): string | null {
  if (n.title !== undefined && !n.title.trim()) return 'Give the notebook a name.'
  if (n.title && n.title.length > 200) return 'Name is too long (200 characters max).'
  if (n.description && n.description.length > 2000) return 'Description is too long (2,000 characters max).'
  if (n.subject != null && !NOTEBOOK_SUBJECTS.has(n.subject)) return 'Unknown subject.'
  if (n.category_codes) {
    if (n.category_codes.length > 40) return 'Too many AAMC categories.'
    const known = new Set(ALL_CATEGORY_CODES)
    if (n.category_codes.some((c) => !known.has(c))) return 'Unknown AAMC category.'
  }
  return null
}

export function validateNotebookSource(s: NewNotebookSource): string | null {
  const { start_page: a, end_page: b } = s
  if ((a == null) !== (b == null)) return 'Give both a first and a last page, or neither.'
  if (a != null && b != null) {
    if (!Number.isInteger(a) || !Number.isInteger(b) || a < 1 || b > 20000) return 'Pages must be whole numbers from 1 to 20,000.'
    if (b < a) return 'The last page must come after the first page.'
  }
  return null
}

export function validateCanvasNote(n: { title?: string; layout?: string; paper?: string }): string | null {
  if (n.title !== undefined && !n.title.trim()) return 'Give the note a name.'
  if (n.title && n.title.length > 200) return 'Name is too long (200 characters max).'
  if (n.layout !== undefined && !['infinite', 'portrait', 'landscape'].includes(n.layout)) return 'Unknown page layout.'
  if (n.paper !== undefined && !['blank', 'lined', 'grid', 'dotted'].includes(n.paper)) return 'Unknown paper.'
  return null
}

export function validateNoteResource(l: { canvas_note_id?: string | null; note_id?: string | null; resource_id?: string; page?: number | null }): string | null {
  if (!l.resource_id) return 'Choose a book or file.'
  if (Boolean(l.canvas_note_id) === Boolean(l.note_id)) return 'A link needs exactly one note.'
  if (l.page != null && (!Number.isInteger(l.page) || l.page < 1 || l.page > 100000)) return 'Page must be a whole number from 1 to 100,000.'
  return null
}

const ITEM_KINDS = new Set(['question', 'answer', 'explain', 'study_guide', 'mind_map', 'audio_script', 'activity'])

export function validateNotebookItem(i: NewNotebookItem): string | null {
  if (!ITEM_KINDS.has(i.kind)) return 'Unknown kind of notebook entry.'
  if (!i.body.trim()) return 'The entry is empty.'
  if (i.body.length > 100000) return 'The entry is too long (100,000 characters max).'
  if (i.title && i.title.length > 300) return 'Title is too long.'
  return null
}

const FLASHCARD_SOURCES = new Set(['manual', 'mistake', 'anki', 'ai'])

export function validateFlashcard(c: Partial<NewFlashcard>): string | null {
  if (c.front !== undefined && !c.front.trim()) return 'Write something on the front of the card.'
  if (c.back !== undefined && !c.back.trim()) return 'Write the answer on the back of the card.'
  if (c.front && c.front.length > 5000) return 'The front is too long (5,000 characters max).'
  if (c.back && c.back.length > 10000) return 'The back is too long (10,000 characters max).'
  if (c.deck !== undefined && !c.deck.trim()) return 'Give the deck a name.'
  if (c.deck && c.deck.trim().length > 300) return 'Deck name is too long (300 characters max).'
  if (c.context && c.context.length > 20000) return 'The passage is too long (20,000 characters max).'
  if (c.extra && c.extra.length > 10000) return 'The extra note is too long (10,000 characters max).'
  if (c.subject != null && !NOTEBOOK_SUBJECTS.has(c.subject)) return 'Unknown subject.'
  if (c.category_code != null && !ALL_CATEGORY_CODES.includes(c.category_code)) return 'Unknown AAMC category.'
  if (c.source !== undefined && !FLASHCARD_SOURCES.has(c.source)) return 'Unknown card source.'
  if (c.source_ref && c.source_ref.length > 300) return 'Source reference is too long.'
  if (c.tags && c.tags.length > 30) return 'Too many tags (30 max).'
  return null
}

export function validateDeck(name: string, o: { target_date?: string | null; new_per_day?: number | null } = {}): string | null {
  if (!name.trim()) return 'Give the deck a name.'
  if (name.trim().length > 300) return 'Deck name is too long (300 characters max).'
  if (name.split('::').some((p) => !p.trim())) return 'Each part of a nested deck name ("A::B") needs text.'
  if (o.new_per_day != null && (!Number.isInteger(o.new_per_day) || o.new_per_day < 0 || o.new_per_day > 9999)) return 'New cards per day must be a whole number from 0 to 9,999.'
  if (o.target_date != null && !/^\d{4}-\d{2}-\d{2}$/.test(o.target_date)) return 'Pick a valid date.'
  return null
}

const EXAM_SECTIONS = new Set(['cp', 'cars', 'bb', 'ps'])

const MILESTONE_KINDS = new Set(['full_length', 'content', 'score', 'other'])

export function validateMilestone(m: NewMilestone): string | null {
  if (!m.title.trim()) return 'Give the goal a name.'
  if (m.title.length > 200) return 'Name is too long (200 characters max).'
  if (!MILESTONE_KINDS.has(m.kind)) return 'Unknown kind of goal.'
  if (!/^\d{4}-\d{2}-\d{2}$/.test(m.due_date)) return 'Pick a date.'
  if (m.target_score != null && (!Number.isInteger(m.target_score) || m.target_score < MCAT_SCORE_MIN || m.target_score > MCAT_SCORE_MAX)) return `Target score must be between ${MCAT_SCORE_MIN} and ${MCAT_SCORE_MAX}.`
  if (m.notes && m.notes.length > 2000) return 'Notes are too long (2000 characters max).'
  return null
}

export function validateExam(e: NewExam): string | null {
  if (!e.title.trim()) return 'Give the exam a name.'
  if (e.title.length > 200) return 'Name is too long (200 characters max).'
  if (e.sections.length === 0 || e.sections.length > 4) return 'An exam has one to four sections.'
  if (e.sections.some((s) => !EXAM_SECTIONS.has(s)) || new Set(e.sections).size !== e.sections.length) return 'Unknown or repeated section.'
  if (e.set_ids.length !== e.sections.length) return 'Each section needs its questions.'
  return null
}

const REFLECTION_FIELDS = ['learned', 'confused', 'to_review', 'focus'] as const

export function validateReflection(r: NewReflection): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(r.day)) return 'Pick a day.'
  if (r.mood != null && (!Number.isInteger(r.mood) || r.mood < 1 || r.mood > 5)) return 'Pick how you felt from the five faces.'
  if (REFLECTION_FIELDS.some((f) => (r[f]?.length ?? 0) > 2000)) return 'Each answer can be up to 2000 characters.'
  if (r.mood == null && REFLECTION_FIELDS.every((f) => !r[f]?.trim())) return 'Pick how you felt or write at least one answer.'
  return null
}

export const SCORE_SECTIONS = ['chem_phys', 'cars', 'bio_biochem', 'psych_soc'] as const

export const DEBRIEF_KINDS = ['content', 'misread', 'timing', 'reasoning'] as const
export const PICK_REASONS = ['sounded_right', 'outside_knowledge', 'two_left', 'guessed', 'changed_answer', 'rushed'] as const

export function validateDebriefItem(r: Partial<NewDebriefItem>): string | null {
  if (r.section != null && !['cp', 'cars', 'bb', 'ps'].includes(r.section)) return 'Pick the section.'
  if (r.kind != null && !(DEBRIEF_KINDS as readonly string[]).includes(r.kind)) return 'Pick what kind of miss it was.'
  if (r.pick_reason != null && !(PICK_REASONS as readonly string[]).includes(r.pick_reason)) return 'Pick why you chose your answer.'
  if ((r.question_ref?.length ?? 0) > 40) return 'The question number can be up to 40 characters.'
  if ((r.topic?.length ?? 0) > 200) return 'The topic can be up to 200 characters.'
  if ((r.why?.length ?? 0) > 2000 || (r.fix?.length ?? 0) > 2000) return 'Notes can be up to 2000 characters.'
  return null
}

export function validateScoreLog(r: NewScoreLog): string | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(r.taken_on)) return 'Pick the day you took it.'
  if (!r.exam_name.trim()) return 'Name the exam, for example AAMC Full-Length 1.'
  if (r.exam_name.length > 120) return 'The exam name can be up to 120 characters.'
  if (r.source && r.source !== 'aamc' && r.source !== 'third_party') return 'Pick who made the exam.'
  for (const f of SCORE_SECTIONS) {
    const v = r[f]
    if (v != null && (!Number.isInteger(v) || v < 118 || v > 132)) return 'Each section score is a whole number from 118 to 132.'
  }
  if (!Number.isInteger(r.total) || r.total < 472 || r.total > 528) return 'The total is a whole number from 472 to 528.'
  if (SCORE_SECTIONS.every((f) => r[f] != null) && SCORE_SECTIONS.reduce((n, f) => n + (r[f] ?? 0), 0) !== r.total) return 'The total should be the sum of the four sections.'
  if ((r.notes?.length ?? 0) > 2000) return 'Notes can be up to 2000 characters.'
  return null
}

/** Largest saved ink for one page (the database allows about 1 MB of JSON). */
export const BOOK_INK_MAX_CHARS = 900_000

export function validateBookMark(r: Partial<NewBookMark> & BookMarkUpdate): string | null {
  if (r.page != null && (!Number.isInteger(r.page) || r.page < 1 || r.page > 20000)) return 'That page number is not in the book.'
  if (r.kind != null && !['highlight', 'note', 'ink'].includes(r.kind)) return 'Pick a highlight, note or ink.'
  if (r.color != null && (r.color.length < 1 || r.color.length > 20)) return 'Pick a colour.'
  if ((r.quote?.length ?? 0) > 5000) return 'A highlight can be up to 5000 characters. Select a shorter part.'
  if ((r.note?.length ?? 0) > 4000) return 'A note can be up to 4000 characters.'
  if (r.data != null && JSON.stringify(r.data).length > BOOK_INK_MAX_CHARS) return 'This page has too much ink to save. Erase some strokes first.'
  return null
}

export const VIDEO_MAX_CODES = 6
/** Checks a video before saving (YouTube id, lengths, AAMC codes). */
export function validateVideo(r: Partial<NewVideo> & VideoUpdate): string | null {
  if (r.youtube_id != null && !/^[A-Za-z0-9_-]{11}$/.test(r.youtube_id)) return 'That is not a YouTube video id.'
  if (r.title != null && (r.title.trim().length < 1 || r.title.length > 300)) return 'A video title must be 1–300 characters.'
  if ((r.channel?.length ?? 0) > 200) return 'The channel name is too long.'
  if ((r.playlist_title?.length ?? 0) > 300) return 'The playlist title is too long.'
  if ((r.description?.length ?? 0) > 5000) return 'The description is too long.'
  if (r.thumbnail_url != null && (!/^https:\/\//.test(r.thumbnail_url) || r.thumbnail_url.length > 500)) return 'The thumbnail link must be https.'
  if (r.duration_s != null && (!Number.isInteger(r.duration_s) || r.duration_s < 0 || r.duration_s > 360000)) return 'The video length is not valid.'
  if (r.category_codes?.some((c) => !ALL_CATEGORY_CODES.includes(c))) return 'Pick AAMC areas from the outline.'
  if (r.category_codes != null && r.category_codes.length > VIDEO_MAX_CODES) return `A video can be in up to ${VIDEO_MAX_CODES} AAMC areas.`
  if (r.notes != null && JSON.stringify(r.notes).length > 150000) return 'These video notes are too long to save.'
  return null
}

export function validateBuddyLabel(label: string | null): string | null {
  if (label != null && label.trim().length > 40) return 'Keep the name to 40 characters or fewer.'
  return null
}

export const MNEMONIC_MAX_CODES = 8
export const MNEMONIC_MAX_PARTS = 40
/** Checks a mnemonic before saving (lengths, parts, AAMC codes). */
export function validateMnemonic(r: Partial<NewMnemonic> & MnemonicUpdate): string | null {
  if (r.title != null && (r.title.trim().length < 1 || r.title.length > 160)) return 'Say what it helps you remember (1–160 characters).'
  if (r.phrase != null && (r.phrase.trim().length < 1 || r.phrase.length > 500)) return 'Write the mnemonic itself (1–500 characters).'
  if ((r.notes?.length ?? 0) > 4000) return 'The notes can be up to 4000 characters.'
  if (r.parts != null) {
    if (!Array.isArray(r.parts) || r.parts.length > MNEMONIC_MAX_PARTS) return `A mnemonic can have up to ${MNEMONIC_MAX_PARTS} pieces.`
    if (r.parts.some((p) => typeof p?.cue !== 'string' || typeof p?.meaning !== 'string' || p.cue.length > 60 || p.meaning.length > 300)) return 'Each piece needs a short cue and what it stands for.'
    if (r.parts.some((p) => p.group != null && (!Number.isInteger(p.group) || p.group < 0 || p.group >= MNEMONIC_MAX_PARTS))) return 'Unknown colour group.'
  }
  if (r.category_codes?.some((c) => !ALL_CATEGORY_CODES.includes(c))) return 'Pick AAMC areas from the outline.'
  if (r.category_codes != null && r.category_codes.length > MNEMONIC_MAX_CODES) return `A mnemonic can be in up to ${MNEMONIC_MAX_CODES} AAMC areas.`
  if (r.source != null && !['mine', 'library', 'ai'].includes(r.source)) return 'Unknown mnemonic source.'
  if (r.status != null && !['learning', 'known'].includes(r.status)) return 'Pick learning or known.'
  if ((r.library_key?.length ?? 0) > 80) return 'Unknown library mnemonic.'
  return null
}

export const TRAINING_KINDS = ['predict', 'distractor', 'blind_review', 'reverse', 'answer_change', 'evidence', 'author_chair', 'cars_trap', 'reading'] as const
/** Mirrors the 16 kB jsonb cap on question_training.data (with room for encoding). */
export const TRAINING_MAX_DATA = 12000

export function validateTraining(e: { kind?: unknown; data?: unknown; question_ref?: string | null }): string | null {
  if (!TRAINING_KINDS.includes(e.kind as (typeof TRAINING_KINDS)[number])) return 'Unknown training mode.'
  if (!e.data || typeof e.data !== 'object' || Array.isArray(e.data)) return 'Training details are missing.'
  if (JSON.stringify(e.data).length > TRAINING_MAX_DATA) return 'That is too much text to save for one question; shorten your notes.'
  if ((e.question_ref?.length ?? 0) > 200) return 'Unknown question.'
  return null
}

/** Your own comparison in the Confusion Library (kept in profile preferences). */
export function validateComparison(c: { a: string; b: string; tell?: string; rows?: { aspect: string; a: string; b: string }[]; traps?: string }): string | null {
  if (!c.a.trim() || !c.b.trim()) return 'Name both things you mix up.'
  if (c.a.trim().toLowerCase() === c.b.trim().toLowerCase()) return 'The two names must be different.'
  if (c.a.length > 60 || c.b.length > 60) return 'Keep each name under 60 characters.'
  if ((c.tell ?? '').length > 240) return 'Keep “how to tell them apart” under 240 characters.'
  if ((c.rows ?? []).length > 8) return 'Up to 8 differences.'
  if ((c.rows ?? []).some((r) => r.aspect.length > 60 || r.a.length > 200 || r.b.length > 200)) return 'One of the differences is too long (200 characters per side).'
  if ((c.traps ?? '').length > 600) return 'Keep the traps note under 600 characters.'
  return null
}

/** Checks that a parsed file is an MCAT OS export or backup before restoring it. */
export function validateBackup(data: unknown): string | null {
  if (!data || typeof data !== 'object' || Array.isArray(data)) return 'This file is not an MCAT OS backup.'
  const d = data as Record<string, unknown>
  if (d.app !== 'mcat-os') return 'This file is not an MCAT OS backup (it was made by another app).'
  if (typeof d.version === 'number' && d.version > 2) return 'This backup was made by a newer version of MCAT OS. Reload the app and try again.'
  if (!d.profile || typeof d.profile !== 'object') return 'This backup is missing its profile, so it may be damaged.'
  for (const [k, v] of Object.entries(d)) {
    if (['app', 'version', 'exported_at', 'user_id', 'profile', 'local_storage'].includes(k)) continue
    if (!Array.isArray(v)) return `This backup looks damaged ("${k}" is not a list).`
  }
  return null
}
