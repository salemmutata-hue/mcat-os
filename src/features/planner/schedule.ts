import { PREREQS as PREREQ_LIST, prereqsOf } from '@/features/knowledge-map/map'
import type { SubjectId } from '@/data/catalog'
import { CONTENT_CATEGORIES, categoryTitle, sectionOfCategory, type SectionId } from '@/data/curriculum'
import type { Resource, ResourceSection, StudyTask, Topic } from '@/data/types'
import type { PlanTask } from '@/features/analytics/plan'
import { isQuestionFile } from '@/features/practice-sets/generate'
import { guessPublisher, publisherName, type PublisherId } from '@/features/resources/publisher'
import { addDays, parseDateKey, toDateKey } from '@/lib/dates'
import { estimateMinutes, MAP_ENTRIES, statusOf, type MapEntry } from '@/features/content-map/contentMap'

/** Marks tasks made by the schedule builder, so a second schedule can warn about overlap. */
export const SCHEDULE_NOTE = 'From your content review schedule.'

export const CARS_MINUTES = 30
export const CARDS_MINUTES = 20
export const PRACTICE_MINUTES = 25
export const NO_READING_MINUTES = 45
export const RECAP_MINUTES = 15
/** Smallest piece of reading worth scheduling on its own. */
const MIN_CHUNK_MINUTES = 15

export interface ScheduleOptions {
  /** First day, YYYY-MM-DD. */
  start: string
  /** How many calendar days the schedule should fit in. */
  days: number
  /** Weekdays with no study (0 = Sunday … 6 = Saturday). */
  restDays: number[]
  /** Study time on each study day. */
  minutesPerDay: number
  /** Study minutes per weekday, Sunday first (0 = rest). When set, it replaces `minutesPerDay` and `restDays`. */
  weekMinutes?: number[]
  /** Dates (YYYY-MM-DD) with no study at all. */
  daysOff?: string[]
  /** Reading pace. */
  pagesPerHour: number
  /** AAMC content categories to cover (CARS is handled by `cars`). */
  codes: string[]
  /** mixed = rotate Bio/Biochem, Chem/Phys and Psych/Soc; section = one section at a time. */
  /** roadmap = groundwork first (Knowledge Map prerequisites), sections mixed. */
  order: 'roadmap' | 'mixed' | 'section'
  /** Preferred books; 'any' = the book with the most pages on each area. */
  publisher: PublisherId | 'other' | 'any'
  /** A daily CARS block. */
  cars: boolean
  /** A daily flashcards block. */
  flashcards: boolean
  /** Updating a plan: what earlier schedules already got done (skipped here). */
  progress?: Progress
  /** Minutes already taken on a date by your own tasks (not from a schedule). */
  busy?: Record<string, number>
  /**
   * Break each area into its AAMC Content Map subtopics: one task per
   * subtopic (in outline order, inside the Knowledge Map area order), with
   * the area's reading listed on its first subtopic. Subtopics already at
   * Practicing or Ready to Review on the map are skipped.
   */
  breakdown?: boolean
}

/** Done work from earlier schedules: pages read per book title, and areas whose practice set is done. */
export interface Progress {
  pagesRead: Map<string, Set<number>>
  practiced: Set<string>
}

const READ_NOTE = /^(.*) pp\. (\d+)–(\d+)/
const PRACTICE_TITLE = /^10 practice questions on (\S+)$/

/** What finished schedule tasks covered, so an updated plan doesn't repeat it. */
export function progressFrom(tasks: Pick<StudyTask, 'title' | 'notes' | 'status' | 'resource_note'>[]): Progress {
  const pagesRead = new Map<string, Set<number>>()
  const practiced = new Set<string>()
  for (const t of tasks) {
    if (t.status !== 'done' || !t.notes?.includes(SCHEDULE_NOTE)) continue
    const pr = PRACTICE_TITLE.exec(t.title)
    if (pr) practiced.add(pr[1])
    const m = t.title.startsWith('Read ') && t.resource_note ? READ_NOTE.exec(t.resource_note) : null
    if (!m) continue
    const set = pagesRead.get(m[1]) ?? new Set<number>()
    for (let p = Number(m[2]); p <= Number(m[3]) && p - Number(m[2]) < 2000; p++) set.add(p)
    pagesRead.set(m[1], set)
  }
  return { pagesRead, practiced }
}

