import { categoryTitle, type SectionId } from '@/data/curriculum'
import { MISTAKE_TYPES, ACTIVITY_TYPES } from '@/data/catalog'
import type { Flashcard, Mistake, PracticeQuestion, QuestionAttempt, StudySession, Topic, TrainingEntry } from '@/data/types'
import { missTexts, suggestPairs } from '@/features/confusions/confusions'
import { cellVerdict, type MethodRow } from '@/features/methods/methods'
import { trapCounts, trapInfo } from '@/features/training/distractors'
import { questionKey } from '@/features/review/review'
import {
  activityByDay, badges, comebacks, dayOf, earnedBetween, gradedAnswers, masteredDays, maturedDays, sectionOfCodes, SECTION_INFO, SECTION_ORDER, streakRuns,
  type Badge, type History,
} from '@/features/rewards/badges'
import { addDays, parseDateKey, startOfWeek, toDateKey } from '@/lib/dates'
import { compare, proportion, proportionOf, type Proportion, type Verdict } from '@/lib/stats'

/**
 * MCAT Wrapped: a weekly or monthly story of what you actually did, in the
 * spirit of a year-in-music summary. Every card comes from recorded activity;
 * a card with too little data says so instead of guessing.
 */

export type PeriodKind = 'week' | 'month'

export interface Period {
  kind: PeriodKind
  start: string
  end: string
  label: string
  days: string[]
}

const MONTHS = ['January', 'February', 'March', 'April', 'May', 'June', 'July', 'August', 'September', 'October', 'November', 'December']
const SHORT = MONTHS.map((m) => m.slice(0, 3))

/** This week/month (offset 0), last one (-1) and so on. Weeks start on Monday. */
export function periodFor(kind: PeriodKind, today: string, offset = 0): Period {
  const t = parseDateKey(today)
  let start: Date
  let end: Date
  if (kind === 'week') {
    start = addDays(startOfWeek(t), offset * 7)
    end = addDays(start, 6)
  } else {
    start = new Date(t.getFullYear(), t.getMonth() + offset, 1)
    end = new Date(start.getFullYear(), start.getMonth() + 1, 0)
  }
  const days: string[] = []
  for (let d = start; d <= end; d = addDays(d, 1)) days.push(toDateKey(d))
  const label =
    kind === 'month'
      ? `${MONTHS[start.getMonth()]} ${start.getFullYear()}`
      : `${SHORT[start.getMonth()]} ${start.getDate()} – ${start.getMonth() === end.getMonth() ? '' : `${SHORT[end.getMonth()]} `}${end.getDate()}, ${end.getFullYear()}`
  return { kind, start: toDateKey(start), end: toDateKey(end), label, days }
}

export interface WrappedInput extends History {
  answered: PracticeQuestion[]
  sessions: StudySession[]
  cards: Pick<Flashcard, 'id' | 'category_code'>[]
  mistakes: Mistake[]
  attempts: QuestionAttempt[]
  topics: Topic[]
  training: TrainingEntry[]
  /** Study Method Experiment rows (all time), if loaded. */
  methods?: MethodRow[]
}

/** Least data a comparison needs on each side. */
export const MIN_SECTION = 10
export const MIN_NEMESIS = 3

export interface Totals {
  questions: number
  right: number
  accuracy: Proportion
  cards: number
  minutes: number
  tasks: number
  exams: number
  checkIns: number
  activeDays: number
}

export interface SectionRow { section: SectionId; now: Proportion; before: Proportion; change: number | null; verdict: Verdict }

export interface Wrapped {
  period: Period
  previous: Period
  totals: Totals
  before: Totals
  sections: SectionRow[]
  mostImproved: SectionRow | null
  nemesis: { code: string; title: string; misses: number; n: number; accuracy: number } | null
  comeback: { count: number; topCode: string | null; topCount: number } | null
  productive: { slot: TimeSlot; questions: number; accuracy: Proportion; minutes: number } | null
  bestDay: { day: string; questions: number; cards: number; minutes: number } | null
  confused: {
    traps: { label: string; emoji: string; count: number }[]
    types: { label: string; count: number }[]
    pairs: { title: string; id: string; hits: number }[]
  }
  mastered: { mistakes: number; cards: number }
  records: PersonalRecord[]
  consistency: { perDay: { day: string; count: number }[]; activeDays: number; longestRun: number }
  retention: { cardsNow: Proportion; cardsBefore: Proportion; redoNow: Proportion; redoBefore: Proportion }
  achievements: Badge[]
  methods: { used: { label: string; minutes: number }[]; better: { name: string; emoji: string; points: number; n: number }[] }
  /** True when nothing at all was recorded in the period. */
  empty: boolean
}

