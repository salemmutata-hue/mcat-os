import type { SubjectId, TaskType } from '@/data/catalog'
import type { NewStudyTask, ScoreLog, StudyTask } from '@/data/types'
import { addDays, parseDateKey, toDateKey } from '@/lib/dates'

/**
 * The official AAMC practice materials, what you've used of them, and a plan
 * that saves the full-lengths for the final weeks. Counts are from AAMC's own
 * product pages (checked December 2026); you can change any of them.
 */

export type AamcKind = 'sample' | 'exam' | 'pack' | 'section_bank' | 'cars_bank'
export interface AamcItem {
  id: string
  name: string
  kind: AamcKind
  /** Questions in the product (1 for a full-length exam). */
  total: number
  subject: SubjectId
  free?: boolean
  /** Questions per sitting when it is split into tasks. */
  chunk: number
  /** Minutes per question, for the task estimate. */
  perQuestion: number
}

const exam = (n: number): AamcItem => ({
  id: `fl${n}`, name: `Practice Exam ${n}`, kind: 'exam', total: 1, subject: 'general', free: n === 1, chunk: 1, perQuestion: 0,
})

export const AAMC_ITEMS: AamcItem[] = [
  { id: 'sample', name: 'Unscored Sample Test', kind: 'sample', total: 1, subject: 'general', free: true, chunk: 1, perQuestion: 0 },
  exam(1), exam(2), exam(3), exam(4), exam(5), exam(6),
  { id: 'bio_qp1', name: 'Biology Question Pack, Vol. 1', kind: 'pack', total: 120, subject: 'biology', chunk: 20, perQuestion: 1.6 },
  { id: 'bio_qp2', name: 'Biology Question Pack, Vol. 2', kind: 'pack', total: 120, subject: 'biology', chunk: 20, perQuestion: 1.6 },
  { id: 'chem_qp', name: 'Chemistry Question Pack', kind: 'pack', total: 120, subject: 'gen_chem', chunk: 20, perQuestion: 1.6 },
  { id: 'phys_qp', name: 'Physics Question Pack', kind: 'pack', total: 120, subject: 'physics', chunk: 20, perQuestion: 1.6 },
  { id: 'iqb', name: 'Independent Question Bank', kind: 'pack', total: 150, subject: 'general', chunk: 25, perQuestion: 1.6 },
  { id: 'sb1', name: 'Section Bank, Vol. 1', kind: 'section_bank', total: 300, subject: 'general', chunk: 25, perQuestion: 1.6 },
  { id: 'sb2', name: 'Section Bank, Vol. 2', kind: 'section_bank', total: 300, subject: 'general', chunk: 25, perQuestion: 1.6 },
  { id: 'cars_qbank', name: 'CARS Question Bank', kind: 'cars_bank', total: 575, subject: 'cars', chunk: 16, perQuestion: 1.7 },
]

/** A full-length takes about 7.5 hours with breaks; the debrief is split over two days. */
export const EXAM_MINUTES = 450
export const DEBRIEF_MINUTES = 180
export const AAMC_NOTE = 'From your AAMC schedule.'

export interface AamcProgress {
  v: 1
  /** Questions done (exams: 1 = taken). */
  done: Record<string, number>
  /** Products you don't have or won't use. */
  skip: Record<string, boolean>
  /** Your own count when AAMC changes a product. */
  totals: Record<string, number>
  /** Weekday for full-lengths, 0 = Sunday. */
  examDay: number
}

export const emptyProgress = (): AamcProgress => ({ v: 1, done: {}, skip: {}, totals: {}, examDay: 6 })

export function cleanProgress(raw: unknown): AamcProgress {
  const p = emptyProgress()
  if (!raw || typeof raw !== 'object') return p
  const r = raw as Partial<AamcProgress>
  const ids = new Set(AAMC_ITEMS.map((i) => i.id))
  const nums = (o: unknown, max: number) =>
    Object.fromEntries(Object.entries(o && typeof o === 'object' ? o : {}).filter(([k, v]) => ids.has(k) && Number.isInteger(v) && (v as number) >= 0 && (v as number) <= max)) as Record<string, number>
  p.done = nums(r.done, 5000)
  p.totals = nums(r.totals, 5000)
  p.skip = Object.fromEntries(Object.entries(r.skip && typeof r.skip === 'object' ? r.skip : {}).filter(([k, v]) => ids.has(k) && v === true)) as Record<string, boolean>
  if (Number.isInteger(r.examDay) && (r.examDay as number) >= 0 && (r.examDay as number) <= 6) p.examDay = r.examDay as number
  return p
}

