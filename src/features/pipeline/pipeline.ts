import { OUTLINE_TOPICS } from '@/data/aamcOutline'
import { CONTENT_CATEGORIES, categoryTitle } from '@/data/curriculum'
import type { Repository } from '@/data/repository'
import type { NewPracticeQuestion, PipelineDropped, PipelineTarget, PracticeSet } from '@/data/types'
import { brainProfiles, categoryOf, findings, MIN_EVIDENCE, observations, type BrainInput, type CategoryProfile, type Dimension, type Finding } from '@/features/brain/brain'
import { referencePages } from '@/features/training/mutate'

/**
 * Question Pipeline: a steady supply of original AI practice questions,
 * aimed at the concepts where the Brain Model shows a gap (then low-accuracy
 * areas, then areas with too little evidence). Every batch is checked by a
 * second, independent AI pass that solves each question without its key and
 * looks for flaws; only questions that pass are saved. Batches are practice
 * sets titled with PIPELINE_PREFIX, so the app labels them as AI-written, and
 * their answers flow back into the Brain Model like any other practice.
 */
export const PIPELINE_PREFIX = '🏭 Question Pipeline · '
export const isPipelineSet = (s: Pick<PracticeSet, 'title'>) => s.title.startsWith(PIPELINE_PREFIX)

export const PREF_KEY = 'questionPipeline'
export const DAILY_OPTIONS = [6, 9, 12] as const
export const TARGETS_PER_BATCH = 3
const MAX_LOG = 60
/** Reference pages per topic: enough to check facts, small enough to keep the request cheap. */
const PAGES_PER_TARGET = 2
const MAX_AVOID = 40

export interface PipelineBatch {
  at: string
  day: string
  setId: string | null
  /** Questions the AI wrote (before the check). */
  written: number
  /** Questions that passed the check and were saved. */
  kept: number
  dropped: PipelineDropped
  /** Saved questions per target code. */
  perCode: Record<string, number>
  issues: string[]
  error?: string
}

export interface PipelineState {
  daily: number
  /** Write the day's batch automatically the first time the app opens that day. */
  auto: boolean
  log: PipelineBatch[]
}

const ZERO: PipelineDropped = { invalid: 0, duplicate: 0, cited: 0, disagreed: 0, flawed: 0 }

export function readPipeline(prefs: Record<string, unknown> | null | undefined): PipelineState {
  const raw = (prefs?.[PREF_KEY] ?? {}) as Partial<PipelineState>
  const daily = DAILY_OPTIONS.includes(raw.daily as (typeof DAILY_OPTIONS)[number]) ? raw.daily! : 9
  const log = (Array.isArray(raw.log) ? raw.log : [])
    .filter((b): b is PipelineBatch => !!b && typeof b.at === 'string' && typeof b.day === 'string')
    .map((b) => ({ ...b, dropped: { ...ZERO, ...(b.dropped ?? {}) }, perCode: b.perCode ?? {}, issues: Array.isArray(b.issues) ? b.issues : [] }))
  return { daily, auto: raw.auto === true, log }
}

export function addBatch(state: PipelineState, batch: PipelineBatch): PipelineState {
  return { ...state, log: [batch, ...state.log].slice(0, MAX_LOG) }
}

export const droppedTotal = (d: PipelineDropped) => d.invalid + d.duplicate + d.cited + d.disagreed + d.flawed

/** Saved pipeline questions per code (subtopic codes also count toward their category). */
export function coverage(log: PipelineBatch[]): Map<string, number> {
  const out = new Map<string, number>()
  const add = (c: string, n: number) => out.set(c, (out.get(c) ?? 0) + n)
  for (const b of log) {
    for (const [code, n] of Object.entries(b.perCode)) {
      add(code, n)
      if (code.includes('.')) add(categoryOf(code), n)
    }
  }
  return out
}

export function pipelineTotals(log: PipelineBatch[]) {
  const ok = log.filter((b) => !b.error)
  const kept = ok.reduce((s, b) => s + b.kept, 0)
  const written = ok.reduce((s, b) => s + b.written, 0)
  return { batches: ok.length, kept, written, passRate: written ? kept / written : null }
}

/** True once a batch (successful or not) was tried today, so auto-run doesn't repeat. */
export const triedToday = (log: PipelineBatch[], day: string) => log.some((b) => b.day === day)

// ---------------------------------------------------------------------------
// Choosing what to write.