/** The parts of a reading not read yet, as page runs. */
function unread(r: Reading, read: Set<number> | undefined): Reading[] {
  if (!read?.size) return [r]
  const out: Reading[] = []
  let from: number | null = null
  for (let p = r.start; p <= r.end + 1; p++) {
    const open = p <= r.end && !read.has(p)
    if (open && from == null) from = p
    if (!open && from != null) {
      out.push({ ...r, start: from, end: p - 1 })
      from = null
    }
  }
  return out
}

/** An area code from a schedule task's title ("Read 1A: …", "10 practice questions on 1A"). */
export function areaOfTask(title: string): string | null {
  const m = /^(?:Read|Recap|Learn) (\d[A-Z]):/.exec(title) ?? PRACTICE_TITLE.exec(title)
  return m ? m[1] : null
}

export type BookResource = Pick<Resource, 'id' | 'title' | 'kind' | 'folder_path' | 'subject'>
type TopicRef = Pick<Topic, 'id' | 'subject' | 'category_codes' | 'learned_at'> & Partial<Pick<Topic, 'outline_code' | 'study_status'>>

export interface Schedule {
  tasks: PlanTask[]
  /** Study days actually used, in order. */
  usedDays: string[]
  /** Last day of the window the user asked for. */
  windowEnd: string
  /** Study days needed after `windowEnd` (0 = it fits). */
  overflowDays: number
  /** Areas with no tagged reading in the library. */
  noReading: string[]
  /** Areas read from another publisher's book because the preferred one has nothing tagged. */
  fallback: string[]
  /** Minutes of content work (reading + practice) and of daily blocks. */
  contentMinutes: number
  /** Minutes left for content work on the longest study day; under 15 means every day is too short. */
  dailyContentMinutes: number
  /** Days in the window skipped because the daily blocks leave under 15 minutes for content. */
  shortDays: number
}

/** Teaching books (not question files) that have tagged sections, grouped by publisher. */
export function publishersInLibrary(sections: ResourceSection[], resources: BookResource[]): { id: PublisherId | 'other'; name: string; areas: number }[] {
  const byId = new Map(resources.map((r) => [r.id, r]))
  const areas = new Map<PublisherId | 'other', Set<string>>()
  for (const s of sections) {
    const r = byId.get(s.resource_id)
    if (!r || isQuestionFile(r)) continue
    const p = guessPublisher(r) ?? 'other'
    const set = areas.get(p) ?? new Set<string>()
    for (const c of s.category_codes) if (!c.startsWith('CARS')) set.add(c)
    areas.set(p, set)
  }
  return [...areas.entries()]
    .map(([id, set]) => ({ id, name: id === 'other' ? 'Other books' : publisherName(id), areas: set.size }))
    .sort((a, b) => b.areas - a.areas || a.name.localeCompare(b.name))
}

/** Areas you have checked off: every topic tagged with the code is learned (and there is at least one). */
export function learnedCodes(topics: TopicRef[]): Set<string> {
  const out = new Set<string>()
  for (const c of CONTENT_CATEGORIES) {
    const ts = topics.filter((t) => t.category_codes.includes(c.code))
    if (ts.length && ts.every((t) => t.learned_at)) out.add(c.code)
  }
  return out
}

const SECTION_ORDER: SectionId[] = ['bb', 'cp', 'ps']

/**
 * One road map across every section: an area comes only after every area it
 * builds on (in any section), so the order never sends you back and forth.
 * Among the areas that are ready, it takes turns between sections and prefers
 * the one that opens up the most later areas (then AAMC order).
 */
