import type { NewNotebook, Notebook, NotebookSubject, Resource, ResourceSection } from '@/data/types'
import { hasText, type SourceRange } from '@/features/notebooks/sources'
import { NOTEBOOK_SUBJECTS } from '@/features/notebooks/subjects'
import { isTeachingSource } from '@/features/practice-sets/generate'

/** The notebook that keeps AI Tutor chats (so they are saved like any notebook chat). */
export const TUTOR_NOTEBOOK_TITLE = 'AI Tutor (whole library)'

export function findTutorNotebook(notebooks: Notebook[]): Notebook | null {
  return notebooks.find((n) => !n.parent_id && n.title === TUTOR_NOTEBOOK_TITLE) ?? null
}

export function newTutorNotebook(): NewNotebook {
  return {
    title: TUTOR_NOTEBOOK_TITLE,
    description: 'Chats from the AI Tutor page. It searches every book you have read, not just one subject.',
    category_codes: [],
    sort: 0,
  }
}

export type TutorScope = 'all' | Exclude<NotebookSubject, 'other' | 'cars'>

export const SCOPES: { id: TutorScope; title: string }[] = [
  { id: 'all', title: 'All my books' },
  ...NOTEBOOK_SUBJECTS.filter((s) => s.codes.length).map((s) => ({ id: s.id as TutorScope, title: s.title })),
]

/**
 * The pages the tutor may search. "All my books" = every read book (whole
 * book). A subject = only the chapters tagged with that subject's AAMC
 * categories. Question banks are never used.
 */
export function tutorRanges(scope: TutorScope, resources: Resource[], sections: ResourceSection[]): SourceRange[] {
  const teaching = resources.filter((r) => hasText(r) && isTeachingSource(r))
  if (scope === 'all') {
    return teaching
      .filter((r) => (r.page_count ?? 0) > 0)
      .map((resource) => ({ resource, start: 1, end: resource.page_count!, heading: null, origin: 'auto' as const }))
      .sort((a, b) => a.resource.title.localeCompare(b.resource.title))
  }
  const codes = new Set(NOTEBOOK_SUBJECTS.find((s) => s.id === scope)?.codes ?? [])
  const byId = new Map(teaching.map((r) => [r.id, r]))
  const out: SourceRange[] = []
  for (const sec of sections) {
    const resource = byId.get(sec.resource_id)
    if (!resource || !sec.category_codes.some((c) => codes.has(c))) continue
    out.push({ resource, start: sec.start_page, end: sec.end_page, heading: sec.heading, origin: 'auto' })
  }
  return out.sort((a, b) => a.resource.title.localeCompare(b.resource.title) || a.start - b.start)
}

export type TutorStyle = 'plain' | 'simple' | 'mcat' | 'steps' | 'socratic' | 'analogy'

/** Ways to explain. The chosen one is written in front of the question, so the saved chat shows exactly what was asked. */
export const STYLES: { id: TutorStyle; label: string; emoji: string; tint: number; lead: string }[] = [
  { id: 'plain', label: 'Just answer', emoji: '💬', tint: 1, lead: '' },
  { id: 'simple', label: 'Explain simply', emoji: '🧒', tint: 2, lead: 'Explain simply, in plain words, as if I am new to this:' },
  { id: 'mcat', label: 'MCAT depth', emoji: '🎯', tint: 3, lead: 'Explain at MCAT depth, with the details and traps the exam tests:' },
  { id: 'steps', label: 'Step by step', emoji: '🪜', tint: 4, lead: 'Walk me through it step by step, one numbered step at a time:' },
  { id: 'socratic', label: 'Quiz me back', emoji: '❓', tint: 5, lead: 'Teach me Socratically: give a short hint, then ask me one question to answer before you go on:' },
  { id: 'analogy', label: 'Use an analogy', emoji: '🎨', tint: 6, lead: 'Explain with a vivid everyday analogy, then connect it back to the real science:' },
]

export function styledPrompt(style: TutorStyle, question: string): string {
  const q = question.trim()
  const lead = STYLES.find((s) => s.id === style)?.lead ?? ''
  return lead && q ? `${lead} ${q}` : q
}

/** Number of distinct read books in the ranges. */
export function bookCount(ranges: SourceRange[]): number {
  return new Set(ranges.map((r) => r.resource.id)).size
}