export const TIME_SLOTS = [
  { id: 'early', label: 'Early mornings', emoji: '🌅', from: 5, to: 9, range: '5–9 am' },
  { id: 'late-morning', label: 'Late mornings', emoji: '☀️', from: 9, to: 12, range: '9 am–noon' },
  { id: 'afternoon', label: 'Afternoons', emoji: '🌤️', from: 12, to: 17, range: 'noon–5 pm' },
  { id: 'evening', label: 'Evenings', emoji: '🌆', from: 17, to: 21, range: '5–9 pm' },
  { id: 'night', label: 'Late nights', emoji: '🌙', from: 21, to: 29, range: '9 pm–5 am' },
] as const
export type TimeSlot = (typeof TIME_SLOTS)[number]

export function slotOf(hour: number): TimeSlot {
  const h = hour < 5 ? hour + 24 : hour
  return TIME_SLOTS.find((s) => h >= s.from && h < s.to)!
}

export interface PersonalRecord {
  id: string
  label: string
  emoji: string
  value: number
  unit: string
  day: string
  /** Set (or tied) inside this period. */
  isNew: boolean
}

const within = (p: Period) => (iso: string | null | undefined) => {
  if (!iso) return false
  const d = iso.length === 10 ? iso : dayOf(iso)
  return d >= p.start && d <= p.end
}

function totals(input: WrappedInput, p: Period): Totals {
  const inP = within(p)
  const graded = gradedAnswers(input.answered).filter((q) => inP(q.answered_at))
  const act = activityByDay(input)
  return {
    questions: graded.length,
    right: graded.filter((q) => q.is_correct).length,
    accuracy: proportionOf(graded, (q) => q.is_correct === true),
    cards: input.reviews.filter((r) => inP(r.review)).length,
    minutes: input.sessions.filter((s) => inP(s.started_at)).reduce((n, s) => n + Math.max(0, s.actual_minutes), 0),
    tasks: input.tasks.filter((t) => t.status === 'done' && inP(t.completed_at)).length,
    exams: input.exams.filter((e) => e.status === 'done' && inP(e.completed_at)).length,
    checkIns: input.checkIns.filter((c) => inP(c.day)).length,
    activeDays: p.days.filter((d) => (act.get(d) ?? 0) > 0).length,
  }
}

function bySection(input: WrappedInput, p: Period, prev: Period): SectionRow[] {
  const inP = within(p)
  const inPrev = within(prev)
  const graded = gradedAnswers(input.answered)
  return SECTION_ORDER.map((section) => {
    const mine = graded.filter((q) => sectionOfCodes(q.category_codes) === section)
    const now = proportionOf(mine.filter((q) => inP(q.answered_at)), (q) => q.is_correct === true)
    const before = proportionOf(mine.filter((q) => inPrev(q.answered_at)), (q) => q.is_correct === true)
    const change = now.n >= MIN_SECTION && before.n >= MIN_SECTION ? Math.round((now.rate! - before.rate!) * 100) : null
    return { section, now, before, change, verdict: compare(before, now, MIN_SECTION) }
  })
}