export function roadmapOrder(wanted: string[]): string[] {
  const left = [...wanted]
  const out: string[] = []
  // How many later areas depend on an area, directly or through others.
  const below = new Map<string, number>()
  const count = (c: string, seen = new Set<string>()): Set<string> => {
    for (const k of Object.keys(PREREQ_LIST)) if (prereqsOf(k).includes(c) && !seen.has(k)) { seen.add(k); count(k, seen) }
    return seen
  }
  for (const c of wanted) below.set(c, count(c).size)
  let turn = 0
  while (left.length) {
    const ready = left.filter((c) => prereqsOf(c).every((p) => !left.includes(p)))
    // A cycle can't happen with the built-in list; fall back to AAMC order if it ever does.
    const pool = ready.length ? ready : left
    const rank = (a: string, b: string) => (below.get(b) ?? 0) - (below.get(a) ?? 0) || wanted.indexOf(a) - wanted.indexOf(b)
    let pick: string | undefined
    for (let k = 0; k < SECTION_ORDER.length && !pick; k++) {
      pick = pool.filter((c) => sectionOfCategory(c) === SECTION_ORDER[(turn + k) % SECTION_ORDER.length]).sort(rank)[0]
    }
    pick ??= [...pool].sort(rank)[0]
    turn = (SECTION_ORDER.indexOf(sectionOfCategory(pick) as SectionId) + 1) % SECTION_ORDER.length
    out.push(pick)
    left.splice(left.indexOf(pick), 1)
  }
  return out
}

/**
 * The areas in study order. roadmap: an area comes only after every area it
 * builds on (Knowledge Map), in any section, rotating between sections.
 * Prerequisites you didn't pick (e.g. already learned) count as done.
 * section: AAMC order, one section after another. mixed: AAMC order,
 * rotating between sections.
 */
export function orderAreas(codes: string[], order: ScheduleOptions['order']): string[] {
  const wanted = CONTENT_CATEGORIES.map((c) => c.code).filter((c) => codes.includes(c))
  const lists = SECTION_ORDER.map((s) => wanted.filter((c) => sectionOfCategory(c) === s))
  if (order === 'section') return lists.flat()
  if (order === 'roadmap') return roadmapOrder(wanted)
  const out: string[] = []
  for (let i = 0; out.length < wanted.length; i++) for (const l of lists) if (l[i]) out.push(l[i])
  return out
}

interface Reading {
  book: BookResource
  start: number
  end: number
  heading: string | null
}

/**
 * What to read for one area: the tagged sections of one book (the preferred
 * publisher's book with the most pages on it, else any book), in page order,
 * skipping page ranges already used for an earlier area.
 */
export function readingForArea(code: string, sections: ResourceSection[], books: Map<string, BookResource>, publisher: ScheduleOptions['publisher'], used: Set<string>): { reading: Reading[]; earlier: Reading[]; fallback: boolean } {
  const tagged = sections.filter((s) => s.category_codes.includes(code) && books.has(s.resource_id))
  const pagesBy = new Map<string, number>()
  for (const s of tagged) pagesBy.set(s.resource_id, (pagesBy.get(s.resource_id) ?? 0) + s.end_page - s.start_page + 1)
  const ranked = [...pagesBy.entries()].sort((a, b) => b[1] - a[1] || books.get(a[0])!.title.localeCompare(books.get(b[0])!.title)).map(([id]) => id)
  const preferred = publisher === 'any' ? ranked : ranked.filter((id) => (guessPublisher(books.get(id)!) ?? 'other') === publisher)
  const bookId = preferred[0] ?? ranked[0]
  if (!bookId) return { reading: [], earlier: [], fallback: false }
  const book = books.get(bookId)!
  const reading: Reading[] = []
  const earlier: Reading[] = []
  const seen = new Set<string>()
  for (const s of tagged.filter((t) => t.resource_id === bookId).sort((a, b) => a.start_page - b.start_page)) {
    const key = `${bookId}:${s.start_page}-${s.end_page}`
    if (seen.has(key)) continue
    seen.add(key)
    const r = { book, start: s.start_page, end: s.end_page, heading: s.heading }
    if (used.has(key)) earlier.push(r)
    else reading.push(r)
    used.add(key)
  }
  return { reading, earlier, fallback: publisher !== 'any' && preferred.length === 0 }
}

