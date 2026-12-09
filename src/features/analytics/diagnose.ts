import { categoryTitle } from '@/data/curriculum'
import type { FlashcardReview, StudyTask } from '@/data/types'
import { rate, trueRetention } from '@/features/flashcards/stats'
import { addDays, parseDateKey, toDateKey } from '@/lib/dates'
import { MIN_ANSWERS, pct, type Analysis } from './analysis'

/** One rule-based finding: what seems to hold you back, the numbers behind it, and what to do. */
export interface Diagnosis {
  id: string
  /** high = likely costing the most points. */
  weight: 'high' | 'medium' | 'low'
  emoji: string
  title: string
  evidence: string
  advice: string
  action?: { label: string; to: string }
}

export interface DiagnoseInput {
  analysis: Analysis
  /** Areas with topics all checked off as learned. */
  learned: Set<string>
  /** Questions whose latest answer is wrong. */
  missedNow: number
  tasks: Pick<StudyTask, 'scheduled_date' | 'status'>[]
  /** Flashcard reviews from (at least) the last 30 days. */
  reviews: Pick<FlashcardReview, 'state' | 'review' | 'rating' | 'scheduled_days'>[]
  /** Review cards due now. */
  dueCards: number
  today: string
  now?: Date
}

/** Weak = missed at least this share, with MIN_ANSWERS+ answers. */
export const WEAK_RATE = 0.4
const GAP = 0.15
const MIN_FORMAT = 10
const list = (codes: string[], max = 4) => (codes.length > max ? `${codes.slice(0, max).join(', ')} and ${codes.length - max} more` : codes.join(', '))

/**
 * "Why am I stuck?": simple, explainable rules over your real answers,
 * planner and flashcards. Each rule only fires with enough data, and every
 * finding states the counts it is based on. Strongest findings first.
 */
