import type { LearnSubtopic, LevelQuestion, Passage, SubtopicOutline } from './types'
import type { CheckRecord, CheckRun, LearnRecord } from './progress'
import { answerQuestion, LEVEL_PASS, subtopicState } from './progress'

/**
 * Foundation checkpoints: a short mixed test over one foundational concept,
 * made from the course's own level questions. Two research passages plus
 * single questions from as many other subtopics as fit. A miss sends you back
 * to the lesson that teaches it, and only to that one.
 */
export const CHECK_PASSAGES = 2
export const PER_PASSAGE = 4
export const CHECK_SINGLES = 8
/** From this many finished subtopics on, the checkpoint can cover only those. */
export const MIN_FINISHED = 3

export const conceptOf = (code: string) => parseInt(code, 10)
export const subsOf = <S extends SubtopicOutline>(concept: number, subs: S[]) => subs.filter((s) => conceptOf(s.code) === concept)
export const isKnown = (r: LearnRecord, s: SubtopicOutline) => ['done', 'skipped'].includes(subtopicState(r, s))

function shuffle<T>(list: T[], random: () => number): T[] {
  const a = [...list]
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1))
    ;[a[i], a[j]] = [a[j], a[i]]
  }
  return a
}

/** Subtopics in random order, one category after another, those from the last checkpoint at the end. */
function takeTurns(subs: LearnSubtopic[], recent: Set<string>, random: () => number): LearnSubtopic[] {
  const seen = (s: LearnSubtopic) => (s.questions.some((q) => recent.has(q.id)) ? 1 : 0)
  const groups = new Map<string, LearnSubtopic[]>()
  for (const s of shuffle(subs, random)) groups.set(s.code.split('.')[0], [...(groups.get(s.code.split('.')[0]) ?? []), s])
  const queues = [...groups.values()]
  const out: LearnSubtopic[] = []
  for (let i = 0; out.length < subs.length; i++) for (const g of queues) if (g[i]) out.push(g[i])
  return out.sort((a, b) => seen(a) - seen(b))
}

/** Question ids for a new checkpoint: passages first, then single questions. New questions come before ones you have met. */
export function buildCheck(r: LearnRecord, subs: LearnSubtopic[], recent: string[] = [], random: () => number = Math.random): string[] {
  const met = (q: LevelQuestion) => r.answers[q.id]?.at ?? ''
  const order = takeTurns(subs, new Set(recent), random)
  const sets = order.flatMap((s) => {
    const all = s.passages.map((p) => s.questions.filter((q) => q.passage === p.id)).filter((qs) => qs.length >= 3)
    if (!all.length) return []
    const age = (qs: LevelQuestion[]) => qs.map(met).sort().at(-1)!
    return [{ code: s.code, qs: shuffle(all, random).sort((a, b) => age(a).localeCompare(age(b)))[0].slice(0, PER_PASSAGE) }]
  }).slice(0, CHECK_PASSAGES)
  const used = new Set(sets.map((s) => s.code))
  const rest = [...order.filter((s) => !used.has(s.code)), ...order.filter((s) => used.has(s.code))]
  const pools = rest.map((s) => shuffle(s.questions.filter((q) => !q.passage && (q.level === 2 || q.level === 3)), random).sort((a, b) => met(a).localeCompare(met(b))))
  const singles: LevelQuestion[] = []
  for (let round = 0; singles.length < CHECK_SINGLES && pools.some((p) => p[round]); round++)
    for (const p of pools) if (p[round] && singles.length < CHECK_SINGLES) singles.push(p[round])
  return [...sets.flatMap((s) => s.qs), ...singles].map((q) => q.id)
}

export interface Asked {
  sub: LearnSubtopic
  q: LevelQuestion
  passage?: Passage
}
export const askedOf = (ids: string[], subs: LearnSubtopic[]): Asked[] =>
  ids.flatMap((id) => {
    for (const sub of subs) {
      const q = sub.questions.find((x) => x.id === id)
      if (q) return [{ sub, q, passage: sub.passages.find((p) => p.id === q.passage) }]
    }
    return []
  })