/** What kind of question trains each weak dimension. */
export const DIM_PLAN: Record<Dimension, { format: PipelineTarget['format']; skill: number }> = {
  recall: { format: 'discrete', skill: 1 },
  explain: { format: 'discrete', skill: 1 },
  retention: { format: 'discrete', skill: 1 },
  application: { format: 'discrete', skill: 2 },
  speed: { format: 'discrete', skill: 2 },
  confidence: { format: 'discrete', skill: 2 },
  evidence: { format: 'passage', skill: 3 },
  pressure: { format: 'passage', skill: 2 },
  unfamiliar: { format: 'passage', skill: 2 },
  connections: { format: 'passage', skill: 2 },
}

export type TargetReason = 'gap' | 'low' | 'thin'

export interface ChosenTarget extends PipelineTarget {
  reason: TargetReason
}

const outlineItems = (code: string) => (OUTLINE_TOPICS[categoryOf(code)] ?? []).find((t) => t.code === code)?.items.map((i) => i.replace(/^-\s*/, '')) ?? []

function subtopicName(code: string): string {
  const t = (OUTLINE_TOPICS[categoryOf(code)] ?? []).find((x) => x.code === code)
  return t ? `${categoryTitle(categoryOf(code))}: ${t.name}` : categoryTitle(code)
}

/** The subtopic of a category with the fewest pipeline questions so far (outline order breaks ties). */
export function leastCovered(category: string, cov: Map<string, number>): string {
  const subs = OUTLINE_TOPICS[category] ?? []
  if (!subs.length) return category
  return subs.reduce((best, t) => ((cov.get(t.code) ?? 0) < (cov.get(best.code) ?? 0) ? t : best), subs[0]).code
}

const pct = (x: number) => `${Math.round(x * 100)}%`

/** Right answers out of all answers (recall + application + evidence) for one concept. */
function answerRate(p: CategoryProfile): { k: number; n: number } {
  const dims = [p.dims.recall, p.dims.application, p.dims.evidence]
  return { k: dims.reduce((s, d) => s + Math.round((d.rate ?? 0) * d.n), 0), n: dims.reduce((s, d) => s + d.n, 0) }
}

/** Below this share right, an area counts as weak even without a clear gap between dimensions. */
export const LOW_RATE = 0.65

/**
 * Up to `max` topics for the next batch, one per AAMC category: Brain Model
 * gaps first, then areas with low accuracy, then areas with too little
 * evidence (fewest pipeline questions first). At least one target is a
 * passage when there are two or more, because most MCAT questions are.
 */
export function chooseTargets(profiles: CategoryProfile[], found: Finding[], cov: Map<string, number>, max = TARGETS_PER_BATCH): ChosenTarget[] {
  const out: ChosenTarget[] = []
  const used = new Set<string>()
  const push = (code: string, reason: TargetReason, why: string, plan: { format: PipelineTarget['format']; skill: number }) => {
    const cat = categoryOf(code)
    if (used.has(cat) || out.length >= max) return
    used.add(cat)
    const sub = code.includes('.') ? code : leastCovered(cat, cov)
    out.push({ code: sub, name: subtopicName(sub), items: outlineItems(sub), format: plan.format, skill: plan.skill, why, reason })
  }
  for (const f of found) push(f.code, 'gap', f.text, DIM_PLAN[f.weak])
  const low = profiles
    .map((p) => ({ p, r: answerRate(p) }))
    .filter(({ r }) => r.n >= MIN_EVIDENCE && r.k / r.n < LOW_RATE)
    .sort((a, b) => a.r.k / a.r.n - b.r.k / b.r.n)
  for (const { p, r } of low) push(p.code, 'low', `You got ${pct(r.k / r.n)} right here (${r.k} of ${r.n} answers).`, { format: 'discrete', skill: 2 })
  const known = new Map(profiles.map((p) => [p.code, p]))
  // Spread untested areas over the three science sections (Bio/Biochem, Chem/Phys, Psych/Soc).
  const section = (c: string) => (Number.parseInt(c, 10) <= 3 ? 0 : Number.parseInt(c, 10) <= 5 ? 1 : 2)
  const rank = new Map<string, number>()
  const seen = [0, 0, 0]
  for (const c of CONTENT_CATEGORIES.map((x) => x.code)) rank.set(c, seen[section(c)]++ * 3 + section(c))
  const thin = CONTENT_CATEGORIES.map((c) => c.code)
    .filter((c) => (known.get(c)?.total ?? 0) < MIN_EVIDENCE)
    .sort((a, b) => (cov.get(a) ?? 0) - (cov.get(b) ?? 0) || rank.get(a)! - rank.get(b)!)
  for (const c of thin) {
    const n = known.get(c)?.total ?? 0
    push(c, 'thin', n ? `Only ${n} thing${n === 1 ? '' : 's'} counted here so far, so new questions will show where you stand.` : 'No evidence here yet, so new questions will show where you stand.', { format: out.length % 2 ? 'passage' : 'discrete', skill: 2 })
  }
  if (out.length >= 2 && !out.some((t) => t.format === 'passage')) {
    const last = out[out.length - 1]
    out[out.length - 1] = { ...last, format: 'passage', skill: last.skill === 1 ? 2 : last.skill }
  }
  return out
}

