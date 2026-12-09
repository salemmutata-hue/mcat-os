import type { NewStudyTask, Resource, ResourceSection, Topic } from '@/data/types'
import { addDays, parseDateKey, toDateKey } from '@/lib/dates'
import { pct, type Group } from './analysis'

/** One task the plan suggests, before it is added to the Study Planner. */
export interface PlanTask {
  key: string
  task: NewStudyTask & { scheduled_date: string }
}

export interface PlanInput {
  /** Weak areas to work on, worst first. */
  areas: Group[]
  /** Questions whose latest answer is wrong (for the redo task). */
  missedToRedo: number
  sections: ResourceSection[]
  resources: Pick<Resource, 'id' | 'title' | 'kind'>[]
  topics: Pick<Topic, 'id' | 'name' | 'subject' | 'category_codes'>[]
  /** First day of the plan, YYYY-MM-DD. */
  start: string
  /** How many days to spread the plan over. */
  days: number
  /** Where the numbers come from, e.g. "your exam on Dec 9" or "all your practice". */
  scope: string
}

/** Up to `max` read chapters tagged with this area, as "Title pp. 12–30". */
export function readingFor(code: string, sections: ResourceSection[], resources: PlanInput['resources'], max = 2): string[] {
  const books = new Map(resources.filter((r) => r.kind !== 'question_bank' && r.kind !== 'practice_exam').map((r) => [r.id, r.title]))
  const out: string[] = []
  const seen = new Set<string>()
  for (const s of sections) {
    if (out.length >= max) break
    if (!s.category_codes.includes(code) || !books.has(s.resource_id)) continue
    const label = `${books.get(s.resource_id)} pp. ${s.start_page}–${s.end_page}${s.heading ? ` (${s.heading})` : ''}`
    if (seen.has(label)) continue
    seen.add(label)
    out.push(label)
  }
  return out
}

const short = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s)

/**
 * Turns weak areas into Study Planner tasks spread over the next few days:
 * for each science area, content review (with chapters from your library),
 * flashcards and a short practice set; for CARS, passages. A redo of your
 * missed questions comes first.
 */
export function buildPlan(input: PlanInput): PlanTask[] {
  const { areas, sections, resources, topics, days, scope } = input
  const start = parseDateKey(input.start)
  const day = (d: number) => toDateKey(addDays(start, Math.min(Math.max(d, 0), Math.max(days - 1, 0))))
  const out: PlanTask[] = []
  if (input.missedToRedo > 0) {
    out.push({
      key: 'redo',
      task: {
        title: `Redo ${Math.min(input.missedToRedo, 59)} missed question${input.missedToRedo === 1 ? '' : 's'}`,
        task_type: 'exam_review',
        priority: 'high',
        scheduled_date: day(0),
        estimated_minutes: Math.max(10, Math.round(Math.min(input.missedToRedo, 59) * 1.6)),
        resource_note: 'Exam Review → Missed → Redo',
        notes: `Read each explanation first, then redo them. From ${scope}.`,
      },
    })
  }
  areas.forEach((a, i) => {
    const topic = topics.find((t) => t.category_codes.includes(a.key))
    const name = `${a.key}: ${short(a.label, 70)}`
    const why = `Missed ${a.missed} of ${a.n} (${pct(a.missRate)}) in ${scope}.`
    const base = { topic: short(a.label, 200), topic_id: topic?.id ?? null, subject: topic?.subject ?? null, priority: a.missRate >= 0.5 ? ('high' as const) : ('medium' as const) }
    if (a.key.startsWith('CARS')) {
      out.push({ key: `${a.key}:cars1`, task: { ...base, title: `3 CARS passages: ${a.label}`, task_type: 'cars_passages', scheduled_date: day(i), estimated_minutes: 30, notes: `${why} After each passage, write down why each wrong choice is wrong.` } })
      out.push({ key: `${a.key}:cars2`, task: { ...base, title: `3 more CARS passages: ${a.label}`, task_type: 'cars_passages', scheduled_date: day(i + 2), estimated_minutes: 30, notes: 'Check whether the same kind of question still trips you up.' } })
      return
    }
    const reading = readingFor(a.key, sections, resources)
    out.push({
      key: `${a.key}:review`,
      task: {
        ...base,
        title: `Review ${name}`,
        task_type: 'content_review',
        scheduled_date: day(i),
        estimated_minutes: 45,
        resource_note: reading.length ? `Read: ${reading.join('; ')}` : `No chapter in your library is tagged ${a.key} yet.`,
        notes: why,
      },
    })
    out.push({ key: `${a.key}:cards`, task: { ...base, title: `Flashcards for ${a.key}`, task_type: 'flashcards', scheduled_date: day(i + 1), estimated_minutes: 20, resource_note: 'Flashcards → Write with AI (from the chapter you read), then review', notes: 'Make cards from what you got wrong, then review the due ones.' } })
    out.push({ key: `${a.key}:practice`, task: { ...base, title: `10 practice questions on ${a.key}`, task_type: 'practice_questions', scheduled_date: day(i + 2), estimated_minutes: 25, resource_note: `Practice Sets → ${a.key}`, notes: 'Rate your confidence on each, so the next analysis can tell guesses from knowledge.' } })
  })
  return out.sort((x, y) => x.task.scheduled_date.localeCompare(y.task.scheduled_date))
}
