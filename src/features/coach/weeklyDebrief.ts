import { isRecallMistake } from '@/features/recall/recall'
import { labelOf, MISTAKE_TYPES } from '@/data/catalog'
import { categoryTitle } from '@/data/curriculum'
import type { Mistake, NewStudyTask, PracticeQuestion, QuestionAttempt } from '@/data/types'
import type { Availability } from '@/lib/availability'
import { addDays, parseDateKey, toDateKey } from '@/lib/dates'
import { parsePickWhy } from '@/features/practice/pickWhy'
import { clip } from './briefing'

/**
 * Weekly debrief: one thing that improved, one recurring mistake and one
 * adjustment for next week that you can add to the planner with one tap.
 * Every line is counted from your own answers and Mistake Notebook entries;
 * when there isn't enough to say something honest, the line is left empty.
 */
export interface DebriefInput {
  answered: Pick<PracticeQuestion, 'is_correct' | 'answered_at' | 'category_codes' | 'skill' | 'attempt_id'>[]
  mistakes: Pick<Mistake, 'mistake_type' | 'description' | 'created_at' | 'attempt_id'>[]
  attempts: Pick<QuestionAttempt, 'id' | 'my_reasoning' | 'what_confused' | 'is_correct' | 'correct_answer' | 'attempted_at'>[]
}

export interface Improved {
  label: string
  right: number
  total: number
  /** Accuracy in the 4 weeks before, when there were enough answers to compare. */
  before: number | null
  text: string
}

export interface Recurring {
  kind: 'mistake-type' | 'area' | 'runner-up'
  /** Mistake type id, area code, or 'runner-up'. */
  key: string
  text: string
  /** Your own words about these misses, if you wrote any. */
  quotes: string[]
}

export interface Adjustment {
  text: string
  task: NewStudyTask
  /** Where to do it in the app. */
  to: string
}

const SKILL_GROUPS: Record<number, string> = {
  2: 'scientific reasoning questions (Skill 2)',
  3: 'research design questions (Skill 3)',
  4: 'data and graph questions (Skill 4)',
}

const dayOf = (iso: string) => toDateKey(new Date(iso))
const pct = (n: number, d: number) => Math.round((100 * n) / d)

function groupsOf(q: DebriefInput['answered'][number]): { key: string; label: string }[] {
  const out: { key: string; label: string }[] = []
  const code = q.category_codes[0]
  if (code) out.push({ key: code, label: `${code} ${categoryTitle(code)} questions` })
  if (q.skill && SKILL_GROUPS[q.skill]) out.push({ key: `skill-${q.skill}`, label: SKILL_GROUPS[q.skill] })
  return out
}

function tally(answered: DebriefInput['answered'], from: string, to: string) {
  const map = new Map<string, { label: string; right: number; total: number }>()
  for (const q of answered) {
    if (q.is_correct == null || !q.answered_at) continue
    const d = dayOf(q.answered_at)
    if (d < from || d > to) continue
    for (const g of groupsOf(q)) {
      const t = map.get(g.key) ?? { label: g.label, right: 0, total: 0 }
      t.total++
      if (q.is_correct) t.right++
      map.set(g.key, t)
    }
  }
  return map
}

/** The group whose accuracy rose most against the 4 weeks before (≥3 answers each side, +15 points), else your strongest group this week. */
export function improvedThing(input: DebriefInput, start: string): Improved | null {
  const end = toDateKey(addDays(parseDateKey(start), 6))
  const now = tally(input.answered, start, end)
  const before = tally(input.answered, toDateKey(addDays(parseDateKey(start), -28)), toDateKey(addDays(parseDateKey(start), -1)))
  let best: Improved | null = null
  let bestGain = 0.15
  for (const [key, t] of now) {
    const b = before.get(key)
    if (t.total < 3 || !b || b.total < 3) continue
    const gain = t.right / t.total - b.right / b.total
    if (gain >= bestGain) {
      bestGain = gain
      const was = pct(b.right, b.total)
      best = { label: t.label, right: t.right, total: t.total, before: was, text: `You got ${t.right} of ${t.total} ${t.label} right this week, up from ${was}% over the 4 weeks before.` }
    }
  }
  if (best) return best
  let top: { label: string; right: number; total: number } | null = null
  for (const t of now.values()) {
    if (t.total < 4 || t.right / t.total < 0.75) continue
    if (!top || t.right / t.total > top.right / top.total || (t.right / t.total === top.right / top.total && t.total > top.total)) top = t
  }
  return top ? { ...top, before: null, text: `You got ${top.right} of ${top.total} ${top.label} right this week.` } : null
}

