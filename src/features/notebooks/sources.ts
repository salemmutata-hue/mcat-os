import { withAiRetry } from '@/data/aiRetry'
import { RepositoryError, type Repository } from '@/data/repository'
import type { Citation, Notebook, NotebookItem, NotebookSource, PageRange, Resource, ResourceSection, TeachMode, TeachSource } from '@/data/types'
import { isTeachingSource } from '@/features/practice-sets/generate'

/** One run of pages a notebook teaches from. */
export interface SourceRange {
  resource: Resource
  start: number
  end: number
  heading: string | null
  /** auto = a chapter tagged with one of the notebook's AAMC categories; added = added by hand. */
  origin: 'auto' | 'added'
  /** The notebook_sources row, for hand-added sources (so it can be removed). */
  sourceId?: string
}

/** True when the file's text has been read, so its pages can be searched and taught from. */
export function hasText(r: Resource): boolean {
  return r.text_status === 'read' || r.text_status === 'tagged'
}

/**
 * The page ranges a notebook teaches from: chapters of read textbooks tagged
 * with the notebook's AAMC categories, plus resources added by hand (all their
 * pages, or a chosen range). Question banks are never used automatically.
 */
export function notebookRanges(notebook: Notebook, added: NotebookSource[], sections: ResourceSection[], resources: Resource[]): SourceRange[] {
  const byId = new Map(resources.map((r) => [r.id, r]))
  const out: SourceRange[] = []
  const handAdded = new Set<string>()
  for (const s of added) {
    const resource = byId.get(s.resource_id)
    if (!resource || s.notebook_id !== notebook.id) continue
    handAdded.add(resource.id)
    const start = s.start_page ?? 1
    const end = s.end_page ?? Math.max(resource.page_count ?? 0, start)
    out.push({ resource, start, end, heading: s.start_page == null ? null : `Pages ${start}–${end}`, origin: 'added', sourceId: s.id })
  }
  if (notebook.category_codes.length) {
    const codes = new Set(notebook.category_codes)
    for (const sec of sections) {
      const resource = byId.get(sec.resource_id)
      if (!resource || handAdded.has(resource.id) || !isTeachingSource(resource)) continue
      if (!sec.category_codes.some((c) => codes.has(c))) continue
      out.push({ resource, start: sec.start_page, end: sec.end_page, heading: sec.heading, origin: 'auto' })
    }
  }
  return out.sort((a, b) => a.resource.title.localeCompare(b.resource.title) || a.start - b.start)
}

/** Groups ranges by resource for display. */
export function groupByResource(ranges: SourceRange[]): { resource: Resource; ranges: SourceRange[] }[] {
  const groups = new Map<string, { resource: Resource; ranges: SourceRange[] }>()
  for (const r of ranges) {
    const g = groups.get(r.resource.id) ?? { resource: r.resource, ranges: [] }
    g.ranges.push(r)
    groups.set(r.resource.id, g)
  }
  return [...groups.values()]
}

export const MAX_SOURCES = 18

/** Turns [n] markers into page references using the numbered sources that were sent. */
export function citationsFor(cited: number[], refs: Map<number, { resource_id: string; page: number }>): Citation[] {
  return cited.flatMap((n) => {
    const ref = refs.get(n)
    return ref ? [{ n, ...ref }] : []
  })
}

/** Keeps only [n] markers that point to a known source; "[1, 3]" becomes "[1][3]". Mirrors the `ai` function. */
export function cleanCitations(text: string, valid: Set<number>): { body: string; cited: number[] } {
  const cited = new Set<number>()
  const body = text.replace(/\[(\d+(?:\s*[,;–-]\s*\d+)*)\]/g, (_m, inner: string) => {
    const nums = inner.split(/\s*[,;–-]\s*/).map(Number).filter((n) => valid.has(n))
    nums.forEach((n) => cited.add(n))
    return nums.map((n) => `[${n}]`).join('')
  })
  return { body, cited: [...cited].sort((a, b) => a - b) }
}

