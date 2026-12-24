import { OUTLINE_TOPICS, type Discipline, type OutlineTopic } from '@/data/aamcOutline'
import { CONCEPT_SHARE } from '@/data/aamcSkills'
import type { SubjectId } from '@/data/catalog'
import { CONTENT_CATEGORIES, sectionOfCategory, type SectionId } from '@/data/curriculum'
import type { Mistake, QuestionAttempt, StudyStatus, StudyTask, Topic, TopicUpdate } from '@/data/types'
import { focusReason, type BrainFocus } from '@/features/brain/focus'
import { roadmapOrder } from '@/features/planner/schedule'
import { addDays, daysUntil, parseDateKey, toDateKey } from '@/lib/dates'

/** One subtopic of the AAMC outline, with where it sits. */
export interface MapEntry extends OutlineTopic {
  category: string
  concept: number
  section: Exclude<SectionId, 'cars'>
  /** Position in its section's study order, from 1. */
  step: number
  /** Steps in its section. */
  steps: number
}

export const SCIENCE_SECTIONS: { id: Exclude<SectionId, 'cars'>; name: string; short: string; emoji: string; tint: string }[] = [
  { id: 'bb', name: 'Biological and Biochemical Foundations', short: 'Bio/Biochem', emoji: '🧬', tint: 'bg-tint-1' },
  { id: 'cp', name: 'Chemical and Physical Foundations', short: 'Chem/Phys', emoji: '⚗️', tint: 'bg-tint-2' },
  { id: 'ps', name: 'Psychological, Social, and Biological Foundations', short: 'Psych/Soc', emoji: '🧠', tint: 'bg-tint-4' },
]

/** Every outline subtopic in outline (study) order. */
export const MAP_ENTRIES: MapEntry[] = (() => {
  const list: MapEntry[] = []
  for (const cat of CONTENT_CATEGORIES) {
    const section = sectionOfCategory(cat.code) as Exclude<SectionId, 'cars'>
    for (const t of OUTLINE_TOPICS[cat.code] ?? []) list.push({ ...t, category: cat.code, concept: cat.concept, section, step: 0, steps: 0 })
  }
  for (const s of SCIENCE_SECTIONS) {
    const inSection = list.filter((e) => e.section === s.id)
    inSection.forEach((e, i) => {
      e.step = i + 1
      e.steps = inSection.length
    })
  }
  return list
})()

export const entryByCode = (code: string) => MAP_ENTRIES.find((e) => e.code === code)

export const STATUSES: { id: StudyStatus; label: string; emoji: string; dot: string; chip: string }[] = [
  { id: 'not_started', label: 'Not Started', emoji: '⚪', dot: 'bg-surface border-line text-muted', chip: 'bg-surface-2 text-muted' },
  { id: 'learning', label: 'Learning', emoji: '📖', dot: 'bg-tint-6 border-tint-6 text-surface', chip: 'bg-tint-6-soft text-tint-6' },
  { id: 'practicing', label: 'Practicing', emoji: '✍️', dot: 'bg-tint-1 border-tint-1 text-surface', chip: 'bg-tint-1-soft text-tint-1' },
  { id: 'review', label: 'Ready to Review', emoji: '✅', dot: 'bg-tint-5 border-tint-5 text-surface', chip: 'bg-tint-5-soft text-tint-5' },
]
export const statusMeta = (s: StudyStatus) => STATUSES.find((x) => x.id === s)!

/** A topic's workflow status; a topic checked off as learned before the map existed counts as Ready to Review. */
export function statusOf(topic: Topic | undefined | null): StudyStatus {
  if (!topic) return 'not_started'
  return topic.study_status ?? (topic.learned_at ? 'review' : 'not_started')
}

/** Topics linked to the outline, by outline code. */
export function linkedTopics(topics: Topic[]): Map<string, Topic> {
  const map = new Map<string, Topic>()
  for (const t of topics) if (t.outline_code) map.set(t.outline_code, t)
  return map
}