export const totalOf = (p: AamcProgress, item: AamcItem) => (item.kind === 'exam' || item.kind === 'sample' ? 1 : (p.totals[item.id] ?? item.total))

/**
 * AAMC full-lengths you already logged in the Score Log, matched by name
 * ("Practice Exam 3", "AAMC FL 3", "Full-Length 3", "Sample Test").
 */
export function loggedExams(logs: ScoreLog[]): Record<string, string> {
  const out: Record<string, string> = {}
  for (const l of logs) {
    if (l.source !== 'aamc') continue
    const name = l.exam_name.toLowerCase()
    let id: string | null = null
    if (/sample/.test(name)) id = 'sample'
    else {
      const m = name.match(/(?:practice\s*exam|practice\s*test|full[\s-]*length|\bfl|\bpt|\bexam)\s*#?\s*([1-6])\b/)
      if (m) id = `fl${m[1]}`
    }
    if (id && (!out[id] || l.taken_on < out[id])) out[id] = l.taken_on
  }
  return out
}

export interface ItemStatus {
  item: AamcItem
  total: number
  done: number
  skipped: boolean
  /** When the Score Log shows this exam taken. */
  loggedOn: string | null
}

export function statuses(p: AamcProgress, logs: ScoreLog[]): ItemStatus[] {
  const logged = loggedExams(logs)
  return AAMC_ITEMS.map((item) => {
    const total = totalOf(p, item)
    const loggedOn = logged[item.id] ?? null
    const done = Math.min(total, loggedOn ? total : (p.done[item.id] ?? 0))
    return { item, total, done, skipped: !!p.skip[item.id], loggedOn }
  })
}

export interface PlannedTask {
  date: string
  itemId: string
  task: NewStudyTask
}

export interface AamcPlan {
  tasks: PlannedTask[]
  /** Plain notes on what didn't fit, so nothing is silently dropped. */
  notes: string[]
}

const task = (date: string, itemId: string, title: string, type: TaskType, subject: SubjectId, minutes: number, resource: string): PlannedTask => ({
  date,
  itemId,
  task: { title, task_type: type, subject, scheduled_date: date, estimated_minutes: Math.round(minutes), resource_note: `AAMC ${resource}`, notes: AAMC_NOTE, priority: type === 'practice_exam' ? 'high' : 'medium' },
})

function datesBetween(from: string, to: string): string[] {
  const out: string[] = []
  for (let d = parseDateKey(from); toDateKey(d) <= to; d = addDays(d, 1)) out.push(toDateKey(d))
  return out
}

/** Spreads `n` sittings evenly over `days`, never two of one stream on the same day when there's room. */
function spread(n: number, days: string[]): string[] {
  if (!n || !days.length) return []
  return Array.from({ length: n }, (_, i) => days[Math.min(days.length - 1, Math.floor(((i + 0.5) * days.length) / n))])
}

/**
 * The plan:
 * - Full-lengths one a week on your exam day, ending a week before test day,
 *   so the last four sit in the final four weeks. The Sample Test goes first.
 * - Each full-length gets a two-day review right after it.
 * - Question packs before that final stretch, the Section Bank in the 8 weeks
 *   before test day (it's closest to the real thing), CARS passages throughout.
 */
export function planAamc(input: {
  today: string
  examDate: string
  progress: AamcProgress
  logs: ScoreLog[]
  /** Weekdays with no study, 0 = Sunday. */
  restDays: number[]
  daysOff?: string[]
}): AamcPlan {
  const { today, examDate, progress, logs, restDays } = input
  const notes: string[] = []
  const tasks: PlannedTask[] = []
  const first = toDateKey(addDays(parseDateKey(today), 1))
  const lastStudy = toDateKey(addDays(parseDateKey(examDate), -7))
  if (lastStudy < first) {
    notes.push('Your exam is less than a week away, so there is no room to schedule AAMC material. Rest and review instead.')
    return { tasks, notes }
  }
  const off = new Set(input.daysOff ?? [])
  const isStudy = (d: string) => !restDays.includes(parseDateKey(d).getDay()) && !off.has(d)
  const left = statuses(progress, logs).filter((s) => !s.skipped && s.done < s.total)

  // Full-lengths: weekly slots counted back from a week before test day.
  const exams = left.filter((s) => s.item.kind === 'exam' || s.item.kind === 'sample')
  const slots: string[] = []
  let d = parseDateKey(lastStudy)
  while (d.getDay() !== progress.examDay) d = addDays(d, -1)
  for (; toDateKey(d) >= first && slots.length < exams.length; d = addDays(d, -7)) {
    const key = toDateKey(d)
    if (!off.has(key)) slots.unshift(key)
  }
  // Sample first, then the exams in number order.
  const ordered = [...exams].sort((a, b) => (a.item.kind === 'sample' ? -1 : b.item.kind === 'sample' ? 1 : a.item.id.localeCompare(b.item.id)))
  const fit = ordered.slice(ordered.length - slots.length)
  const dropped = ordered.slice(0, ordered.length - slots.length)
  if (dropped.length) notes.push(`Not enough weeks for ${dropped.map((s) => s.item.name).join(', ')}: one full-length a week is the most this plan schedules. Take them sooner if you can, or mark them skipped.`)
  const busy = new Set<string>()
  fit.forEach((s, i) => {
    const day = slots[i]
    busy.add(day)
    tasks.push(task(day, s.item.id, `AAMC ${s.item.name} (full-length)`, 'practice_exam', 'general', EXAM_MINUTES, s.item.name))
    // The review goes on the next two study days (skipping rest days), before test day.
    let k = 0
    for (let r = addDays(parseDateKey(day), 1); k < 2 && toDateKey(r) < examDate; r = addDays(r, 1)) {
      const key = toDateKey(r)
      if (!isStudy(key) || slots.includes(key)) continue
      k++
      busy.add(key)
      tasks.push(task(key, s.item.id, `Review ${s.item.name} (day ${k} of 2)`, 'exam_review', 'general', DEBRIEF_MINUTES, s.item.name))
    }
  })

  const studyDays = (from: string, to: string) => (from > to ? [] : datesBetween(from, to).filter((x) => isStudy(x) && !busy.has(x)))
  const finalStretch = toDateKey(addDays(parseDateKey(examDate), -28))
  const sbStart = toDateKey(addDays(parseDateKey(examDate), -56))
  const window = (kind: AamcKind): [string, string] => {
    if (kind === 'section_bank') return [sbStart > first ? sbStart : first, lastStudy]
    if (kind === 'pack') {
      const end = toDateKey(addDays(parseDateKey(finalStretch), -1))
      return end >= first ? [first, end] : [first, lastStudy]
    }
    return [first, lastStudy]
  }

  for (const kind of ['pack', 'section_bank', 'cars_bank'] as const) {
    const items = left.filter((s) => s.item.kind === kind)
    if (!items.length) continue
    const sittings = items.flatMap((s) => {
      const remaining = s.total - s.done
      const n = Math.ceil(remaining / s.item.chunk)
      return Array.from({ length: n }, (_, i) => {
        const from = s.done + i * s.item.chunk + 1
        const to = Math.min(s.total, from + s.item.chunk - 1)
        return { s, from, to }
      })
    })
    const days = studyDays(...window(kind))
    if (!days.length) {
      notes.push(`No free study days left for ${items.map((s) => s.item.name).join(', ')}.`)
      continue
    }
    spread(sittings.length, days).forEach((day, i) => {
      const { s, from, to } = sittings[i]
      const unit = kind === 'cars_bank' ? 'questions' : 'Qs'
      tasks.push(task(day, s.item.id, `AAMC ${s.item.name}: ${unit} ${from}–${to}`, kind === 'cars_bank' ? 'cars_passages' : 'practice_questions', s.item.subject, (to - from + 1) * s.item.perQuestion * 1.5, s.item.name))
    })
  }

  tasks.sort((a, b) => a.date.localeCompare(b.date))
  return { tasks, notes }
}

/** Open tasks this schedule made before (an update replaces them; done ones stay). */
export function replaceable(existing: StudyTask[], today: string): StudyTask[] {
  return existing.filter((t) => t.notes === AAMC_NOTE && t.status !== 'done' && (t.scheduled_date ?? '') >= today)
}