/** The mistake that came up most: a Mistake Notebook type (2+), else an area you missed 2+ times, else losing between your last two choices. */
export function recurringMistake(input: DebriefInput, start: string): Recurring | null {
  const end = toDateKey(addDays(parseDateKey(start), 6))
  const inWeek = (iso: string | null | undefined) => !!iso && dayOf(iso) >= start && dayOf(iso) <= end
  const attempts = new Map(input.attempts.map((a) => [a.id, a]))

  // Points missed in a blank-page recall are self-test gaps, not question mistakes: leave them out so they don't swamp the debrief.
  const logged = input.mistakes.filter((m) => inWeek(m.created_at) && !isRecallMistake(m))
  const byType = new Map<string, typeof logged>()
  for (const m of logged) byType.set(m.mistake_type, [...(byType.get(m.mistake_type) ?? []), m])
  const topType = [...byType.entries()].sort((a, b) => b[1].length - a[1].length)[0]
  if (topType && topType[1].length >= 2) {
    const [type, list] = topType
    const name = labelOf(MISTAKE_TYPES, type).toLowerCase()
    const quotes = list.map((m) => m.description.trim()).filter(Boolean).slice(0, 2).map((t) => clip(t, 120))
    const all = list.length === logged.length
    return { kind: 'mistake-type', key: type, quotes, text: all ? `${list.length === 2 ? 'Both' : `All ${list.length}`} mistakes you logged this week were ${name}.` : `${list.length} of the ${logged.length} mistakes you logged this week were ${name}.` }
  }

  const missesByArea = new Map<string, { miss: number; total: number; notes: string[] }>()
  for (const q of input.answered) {
    if (q.is_correct == null || !inWeek(q.answered_at)) continue
    const code = q.category_codes[0]
    if (!code) continue
    const t = missesByArea.get(code) ?? { miss: 0, total: 0, notes: [] }
    t.total++
    if (!q.is_correct) {
      t.miss++
      const a = q.attempt_id ? attempts.get(q.attempt_id) : undefined
      if (a?.what_confused?.trim()) t.notes.push(clip(a.what_confused, 120))
    }
    missesByArea.set(code, t)
  }
  const topArea = [...missesByArea.entries()].sort((a, b) => b[1].miss - a[1].miss || b[1].miss / b[1].total - a[1].miss / a[1].total)[0]
  if (topArea && topArea[1].miss >= 2) {
    const [code, t] = topArea
    return { kind: 'area', key: code, quotes: t.notes.slice(0, 2), text: `You missed ${t.miss} of ${t.total} ${code} ${categoryTitle(code)} questions this week.` }
  }

  let runnerUp = 0
  const quotes: string[] = []
  for (const a of input.attempts) {
    if (a.is_correct || !inWeek(a.attempted_at)) continue
    const p = parsePickWhy(a.my_reasoning)
    const ans = ['A', 'B', 'C', 'D'].indexOf(a.correct_answer ?? '')
    if (!p || ans < 0 || !p.between.includes(ans)) continue
    runnerUp++
    if (p.decided) quotes.push(clip(p.decided, 120))
  }
  if (runnerUp >= 2) return { kind: 'runner-up', key: 'runner-up', quotes: quotes.slice(0, 2), text: `${runnerUp} misses this week came down to your last two choices, and the right answer was the one you let go.` }
  return null
}

type Drill = { minutes: number; title: string; type: NewStudyTask['task_type']; to: string; how: string }

function drillFor(r: Recurring): Drill {
  if (r.kind === 'area') {
    const cars = r.key.startsWith('CARS')
    return cars
      ? { minutes: 30, title: `CARS passage: ${categoryTitle(r.key)}`, type: 'cars_passages', to: '/cars', how: 'one CARS passage, naming the line that supports each answer' }
      : { minutes: 15, title: `15-min ${r.key} question drill`, type: 'practice_questions', to: `/practice?codes=${encodeURIComponent(r.key)}`, how: `a 15-minute ${r.key} ${categoryTitle(r.key)} question drill` }
  }
  if (r.kind === 'runner-up') return { minutes: 15, title: '15-min "prove it" drill', type: 'practice_questions', to: '/practice', how: 'a 15-minute "prove it" drill: for each question, find the line that rules out your runner-up before you commit' }
  switch (r.key) {
    case 'graph_interpretation':
    case 'experimental_reasoning':
      return { minutes: 15, title: '15-min data drill (graphs and experiments)', type: 'practice_questions', to: '/data-drills', how: 'a 15-minute graph and experiment drill' }
    case 'calculation':
    case 'formula_recall':
      return { minutes: 15, title: '15-min equation drill', type: 'practice_questions', to: '/equations', how: 'a 15-minute equation drill' }
    case 'timing':
      return { minutes: 15, title: '15-min timing drill', type: 'practice_questions', to: '/drills', how: 'a 15-minute timing drill' }
    case 'passage_comprehension':
      return { minutes: 30, title: 'CARS passage: find the supporting line', type: 'cars_passages', to: '/cars', how: 'one CARS passage, naming the line that supports each answer' }
    case 'misread_question':
    case 'careless':
      return { minutes: 15, title: '15-min slow-read drill', type: 'practice_questions', to: '/practice', how: 'a 15-minute slow-read drill: restate what each question asks before looking at the choices' }
    case 'vocabulary':
      return { minutes: 15, title: '15-min term cards', type: 'flashcards', to: '/flashcards', how: '15 minutes of term flashcards' }
    default:
      return { minutes: 20, title: '20-min blank-page recall', type: 'content_review', to: '/recall', how: 'a 20-minute blank-page recall on the topics behind these misses' }
  }
}

/** First day of next week (from Monday) with study time and not a day off; Monday when no availability is set. */
export function nextWeekDay(start: string, availability: Availability | null): string {
  const monday = addDays(parseDateKey(start), 7)
  for (let i = 0; i < 7; i++) {
    const d = addDays(monday, i)
    const key = toDateKey(d)
    if (!availability) return key
    if (availability.week[d.getDay()] > 0 && !availability.daysOff.includes(key)) return key
  }
  return toDateKey(monday)
}

/** One suggested change for next week, built from the recurring mistake, as a ready planner task. */
export function adjustmentFor(r: Recurring | null, start: string, availability: Availability | null): Adjustment | null {
  if (!r) return null
  const d = drillFor(r)
  const day = nextWeekDay(start, availability)
  return {
    to: d.to,
    text: `Add ${d.how} next week?`,
    task: { title: d.title, task_type: d.type, scheduled_date: day, estimated_minutes: d.minutes, priority: 'high', notes: `From your weekly debrief (week of ${start}): ${r.text}`.slice(0, 2000) },
  }
}
