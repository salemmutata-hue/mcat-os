import { categoryTitle, sectionOfCategory, type SectionId } from '@/data/curriculum'
import type { Flashcard, FlashcardReview, NewStudyTask, PracticeQuestion, StudySession, StudyTask, Topic, Video } from '@/data/types'
import { timedSetIds } from '@/features/endurance/endurance'
import { questionKey } from '@/features/review/review'
import { addDays, parseDateKey, toDateKey } from '@/lib/dates'
import { compare, pctOf, proportionOf, type Proportion } from '@/lib/stats'

/**
 * Blind Spot Detector: places where your study activity can make you feel
 * readier than your results show. Each rule is plain and written out on the
 * page; every finding carries the numbers behind it and one concrete next step.
 * Nothing is guessed: a rule that lacks data stays silent, and areas with too
 * little testing are reported as exactly that.
 */

export type BlindSpotKind =
  | 'reading_no_practice'
  | 'cards_vs_passages'
  | 'familiar_questions'
  | 'videos_no_recall'
  | 'postponed'
  | 'not_tested_recently'
  | 'too_little_testing'
  | 'timed_vs_untimed'

export const KIND_INFO: Record<BlindSpotKind, { emoji: string; title: string; rule: string }> = {
  reading_no_practice: { emoji: '📚', title: 'Lots of reading, little practice', rule: '60+ minutes of reading, video or notes in the last 30 days, but fewer than 10 practice answers in that area.' },
  cards_vs_passages: { emoji: '🃏', title: 'Flashcards strong, passages weak', rule: 'Flashcard reviews 85%+ passed (20+ reviews) while passage questions in the same area are clearly lower.' },
  familiar_questions: { emoji: '🔁', title: 'Leaning on familiar questions', rule: '40%+ of your recent answers are questions you had seen before, and you score clearly higher on those than on new ones.' },
  videos_no_recall: { emoji: '📺', title: 'Videos watched, never recalled', rule: 'A video watched 3+ days ago with no practice answer or flashcard review in its area within the next 7 days.' },
  postponed: { emoji: '⏭️', title: 'Topics you keep putting off', rule: 'Two or more planner tasks for the same topic were skipped or are overdue.' },
  not_tested_recently: { emoji: '🕸️', title: 'Not tested recently', rule: 'An area with 5+ answers in the past whose last answer is more than 21 days old.' },
  too_little_testing: { emoji: '🔍', title: 'Studied but barely tested', rule: 'An area you have studied (time logged, a topic marked learned, or a video watched) with fewer than 5 practice answers ever.' },
  timed_vs_untimed: { emoji: '⏱️', title: 'Fine untimed, weaker timed', rule: 'In a section, untimed (tutor) accuracy is clearly higher than timed-test accuracy, with 10+ answers each.' },
}

export interface BlindSpot {
  key: string
  kind: BlindSpotKind
  /** AAMC content category or section this is about, when there is one. */
  code: string | null
  label: string
  /** The numbers behind it, in words. */
  evidence: string
  /** What to do, in words. */
  advice: string
  /** A planner task that does it. */
  task: NewStudyTask & { scheduled_date: string }
  /** A page to open for it. */
  link: { to: string; label: string } | null
  /** Higher = list first. */
  weight: number
}

export interface BlindSpotInput {
  answered: PracticeQuestion[]
  sessions: StudySession[]
  topics: Topic[]
  cards: Flashcard[]
  reviews: FlashcardReview[]
  videos: Video[]
  tasks: StudyTask[]
  today: string
}

export const LOOKBACK_DAYS = 30
export const STALE_DAYS = 21
export const MIN_TESTED = 5

const PASSIVE = new Set(['reading', 'video', 'note_taking'])
const SECTION_NAME: Record<SectionId, string> = { cp: 'Chem/Phys', cars: 'CARS', bb: 'Bio/Biochem', ps: 'Psych/Soc' }
const dayOf = (iso: string) => iso.slice(0, 10)

function codeLabel(code: string) {
  return `${code} · ${categoryTitle(code)}`
}

function task(title: string, type: NewStudyTask['task_type'], today: string, minutes: number, note: string): BlindSpot['task'] {
  return { title: title.slice(0, 200), task_type: type, priority: 'high', scheduled_date: today, estimated_minutes: minutes, notes: note }
}