/** Coverage: how many of the subtopic's outline points you've covered. Separate from practice accuracy. */
export function coverageOf(entry: Pick<MapEntry, 'items'>, topic: Topic | undefined | null): { covered: number; total: number; share: number } {
  const total = entry.items.length
  if (total === 0) {
    const done = statusOf(topic) === 'practicing' || statusOf(topic) === 'review' ? 1 : 0
    return { covered: done, total: 1, share: done }
  }
  const covered = new Set((topic?.covered_items ?? []).filter((i) => i >= 0 && i < total)).size
  return { covered, total, share: covered / total }
}

export interface Practice {
  answered: number
  correct: number
  /** Misses in the last 30 days. */
  recentMissed: number
  recentAnswered: number
}

/** Practice accuracy from questions logged on this topic; null when there are none ("No practice yet"). */
export function practiceOf(topicId: string | undefined, attempts: QuestionAttempt[], today: string): Practice | null {
  if (!topicId) return null
  const mine = attempts.filter((a) => a.topic_id === topicId)
  if (mine.length === 0) return null
  const since = toDateKey(addDays(parseDateKey(today), -30))
  const recent = mine.filter((a) => a.attempted_at.slice(0, 10) >= since)
  return {
    answered: mine.length,
    correct: mine.filter((a) => a.is_correct).length,
    recentAnswered: recent.length,
    recentMissed: recent.filter((a) => !a.is_correct).length,
  }
}

export const openMistakes = (topicId: string | undefined, mistakes: Mistake[]) => (topicId ? mistakes.filter((m) => m.topic_id === topicId && m.status !== 'resolved') : [])

/** Spaced reviews after you mark a topic Ready to Review: 3, 7, 14, 30, then 60 days. */
export const REVIEW_DAYS = [3, 7, 14, 30, 60]

/** The fields to save when the status changes. Ready to Review schedules the first review and checks the topic off as learned. */
export function statusChange(topic: Topic | undefined, next: StudyStatus, today: string, now: Date = new Date()): TopicUpdate {
  const u: TopicUpdate = { study_status: next }
  if (next === 'review') {
    if (statusOf(topic) !== 'review' || !topic?.review_due) {
      u.review_due = toDateKey(addDays(parseDateKey(today), REVIEW_DAYS[0]))
      u.review_step = 0
    }
    if (!topic?.learned_at) u.learned_at = now.toISOString()
  } else {
    u.review_due = null
    u.review_step = 0
    if (topic?.learned_at) u.learned_at = null
  }
  return u
}

/** After a review: the next one comes further out. */
export function reviewedUpdate(topic: Topic, today: string): TopicUpdate {
  const step = Math.min((topic.review_step ?? 0) + 1, REVIEW_DAYS.length - 1)
  return { review_step: step, review_due: toDateKey(addDays(parseDateKey(today), REVIEW_DAYS[step])) }
}

export const isDue = (topic: Topic | undefined | null, today: string) => !!topic && statusOf(topic) === 'review' && !!topic.review_due && topic.review_due <= today

/** Rough time for a first pass: 10 minutes plus 3 per outline point, 15–90 minutes. A guess, shown as "about". */
export function estimateMinutes(entry: Pick<MapEntry, 'items'>): number {
  const raw = 10 + 3 * entry.items.length
  return Math.min(90, Math.max(15, Math.round(raw / 5) * 5))
}

const DISCIPLINE_SUBJECT: Record<Discipline, SubjectId> = { BIO: 'biology', BC: 'biochem', GC: 'gen_chem', OC: 'orgo', PHY: 'physics', PSY: 'psychology', SOC: 'sociology' }
export const subjectOf = (entry: Pick<MapEntry, 'disciplines'>): SubjectId | null => (entry.disciplines[0] ? DISCIPLINE_SUBJECT[entry.disciplines[0]] : null)

/** Topic name for a new topic made from the outline (topic names are capped at 120 characters). */
export const topicNameOf = (entry: Pick<MapEntry, 'name'>) => (entry.name.length > 120 ? `${entry.name.slice(0, 117)}…` : entry.name)

const norm = (s: string) => s.toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim()