const short = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s)
const roundUp5 = (n: number) => Math.max(5, Math.ceil(n / 5) * 5)

const SECTION_SUBJECT: Record<SectionId, SubjectId> = { bb: 'biology', cp: 'gen_chem', ps: 'psychology', cars: 'cars' }

/** Study minutes planned on a date (0 = rest day or day off). */
export function minutesOn(opts: Pick<ScheduleOptions, 'minutesPerDay' | 'restDays' | 'weekMinutes' | 'daysOff'>, key: string): number {
  if (opts.daysOff?.includes(key)) return 0
  const dow = parseDateKey(key).getDay()
  if (opts.weekMinutes?.length === 7) return Math.max(opts.weekMinutes[dow] ?? 0, 0)
  return opts.restDays.includes(dow) ? 0 : opts.minutesPerDay
}

/** Study days from `start` with their minutes for content, skipping days too short for any (at most a year). */
function* studyDates(start: string, budget: (key: string) => number) {
  const d0 = parseDateKey(start)
  for (let i = 0; i < 366; i++) {
    const key = toDateKey(addDays(d0, i))
    const b = budget(key)
    if (b >= MIN_CHUNK_MINUTES) yield { key, budget: b }
  }
}

interface Unit {
  code: string
  kind: 'read' | 'practice' | 'teach' | 'recap' | 'sub'
  minutes: number
  reading?: Reading
  earlier?: Reading[]
  sub?: MapEntry
  /** For subtopic units: the area's reading, on its first subtopic only (or a pointer to it). */
  note?: string
}

/** Task title for a Content Map subtopic in a schedule (the planner links it back to the map by its code). */
export const subtopicTitle = (e: Pick<MapEntry, 'code' | 'name'>) => `Learn ${e.code}: ${short(e.name, 120)}`
const SUB_TITLE = /^Learn (\d{1,2}[A-E]\.\d{1,2}): /
/** The outline code in a schedule task title, e.g. "1A.4". */
export const subtopicOfTask = (title: string) => SUB_TITLE.exec(title)?.[1] ?? null

/**
 * A content review schedule: each AAMC area gets its reading (real page
 * ranges from your tagged books, split to fit the day) followed by a short
 * practice set, packed into study days in order. Optional daily CARS and
 * flashcard blocks. Nothing here is saved; the page adds the tasks after a
 * preview.
 */