/** The same shuffled options every time you come back to a question in one checkpoint. */
export function optionOrder(seed: string, n: number): number[] {
  let h = 2166136261
  for (const c of seed) h = Math.imul(h ^ c.charCodeAt(0), 16777619)
  return shuffle(Array.from({ length: n }, (_, i) => i), () => {
    h = Math.imul(h ^ (h >>> 15), 2246822507) + 0x9e3779b9
    return ((h ^ (h >>> 13)) >>> 0) / 4294967296
  })
}

export const startRun = (ids: string[], now = new Date()): CheckRun => ({ at: now.toISOString(), ids, picks: ids.map(() => null), sure: ids.map(() => null), secs: ids.map(() => 0) })
export const setRun = (r: LearnRecord, concept: number, run: CheckRun | undefined): LearnRecord => {
  const { run: _, ...rest } = r.checks?.[concept] ?? { results: [], back: [] }
  return { ...r, checks: { ...r.checks, [concept]: run ? { ...rest, run } : rest } }
}

/** Lessons to go back to, the ones with most misses first. */
export function missedLessons(asked: Asked[], picks: (number | null)[]): string[] {
  const n = new Map<string, number>()
  asked.forEach((a, i) => { if (picks[i] !== a.q.answer) n.set(a.q.lesson, (n.get(a.q.lesson) ?? 0) + 1) })
  return [...n].sort((a, b) => b[1] - a[1]).map(([id]) => id)
}

/**
 * Records the result. Answers join the level questions (first tries earn XP);
 * a slip here doesn't take away a level crown. Unanswered ones count as missed
 * in the score but aren't recorded as answers.
 */
export function finishCheck(r: LearnRecord, concept: number, run: CheckRun, asked: Asked[], now = new Date()): LearnRecord {
  let next = r
  asked.forEach(({ q }, i) => {
    if (run.picks[i] === null) return
    const before = r.answers[q.id]
    next = answerQuestion(next, q.id, run.picks[i] === q.answer, now)
    if (before?.last) next = { ...next, answers: { ...next.answers, [q.id]: { ...next.answers[q.id], last: true } } }
  })
  const old: CheckRecord = r.checks?.[concept] ?? { results: [], back: [] }
  const missed = missedLessons(asked, run.picks)
  const right = asked.filter((a, i) => run.picks[i] === a.q.answer).length
  // Earlier lessons still waiting stay on the list unless this checkpoint asked about them and all went well.
  const tested = new Set(asked.map((a) => a.q.lesson))
  const back = [...missed, ...old.back.filter((id) => !tested.has(id))]
  return { ...next, checks: { ...r.checks, [concept]: { results: [...old.results, { at: now.toISOString(), right, total: asked.length, ids: run.ids }].slice(-6), back } } }
}

export const checkPassed = (c: CheckRecord | undefined) => !!c?.results.some((x) => x.total > 0 && x.right / x.total >= LEVEL_PASS)

/** What the learning map should point to: lessons a checkpoint sent you back to, or a finished foundation without a checkpoint yet. */
export function checkDue(r: LearnRecord, subs: SubtopicOutline[]): { concept: number; kind: 'back' | 'resume' | 'ready'; lessons: string[] } | null {
  const concepts = [...new Set(subs.map((s) => conceptOf(s.code)))]
  for (const c of concepts) if (r.checks?.[c]?.run) return { concept: c, kind: 'resume', lessons: [] }
  for (const c of concepts) {
    const back = r.checks?.[c]?.back ?? []
    if (back.length) return { concept: c, kind: 'back', lessons: back }
  }
  for (const c of concepts) if (!r.checks?.[c]?.results.length && subsOf(c, subs).every((s) => isKnown(r, s))) return { concept: c, kind: 'ready', lessons: [] }
  return null
}