/** Your existing topics that could be this outline subtopic: same category and not linked yet, closest names first. */
export function linkCandidates(entry: MapEntry, topics: Topic[]): Topic[] {
  const target = norm(entry.name)
  const score = (t: Topic) => {
    const n = norm(t.name)
    if (n === target) return 3
    if (n && (target.includes(n) || n.includes(target))) return 2
    const words = new Set(target.split(' ').filter((w) => w.length > 3))
    return n.split(' ').some((w) => words.has(w)) ? 1 : 0
  }
  return topics
    .filter((t) => !t.outline_code && t.category_codes.includes(entry.category))
    .map((t) => ({ t, s: score(t) }))
    .sort((a, b) => b.s - a.s || a.t.name.localeCompare(b.t.name))
    .map((x) => x.t)
}

/** Minutes you can still study today: your usual time for this weekday minus today's open tasks. Null without a usual week. */
export function freeMinutesToday(week: number[] | null | undefined, tasks: StudyTask[], today: string): number | null {
  if (!week) return null
  const planned = tasks.filter((t) => t.scheduled_date === today && t.status !== 'done' && t.status !== 'skipped').reduce((a, t) => a + (t.estimated_minutes ?? 0), 0)
  return Math.max(0, week[parseDateKey(today).getDay()] - planned)
}

export type PickKind = 'review' | 'brain' | 'missed' | 'continue' | 'new'
export interface NextPick {
  code: string
  kind: PickKind
  /** Plain-language reason, built only from your saved data. */
  reason: string
  minutes: number
}

export interface NextInput {
  topics: Topic[]
  attempts: QuestionAttempt[]
  mistakes: Mistake[]
  today: string
  /** Free minutes today, or null when the usual week isn't set. */
  free: number | null
  /** Gaps from the brain model, most solid first. Empty or missing = the usual rules only. */
  focus?: BrainFocus[]
}

/** At most this many Study Next picks come from the brain model, so reviews and new topics still get a turn. */
export const BRAIN_PICKS = 3

const plural = (n: number, word: string) => `${n} ${word}${n === 1 ? '' : 's'}`

/**
 * The Content Map topic to work on for a brain-model gap. A subtopic gap is
 * that topic; a category gap picks, inside the category, the topic you missed
 * most in the last 30 days, else one you have started (least recently
 * touched), else the first not-started one in outline order.
 */
export function topicForFocus(f: Pick<BrainFocus, 'code' | 'category'>, topics: Topic[], attempts: QuestionAttempt[], today: string): { entry: MapEntry; where: string } | null {
  const exact = entryByCode(f.code)
  if (exact) return { entry: exact, where: '' }
  const linked = linkedTopics(topics)
  const inCat = MAP_ENTRIES.filter((e) => e.category === f.category)
  if (!inCat.length) return null
  const missed = inCat
    .map((e) => ({ e, p: practiceOf(linked.get(e.code)?.id, attempts, today) }))
    .filter((x) => x.p && x.p.recentMissed > 0)
    .sort((a, b) => b.p!.recentMissed - a.p!.recentMissed)[0]
  if (missed) return { entry: missed.e, where: `In ${f.category}, this is where you missed most lately (${missed.p!.recentMissed} of ${missed.p!.recentAnswered} in 30 days).` }
  const started = inCat
    .filter((e) => ['learning', 'practicing'].includes(statusOf(linked.get(e.code))))
    .sort((a, b) => linked.get(a.code)!.updated_at.localeCompare(linked.get(b.code)!.updated_at))[0]
  if (started) return { entry: started, where: `In ${f.category}, you have started this topic but not finished it.` }
  const fresh = inCat.find((e) => statusOf(linked.get(e.code)) === 'not_started')
  if (fresh) return { entry: fresh, where: `In ${f.category}, this is the first topic you haven't started.` }
  return { entry: inCat[0], where: `${f.category} starts with this topic.` }
}

/**
 * What to study next, best first: overdue reviews, then gaps from your brain
 * model, then topics you keep missing, then topics already started, then the
 * next stop on the road map (the same path as Learn and the Knowledge Map),
 * then one from each section, least covered first, that fits today's time.
 */
