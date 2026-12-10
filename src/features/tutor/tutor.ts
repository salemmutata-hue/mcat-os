import { withAiRetry } from '@/data/aiRetry'
import { RepositoryError, type Repository } from '@/data/repository'
import type { Citation, NewNotebook, Notebook, NotebookSubject, RecallCheck, Resource, ResourceSection } from '@/data/types'
import { citationsFor, gatherSources, hasText, type SourceRange } from '@/features/notebooks/sources'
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

/**
 * Explain it back (active recall): the student explains a topic from memory and
 * the AI checks it against their own read pages. Saved in the tutor's chat as
 * the explanation and the check, so it shows in the history.
 */
export async function explainBack(
  repo: Repository,
  opts: { notebook: Notebook; topic: string; explanation: string; ranges: SourceRange[] },
  onStep: (label: string) => void = () => {},
  sleep?: (ms: number) => Promise<void>,
): Promise<{ recall: RecallCheck; citations: Citation[]; notCovered: string }> {
  const topic = opts.topic.trim()
  const explanation = opts.explanation.trim()
  if (!topic) throw new RepositoryError('Name the topic you are explaining.')
  if (explanation.length < 20) throw new RepositoryError('Write or say your explanation first (a few sentences).')
  onStep('Searching your sources…')
  const { sources, refs } = await gatherSources(repo, opts.ranges, `${topic} ${explanation.slice(0, 300)}`)
  if (sources.length === 0) throw new RepositoryError('No page in your read books mentions this topic, so there is nothing to check against. Try other words.')
  onStep(`Checking your explanation against ${sources.length} pages…`)
  const result = await withAiRetry(() => repo.teach({ mode: 'explain_back', notebook: opts.notebook.title, prompt: topic, explanation, sources }), { sleep, onStep })
  if (!result.recall) throw new RepositoryError('The AI function is out of date: redeploy `ai` (Settings shows this) to use Explain it back.')
  const recall = result.recall
  const valid = (ns: number[]) => ns.filter((n) => refs.has(n))
  const clean: RecallCheck = {
    ...recall,
    right: recall.right.map((x) => ({ ...x, sources: valid(x.sources) })),
    missing: recall.missing.map((x) => ({ ...x, sources: valid(x.sources) })),
    wrong: recall.wrong.map((x) => ({ ...x, sources: valid(x.sources) })),
  }
  const cited = [...new Set([...clean.right, ...clean.missing, ...clean.wrong].flatMap((x) => x.sources))].sort((a, b) => a - b)
  const citations = citationsFor(cited, refs)
  onStep('Saving…')
  await repo.createNotebookItem({ notebook_id: opts.notebook.id, kind: 'question', body: `🗣️ Explain it back: ${topic}\n\n${explanation}`.slice(0, 100000) })
  await repo.createNotebookItem({ notebook_id: opts.notebook.id, kind: 'answer', body: recallText(clean), citations, data: { not_covered: result.not_covered || null, pages_sent: sources.length, recall: clean }, model: result.model })
  return { recall: clean, citations, notCovered: result.not_covered }
}

const tags = (ns: number[]) => ns.map((n) => `[${n}]`).join('')

/** The check as Markdown with [n] markers, for the saved chat. */
export function recallText(c: RecallCheck): string {
  const out = [`**${c.rating ?? '?'}/4** (AI's check against your sources)`]
  if (c.right.length) out.push('## ✅ What you got right', ...c.right.map((x) => `- ${x.point}${tags(x.sources)}`))
  if (c.missing.length) out.push('## 🧩 What you left out', ...c.missing.map((x) => `- ${x.point}${tags(x.sources)}`))
  if (c.wrong.length) out.push('## 🔧 What to fix', ...c.wrong.map((x) => `- You said: ${x.said} → ${x.fix}${tags(x.sources)}`))
  if (c.follow_up) out.push('## 🤔 Think about', c.follow_up)
  return out.join('\n')
}
