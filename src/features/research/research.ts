import { CASES, STEP_INFO, type ResearchCase, type Step, type StepKind, type Task } from './cases'

/** One step's answer: a choice index, a sentence index, or a list (bucket per item / selected options). */
export type Answer = number | number[]

export interface CaseRecord {
  /** Answers in step order; a step is done once it has an answer. */
  answers: Answer[]
  /** Date (YYYY-MM-DD) the tenth step was answered. */
  done?: string
}
/** Stored in profiles.preferences.researchRoom. */
export type ResearchHistory = Record<string, CaseRecord>

const isIndex = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < 50

/** Keeps only well-formed records for studies that exist, so bad or old data can't break the page. */
export function cleanHistory(raw: unknown): ResearchHistory {
  const out: ResearchHistory = {}
  if (!raw || typeof raw !== 'object') return out
  for (const [id, rec] of Object.entries(raw as Record<string, unknown>)) {
    const c = CASES.find((x) => x.id === id)
    if (!c || !rec || typeof rec !== 'object') continue
    const r = rec as { answers?: unknown; done?: unknown }
    if (!Array.isArray(r.answers)) continue
    const answers: Answer[] = []
    for (const [i, a] of r.answers.slice(0, c.steps.length).entries()) {
      if (!validAnswer(c.steps[i].task, a)) break
      answers.push(a as Answer)
    }
    out[id] = { answers, ...(typeof r.done === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(r.done) && answers.length === c.steps.length ? { done: r.done } : {}) }
  }
  return out
}

function validAnswer(task: Task, a: unknown): boolean {
  if (task.type === 'tap' || task.type === 'choice') return isIndex(a)
  if (!Array.isArray(a) || !a.every(isIndex)) return false
  if (task.type === 'sort') return a.length === task.items.length && a.every((b) => b < task.buckets.length)
  return a.every((o) => o < task.options.length)
}

/** Is this answer fully right? Sort needs every item in its bucket; multi needs exactly the right set. */
export function isRight(task: Task, a: Answer): boolean {
  switch (task.type) {
    case 'tap':
    case 'choice':
      return a === task.answer
    case 'sort':
      return Array.isArray(a) && task.items.every((it, i) => a[i] === it.bucket)
    case 'multi': {
      if (!Array.isArray(a)) return false
      const set = new Set(a)
      return set.size === task.correct.length && task.correct.every((c) => set.has(c))
    }
  }
}

export const stepsRight = (c: ResearchCase, rec: CaseRecord | undefined) =>
  (rec?.answers ?? []).filter((a, i) => isRight(c.steps[i].task, a)).length

/** A level opens once any study of the level below it is finished. Level 1 is always open. */
export function levelOpen(level: number, h: ResearchHistory): boolean {
  if (level <= 1) return true
  return CASES.some((c) => c.level === level - 1 && !!h[c.id]?.done)
}

export interface StepProfile { kind: StepKind; n: number; title: string; emoji: string; right: number; total: number }

/** Right / answered for each of the ten reasoning steps, across every study you've answered. Only real answers count. */
export function stepProfile(h: ResearchHistory): StepProfile[] {
  const tally = new Map<StepKind, { right: number; total: number }>()
  for (const c of CASES) {
    const rec = h[c.id]
    if (!rec) continue
    rec.answers.forEach((a, i) => {
      const s: Step = c.steps[i]
      const t = tally.get(s.kind) ?? { right: 0, total: 0 }
      t.total++
      if (isRight(s.task, a)) t.right++
      tally.set(s.kind, t)
    })
  }
  return (Object.keys(STEP_INFO) as StepKind[]).map((kind) => ({ kind, ...STEP_INFO[kind], ...(tally.get(kind) ?? { right: 0, total: 0 }) }))
}

/** The weakest step with at least 2 answers, if one is clearly below the others. */
export function weakestStep(profile: StepProfile[]): StepProfile | null {
  const seen = profile.filter((p) => p.total >= 2)
  if (seen.length < 3) return null
  const rate = (p: StepProfile) => p.right / p.total
  const sorted = [...seen].sort((a, b) => rate(a) - rate(b))
  return rate(sorted[0]) < 1 ? sorted[0] : null
}

/** Saves one step's answer, marking the study done when the last step is answered. Answers can't be changed once given. */
export function withAnswer(h: ResearchHistory, c: ResearchCase, step: number, a: Answer, today: string): ResearchHistory {
  const rec = h[c.id] ?? { answers: [] }
  if (step !== rec.answers.length) return h
  const answers = [...rec.answers, a]
  return { ...h, [c.id]: { answers, ...(answers.length === c.steps.length ? { done: today } : {}) } }
}
