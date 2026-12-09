import { categoryTitle } from '@/data/curriculum'
import type { NewNotebook, Notebook, NotebookSubject } from '@/data/types'

/**
 * The MCAT's big subjects and the AAMC content categories each one mostly
 * teaches. Some categories belong to two subjects (for example 5D is taught in
 * both biochemistry and organic chemistry); that is intended.
 */
export const NOTEBOOK_SUBJECTS: { id: NotebookSubject; title: string; codes: string[] }[] = [
  { id: 'biochem', title: 'Biochemistry', codes: ['1A', '1D', '5D'] },
  { id: 'biology', title: 'Biology', codes: ['1B', '1C', '2A', '2B', '2C', '3A', '3B'] },
  { id: 'gen_chem', title: 'General Chemistry', codes: ['4C', '4E', '5A', '5B', '5E'] },
  { id: 'orgo', title: 'Organic Chemistry', codes: ['5B', '5C', '5D'] },
  { id: 'physics', title: 'Physics', codes: ['4A', '4B', '4C', '4D', '4E'] },
  { id: 'psych_soc', title: 'Psychology & Sociology', codes: ['6A', '6B', '6C', '7A', '7B', '7C', '8A', '8B', '8C', '9A', '9B', '10A'] },
  { id: 'cars', title: 'CARS', codes: [] },
]

export function subjectTitle(id: NotebookSubject | null): string {
  if (id === 'other') return 'Other'
  return NOTEBOOK_SUBJECTS.find((s) => s.id === id)?.title ?? 'No subject'
}

/** The subject notebooks that don't exist yet (matched by subject). */
export function missingSubjectNotebooks(existing: Notebook[]): NewNotebook[] {
  const have = new Set(existing.filter((n) => !n.parent_id).map((n) => n.subject))
  return NOTEBOOK_SUBJECTS.filter((s) => !have.has(s.id)).map((s, i) => ({
    title: s.title,
    subject: s.id,
    category_codes: s.codes,
    sort: (i + 1) * 10,
  }))
}

/** One subtopic notebook per AAMC category of a subject notebook, skipping categories that already have one. */
export function outlineSubtopics(parent: Notebook, children: Notebook[]): NewNotebook[] {
  const have = new Set(children.flatMap((c) => (c.category_codes.length === 1 ? c.category_codes : [])))
  return parent.category_codes
    .filter((code) => !have.has(code))
    .map((code, i) => ({
      title: `${code} ${categoryTitle(code)}`.slice(0, 200),
      parent_id: parent.id,
      subject: parent.subject,
      category_codes: [code],
      sort: (i + 1) * 10,
    }))
}
