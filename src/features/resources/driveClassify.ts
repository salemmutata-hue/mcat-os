import type { ResourceKind, SubjectId } from '@/data/catalog'
import type { NewResource } from '@/data/types'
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

const KIND_RULES: [ResourceKind, RegExp][] = [
  ['practice_exam', /full[\s-]?length|\bfl\s?\d|\bfl\b|practice exam|practice test|sample test|diagnostic/i],
  ['question_bank', /uworld|\bqbank\b|q[\s-]?bank|question bank|section bank|question pack|\bqpack\b|questions?\b|passages?\b|problem set|\bpset\b/i],
  ['flashcards', /anki|flashcard|\.apkg$|deck\b|milesdown|pankow|aidan/i],
  ['textbook', /kaplan|princeton review|\btpr\b|examkrackers|\bek\b|berkeley review|\btbr\b|blueprint|textbook|\bbook\b|chapter|\bch\.?\s?\d/i],
  ['slides', /slides?|lecture|\.pptx?$/i],
  ['notes', /notes?\b|summary|cheat ?sheet|outline|study guide/i],
  ['video', /video|\.mp4$|\.mov$/i],
]

export function guessSubject(...texts: string[]): SubjectId | null {
  // The file name wins over folder names, and deeper folders over shallower ones.
  for (const text of texts) {
    for (const [subject, re] of SUBJECT_RULES) if (re.test(text)) return subject
  }
  return null
}

export function guessKind(name: string, folders: string[], mimeType: string): ResourceKind {
  for (const text of [name, ...[...folders].reverse()]) {
    for (const [kind, re] of KIND_RULES) if (re.test(text)) return kind
  }
  if (mimeType === 'application/pdf') return 'pdf'
  if (mimeType === 'application/vnd.google-apps.presentation' || mimeType.includes('presentation')) return 'slides'
  if (mimeType === 'application/vnd.google-apps.document' || mimeType.includes('wordprocessing')) return 'notes'
  if (mimeType.startsWith('video/')) return 'video'
  return 'other'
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
