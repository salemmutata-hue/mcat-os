import type { PracticeQuestion } from '@/data/types'
import { compare, meanOf, proportionOf, type MeanStat, type Proportion, type Verdict } from '@/lib/stats'

/**
 * Mental endurance: how your answers change as a sitting goes on.
 *
 * A "sitting" is a run of answers with no gap longer than SITTING_GAP_MIN.
 * Tutor-mode answers are placed by when you answered them. Timed tests save
 * every answer at the end, so their answers are laid out in question order
 * using the time you spent on each one. Nothing here is estimated beyond that:
 * every figure carries its count, and trends wait for enough sittings.
 */

export type EnduranceAnswer = Pick<
  PracticeQuestion,
  'id' | 'set_id' | 'position' | 'question_type' | 'passage' | 'category_codes' | 'is_correct' | 'confidence' | 'time_seconds' | 'answered_at'
>

/** A new sitting starts after a gap this long (minutes). */
export const SITTING_GAP_MIN = 45
/** A gap of at least this many minutes inside a sitting counts as a break. */
export const BREAK_MIN = 5
/** Sittings shorter than this are left out of endurance trends. */
export const MIN_SITTING = 10
/** Trends are shown once this many sittings of MIN_SITTING+ answers exist. */
export const MIN_SITTINGS = 3
/** A bucket needs this many answers before its figure is shown. */
export const MIN_BUCKET = 10
/** Answers this fast (seconds) count as rushed. */
export const RUSHED_SECONDS = 25

export interface Item {
  q: EnduranceAnswer
  /** Epoch ms when you started this question, and when you finished it. */
  start: number
  end: number
  /** Position within the sitting (0-based). */
  index: number
  /** Minutes from the start of the sitting. */
  elapsedMin: number
  /** True for the first answer after a break. */
  afterBreak: boolean
  /** Whether it came from a timed test (laid out by question order). */
  timed: boolean
}

export interface Sitting {
  start: number
  end: number
  items: Item[]
  breaks: number
}

const ms = (iso: string) => new Date(iso).getTime()

/**
 * Timed tests save every answer in one go, so all of a set's answers carry
 * (nearly) the same time. A set counts as timed when 3+ answers were saved
 * within two minutes of each other but you spent clearly longer than that on them.
 */
export function timedSetIds(list: EnduranceAnswer[]): Set<string> {
  const bySet = groupBy(list.filter((q) => q.answered_at), (q) => q.set_id)
  const out = new Set<string>()
  for (const [id, qs] of bySet) {
    if (qs.length < 3) continue
    const times = qs.map((q) => ms(q.answered_at!))
    const span = (Math.max(...times) - Math.min(...times)) / 1000
    const spent = qs.reduce((s, q) => s + (q.time_seconds ?? 0), 0)
    if (span <= 120 && spent > span + 60) out.add(id)
  }
  return out
}

/** Every answer placed on a clock: when you started and finished it. */
export function timeline(list: EnduranceAnswer[]): Omit<Item, 'index' | 'elapsedMin' | 'afterBreak'>[] {
  const answered = list.filter((q) => q.answered_at && q.is_correct != null)
  const timed = timedSetIds(answered)
  const out: Omit<Item, 'index' | 'elapsedMin' | 'afterBreak'>[] = []
  for (const [setId, qs] of groupBy(answered, (q) => q.set_id)) {
    if (timed.has(setId)) {
      const ordered = [...qs].sort((a, b) => a.position - b.position)
      const savedAt = Math.min(...ordered.map((q) => ms(q.answered_at!)))
      let cursor = savedAt - ordered.reduce((s, q) => s + (q.time_seconds ?? 0), 0) * 1000
      for (const q of ordered) {
        const end = cursor + (q.time_seconds ?? 0) * 1000
        out.push({ q, start: cursor, end, timed: true })
        cursor = end
      }
    } else {
      for (const q of qs) {
        const end = ms(q.answered_at!)
        out.push({ q, start: end - (q.time_seconds ?? 0) * 1000, end, timed: false })
      }
    }
  }
  return out.sort((a, b) => a.start - b.start || a.q.position - b.q.position)
}