export function studyNext({ topics, attempts, mistakes, today, free, focus = [] }: NextInput): NextPick[] {
  const linked = linkedTopics(topics)
  const picks: NextPick[] = []
  const used = new Set<string>()
  const add = (p: NextPick) => {
    if (used.has(p.code)) return
    used.add(p.code)
    picks.push(p)
  }

  // 1. Reviews that are due, most overdue first.
  const due = MAP_ENTRIES.filter((e) => isDue(linked.get(e.code), today)).sort((a, b) => linked.get(a.code)!.review_due!.localeCompare(linked.get(b.code)!.review_due!))
  for (const e of due) {
    const late = -daysUntil(linked.get(e.code)!.review_due!, parseDateKey(today))
    add({ code: e.code, kind: 'review', minutes: 15, reason: late > 0 ? `Your review was due ${plural(late, 'day')} ago. Reviews come first so you don't forget it.` : 'Your spaced review is due today.' })
  }

  // 2. Gaps the brain model found (only ones the evidence supports).
  let brain = 0
  for (const f of focus) {
    if (brain >= BRAIN_PICKS) break
    const hit = topicForFocus(f, topics, attempts, today)
    if (!hit || used.has(hit.entry.code)) continue
    add({ code: hit.entry.code, kind: 'brain', minutes: f.minutes, reason: [focusReason(f), hit.where].filter(Boolean).join(' ') })
    brain++
  }

  // 3. Topics you keep missing (2+ misses in 30 days and under 70% right, or 2+ open mistakes).
  const missed = MAP_ENTRIES.map((e) => {
    const t = linked.get(e.code)
    const p = practiceOf(t?.id, attempts, today)
    const open = openMistakes(t?.id, mistakes).length
    const bad = p && p.recentMissed >= 2 && p.recentMissed / p.recentAnswered > 0.3
    return { e, p, open, weight: (bad ? p!.recentMissed : 0) + (open >= 2 ? open : 0) }
  })
    .filter((x) => x.weight > 0)
    .sort((a, b) => b.weight - a.weight)
  for (const { e, p, open } of missed) {
    const parts: string[] = []
    if (p && p.recentMissed >= 2) parts.push(`you missed ${p.recentMissed} of ${p.recentAnswered} questions here in the last 30 days`)
    if (open >= 2) parts.push(`${plural(open, 'open mistake')} ${open === 1 ? 'is' : 'are'} waiting`)
    const text = parts.join(' and ')
    add({ code: e.code, kind: 'missed', minutes: 20, reason: `${text.charAt(0).toUpperCase()}${text.slice(1)}.` })
  }

  // 4. Topics already in progress, least recently touched first.
  const started = MAP_ENTRIES.filter((e) => ['learning', 'practicing'].includes(statusOf(linked.get(e.code)))).sort((a, b) =>
    linked.get(a.code)!.updated_at.localeCompare(linked.get(b.code)!.updated_at),
  )
  for (const e of started) {
    const t = linked.get(e.code)!
    const cov = coverageOf(e, t)
    const p = practiceOf(t.id, attempts, today)
    const reason =
      statusOf(t) === 'learning'
        ? `You started this and have covered ${cov.covered} of ${cov.total} points. Finishing it beats starting something new.`
        : p
          ? `You're practicing this: ${p.correct} of ${p.answered} right so far. A few more questions will show if it's ready to review.`
          : "You're practicing this but haven't logged any questions on it yet."
    add({ code: e.code, kind: 'continue', minutes: statusOf(t) === 'learning' ? Math.max(15, Math.round((estimateMinutes(e) * (1 - cov.share)) / 5) * 5) : 20, reason })
  }

  // 5. The next new stop on the road map, so Home, Learn and the Knowledge Map all point to the same topic.
  const path = roadmapOrder(CONTENT_CATEGORIES.map((c) => c.code)).flatMap((c) => MAP_ENTRIES.filter((e) => e.category === c))
  const at = path.findIndex((e) => statusOf(linked.get(e.code)) === 'not_started')
  if (at >= 0) {
    const mins = estimateMinutes(path[at])
    const time = free == null ? '' : mins <= free ? ` About ${mins} min, and you have ${free} min free today.` : ` About ${mins} min; you have ${free} min free today, so split it over two days.`
    add({ code: path[at].code, kind: 'new', minutes: mins, reason: `Stop ${at + 1} of ${path.length} on your road map, the same path as Learn: groundwork first.${time}` })
  }

  // 6. Other new topics to swap in: least-covered section first (weighted by how much of the exam each concept is), outline order within it.
  const sectionShare = (id: string) => {
    const list = MAP_ENTRIES.filter((e) => e.section === id)
    const weight = (e: MapEntry) => (CONCEPT_SHARE[e.concept] ?? 10) / Math.max(1, list.filter((x) => x.concept === e.concept).length)
    const total = list.reduce((a, e) => a + weight(e), 0)
    const done = list.filter((e) => statusOf(linked.get(e.code)) !== 'not_started').reduce((a, e) => a + weight(e), 0)
    return total ? done / total : 1
  }
  const order = (['bb', 'cp', 'ps'] as const).map((id) => ({ id, share: sectionShare(id) })).sort((a, b) => a.share - b.share)
  for (const [rank, s] of order.entries()) {
    const fresh = MAP_ENTRIES.filter((e) => e.section === s.id && statusOf(linked.get(e.code)) === 'not_started')
    if (fresh.length === 0) continue
    const fits = free == null ? fresh[0] : (fresh.find((e) => estimateMinutes(e) <= free) ?? fresh[0])
    const mins = estimateMinutes(fits)
    const name = { bb: 'Bio/Biochem', cp: 'Chem/Phys', ps: 'Psych/Soc' }[s.id]
    const why = [`Next in ${name} order (step ${fits.step} of ${fits.steps}).`]
    if (rank === 0) why.push(s.share === 0 ? `Systematic build-up: the outline starts ${name} here.` : `${name} is your least-covered section (${Math.round(s.share * 100)}% started, weighted by the AAMC's concept shares).`)
    if (free != null) why.push(mins <= free ? `About ${mins} min, and you have ${free} min free today.` : `About ${mins} min; you have ${free} min free today, so split it over two days.`)
    add({ code: fits.code, kind: 'new', minutes: mins, reason: why.join(' ') })
    // One more from the same section as an alternative.
    const after = fresh.find((e) => e !== fits)
    if (after) add({ code: after.code, kind: 'new', minutes: estimateMinutes(after), reason: `Also next in ${name} order (step ${after.step} of ${after.steps}).` })
  }
  return picks
}