/**
 * Finds the pages to teach from: the best search matches inside the notebook's
 * ranges, plus pages the last answer cited (so follow-up questions keep their context).
 */
export async function gatherSources(
  repo: Repository,
  ranges: SourceRange[],
  query: string,
  carry: { resource_id: string; page: number }[] = [],
): Promise<{ sources: TeachSource[]; refs: Map<number, { resource_id: string; page: number }> }> {
  const readable = ranges.filter((r) => hasText(r.resource) && r.end >= r.start)
  const pageRanges: PageRange[] = readable.map((r) => ({ resource_id: r.resource.id, start: r.start, end: r.end }))
  const titles = new Map(readable.map((r) => [r.resource.id, r.resource.title]))
  const hits = await repo.searchPages(pageRanges, query, MAX_SOURCES)
  const picked: { resource_id: string; page: number; text: string }[] = []
  const seen = new Set<string>()
  const add = (p: { resource_id: string; page: number; text: string }) => {
    const key = `${p.resource_id}:${p.page}`
    if (seen.has(key) || picked.length >= MAX_SOURCES || !p.text.trim()) return
    seen.add(key)
    picked.push(p)
  }
  for (const c of carry.slice(0, 6)) {
    if (!titles.has(c.resource_id)) continue
    const [page] = await repo.getPageRange(c.resource_id, c.page, c.page)
    if (page) add({ resource_id: c.resource_id, page: page.page, text: page.text })
  }
  hits.forEach(add)
  const refs = new Map<number, { resource_id: string; page: number }>()
  const sources = picked.map((p, i) => {
    refs.set(i + 1, { resource_id: p.resource_id, page: p.page })
    return { n: i + 1, title: titles.get(p.resource_id) ?? 'Source', page: p.page, text: p.text }
  })
  return { sources, refs }
}

/** Modes that can fill gaps with general MCAT knowledge. */
export const FILL_MODES: TeachMode[] = ['chat', 'explain', 'study_guide', 'mind_map']

/** Where a deeper mind map came from: the map and the box that was zoomed into, plus the trail of labels. */
export interface MapParent {
  item: string
  node: number
  path: string[]
}

export const MODE_LABELS: Record<TeachMode, string> = {
  chat: 'Answer',
  explain: 'Explanation',
  study_guide: 'Study guide',
  mind_map: 'Mind map',
  audio_script: 'Audio lesson',
  activity: 'Games',
  explain_back: 'Explain it back',
}

/**
 * Asks the notebook's AI tutor: finds matching pages of the user's own
 * material, sends them to the AI, and saves the cited answer in the notebook.
 */