export function buildSchedule(opts: ScheduleOptions, sections: ResourceSection[], resources: BookResource[], topics: TopicRef[]): Schedule {
  const windowEnd = toDateKey(addDays(parseDateKey(opts.start), Math.max(opts.days, 1) - 1))
  const fixed = (opts.cars ? CARS_MINUTES : 0) + (opts.flashcards ? CARDS_MINUTES : 0)
  const budget = (key: string) => minutesOn(opts, key) - fixed - (opts.busy?.[key] ?? 0)
  // The usual week decides the longest and shortest study day; days off only remove days.
  const usual = { ...opts, daysOff: undefined }
  const weekBudgets = Array.from({ length: 7 }, (_, i) => minutesOn(usual, toDateKey(addDays(parseDateKey(opts.start), i))) - fixed)
  const daily = Math.max(...weekBudgets)
  let shortDays = 0
  for (let i = 0; i < Math.max(opts.days, 1); i++) {
    const key = toDateKey(addDays(parseDateKey(opts.start), i))
    const b = budget(key)
    if (minutesOn(opts, key) > 0 && b < MIN_CHUNK_MINUTES) shortDays++
  }
  const empty: Schedule = { tasks: [], usedDays: [], windowEnd, overflowDays: 0, noReading: [], fallback: [], contentMinutes: 0, dailyContentMinutes: daily, shortDays }
  const areas = orderAreas(opts.codes, opts.order)
  if (daily < MIN_CHUNK_MINUTES || areas.length === 0) return empty

  const books = new Map(resources.filter((r) => !isQuestionFile(r)).map((r) => [r.id, r]))
  const used = new Set<string>()
  const units: Unit[] = []
  const noReading: string[] = []
  const fallback: string[] = []
  const perPage = 60 / Math.max(opts.pagesPerHour, 1)
  const progress = opts.progress
  for (const code of areas) {
    const found = readingForArea(code, sections, books, opts.publisher, used)
    const { earlier, fallback: fb } = found
    // Updating a plan: drop pages an earlier schedule already had you read.
    const reading = progress ? found.reading.flatMap((r) => unread(r, progress.pagesRead.get(r.book.title))) : found.reading
    const allRead = found.reading.length > 0 && reading.length === 0
    if (allRead && progress?.practiced.has(code)) continue
    if (fb) fallback.push(code)
    if (opts.breakdown) {
      const subs = MAP_ENTRIES.filter((e) => e.category === code)
      const left = subs.filter((e) => !['practicing', 'review'].includes(statusOf(topics.find((t) => t.outline_code === e.code) as Topic | undefined)))
      if (left.length === 0 && progress?.practiced.has(code)) continue
      if (found.reading.length === 0 && earlier.length === 0) noReading.push(code)
      const readMinutes = found.reading.reduce((a, r) => a + (r.end - r.start + 1) * perPage, 0)
      const weight = Math.max(1, subs.reduce((a, e) => a + Math.max(1, e.items.length), 0))
      const pages = (list: Reading[]) => list.map((r) => `${r.book.title} pp. ${r.start}–${r.end}`).join('; ')
      const where = found.reading.length
        ? `Reading for ${code}: ${short(pages(found.reading), 400)}.`
        : earlier.length
          ? `Already read for an earlier area: ${short(pages(earlier), 300)}. Skim it again with ${code} in mind.`
          : `No chapter in your library is tagged ${code} yet. Use Teach me in a notebook, or add a book for it.`
      left.forEach((e, i) => {
        const share = readMinutes ? (readMinutes * Math.max(1, e.items.length)) / weight : estimateMinutes(e)
        const minutes = Math.min(Math.max(MIN_CHUNK_MINUTES, share), daily)
        units.push({ code, kind: 'sub', minutes, sub: e, note: i === 0 ? where : found.reading.length ? `Keep going in the ${code} reading.` : where })
      })
      if (!progress?.practiced.has(code)) units.push({ code, kind: 'practice', minutes: Math.min(PRACTICE_MINUTES, daily) })
      continue
    }
    if (allRead) {
      // Read already; only the practice set is left.
    } else if (reading.length === 0 && earlier.length > 0) {
      units.push({ code, kind: 'recap', minutes: Math.min(RECAP_MINUTES, daily), earlier })
    } else if (reading.length === 0) {
      noReading.push(code)
      units.push({ code, kind: 'teach', minutes: Math.min(NO_READING_MINUTES, daily) })
    }
    for (const r of reading) units.push({ code, kind: 'read', minutes: (r.end - r.start + 1) * perPage, reading: r })
    if (!progress?.practiced.has(code)) units.push({ code, kind: 'practice', minutes: Math.min(PRACTICE_MINUTES, daily) })
  }

  const topicFor = (code: string) => topics.find((t) => t.category_codes.includes(code))
  const base = (code: string) => {
    const t = topicFor(code)
    const sec = sectionOfCategory(code)
    return { topic: short(categoryTitle(code), 200), topic_id: t?.id ?? null, subject: t?.subject ?? (sec ? SECTION_SUBJECT[sec] : null), priority: 'medium' as const }
  }
  const area = (code: string) => `${code}: ${short(categoryTitle(code), 60)}`

  const tasks: PlanTask[] = []
  const usedDays: string[] = []
  const dates = studyDates(opts.start, budget)
  let day = ''
  let today = 0
  let left = 0
  const nextDay = () => {
    const n = dates.next()
    if (n.done) return false
    day = n.value.key
    today = n.value.budget
    left = today
    return true
  }
  let contentMinutes = 0
  let n = 0
  const queue = [...units]
  if (!nextDay()) return empty
  while (queue.length) {
    const u = queue[0]
    const need = Math.ceil(u.minutes)
    if (need > left) {
      // Split long reading to fill the rest of the day, if a worthwhile piece fits.
      if (u.kind === 'read' && u.reading && left >= MIN_CHUNK_MINUTES) {
        const pages = Math.floor(left / perPage)
        const r = u.reading
        if (pages >= 1 && pages < r.end - r.start + 1) {
          queue[0] = { ...u, minutes: (r.end - r.start + 1 - pages) * perPage, reading: { ...r, start: r.start + pages } }
          queue.unshift({ ...u, minutes: pages * perPage, reading: { ...r, end: r.start + pages - 1 } })
          continue
        }
      }
      if (left < today) {
        if (!nextDay()) break
        continue
      }
      // A practice set or lesson longer than this (short) day waits for a longer one.
      if (u.kind !== 'read' && need <= daily) {
        if (!nextDay()) break
        continue
      }
      // A single unit longer than a whole day (only possible for 1-page reading at a slow pace): give it the day.
    }
    queue.shift()
    if (usedDays.at(-1) !== day) usedDays.push(day)
    const minutes = roundUp5(Math.min(u.minutes, today))
    left -= Math.ceil(u.minutes)
    contentMinutes += minutes
    const key = `${u.code}:${u.kind}:${n++}`
    if (u.kind === 'sub') {
      const e = u.sub!
      const t = topics.find((x) => x.outline_code === e.code)
      tasks.push({
        key,
        task: {
          ...base(u.code),
          topic: short(e.name, 200),
          topic_id: t?.id ?? base(u.code).topic_id,
          title: subtopicTitle(e),
          task_type: 'content_review',
          scheduled_date: day,
          estimated_minutes: minutes,
          resource_note: short(u.note ?? '', 500),
          notes: `${SCHEDULE_NOTE} AAMC ${e.code} · ${e.name}. Open it on the Content Map and tick the points you cover.`,
        },
      })
    } else if (u.kind === 'read') {
      const r = u.reading!
      tasks.push({
        key,
        task: {
          ...base(u.code),
          title: `Read ${area(u.code)}`,
          task_type: 'content_review',
          scheduled_date: day,
          estimated_minutes: minutes,
          resource_note: `${r.book.title} pp. ${r.start}–${r.end}${r.heading ? ` (${short(r.heading, 80)})` : ''}`,
          notes: `${SCHEDULE_NOTE} Check off topics as learned in Subjects & Topics when you finish.`,
        },
      })
    } else if (u.kind === 'recap') {
      const pages = u.earlier!.map((r) => `${r.book.title} pp. ${r.start}–${r.end}`).join('; ')
      tasks.push({
        key,
        task: {
          ...base(u.code),
          title: `Recap ${area(u.code)}`,
          task_type: 'content_review',
          scheduled_date: day,
          estimated_minutes: minutes,
          resource_note: `Already read for an earlier area: ${short(pages, 300)}. Skim it again with ${u.code} in mind.`,
          notes: SCHEDULE_NOTE,
        },
      })
    } else if (u.kind === 'teach') {
      tasks.push({
        key,
        task: {
          ...base(u.code),
          title: `Learn ${area(u.code)}`,
          task_type: 'content_review',
          scheduled_date: day,
          estimated_minutes: minutes,
          resource_note: `No chapter in your library is tagged ${u.code} yet. Use Teach me in a notebook, or add a book for it.`,
          notes: SCHEDULE_NOTE,
        },
      })
    } else {
      tasks.push({
        key,
        task: {
          ...base(u.code),
          title: `10 practice questions on ${u.code}`,
          task_type: 'practice_questions',
          scheduled_date: day,
          estimated_minutes: minutes,
          resource_note: `Practice Sets → ${u.code}`,
          notes: `${SCHEDULE_NOTE} Rate your confidence on each answer.`,
        },
      })
    }
  }

  for (const d of usedDays) {
    if (opts.flashcards)
      tasks.push({ key: `cards:${d}`, task: { title: 'Flashcards: due reviews and new cards', task_type: 'flashcards', priority: 'medium', scheduled_date: d, estimated_minutes: CARDS_MINUTES, resource_note: 'Flashcards → Study all', notes: `${SCHEDULE_NOTE} Make cards from today's reading.` } })
    if (opts.cars)
      tasks.push({ key: `cars:${d}`, task: { title: '3 CARS passages', task_type: 'cars_passages', subject: 'cars', priority: 'medium', scheduled_date: d, estimated_minutes: CARS_MINUTES, notes: `${SCHEDULE_NOTE} After each passage, say why each wrong choice is wrong.` } })
  }

  // Stable sort: on each day, content in study order, then the daily blocks.
  tasks.sort((a, b) => a.task.scheduled_date.localeCompare(b.task.scheduled_date))
  return {
    tasks,
    usedDays,
    windowEnd,
    overflowDays: usedDays.filter((d) => d > windowEnd).length,
    noReading,
    fallback,
    contentMinutes,
    dailyContentMinutes: daily,
    shortDays,
  }
}