function records(input: WrappedInput, p: Period): PersonalRecord[] {
  const inP = within(p)
  const best = (m: Map<string, number>) => {
    let top: { day: string; value: number } | null = null
    // Earliest day wins a tie, so a record "set" this period is a real new high or a tie.
    for (const [day, value] of [...m].sort((a, b) => a[0].localeCompare(b[0]))) if (!top || value > top.value) top = { day, value }
    return top
  }
  const count = <T>(list: T[], day: (x: T) => string, amount: (x: T) => number = () => 1) => {
    const m = new Map<string, number>()
    for (const x of list) m.set(day(x), (m.get(day(x)) ?? 0) + amount(x))
    return m
  }
  const out: PersonalRecord[] = []
  const push = (id: string, label: string, emoji: string, unit: string, m: Map<string, number>) => {
    const top = best(m)
    if (!top || top.value <= 0) return
    const tiedInP = [...m].some(([d, v]) => v === top.value && inP(d))
    out.push({ id, label, emoji, unit, value: top.value, day: top.day, isNew: tiedInP })
  }
  const graded = gradedAnswers(input.answered)
  push('questions-day', 'Most questions in a day', '✍️', 'questions', count(graded, (q) => dayOf(q.answered_at)))
  push('right-day', 'Most right answers in a day', '✅', 'right', count(graded.filter((q) => q.is_correct), (q) => dayOf(q.answered_at)))
  push('cards-day', 'Most flashcards in a day', '🃏', 'cards', count(input.reviews, (r) => dayOf(r.review)))
  push('minutes-day', 'Most study time in a day', '⏱️', 'min', count(input.sessions, (s) => dayOf(s.started_at), (s) => Math.max(0, s.actual_minutes)))
  // Longest single session.
  const longest = [...input.sessions].sort((a, b) => b.actual_minutes - a.actual_minutes || a.started_at.localeCompare(b.started_at))[0]
  if (longest && longest.actual_minutes > 0) {
    out.push({ id: 'session', label: 'Longest study session', emoji: '🧘', unit: 'min', value: longest.actual_minutes, day: dayOf(longest.started_at), isNew: input.sessions.some((s) => s.actual_minutes === longest.actual_minutes && inP(s.started_at)) })
  }
  // Longest run of right answers.
  let run = 0
  let bestRun = { value: 0, day: '' }
  for (const q of graded) {
    run = q.is_correct ? run + 1 : 0
    if (run > bestRun.value) bestRun = { value: run, day: dayOf(q.answered_at) }
  }
  if (bestRun.value > 0) out.push({ id: 'run', label: 'Right answers in a row', emoji: '🎯', unit: 'in a row', value: bestRun.value, day: bestRun.day, isNew: inP(bestRun.day) })
  // Longest streak of active days.
  const runs = streakRuns([...activityByDay(input)].filter(([, n]) => n > 0).map(([d]) => d))
  const top = [...runs].sort((a, b) => b.length - a.length || a.end.localeCompare(b.end))[0]
  if (top) out.push({ id: 'streak', label: 'Longest study streak', emoji: '🔥', unit: top.length === 1 ? 'day' : 'days', value: top.length, day: top.end, isNew: inP(top.end) })
  return out
}