export async function askNotebook(
  repo: Repository,
  opts: { notebook: Notebook; mode: TeachMode; prompt: string; ranges: SourceRange[]; items: NotebookItem[]; fillGaps?: boolean; parent?: MapParent; persona?: { id: string; label: string; progress?: string } },
  onStep: (label: string) => void = () => {},
  sleep?: (ms: number) => Promise<void>,
): Promise<NotebookItem[]> {
  const prompt = opts.prompt.trim()
  if (opts.mode === 'explain_back') throw new RepositoryError('Use Explain it back on the AI Tutor page.')
  if (!prompt) throw new RepositoryError(opts.mode === 'chat' ? 'Type a question first.' : 'Name a topic first.')
  const fill = Boolean(opts.fillGaps) && FILL_MODES.includes(opts.mode)
  const readable = opts.ranges.filter((r) => hasText(r.resource))
  if (readable.length === 0 && !fill) {
    throw new RepositoryError(
      opts.ranges.length
        ? "None of this notebook's sources has been read yet. Run Read & tag on them in the Library first."
        : 'This notebook has no sources yet. Add a book from your Library, or give the notebook AAMC categories that your read books are tagged with.',
    )
  }
  const chat = opts.items.filter((i) => i.kind === 'question' || i.kind === 'answer')
  const lastQuestion = [...chat].reverse().find((i) => i.kind === 'question')
  const lastAnswer = [...chat].reverse().find((i) => i.kind === 'answer')
  const query = opts.mode === 'chat' ? `${prompt} ${lastQuestion?.body ?? ''}` : `${prompt} ${opts.notebook.title}`
  const carry = opts.mode === 'chat' ? (lastAnswer?.citations ?? []) : []

  onStep('Searching your sources…')
  const { sources, refs } = await gatherSources(repo, opts.ranges, query, carry)
  // The Accountability Coach can answer about your progress numbers without a textbook page.
  const coach = opts.mode === 'chat' && opts.persona?.id === 'coach' && !!opts.persona.progress
  if (sources.length === 0 && !fill && !coach) {
    throw new RepositoryError("No page in this notebook's sources mentions those words. Try other words, or add a source that covers it.")
  }
  onStep(sources.length ? `Reading ${sources.length} pages and writing…` : coach ? 'Looking at your study log…' : 'No pages matched; writing from general MCAT knowledge…')
  const history = opts.mode === 'chat' ? chat.slice(-8).map((i) => ({ role: i.kind === 'question' ? ('user' as const) : ('ai' as const), text: i.body })) : []
  const result = await withAiRetry(() => repo.teach({ mode: opts.mode, notebook: opts.notebook.title, prompt, history, sources, ...(fill ? { fill_gaps: true, categories: opts.notebook.category_codes ?? [] } : {}), ...(opts.mode === 'chat' && opts.persona ? { persona: opts.persona.id, ...(opts.persona.id === 'coach' && opts.persona.progress ? { progress: opts.persona.progress } : {}) } : {}) }), { sleep, onStep })
  const { body, cited: inBody } = cleanCitations(result.body, new Set(refs.keys()))
  // Structured parts (quiz, cards, games) carry their own source numbers.
  const cited = [...new Set([...inBody, ...(result.cited ?? []).filter((n) => refs.has(n))])].sort((a, b) => a - b)
  const citations = citationsFor(cited, refs)
  const data = {
    not_covered: result.not_covered || null,
    pages_sent: sources.length,
    // Only trust "filled" when it was asked for; an older function never fills.
    ...(fill && result.filled ? { filled: true } : {}),
    // Only recorded when the function confirms it used the personality (an older one ignores it).
    ...(opts.mode === 'chat' && opts.persona && result.persona === opts.persona.id ? { persona: opts.persona.id } : {}),
    ...(opts.parent && opts.mode === 'mind_map' ? { parent: { item: opts.parent.item, node: opts.parent.node }, path: opts.parent.path } : {}),
  }

  onStep('Saving…')
  const saved: NotebookItem[] = []
  if (opts.mode === 'chat') {
    saved.push(await repo.createNotebookItem({ notebook_id: opts.notebook.id, kind: 'question', body: `${opts.persona?.label ?? ''}${prompt}`.slice(0, 100000) }))
    saved.push(await repo.createNotebookItem({ notebook_id: opts.notebook.id, kind: 'answer', body, citations, data, model: result.model }))
  } else {
    const title = result.title || `${MODE_LABELS[opts.mode]}: ${prompt}`
    const extra =
      opts.mode === 'mind_map' ? { nodes: result.nodes ?? [] }
      : opts.mode === 'audio_script' ? { lines: result.lines ?? [] }
      : opts.mode === 'study_guide' && result.guide ? { guide: result.guide }
      : opts.mode === 'activity' && result.activity ? { activity: result.activity }
      : opts.mode === 'explain' && result.lesson?.steps.length ? { lesson: result.lesson, quiz: result.lesson.quiz }
      : opts.mode === 'explain' && result.quiz?.length ? { quiz: result.quiz }
      : {}
    saved.push(await repo.createNotebookItem({ notebook_id: opts.notebook.id, kind: opts.mode as Exclude<TeachMode, 'chat' | 'explain_back'>, title: title.slice(0, 300), body, citations, data: { ...data, ...extra }, model: result.model }))
  }
  return saved
}