export interface MapFilter {
  section: 'all' | Exclude<SectionId, 'cars'>
  status: 'all' | StudyStatus
  dueOnly: boolean
  query: string
}

export function filterEntries(entries: MapEntry[], topics: Topic[], f: MapFilter, today: string): MapEntry[] {
  const linked = linkedTopics(topics)
  const q = norm(f.query)
  return entries.filter((e) => {
    const t = linked.get(e.code)
    if (f.section !== 'all' && e.section !== f.section) return false
    if (f.status !== 'all' && statusOf(t) !== f.status) return false
    if (f.dueOnly && !isDue(t, today)) return false
    if (q && !norm(`${e.code} ${e.category} ${e.name} ${e.items.join(' ')}`).includes(q)) return false
    return true
  })
}

/** Totals for the "What have I covered?" answer. */
export function mapTotals(topics: Topic[], today: string) {
  const linked = linkedTopics(topics)
  const counts: Record<StudyStatus, number> = { not_started: 0, learning: 0, practicing: 0, review: 0 }
  let due = 0
  let points = 0
  let covered = 0
  for (const e of MAP_ENTRIES) {
    const t = linked.get(e.code)
    counts[statusOf(t)]++
    if (isDue(t, today)) due++
    const c = coverageOf(e, t)
    points += c.total
    covered += c.covered
  }
  return { counts, due, points, covered, topics: MAP_ENTRIES.length }
}