export function wrapped(input: WrappedInput, period: Period): Wrapped {
  const previous = periodFor(period.kind, addDaysKey(period.start, -1), 0)
  const inP = within(period)
  const t = totals(input, period)
  const before = totals(input, previous)
  const sections = bySection(input, period, previous)
  const improved = sections.filter((s) => s.change != null && s.change > 0).sort((a, b) => b.change! - a.change!)[0] ?? null

  const graded = gradedAnswers(input.answered).filter((q) => inP(q.answered_at))
  // Nemesis: the content area with the most misses this period.
  const area = new Map<string, { misses: number; n: number }>()
  for (const q of graded) {
    for (const c of new Set(q.category_codes)) {
      const a = area.get(c) ?? { misses: 0, n: 0 }
      a.n++
      if (!q.is_correct) a.misses++
      area.set(c, a)
    }
  }
  const nem = [...area].filter(([, a]) => a.misses >= MIN_NEMESIS).sort((x, y) => y[1].misses - x[1].misses || x[1].n - x[1].misses - (y[1].n - y[1].misses))[0]
  const nemesis = nem ? { code: nem[0], title: categoryTitle(nem[0]), misses: nem[1].misses, n: nem[1].n, accuracy: (nem[1].n - nem[1].misses) / nem[1].n } : null

  // Comeback: right this period on questions you'd missed before.
  const back = comebacks(input.answered).filter((q) => inP(q.answered_at))
  const backBy = new Map<string, number>()
  for (const q of back) for (const c of new Set(q.category_codes)) backBy.set(c, (backBy.get(c) ?? 0) + 1)
  const backTop = [...backBy].sort((a, b) => b[1] - a[1])[0]
  const comeback = back.length ? { count: back.length, topCode: backTop?.[0] ?? null, topCount: backTop?.[1] ?? 0 } : null

  // Most productive time of day: where most questions were answered (study minutes as tie-break).
  const slotQ = new Map<string, typeof graded>()
  const slotMin = new Map<string, number>()
  for (const q of graded) {
    const s = slotOf(new Date(q.answered_at).getHours()).id
    slotQ.set(s, [...(slotQ.get(s) ?? []), q])
  }
  for (const s of input.sessions.filter((x) => inP(x.started_at))) {
    const id = slotOf(new Date(s.started_at).getHours()).id
    slotMin.set(id, (slotMin.get(id) ?? 0) + Math.max(0, s.actual_minutes))
  }
  const slotRank = TIME_SLOTS.map((s) => ({ slot: s as TimeSlot, questions: slotQ.get(s.id)?.length ?? 0, minutes: slotMin.get(s.id) ?? 0 })).sort((a, b) => b.questions - a.questions || b.minutes - a.minutes)[0]
  const productive = slotRank.questions + slotRank.minutes > 0 ? { ...slotRank, accuracy: proportionOf(slotQ.get(slotRank.slot.id) ?? [], (q) => q.is_correct === true) } : null

  const dayStats = period.days.map((day) => ({
    day,
    questions: graded.filter((q) => dayOf(q.answered_at) === day).length,
    cards: input.reviews.filter((r) => dayOf(r.review) === day).length,
    minutes: input.sessions.filter((s) => dayOf(s.started_at) === day).reduce((n, s) => n + Math.max(0, s.actual_minutes), 0),
  }))
  const topDay = [...dayStats].sort((a, b) => b.questions + b.cards - (a.questions + a.cards) || b.minutes - a.minutes)[0]
  const bestDay = topDay && topDay.questions + topDay.cards + topDay.minutes > 0 ? topDay : null

  // What tripped you up: traps you named, mistake types you logged, look-alike pairs your notes mention.
  const traps = trapCounts(input.training.filter((e) => inP(e.created_at))).slice(0, 3).map((c) => ({ label: trapInfo(c.trap).label, emoji: trapInfo(c.trap).emoji, count: c.count }))
  const mP = input.mistakes.filter((m) => inP(m.created_at))
  const typeCount = new Map<string, number>()
  for (const m of mP) if (m.mistake_type !== 'lucky_guess') typeCount.set(m.mistake_type, (typeCount.get(m.mistake_type) ?? 0) + 1)
  const types = [...typeCount].sort((a, b) => b[1] - a[1]).slice(0, 3).map(([id, count]) => ({ label: MISTAKE_TYPES.find((x) => x.id === id)?.name ?? id, count }))
  const pairs = suggestPairs(missTexts(mP, input.attempts.filter((a) => inP(a.attempted_at)), input.topics)).slice(0, 3).map((s) => ({ title: s.pair.title, id: s.pair.id, hits: s.hits }))

  const mastered = { mistakes: masteredDays(input.mistakes).filter(inP).length, cards: maturedDays(input.reviews).filter(inP).length }

  const act = activityByDay(input)
  const perDay = period.days.map((day) => ({ day, count: act.get(day) ?? 0 }))
  const longestRun = Math.max(0, ...streakRuns(perDay.filter((d) => d.count > 0).map((d) => d.day)).map((r) => r.length))

  // Retention: flashcards already in review (passed = not "Again"), and redo answers on questions seen before.
  const cardPass = (p: Period) => {
    const list = input.reviews.filter((r) => r.state === 2 && within(p)(r.review))
    return proportionOf(list, (r) => r.rating > 1)
  }
  const redo = (p: Period) => {
    const seen = new Set<string>()
    const list: boolean[] = []
    for (const q of gradedAnswers(input.answered)) {
      const k = questionKey(q)
      if (seen.has(k) && within(p)(q.answered_at)) list.push(q.is_correct === true)
      seen.add(k)
    }
    return proportion(list.filter(Boolean).length, list.length)
  }

  const minutesBy = new Map<string, number>()
  for (const s of input.sessions.filter((x) => inP(x.started_at))) minutesBy.set(s.activity_type, (minutesBy.get(s.activity_type) ?? 0) + Math.max(0, s.actual_minutes))
  const used = [...minutesBy].filter(([, m]) => m > 0).sort((a, b) => b[1] - a[1]).slice(0, 4).map(([id, minutes]) => ({ label: ACTIVITY_TYPES.find((a) => a.id === id)?.name ?? id, minutes }))
  const better = (input.methods ?? [])
    .map((r) => {
      const good = r.cells.filter((c) => cellVerdict(c) === 'better').sort((a, b) => b.vsUsual.mean! - a.vsUsual.mean!)[0]
      return good ? { name: r.name, emoji: r.emoji, points: Math.round(good.vsUsual.mean! * 100), n: good.accuracy.n } : null
    })
    .filter((x): x is NonNullable<typeof x> => x != null)
    .sort((a, b) => b.points - a.points)

  const empty = t.questions + t.cards + t.minutes + t.tasks + t.exams + t.checkIns === 0

  return {
    period,
    previous,
    totals: t,
    before,
    sections,
    mostImproved: improved,
    nemesis,
    comeback,
    productive,
    bestDay,
    confused: { traps, types, pairs },
    mastered,
    records: records(input, period),
    consistency: { perDay, activeDays: t.activeDays, longestRun },
    retention: { cardsNow: cardPass(period), cardsBefore: cardPass(previous), redoNow: redo(period), redoBefore: redo(previous) },
    achievements: earnedBetween(badges(input), period.start, period.end),
    methods: { used, better },
    empty,
  }
}