/** Splits your answers into sittings and marks breaks inside them. Oldest first. */
export function sittings(list: EnduranceAnswer[]): Sitting[] {
  const placed = timeline(list)
  const out: Sitting[] = []
  let cur: Sitting | null = null
  for (const p of placed) {
    const gapMin = cur ? (p.start - cur.end) / 60000 : Infinity
    if (!cur || gapMin > SITTING_GAP_MIN) {
      cur = { start: p.start, end: p.end, items: [], breaks: 0 }
      out.push(cur)
    }
    const afterBreak = cur.items.length > 0 && gapMin >= BREAK_MIN
    if (afterBreak) cur.breaks++
    cur.items.push({ ...p, index: cur.items.length, elapsedMin: (p.start - cur.start) / 60000, afterBreak })
    cur.end = Math.max(cur.end, p.end)
  }
  return out
}

export const isRight = (i: Item) => i.q.is_correct === true
export const isGuess = (i: Item) => i.q.confidence === 'guessed'
export const isRushed = (i: Item) => i.q.time_seconds != null && i.q.time_seconds < RUSHED_SECONDS
const timedSecs = (items: Item[]) => items.map((i) => i.q.time_seconds).filter((s): s is number => s != null && s > 0)

export interface Bucket {
  key: string
  label: string
  accuracy: Proportion
  seconds: MeanStat
  /** Share of rated answers you marked as a guess. */
  guessed: Proportion
  /** Share of timed answers under RUSHED_SECONDS. */
  rushed: Proportion
}

function bucket(key: string, label: string, items: Item[]): Bucket {
  const rated = items.filter((i) => i.q.confidence != null)
  const timed = items.filter((i) => i.q.time_seconds != null)
  return {
    key,
    label,
    accuracy: proportionOf(items, isRight),
    seconds: meanOf(timedSecs(items)),
    guessed: proportionOf(rated, isGuess),
    rushed: proportionOf(timed, isRushed),
  }
}

export interface Comparison {
  a: Bucket
  b: Bucket
  /** How b's accuracy compares with a's. */
  verdict: Verdict
}

function comparison(a: Bucket, b: Bucket): Comparison {
  return { a, b, verdict: compare(a.accuracy, b.accuracy, MIN_BUCKET) }
}

export interface Endurance {
  /** Every sitting, oldest first. */
  all: Sitting[]
  /** Sittings long enough to judge endurance (MIN_SITTING+ answers). */
  long: Sitting[]
  enough: boolean
  quarters: Bucket[]
  /** First 20 vs last 20 answers of sittings with 40+ answers. */
  firstLast: Comparison
  /** First vs last quarter of each long sitting. */
  beginEnd: Comparison
  /** By hour into the sitting. */
  byHour: Bucket[]
  /** By time of day. */
  byClock: Bucket[]
  /** Passage questions only, by quarter: seconds per passage question. */
  reading: Bucket[]
  /** 10 answers before vs 10 after each break. */
  breaks: Comparison & { count: number }
  /** 5 answers after a hard passage vs after a passage that went fine. */
  afterHard: Comparison & { hardPassages: number }
  /** Long sittings (20+) where the second half was 15+ points below the first. */
  declines: { judged: number; dropped: number }
  /** Earliest half-hour mark where accuracy clearly falls below the first half hour; null when none is clear. */
  dropOff: { minute: number; before: Bucket; after: Bucket } | null
}

/** Puts each answer of a sitting in its quarter (Q1–Q4). */
export function quarterOf(index: number, length: number): number {
  return Math.min(3, Math.floor((4 * index) / length))
}

const CLOCK = [
  { key: 'morning', label: 'Morning (5–12)', test: (h: number) => h >= 5 && h < 12 },
  { key: 'afternoon', label: 'Afternoon (12–5)', test: (h: number) => h >= 12 && h < 17 },
  { key: 'evening', label: 'Evening (5–9)', test: (h: number) => h >= 17 && h < 21 },
  { key: 'night', label: 'Night (9–5)', test: (h: number) => h >= 21 || h < 5 },
]

/** Consecutive answers that share one passage. */
function passageBlocks(items: Item[]): Item[][] {
  const blocks: Item[][] = []
  for (const i of items) {
    const last = blocks[blocks.length - 1]
    if (i.q.passage && last && last[0].q.passage === i.q.passage) last.push(i)
    else blocks.push([i])
  }
  return blocks.filter((b) => b.length >= 2 && b[0].q.passage)
}