/** Every rule run over your data; findings sorted most important first. */
export function detectBlindSpots(input: BlindSpotInput): BlindSpot[] {
  const { answered, sessions, topics, cards, reviews, videos, tasks, today } = input
  const now = parseDateKey(today)
  const since = toDateKey(addDays(now, -LOOKBACK_DAYS))
  const topicCodes = new Map(topics.map((t) => [t.id, t.category_codes]))
  const done = answered.filter((q) => q.is_correct != null && q.answered_at)
  const out: BlindSpot[] = []

  // Answers per area (all time and last 30 days), with first and last day.
  const byCode = new Map<string, PracticeQuestion[]>()
  for (const q of done) for (const c of new Set(q.category_codes)) byCode.set(c, [...(byCode.get(c) ?? []), q])
  const recentCount = (code: string) => (byCode.get(code) ?? []).filter((q) => dayOf(q.answered_at!) >= since).length

  // 1. Reading, video and notes without practice.
  const passiveMin = new Map<string, number>()
  for (const s of sessions) {
    if (!PASSIVE.has(s.activity_type) || dayOf(s.started_at) < since) continue
    for (const c of topicCodes.get(s.topic_id ?? '') ?? []) passiveMin.set(c, (passiveMin.get(c) ?? 0) + s.actual_minutes)
  }
  for (const v of videos) {
    if (!v.watched_at || dayOf(v.watched_at) < since || !v.duration_s) continue
    for (const c of v.category_codes) passiveMin.set(c, (passiveMin.get(c) ?? 0) + Math.round(v.duration_s / 60))
  }
  for (const [code, min] of passiveMin) {
    const n = recentCount(code)
    if (min < 60 || n >= 10) continue
    out.push({
      key: `read:${code}`, kind: 'reading_no_practice', code, label: codeLabel(code),
      evidence: `${Math.round(min)} min of reading, video or notes in the last ${LOOKBACK_DAYS} days, but ${n} practice answer${n === 1 ? '' : 's'}.`,
      advice: 'Reading feels like learning; questions show whether it stuck. Do 10 questions in this area before reading more.',
      task: task(`Blind spot: 10 practice questions on ${code} (${categoryTitle(code)})`, 'practice_questions', today, 25, `Blind Spot Detector: ${Math.round(min)} min studied, ${n} questions in the last ${LOOKBACK_DAYS} days.`),
      link: { to: '/mixed', label: 'Mixed Practice' },
      weight: 3 + Math.min(3, min / 120),
    })
  }

  // 2. Flashcards strong, passage questions weak.
  const cardCode = new Map(cards.map((c) => [c.id, c.category_code ?? (c.topic_id ? topicCodes.get(c.topic_id)?.[0] : null) ?? null]))
  const reviewsByCode = new Map<string, FlashcardReview[]>()
  for (const r of reviews) {
    const c = cardCode.get(r.card_id)
    if (c) reviewsByCode.set(c, [...(reviewsByCode.get(c) ?? []), r])
  }
  for (const [code, rs] of reviewsByCode) {
    const cardsP = proportionOf(rs, (r) => r.rating >= 3)
    const passages = (byCode.get(code) ?? []).filter((q) => q.question_type === 'passage')
    const passP = proportionOf(passages, (q) => q.is_correct === true)
    if (cardsP.n < 20 || (cardsP.rate ?? 0) < 0.85 || passP.n < 8) continue
    if (compare(cardsP, passP, 8) !== 'lower') continue
    out.push({
      key: `cards:${code}`, kind: 'cards_vs_passages', code, label: codeLabel(code),
      evidence: `Flashcards ${pctOf(cardsP.rate)} passed (${cardsP.n} reviews) vs passage questions ${pctOf(passP.rate)} right (${passP.k}/${passP.n}).`,
      advice: 'You recall the facts but struggle to use them in a passage. Practise applying them: passage sets, then write one "so what" line per card.',
      task: task(`Blind spot: 2 passages on ${code} (${categoryTitle(code)}), facts in context`, 'practice_questions', today, 30, `Blind Spot Detector: cards ${pctOf(cardsP.rate)} vs passages ${pctOf(passP.rate)}.`),
      link: { to: '/mixed', label: 'Mixed Practice' },
      weight: 5,
    })
  }

  // 3. Familiar questions. A repeat = a question you had already answered before.
  const seen = new Set<string>()
  const chrono = [...done].sort((a, b) => a.answered_at!.localeCompare(b.answered_at!))
  const repeat = new Map<string, boolean>()
  for (const q of chrono) {
    const k = questionKey(q)
    repeat.set(q.id, seen.has(k))
    seen.add(k)
  }
  const recent = chrono.filter((q) => dayOf(q.answered_at!) >= since)
  const reps = recent.filter((q) => repeat.get(q.id))
  const fresh = recent.filter((q) => !repeat.get(q.id))
  const repP = proportionOf(reps, (q) => q.is_correct === true)
  const freshP = proportionOf(fresh, (q) => q.is_correct === true)
  if (recent.length >= 20 && reps.length / recent.length >= 0.4 && compare(freshP, repP, 10) === 'higher') {
    out.push({
      key: 'familiar', kind: 'familiar_questions', code: null, label: 'All areas',
      evidence: `${reps.length} of your last ${recent.length} answers (${pctOf(reps.length / recent.length)}) were repeats. Repeats: ${pctOf(repP.rate)} right; new questions: ${pctOf(freshP.rate)} (${freshP.n}).`,
      advice: 'Remembering an answer is not the same as being able to solve it. Your new-question score is the honest one: make the next sets from questions you have never seen.',
      task: task('Blind spot: a set of new questions only (no redos)', 'practice_questions', today, 30, `Blind Spot Detector: repeats ${pctOf(repP.rate)} vs new ${pctOf(freshP.rate)}.`),
      link: { to: '/mixed', label: 'Mixed Practice' },
      weight: 6,
    })
  }

  // 4. Videos watched without any recall afterwards.
  const touched = (code: string, from: string, to: string) =>
    (byCode.get(code) ?? []).some((q) => { const d = dayOf(q.answered_at!); return d >= from && d <= to }) ||
    (reviewsByCode.get(code) ?? []).some((r) => { const d = dayOf(r.review); return d >= from && d <= to })
  const lonely = new Map<string, Video[]>()
  for (const v of videos) {
    if (!v.watched_at) continue
    const d = dayOf(v.watched_at)
    if (d > toDateKey(addDays(now, -3)) || d < toDateKey(addDays(now, -60))) continue
    const end = toDateKey(addDays(parseDateKey(d), 7))
    for (const c of v.category_codes) if (!touched(c, d, end)) lonely.set(c, [...(lonely.get(c) ?? []), v])
  }
  for (const [code, vs] of lonely) {
    out.push({
      key: `video:${code}`, kind: 'videos_no_recall', code, label: codeLabel(code),
      evidence: `${vs.length} video${vs.length === 1 ? '' : 's'} watched with no questions or flashcards in this area within a week after: ${vs.slice(0, 2).map((v) => `"${v.title}"`).join(', ')}${vs.length > 2 ? '…' : ''}.`,
      advice: 'Watching gives a feeling of fluency that fades fast. Do a blank-page recall of the video, then 5 questions.',
      task: task(`Blind spot: recall "${vs[0].title}" from memory, then 5 questions`, 'practice_questions', today, 20, `Blind Spot Detector: ${vs.length} video(s) in ${code} without follow-up.`),
      link: { to: '/recall', label: 'Blank-page recall' },
      weight: 2 + vs.length * 0.5,
    })
  }

  // 5. Topics repeatedly postponed.
  const putOff = new Map<string, StudyTask[]>()
  for (const t of tasks) {
    const late = t.status === 'skipped' || ((t.status === 'todo' || t.status === 'in_progress') && t.scheduled_date != null && t.scheduled_date < today)
    if (!late) continue
    const key = t.topic_id ?? (t.topic ? `t:${t.topic.trim().toLowerCase()}` : null)
    if (key) putOff.set(key, [...(putOff.get(key) ?? []), t])
  }
  for (const [key, ts] of putOff) {
    if (ts.length < 2) continue
    const topic = topics.find((t) => t.id === key)
    const name = topic?.name ?? ts[0].topic ?? ts[0].title
    const skipped = ts.filter((t) => t.status === 'skipped').length
    out.push({
      key: `late:${key}`, kind: 'postponed', code: topic?.category_codes[0] ?? null, label: name,
      evidence: `${ts.length} planned tasks put off (${skipped} skipped, ${ts.length - skipped} overdue).`,
      advice: 'Topics we avoid are often the ones we find hardest. Make it small: 15 minutes today, first thing.',
      task: task(`Blind spot: 15 minutes on ${name}, first thing`, 'content_review', today, 15, `Blind Spot Detector: put off ${ts.length} times.`),
      link: topic ? { to: topic.outline_code ? `/content-map/${topic.outline_code}` : `/subjects/${topic.id}`, label: 'Open the topic' } : { to: '/planner', label: 'Study Planner' },
      weight: 3 + ts.length * 0.5,
    })
  }

  // 6. Not tested recently.
  const staleDay = toDateKey(addDays(now, -STALE_DAYS))
  for (const [code, qs] of byCode) {
    if (qs.length < MIN_TESTED) continue
    const last = qs.reduce((m, q) => (q.answered_at! > m ? q.answered_at! : m), '')
    if (dayOf(last) >= staleDay) continue
    const days = Math.round((now.getTime() - parseDateKey(dayOf(last)).getTime()) / 86400000)
    const p = proportionOf(qs, (q) => q.is_correct === true)
    out.push({
      key: `stale:${code}`, kind: 'not_tested_recently', code, label: codeLabel(code),
      evidence: `Last tested ${days} days ago. Back then: ${pctOf(p.rate)} right (${p.k}/${p.n}).`,
      advice: 'What you knew three weeks ago may have faded. A quick 5-question check tells you whether it is still there.',
      task: task(`Blind spot: 5-question check on ${code} (${categoryTitle(code)})`, 'practice_questions', today, 12, `Blind Spot Detector: last tested ${days} days ago.`),
      link: { to: '/mixed', label: 'Mixed Practice' },
      weight: 1 + Math.min(3, days / 21),
    })
  }

  // 7. Studied but barely tested.
  const studied = new Set<string>([...passiveMin.keys()])
  for (const t of topics) if (t.learned_at || (t.study_status && t.study_status !== 'not_started')) t.category_codes.forEach((c) => studied.add(c))
  for (const s of sessions) for (const c of topicCodes.get(s.topic_id ?? '') ?? []) studied.add(c)
  for (const v of videos) if (v.watched_at) v.category_codes.forEach((c) => studied.add(c))
  for (const code of studied) {
    const n = (byCode.get(code) ?? []).length
    if (n >= MIN_TESTED || out.some((f) => f.key === `read:${code}`)) continue
    out.push({
      key: `thin:${code}`, kind: 'too_little_testing', code, label: codeLabel(code),
      evidence: `${n} practice answer${n === 1 ? '' : 's'} ever, so there is no real measure of this area yet.`,
      advice: 'Not a weakness, an unknown. Five questions turn it into something you can plan around.',
      task: task(`Blind spot: first 5 questions on ${code} (${categoryTitle(code)})`, 'practice_questions', today, 12, `Blind Spot Detector: ${n} answers so far.`),
      link: { to: '/mixed', label: 'Mixed Practice' },
      weight: 1.5,
    })
  }

  // 8. Timed vs untimed, per section.
  const timed = timedSetIds(done)
  const bySection = new Map<SectionId, { timed: PracticeQuestion[]; untimed: PracticeQuestion[] }>()
  for (const q of done) {
    const s = q.category_codes.map(sectionOfCategory).find((x): x is SectionId => x != null)
    if (!s) continue
    const g = bySection.get(s) ?? { timed: [], untimed: [] }
    ;(timed.has(q.set_id) ? g.timed : g.untimed).push(q)
    bySection.set(s, g)
  }
  for (const [s, g] of bySection) {
    const u: Proportion = proportionOf(g.untimed, (q) => q.is_correct === true)
    const t: Proportion = proportionOf(g.timed, (q) => q.is_correct === true)
    if (compare(u, t, 10) !== 'lower') continue
    out.push({
      key: `timed:${s}`, kind: 'timed_vs_untimed', code: s, label: SECTION_NAME[s],
      evidence: `Untimed ${pctOf(u.rate)} right (${u.k}/${u.n}) vs timed ${pctOf(t.rate)} (${t.k}/${t.n}).`,
      advice: 'You can reason it out, but not yet at test pace. Do short timed blocks and use Timing Drills to find where the minutes go.',
      task: task(`Blind spot: timed ${SECTION_NAME[s]} block (10 questions)`, 'practice_questions', today, 20, `Blind Spot Detector: untimed ${pctOf(u.rate)} vs timed ${pctOf(t.rate)}.`),
      link: { to: '/drills', label: 'Timing Drills' },
      weight: 5,
    })
  }

  return out.sort((a, b) => b.weight - a.weight || a.key.localeCompare(b.key))
}

/** Which rules had enough data to run at all, so the page can say what it could and couldn't check. */
export function coverage(input: BlindSpotInput) {
  return {
    answers: input.answered.filter((q) => q.is_correct != null).length,
    sessions: input.sessions.length,
    reviews: input.reviews.length,
    videosWatched: input.videos.filter((v) => v.watched_at).length,
    tasks: input.tasks.length,
  }
}