export function diagnose(input: DiagnoseInput): Diagnosis[] {
  const { analysis: a, learned } = input
  const out: Diagnosis[] = []
  const kind = (id: string) => a.kinds.find((k) => k.id === id)?.count ?? 0

  const weak = a.areas.filter((g) => g.missRate >= WEAK_RATE)
  const notReviewed = weak.filter((g) => !g.key.startsWith('CARS') && !learned.has(g.key))
  const reviewedStillWeak = weak.filter((g) => learned.has(g.key))
  if (notReviewed.length) {
    out.push({
      id: 'unreviewed',
      weight: 'high',
      emoji: '📚',
      title: 'Weak areas you haven’t reviewed yet',
      evidence: notReviewed.slice(0, 3).map((g) => `${g.key}: missed ${g.missed} of ${g.n}`).join(' · '),
      advice: `More questions won’t fix a content gap. Read ${list(notReviewed.map((g) => g.key))} first, then practise. ${notReviewed[0].key} is ${categoryTitle(notReviewed[0].key).toLowerCase()}.`,
      action: { label: 'Build a review schedule', to: '/planner/review-schedule' },
    })
  }
  if (reviewedStillWeak.length) {
    out.push({
      id: 'reviewed-weak',
      weight: 'high',
      emoji: '🔁',
      title: 'Reviewed, but still missing',
      evidence: reviewedStillWeak.slice(0, 3).map((g) => `${g.key}: missed ${g.missed} of ${g.n}`).join(' · '),
      advice: `You checked off ${list(reviewedStillWeak.map((g) => g.key))} as learned, but the questions say otherwise. Reading again rarely helps: test yourself instead, with flashcards from your misses or Teach me with its checks.`,
      action: { label: 'Open Flashcards', to: '/flashcards' },
    })
  }

  if (a.ratedMisses >= MIN_ANSWERS && kind('confident') / a.ratedMisses >= 0.4) {
    out.push({
      id: 'confident',
      weight: 'high',
      emoji: '🎯',
      title: 'Sure, but wrong',
      evidence: `${kind('confident')} of ${a.ratedMisses} rated misses (${pct(kind('confident') / a.ratedMisses)}) were answers you felt sure of.`,
      advice: 'These are misconceptions, not gaps you know about. For each one, write the rule you believed and the correct rule side by side, and turn it into a card.',
      action: { label: 'See them in Exam Review', to: '/exam-review' },
    })
  }

  const passage = a.formats.find((f) => f.key === 'passage')
  const discrete = a.formats.find((f) => f.key === 'discrete')
  if (passage && discrete && passage.n >= MIN_FORMAT && discrete.n >= MIN_FORMAT && passage.missRate - discrete.missRate >= GAP) {
    out.push({
      id: 'passages',
      weight: 'medium',
      emoji: '📄',
      title: 'Passages trip you up more than facts',
      evidence: `Passage questions: missed ${pct(passage.missRate)} (${passage.missed}/${passage.n}). Stand-alone: ${pct(discrete.missRate)} (${discrete.missed}/${discrete.n}).`,
      advice: 'You know more than you show. Practise passage sets: map each paragraph in a few words, and find the line in the passage that supports your answer.',
      action: { label: 'Practice Sets', to: '/practice' },
    })
  }

  const data = a.skills.find((s) => s.key === '4')
  if (data && data.n >= MIN_FORMAT && a.missRate != null && data.missRate - a.missRate >= GAP) {
    out.push({
      id: 'data',
      weight: 'medium',
      emoji: '📊',
      title: 'Graphs, tables and data',
      evidence: `Skill 4 (data-based reasoning): missed ${pct(data.missRate)} (${data.missed}/${data.n}), against ${pct(a.missRate)} overall.`,
      advice: 'Before reading the question, say what each axis and trend shows. Check units and which variable is independent.',
    })
  }

  if (a.timedMisses >= MIN_ANSWERS) {
    const rushed = kind('rushed')
    const slow = kind('slow')
    if (rushed / a.timedMisses >= 0.25)
      out.push({ id: 'rushed', weight: 'medium', emoji: '⚡', title: 'Rushing', evidence: `${rushed} of ${a.timedMisses} timed misses took under 25 seconds.`, advice: 'Reread the last line of the question stem before choosing, and look for words like EXCEPT, NOT and LEAST.' })
    if (slow / a.timedMisses >= 0.3)
      out.push({ id: 'slow', weight: 'medium', emoji: '🐢', title: 'Slow and still wrong', evidence: `${slow} of ${a.timedMisses} timed misses went well past AAMC pace.`, advice: 'Long time on a miss usually means you were unsure from the start. Set a limit, flag it, guess and move on; come back if there is time.' })
  }

  if (input.missedNow >= 20) {
    out.push({
      id: 'redo',
      weight: 'medium',
      emoji: '🧾',
      title: 'Misses you haven’t redone',
      evidence: `${input.missedNow} questions are still wrong on your latest try.`,
      advice: 'Redoing misses after reading the explanation is one of the quickest ways to gain points. Do a set of them every few days.',
      action: { label: 'Exam Review', to: '/exam-review' },
    })
  }

  const month = trueRetention(input.reviews as FlashcardReview[], input.now).find((r) => r.label === 'Last month')!
  const retention = rate(month.total)
  if (month.total.total >= 50 && retention != null && retention < 0.8) {
    out.push({
      id: 'retention',
      weight: 'medium',
      emoji: '🧠',
      title: 'Cards aren’t sticking',
      evidence: `True retention ${pct(retention)} over the last month (${month.total.passed} of ${month.total.total} reviews passed). Aim for 85–90%.`,
      advice: 'Rewrite the cards you keep failing so each asks one thing, add a mnemonic with AI help, or suspend ones you no longer need.',
      action: { label: 'Cards you keep missing', to: '/flashcards' },
    })
  }
  if (input.dueCards >= 200) {
    out.push({ id: 'backlog', weight: 'low', emoji: '🗂️', title: 'Card backlog', evidence: `${input.dueCards} review cards are due.`, advice: 'Pause new cards until the backlog is under a day’s work, or postpone a deck you’re not studying now.', action: { label: 'Open Flashcards', to: '/flashcards' } })
  }

  const from = toDateKey(addDays(parseDateKey(input.today), -14))
  const recent = input.tasks.filter((t) => t.scheduled_date && t.scheduled_date >= from && t.scheduled_date < input.today && t.status !== 'skipped')
  const done = recent.filter((t) => t.status === 'done').length
  if (recent.length >= 5 && done / recent.length < 0.5) {
    out.push({
      id: 'plan',
      weight: 'medium',
      emoji: '🗓️',
      title: 'The plan is bigger than your days',
      evidence: `You finished ${done} of ${recent.length} tasks planned for the last two weeks (${pct(done / recent.length)}).`,
      advice: 'A smaller plan you finish beats a big one you don’t. Catch up in the Study Planner, or rebuild the schedule with fewer hours a day.',
      action: { label: 'Study Planner', to: '/planner' },
    })
  }

  if (a.missed >= 10 && a.ratedMisses / a.missed < 0.3) {
    out.push({ id: 'rate', weight: 'low', emoji: '🙋', title: 'Rate your confidence', evidence: `Only ${a.ratedMisses} of ${a.missed} misses have a confidence rating.`, advice: 'With ratings, this page can tell a misconception from a guess, which need different fixes.' })
  }

  const order = { high: 0, medium: 1, low: 2 }
  return out.sort((x, y) => order[x.weight] - order[y.weight])
}