export function endurance(list: EnduranceAnswer[]): Endurance {
  const all = sittings(list)
  const long = all.filter((s) => s.items.length >= MIN_SITTING)
  const longItems = long.flatMap((s) => s.items)
  const q = (n: number) => long.flatMap((s) => s.items.filter((i) => quarterOf(i.index, s.items.length) === n))

  const quarters = [0, 1, 2, 3].map((n) => bucket(`q${n + 1}`, `Q${n + 1}`, q(n)))
  const forty = long.filter((s) => s.items.length >= 40)
  const firstLast = comparison(
    bucket('first20', 'First 20', forty.flatMap((s) => s.items.slice(0, 20))),
    bucket('last20', 'Last 20', forty.flatMap((s) => s.items.slice(-20))),
  )
  const beginEnd = comparison(quarters[0], quarters[3])

  const hours = [0, 1, 2, 3].map((h) =>
    bucket(`h${h}`, h === 3 ? '3 h +' : `${h}–${h + 1} h`, longItems.filter((i) => Math.min(3, Math.floor(i.elapsedMin / 60)) === h)),
  )
  const byClock = CLOCK.map((c) => bucket(c.key, c.label, longItems.filter((i) => c.test(new Date(i.start).getHours()))))
  const reading = [0, 1, 2, 3].map((n) => bucket(`r${n + 1}`, `Q${n + 1}`, q(n).filter((i) => i.q.question_type === 'passage')))

  // Breaks: up to 10 answers on each side, within the same sitting.
  const before: Item[] = []
  const after: Item[] = []
  let breakCount = 0
  for (const s of long) {
    s.items.forEach((i, idx) => {
      if (!i.afterBreak) return
      breakCount++
      before.push(...s.items.slice(Math.max(0, idx - 10), idx))
      after.push(...s.items.slice(idx, idx + 10))
    })
  }

  // After a hard passage (half or more missed) vs after one that went fine.
  const afterHardItems: Item[] = []
  const afterFineItems: Item[] = []
  let hardPassages = 0
  for (const s of all) {
    for (const b of passageBlocks(s.items)) {
      const rate = b.filter(isRight).length / b.length
      const nextIdx = b[b.length - 1].index + 1
      const next = s.items.slice(nextIdx, nextIdx + 5)
      if (rate <= 0.5) {
        hardPassages++
        afterHardItems.push(...next)
      } else afterFineItems.push(...next)
    }
  }

  // Declining concentration: second half 15+ points below the first.
  const twenty = long.filter((s) => s.items.length >= 20)
  const dropped = twenty.filter((s) => {
    const half = Math.floor(s.items.length / 2)
    const a = s.items.slice(0, half).filter(isRight).length / half
    const b = s.items.slice(half).filter(isRight).length / (s.items.length - half)
    return a - b >= 0.15
  }).length

  // Drop-off: first half-hour bin that is clearly below the opening half hour.
  let dropOff: Endurance['dropOff'] = null
  const bin = (k: number) => longItems.filter((i) => Math.floor(i.elapsedMin / 30) === k)
  const opening = bucket('m0', '0–30 min', bin(0))
  const maxBin = Math.max(0, ...longItems.map((i) => Math.floor(i.elapsedMin / 30)))
  for (let k = 1; k <= Math.min(maxBin, 16); k++) {
    const b = bucket(`m${k}`, `${k * 30}–${k * 30 + 30} min`, bin(k))
    if (compare(opening.accuracy, b.accuracy, MIN_BUCKET) === 'lower') {
      dropOff = { minute: k * 30, before: opening, after: b }
      break
    }
  }

  return {
    all,
    long,
    enough: long.length >= MIN_SITTINGS,
    quarters,
    firstLast,
    beginEnd,
    byHour: hours,
    byClock,
    reading,
    breaks: { ...comparison(bucket('before', 'Before a break', before), bucket('after', 'After a break', after)), count: breakCount },
    afterHard: { ...comparison(bucket('fine', 'After a passage that went fine', afterFineItems), bucket('hard', 'After a hard passage', afterHardItems)), hardPassages },
    declines: { judged: twenty.length, dropped },
    dropOff,
  }
}

/** Plain-language read of a comparison. */
export function verdictText(c: Comparison, better: string, worse: string): string {
  if (c.verdict === 'too_few') return `Needs ${MIN_BUCKET}+ answers on each side.`
  if (c.verdict === 'higher') return better
  if (c.verdict === 'lower') return worse
  return 'No clear difference yet: the gap is within what chance alone could give.'
}

/** Accuracy point change b − a, or null. */
export function pointChange(c: Comparison): number | null {
  if (c.a.accuracy.rate == null || c.b.accuracy.rate == null) return null
  return Math.round((c.b.accuracy.rate - c.a.accuracy.rate) * 100)
}

function groupBy<T>(list: T[], key: (x: T) => string): Map<string, T[]> {
  const m = new Map<string, T[]>()
  for (const x of list) m.set(key(x), [...(m.get(key(x)) ?? []), x])
  return m
}