/** The targets the next batch would write for, from the Brain Model and the pipeline's own coverage. */
export function targetsFor(brain: BrainInput, state: PipelineState): ChosenTarget[] {
  const profiles = brainProfiles(observations(brain))
  return chooseTargets(profiles, findings(profiles), coverage(state.log))
}

export const perTarget = (daily: number, targets: number) => Math.max(1, Math.min(4, Math.round(daily / Math.max(1, targets))))

// ---------------------------------------------------------------------------
// Running a batch.

const shortDay = (d: Date) => d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' })

/** Stems of recent pipeline questions on the same categories, so the AI doesn't repeat them. */
async function recentStems(repo: Repository, cats: Set<string>): Promise<string[]> {
  const sets = (await repo.listPracticeSets()).filter(isPipelineSet).slice(0, 6)
  const lists = await Promise.all(sets.map((s) => repo.listPracticeQuestions(s.id)))
  return lists.flat().filter((q) => q.category_codes.some((c) => cats.has(categoryOf(c)))).map((q) => q.stem).slice(0, MAX_AVOID)
}

export interface BatchOutcome {
  batch: PipelineBatch
  set: PracticeSet | null
  checker: string | null
}

/**
 * Writes one batch: gathers trusted pages from your read textbooks for each
 * target, asks the AI to write and independently check the questions, and
 * saves the ones that pass as a labelled practice set.
 */
export async function runBatch(repo: Repository, targets: PipelineTarget[], daily: number, onStep: (s: string) => void = () => {}, now = new Date(), day = ''): Promise<BatchOutcome> {
  if (!targets.length) throw new Error('There is nothing to target yet.')
  onStep('Finding reference pages in your textbooks…')
  const refs = await Promise.all(targets.map((t) => referencePages(repo, { resource_id: null, cited_pages: [], category_codes: [categoryOf(t.code)] }).catch(() => ({ resourceId: null, pages: [] }))))
  const avoid = await recentStems(repo, new Set(targets.map((t) => categoryOf(t.code)))).catch(() => [])
  const sources = refs.flatMap((r) => r.pages.slice(0, PAGES_PER_TARGET))
  onStep('Writing questions, then checking each one with a blind re-solve…')
  const result = await repo.pipelineQuestions({ targets, per_target: perTarget(daily, targets.length), sources, avoid })
  const written = result.questions.length + droppedTotal(result.dropped)
  const perCode: Record<string, number> = {}
  const questions: NewPracticeQuestion[] = result.questions.map(({ target, ...q }) => {
    const t = targets[target] ?? targets[0]
    const ref = refs[target]
    const own = new Set((ref?.pages ?? []).slice(0, PAGES_PER_TARGET).map((p) => p.page))
    const cited = q.cited_pages.filter((p) => own.has(p))
    perCode[t.code] = (perCode[t.code] ?? 0) + 1
    return {
      ...q,
      cited_pages: cited,
      resource_id: cited.length ? ref.resourceId : null,
      explanation: `${q.explanation}\n\n🏭 AI-written by the Question Pipeline for ${t.code} ${t.name}. It passed an independent check (a blind re-solve that matched the key, plus a review for flaws). Not official AAMC or publisher material.`.slice(0, 10000),
    }
  })
  let set: PracticeSet | null = null
  if (questions.length) {
    onStep('Saving…')
    const codes = [...new Set(targets.map((t) => t.code))]
    set = await repo.createPracticeSet({ title: `${PIPELINE_PREFIX}${shortDay(now)} · ${codes.join(', ')}`.slice(0, 200), category_codes: [...new Set(codes.map(categoryOf))], model: result.model, origin: 'ai' }, questions)
  }
  return {
    set,
    checker: result.checker,
    batch: { at: now.toISOString(), day: day || now.toISOString().slice(0, 10), setId: set?.id ?? null, written, kept: questions.length, dropped: result.dropped, perCode, issues: result.issues.slice(0, 5) },
  }
}

/** A failed batch is logged too, so the page can show what happened. */
export function failedBatch(error: string, now = new Date(), day = ''): PipelineBatch {
  return { at: now.toISOString(), day: day || now.toISOString().slice(0, 10), setId: null, written: 0, kept: 0, dropped: { ...ZERO }, perCode: {}, issues: [], error: error.slice(0, 300) }
}
