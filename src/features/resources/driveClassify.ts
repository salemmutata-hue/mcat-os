import type { ResourceKind, SubjectId } from '@/data/catalog'
import type { NewResource, Resource } from '@/data/types'
import type { DriveFile } from '@/lib/googleDrive'

/**
 * Guesses a resource's type and subject from its file name, folder names and
 * file type. These are labelled as suggestions in the UI and can be edited;
 * nothing here reads file contents.
 */

const SUBJECT_RULES: [SubjectId, RegExp][] = [
  ['cars', /\bcars\b|critical analysis|verbal reasoning/i],
  ['biochem', /bio[\s-]?chem/i],
  ['orgo', /\borgo\b|organic/i],
  ['gen_chem', /gen(eral)?[\s-]?chem|\bg[\s-]?chem\b|inorganic/i],
  ['physics', /physics|\bphys\b/i],
  ['psychology', /psych/i],
  ['sociology', /\bsoc\b|sociolog/i],
  ['research', /research|statistic|\bstats?\b/i],
  ['math', /\bmath\b/i],
  ['biology', /\bbio(logy)?\b/i],
]

/**
 * Checked in order on the file name first, then on folder names from the
 * deepest up. A publisher name alone (UWorld, Kaplan…) says nothing about the
 * type: UWorld makes both question banks and review books.
 */
const KIND_RULES: [ResourceKind, RegExp, string][] = [
  ['practice_exam', /full[\s-]?length|\bfl\s?\d|\bfl\b|practice exams?|practice tests?|sample tests?|diagnostic/i, 'practice exam'],
  ['question_bank', /题目|答案|\(\s*Q\s*(?:&\s*A)?\s*\)|\bQ\s*&\s*A\b|q[\s-]?bank|\bblocks?\s?\d+|question bank|section bank|question pack|\bqpack\b|\bquestions?\b|\bpassages\b|problem sets?|\bpset\b|answer key/i, 'question bank'],
  ['flashcards', /anki|flashcard|\.apkg$|deck\b|milesdown|pankow|aidan/i, 'flashcards'],
  ['textbook', /prep books?|review books?|textbooks?|\bbooks?\b|\breview\b|kaplan|princeton review|\btpr\b|examkrackers|\bek\b|berkeley review|\btbr\b|blueprint|\bmcat\s+(?:bio|biology|biochem|biochemistry|chemistry|general chemistry|organic chemistry|physics|psychology|sociology|behavioral|psych)/i, 'book'],
  ['slides', /slides?|lecture|\.pptx?$/i, 'slides'],
  ['notes', /notes?\b|summary|cheat ?sheet|outline|study guide/i, 'notes'],
  ['video', /video|\.mp4$|\.mov$/i, 'video'],
]

export interface KindGuess {
  kind: ResourceKind
  /** Plain-language reason, e.g. 'folder "MCAT Prep Books Uworld" says book'. */
  reason: string
}

/** Type from the name and folders only, or null when neither gives a clue. */
export function kindFromNames(name: string, folders: string[]): KindGuess | null {
  const texts: [string, string][] = [[name, 'name'], ...[...folders].reverse().map((f): [string, string] => [f, `folder "${f}"`])]
  for (const [text, where] of texts) {
    for (const [kind, re, label] of KIND_RULES) if (re.test(text)) return { kind, reason: `${where === 'name' ? 'the name' : where} says ${label}` }
  }
  return null
}

export function guessKind(name: string, folders: string[], mimeType: string): ResourceKind {
  const fromNames = kindFromNames(name, folders)
  if (fromNames) return fromNames.kind
  if (mimeType === 'application/pdf') return 'pdf'
  if (mimeType === 'application/vnd.google-apps.presentation' || mimeType.includes('presentation')) return 'slides'
  if (mimeType === 'application/vnd.google-apps.document' || mimeType.includes('wordprocessing')) return 'notes'
  if (mimeType.startsWith('video/')) return 'video'
  return 'other'
}

export function guessSubject(...texts: string[]): SubjectId | null {
  // The file name wins over folder names, and deeper folders over shallower ones.
  for (const text of texts) {
    for (const [subject, re] of SUBJECT_RULES) if (re.test(text)) return subject
  }
  return null
}

/** Kinds the tidy-up may move between; notes, slides, videos and flashcards are left alone. */
const SORTABLE: ResourceKind[] = ['question_bank', 'practice_exam', 'textbook', 'pdf', 'other']

export interface KindChange {
  resource: Resource
  to: ResourceKind
  reason: string
}

/** Resources whose type disagrees with what their name and folders say. */
export function suggestKindChanges(resources: Resource[]): KindChange[] {
  const out: KindChange[] = []
  for (const r of resources) {
    if (!SORTABLE.includes(r.kind)) continue
    const folders = (r.folder_path ?? '').split(' / ').filter(Boolean).slice(1)
    const g = kindFromNames(r.title, folders)
    if (g && g.kind !== r.kind && SORTABLE.includes(g.kind)) out.push({ resource: r, to: g.kind, reason: g.reason })
  }
  return out
}

/** Drops a file extension from a name for a friendlier title. */
export function titleFromName(name: string): string {
  return name.replace(/\.(pdf|docx?|pptx?|xlsx?|txt|epub|apkg|mp4|mov|m4a|mp3)$/i, '').trim() || name
}

export function toNewResource(file: DriveFile, rootName: string): NewResource {
  const folders = [rootName, ...file.path]
  return {
    title: titleFromName(file.name).slice(0, 200),
    url: file.webViewLink,
    kind: guessKind(file.name, file.path, file.mimeType),
    subject: guessSubject(file.name, ...[...file.path].reverse()),
    source: 'google_drive',
    external_id: file.id,
    folder_path: folders.join(' / ').slice(0, 1000),
    mime_type: file.mimeType.slice(0, 200),
    checksum: file.md5Checksum && /^[0-9a-f]{32}$/.test(file.md5Checksum) ? `md5:${file.md5Checksum}` : null,
    size_bytes: file.size != null && Number.isFinite(file.size) ? file.size : null,
  }
}