function addDaysKey(key: string, n: number) {
  return toDateKey(addDays(parseDateKey(key), n))
}

export const sectionInfo = (s: SectionId) => SECTION_INFO[s]

/** "+12" / "−5" / "±0" for a change in points. */
export function signed(n: number): string {
  n = Math.round(n * 10) / 10 // 5.1 − 4.3 is 0.7999999999999998 to a computer.
  return n > 0 ? `+${n}` : n < 0 ? `−${Math.abs(n)}` : '±0'
}

/** Plain-text summary, used for sharing and the downloadable text. */
export function summaryLines(w: Wrapped): string[] {
  const t = w.totals
  const lines = [`MCAT Wrapped · ${w.period.label}`, '']
  lines.push(`Questions: ${t.questions} (${t.accuracy.rate == null ? 'no answers' : `${Math.round(t.accuracy.rate * 100)}% right`})`)
  lines.push(`Flashcards reviewed: ${t.cards}`)
  lines.push(`Study time logged: ${Math.round(t.minutes / 6) / 10} h`)
  lines.push(`Active days: ${t.activeDays} of ${w.period.days.length}`)
  if (w.mostImproved) lines.push(`Most improved: ${SECTION_INFO[w.mostImproved.section].short} (${signed(w.mostImproved.change!)} points, ${w.mostImproved.before.n} → ${w.mostImproved.now.n} answers)`)
  if (w.nemesis) lines.push(`Academic nemesis: ${w.nemesis.code} ${w.nemesis.title} (${w.nemesis.misses} misses of ${w.nemesis.n})`)
  if (w.comeback) lines.push(`Comebacks: ${w.comeback.count} questions right that you had missed before`)
  if (w.productive) lines.push(`Most productive: ${w.productive.slot.label} (${w.productive.slot.range})`)
  if (w.mastered.mistakes + w.mastered.cards) lines.push(`Mastered: ${w.mastered.mistakes} mistakes, ${w.mastered.cards} cards to a 21-day interval`)
  const recs = w.records.filter((r) => r.isNew)
  if (recs.length) lines.push(`Personal records: ${recs.map((r) => `${r.label} ${r.value} ${r.unit}`).join('; ')}`)
  if (w.achievements.length) lines.push(`Badges: ${w.achievements.map((b) => `${b.emoji} ${b.name}`).join(', ')}`)
  lines.push('', 'Every number comes from activity recorded in MCAT OS.')
  return lines
}