/** How applying a new plan changes the planner: existing unfinished schedule tasks are moved, not duplicated. */
export interface PlanUpdate {
  /** Existing tasks that get a new date or length. */
  moves: { id: string; scheduled_date: string; estimated_minutes: number | null }[]
  /** Existing tasks that stay exactly as they are. */
  unchanged: number
  /** New tasks to add. */
  adds: PlanTask['task'][]
  /** Unfinished tasks from the old schedule that the new plan no longer has. */
  removes: StudyTask[]
}

const identity = (t: { title: string; resource_note?: string | null }) => `${t.title}\u0000${t.resource_note ?? ''}`

/**
 * Turns a freshly built plan into changes to the unfinished schedule tasks
 * you already have: the same task (same title and reading) is moved to its
 * new day; what is new is added; old unfinished tasks the plan dropped are
 * removed. Finished tasks and your own tasks are never touched.
 */
export function planUpdate(existing: StudyTask[], next: PlanTask[]): PlanUpdate {
  const pool = new Map<string, StudyTask[]>()
  for (const t of [...existing].sort((a, b) => (a.scheduled_date ?? '').localeCompare(b.scheduled_date ?? ''))) {
    if (t.status === 'done' || t.status === 'skipped' || !t.notes?.includes(SCHEDULE_NOTE)) continue
    const k = identity(t)
    pool.set(k, [...(pool.get(k) ?? []), t])
  }
  const moves: PlanUpdate['moves'] = []
  const adds: PlanUpdate['adds'] = []
  let unchanged = 0
  for (const p of next) {
    const match = pool.get(identity(p.task))?.shift()
    if (!match) {
      adds.push(p.task)
      continue
    }
    const minutes = p.task.estimated_minutes ?? null
    if (match.scheduled_date === p.task.scheduled_date && match.estimated_minutes === minutes) unchanged++
    else moves.push({ id: match.id, scheduled_date: p.task.scheduled_date, estimated_minutes: minutes })
  }
  return { moves, unchanged, adds, removes: [...pool.values()].flat() }
}
