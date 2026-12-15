import { isConfident, MISTAKE_TYPES, type MistakeType } from '@/data/catalog'
import { categoryTitle } from '@/data/curriculum'
import type { DebriefItem, Mistake, NewStudyTask, PracticeQuestion, QuestionAttempt, TrainingEntry } from '@/data/types'
import { readBlind, blindOutcome } from '@/features/training/blindReview'
import { readDistractor, TRAP_MIN, trapInfo, type TrapCount, type TrapId } from '@/features/training/distractors'
import { outcome, readPredict } from '@/features/training/predict'
import { questionKey, reviewItems, type ReviewItem } from '@/features/review/review'
import { proportionOf, type Proportion } from '@/lib/stats'

/**
 * Point Recovery Center: where questions slip away, worked out only from
 * causes you confirmed yourself (Mistake Notebook types, full-length debrief
 * sorting, traps you named) plus what the app recorded exactly (answer
 * changes in timed tests, confidence, blind review). Everything is a count of
 * questions. Nothing here turns misses into a promised scaled-score gain.
 */

export type CauseId = Exclude<MistakeType, 'lucky_guess'> | 'reasoning_path'
export type CauseGroup = 'knowledge' | 'reading' | 'reasoning' | 'execution' | 'timing' | 'test_taking'

export const GROUPS: Record<CauseGroup, { label: string; emoji: string; tint: string; bar: string }> = {
  knowledge: { label: 'Knowledge', emoji: '📚', tint: 'bg-tint-1-soft text-tint-1', bar: 'bg-tint-1' },
  reading: { label: 'Reading & data', emoji: '👀', tint: 'bg-tint-4-soft text-tint-4', bar: 'bg-tint-4' },
  reasoning: { label: 'Reasoning', emoji: '🧩', tint: 'bg-tint-2-soft text-tint-2', bar: 'bg-tint-2' },
  execution: { label: 'Execution slips', emoji: '✏️', tint: 'bg-tint-8-soft text-tint-8', bar: 'bg-tint-8' },
  timing: { label: 'Timing', emoji: '⏱️', tint: 'bg-tint-6-soft text-tint-6', bar: 'bg-tint-6' },
  test_taking: { label: 'Test-taking habits', emoji: '🔁', tint: 'bg-tint-7-soft text-tint-7', bar: 'bg-tint-7' },
}

const mistakeName = (id: MistakeType) => MISTAKE_TYPES.find((m) => m.id === id)?.name ?? id

/**
 * "Avoidable" means the cause you confirmed was not missing knowledge: you had
 * what you needed and something else (reading, pace, a slip, a habit) cost the
 * question. It is a label for where to look, not a promise you'd get it next time.
 */
export const CAUSES: Record<CauseId, { label: string; group: CauseGroup; avoidable: boolean }> = {
  knowledge_gap: { label: mistakeName('knowledge_gap'), group: 'knowledge', avoidable: false },
  conceptual: { label: mistakeName('conceptual'), group: 'knowledge', avoidable: false },
  formula_recall: { label: mistakeName('formula_recall'), group: 'knowledge', avoidable: false },
  vocabulary: { label: mistakeName('vocabulary'), group: 'knowledge', avoidable: false },
  misread_question: { label: mistakeName('misread_question'), group: 'reading', avoidable: true },
  passage_comprehension: { label: mistakeName('passage_comprehension'), group: 'reading', avoidable: false },
  graph_interpretation: { label: mistakeName('graph_interpretation'), group: 'reading', avoidable: false },
  experimental_reasoning: { label: mistakeName('experimental_reasoning'), group: 'reasoning', avoidable: false },
  incorrect_assumption: { label: mistakeName('incorrect_assumption'), group: 'reasoning', avoidable: false },
  reasoning_path: { label: 'Reasoned to the wrong answer', group: 'reasoning', avoidable: false },
  calculation: { label: mistakeName('calculation'), group: 'execution', avoidable: true },
  careless: { label: mistakeName('careless'), group: 'execution', avoidable: true },
  timing: { label: mistakeName('timing'), group: 'timing', avoidable: true },
  overthinking: { label: mistakeName('overthinking'), group: 'test_taking', avoidable: true },
  second_guessing: { label: mistakeName('second_guessing'), group: 'test_taking', avoidable: true },
  overconfidence: { label: mistakeName('overconfidence'), group: 'test_taking', avoidable: false },
}

/** Full-length debrief kinds mapped onto the same causes. */
const DEBRIEF_CAUSE: Record<DebriefItem['kind'], CauseId> = {
  content: 'knowledge_gap',
  misread: 'misread_question',
  timing: 'timing',
  reasoning: 'reasoning_path',
}

/** One miss whose cause you confirmed. */
export interface ConfirmedMiss {
  cause: CauseId
  source: 'mistake' | 'debrief'
  at: string
  code: string | null
  attemptId: string | null
}

export interface RecoveryInput {
  attempts: QuestionAttempt[]
  mistakes: Mistake[]
  debrief: DebriefItem[]
  training: TrainingEntry[]
  answered: PracticeQuestion[]
  now?: number
}

/** A cause counts as recurring at this many confirmed misses. */
export const RECUR_MIN = 3
/** A cause in the same AAMC area counts as a repeat spot at this many. */
export const SPOT_MIN = 2
/** Questions in a recovery training set. */
export const SESSION_SIZE = 15
const DAY = 86_400_000

export function confirmedMisses(input: Pick<RecoveryInput, 'attempts' | 'mistakes' | 'debrief'>): ConfirmedMiss[] {
  const attempts = new Map(input.attempts.map((a) => [a.id, a]))
  const out: ConfirmedMiss[] = []
  for (const m of input.mistakes) {
    if (m.mistake_type === 'lucky_guess') continue
    const a = m.attempt_id ? attempts.get(m.attempt_id) : undefined
    out.push({ cause: m.mistake_type, source: 'mistake', at: a?.attempted_at ?? m.created_at, code: a?.category_code ?? null, attemptId: m.attempt_id })
  }
  for (const d of input.debrief) out.push({ cause: DEBRIEF_CAUSE[d.kind], source: 'debrief', at: d.created_at, code: null, attemptId: null })
  return out
}

export interface CauseRow {
  cause: CauseId
  total: number
  /** Last 30 days, and the 30 days before that. */
  last30: number
  prev30: number
  fromDebrief: number
}

export function causeRows(misses: ConfirmedMiss[], now = Date.now()): CauseRow[] {
  const map = new Map<CauseId, CauseRow>()
  for (const m of misses) {
    const r = map.get(m.cause) ?? { cause: m.cause, total: 0, last30: 0, prev30: 0, fromDebrief: 0 }
    r.total++
    const age = now - Date.parse(m.at)
    if (age <= 30 * DAY) r.last30++
    else if (age <= 60 * DAY) r.prev30++
    if (m.source === 'debrief') r.fromDebrief++
    map.set(m.cause, r)
  }
  return [...map.values()].sort((a, b) => b.total - a.total || b.last30 - a.last30)
}

export interface GroupRow { group: CauseGroup; total: number }

export function groupRows(rows: CauseRow[]): GroupRow[] {
  const totals = new Map<CauseGroup, number>()
  for (const r of rows) totals.set(CAUSES[r.cause].group, (totals.get(CAUSES[r.cause].group) ?? 0) + r.total)
  return [...totals.entries()].map(([group, total]) => ({ group, total })).sort((a, b) => b.total - a.total)
}

/** The same cause in the same AAMC area, SPOT_MIN+ times. */
export interface RepeatSpot { cause: CauseId; code: string; count: number }

export function repeatSpots(misses: ConfirmedMiss[]): RepeatSpot[] {
  const map = new Map<string, RepeatSpot>()
  for (const m of misses) {
    if (!m.code) continue
    const k = `${m.cause}|${m.code}`
    const s = map.get(k) ?? { cause: m.cause, code: m.code, count: 0 }
    s.count++
    map.set(k, s)
  }
  return [...map.values()].filter((s) => s.count >= SPOT_MIN).sort((a, b) => b.count - a.count)
}

export interface AnswerChange { first: number; final: number; answer: number; code: string | null; setTitle: string }

const isIndex = (v: unknown): v is number => typeof v === 'number' && Number.isInteger(v) && v >= 0 && v < 10

export function readChange(e: Pick<TrainingEntry, 'kind' | 'data'>): AnswerChange | null {
  if (e.kind !== 'answer_change') return null
  const d = e.data as Record<string, unknown>
  if (!isIndex(d.first) || !isIndex(d.final) || !isIndex(d.answer)) return null
  return { first: d.first, final: d.final, answer: d.answer, code: typeof d.code === 'string' ? d.code : null, setTitle: typeof d.setTitle === 'string' ? d.setTitle : '' }
}

export interface ChangeSummary {
  /** Recorded exactly in timed tests and exams. */
  rightToWrong: number
  wrongToRight: number
  wrongToWrong: number
  /** Logged by hand in the Question Bank ("changed answer"): the first choice isn't stored, so a wrong final answer can't be split. */
  manualEndedRight: number
  manualEndedWrong: number
  /** Blind Review: timed answer vs your untimed second look. */
  blindBroke: number
  blindFixed: number
  /** Predict the Answer: your prediction was right but a choice talked you out of it. */
  predictMisled: number
  /** Full-length debrief misses where you said you changed your answer. */
  debriefChanged: number
}

export function answerChanges(input: Pick<RecoveryInput, 'attempts' | 'training' | 'debrief'>): ChangeSummary {
  const s: ChangeSummary = { rightToWrong: 0, wrongToRight: 0, wrongToWrong: 0, manualEndedRight: 0, manualEndedWrong: 0, blindBroke: 0, blindFixed: 0, predictMisled: 0, debriefChanged: 0 }
  const logged = new Set<string>()
  for (const e of input.training) {
    const c = readChange(e)
    if (c) {
      if (e.attempt_id) logged.add(e.attempt_id)
      if (c.first === c.answer) s.rightToWrong++
      else if (c.final === c.answer) s.wrongToRight++
      else s.wrongToWrong++
      continue
    }
    const b = readBlind(e)
    if (b) {
      const o = blindOutcome(b)
      if (o === 'broke') s.blindBroke++
      if (o === 'fixed') s.blindFixed++
      continue
    }
    const p = readPredict(e)
    if (p && outcome(p) === 'misled') s.predictMisled++
  }
  for (const a of input.attempts) {
    if (!a.changed_answer || logged.has(a.id)) continue
    if (a.is_correct) s.manualEndedRight++
    else s.manualEndedWrong++
  }
  s.debriefChanged = input.debrief.filter((d) => d.pick_reason === 'changed_answer').length
  return s
}

export interface TimingSummary {
  /** Misses you tagged "Timing pressure" in the Mistake Notebook. */
  tagged: number
  /** Full-length misses sorted as Timing, or where you said you rushed. */
  debrief: number
  /** Timed misses you got right on Blind Review with no clock. */
  blindFixed: number
  total: number
}

export function timingLosses(misses: ConfirmedMiss[], input: Pick<RecoveryInput, 'debrief' | 'training'>): TimingSummary {
  const tagged = misses.filter((m) => m.source === 'mistake' && m.cause === 'timing').length
  const debrief = input.debrief.filter((d) => d.kind === 'timing' || d.pick_reason === 'rushed').length
  let blindFixed = 0
  for (const e of input.training) {
    const b = readBlind(e)
    if (b && blindOutcome(b) === 'fixed') blindFixed++
  }
  return { tagged, debrief, blindFixed, total: tagged + debrief + blindFixed }
}

export interface GuessSummary {
  /** Right answers you rated "Guessed". */
  guessedRight: number
  /** Right answers rated "Unsure" or "Between two". */
  halfSureRight: number
  /** All answers rated "Guessed", and how often they were right. */
  guesses: Proportion
  /** Mistake Notebook entries typed "Correct by guessing". */
  logged: number
}

export function guessing(input: Pick<RecoveryInput, 'attempts' | 'mistakes'>): GuessSummary {
  const guessed = input.attempts.filter((a) => a.confidence === 'guessed')
  return {
    guessedRight: guessed.filter((a) => a.is_correct).length,
    halfSureRight: input.attempts.filter((a) => a.is_correct && (a.confidence === 'unsure' || a.confidence === 'between_two')).length,
    guesses: proportionOf(guessed, (a) => a.is_correct),
    logged: input.mistakes.filter((m) => m.mistake_type === 'lucky_guess').length,
  }
}

export interface Overview {
  /** Every wrong answer logged (practice, timed tests, exams, by hand) plus full-length debrief misses. */
  missed: number
  confirmed: number
  /** Wrong answers with no cause confirmed yet. */
  unconfirmed: number
  avoidable: number
}

export function overview(misses: ConfirmedMiss[], input: Pick<RecoveryInput, 'attempts'>): Overview {
  const withCause = new Set(misses.flatMap((m) => (m.attemptId ? [m.attemptId] : [])))
  const wrong = input.attempts.filter((a) => !a.is_correct)
  const debrief = misses.filter((m) => m.source === 'debrief').length
  const unconfirmed = wrong.filter((a) => !withCause.has(a.id)).length
  return {
    missed: wrong.length + debrief,
    confirmed: misses.length,
    unconfirmed,
    avoidable: misses.filter((m) => CAUSES[m.cause].avoidable).length,
  }
}

/** A corrective exercise for one cause, with where to do it. */
export interface Exercise { title: string; how: string; to: string; linkLabel: string; taskType: NonNullable<NewStudyTask['task_type']>; minutes: number }

export const EXERCISES: Record<CauseId | 'trap' | 'guess' | 'change', Exercise> = {
  knowledge_gap: { title: 'Blank-page recall, then cards for the gaps', how: 'Write everything you know about the topic from memory, reveal the outline, and make a flashcard for each fact you missed.', to: '/recall', linkLabel: 'Open Blank-page Recall', taskType: 'content_review', minutes: 30 },
  conceptual: { title: 'Reverse flashcards on the mechanism', how: 'Start from the answer and rebuild the mechanism and the why. Misconceptions show up when you have to explain the cause.', to: '/training/reverse', linkLabel: 'Play reverse cards', taskType: 'flashcards', minutes: 20 },
  formula_recall: { title: 'Equation Drills', how: 'Short drills on the equations you forget, until you can write them cold.', to: '/equations', linkLabel: 'Open Equation Drills', taskType: 'flashcards', minutes: 15 },
  vocabulary: { title: 'Confusion Library side-by-sides', how: 'Put the terms you mix up side by side and sort examples into each.', to: '/confusions', linkLabel: 'Open the Confusion Library', taskType: 'content_review', minutes: 15 },
  misread_question: { title: 'Distractor Detective drill', how: 'Explain why each wrong choice is wrong. Watch for “Answers a different question”: re-read the last line of the stem before you pick.', to: '/training/detective', linkLabel: 'Start the drill', taskType: 'practice_questions', minutes: 15 },
  passage_comprehension: { title: 'Passage mapping on CARS and science passages', how: 'One line per paragraph: the main point and the author’s stance, before any question.', to: '/cars', linkLabel: 'Open CARS', taskType: 'cars_passages', minutes: 30 },
  graph_interpretation: { title: 'Data Drills', how: 'Read axes, units and the legend first, then trace the exact row or line.', to: '/data-drills', linkLabel: 'Open Data Drills', taskType: 'practice_questions', minutes: 20 },
  experimental_reasoning: { title: 'Experiment Passages', how: 'Name the independent and dependent variables, the control and the conclusion before the questions.', to: '/experiments', linkLabel: 'Open Experiment Passages', taskType: 'practice_questions', minutes: 30 },
  incorrect_assumption: { title: 'Distractor Detective: unsupported assumptions', how: 'For every choice, point to the line that supports it. No line, no answer.', to: '/training/detective', linkLabel: 'Start the drill', taskType: 'practice_questions', minutes: 15 },
  reasoning_path: { title: 'Variations of the questions you reasoned wrong', how: 'Make AI variations of a missed question and solve them, writing each step before choosing.', to: '/training', linkLabel: 'Open Question Training', taskType: 'practice_questions', minutes: 20 },
  calculation: { title: 'Mental Math', how: 'No-calculator skills (scientific notation, logs, ratios) until estimates are quick and sure.', to: '/mental-math', linkLabel: 'Open Mental Math', taskType: 'practice_questions', minutes: 15 },
  careless: { title: 'Predict the Answer mode', how: 'Write your own answer before the choices show; then check sign, units and the stem before you pick.', to: '/practice', linkLabel: 'Open Practice Sets', taskType: 'practice_questions', minutes: 20 },
  timing: { title: 'Timing Drills with skip-and-return', how: 'A per-question clock; skip a question once it passes the target and come back at the end.', to: '/drills', linkLabel: 'Open Timing Drills', taskType: 'practice_questions', minutes: 30 },
  overthinking: { title: 'Timing Drills with a target per question', how: 'Commit when you have a reason, flag and move on when you don’t.', to: '/drills', linkLabel: 'Open Timing Drills', taskType: 'practice_questions', minutes: 20 },
  second_guessing: { title: 'Blind Review after your next timed set', how: 'Re-answer flagged questions with no clock and compare. Only change an answer for a concrete reason in the passage or stem.', to: '/practice', linkLabel: 'Open Practice Sets', taskType: 'practice_questions', minutes: 20 },
  overconfidence: { title: 'Confidence Calibration check', how: 'Look at the areas where “sure” was wrong, and slow down on those question types.', to: '/calibration', linkLabel: 'Open Confidence Calibration', taskType: 'exam_review', minutes: 15 },
  trap: { title: 'Distractor Detective drill', how: 'Name the trap behind every wrong choice; naming it on purpose is how you start spotting it.', to: '/training/detective', linkLabel: 'Start the drill', taskType: 'practice_questions', minutes: 15 },
  guess: { title: 'Redo the questions you got right by guessing', how: 'A right guess is not yet a known answer. Redo them and make a card for the fact you were missing.', to: '/exam-review', linkLabel: 'Open Exam Review', taskType: 'exam_review', minutes: 20 },
  change: { title: 'Answer-change rule', how: 'You changed more right answers to wrong ones than the other way. Keep your first answer unless you find a specific line that proves it wrong.', to: '/practice', linkLabel: 'Open Practice Sets', taskType: 'practice_questions', minutes: 20 },
}

export interface Recommendation {
  key: string
  exercise: Exercise
  /** The numbers behind it, in words. */
  evidence: string
  task: NewStudyTask & { scheduled_date: string }
  weight: number
}

function task(e: Exercise, why: string, today: string): Recommendation['task'] {
  return { title: `🎯 ${e.title}`.slice(0, 200), task_type: e.taskType, priority: 'high', scheduled_date: today, estimated_minutes: e.minutes, notes: `From the Point Recovery Center: ${why}`.slice(0, 2000) }
}

/** Corrective exercises for your most frequent confirmed causes, traps, guesses and answer changes; most common first. */
export function recommendations(rows: CauseRow[], traps: TrapCount[], changes: ChangeSummary, guess: GuessSummary, today: string, max = 5): Recommendation[] {
  const out: Recommendation[] = []
  for (const r of rows.filter((x) => x.total >= 2)) {
    const why = `${r.total} misses confirmed as “${CAUSES[r.cause].label}” (${r.last30} in the last 30 days).`
    out.push({ key: r.cause, exercise: EXERCISES[r.cause], evidence: why, task: task(EXERCISES[r.cause], why, today), weight: r.total + r.last30 })
  }
  const top = traps[0]
  if (top && top.count >= TRAP_MIN) {
    const why = `The “${trapInfo(top.trap).label}” trap caught you ${top.count} times.`
    out.push({ key: `trap:${top.trap}`, exercise: { ...EXERCISES.trap, how: `${EXERCISES.trap.how} Defense: ${trapInfo(top.trap).defense}` }, evidence: why, task: task(EXERCISES.trap, why, today), weight: top.count + top.recent })
  }
  const lost = changes.rightToWrong + changes.blindBroke
  const gained = changes.wrongToRight + changes.blindFixed
  if (lost >= 2 && lost > gained) {
    const why = `${lost} right answers changed to wrong vs ${gained} wrong changed to right.`
    out.push({ key: 'change', exercise: EXERCISES.change, evidence: why, task: task(EXERCISES.change, why, today), weight: lost * 2 })
  }
  if (guess.guessedRight >= 3) {
    const why = `${guess.guessedRight} questions right by guessing: they count as right but aren’t known yet.`
    out.push({ key: 'guess', exercise: EXERCISES.guess, evidence: why, task: task(EXERCISES.guess, why, today), weight: guess.guessedRight })
  }
  // One card per destination, keeping the strongest reason.
  const seen = new Set<string>()
  return out
    .sort((a, b) => b.weight - a.weight)
    .filter((r) => (seen.has(r.exercise.title) ? false : (seen.add(r.exercise.title), true)))
    .slice(0, max)
}

export interface SessionPick { item: ReviewItem; why: string }

/**
 * Questions for a personalized recovery set: missed questions whose confirmed
 * cause is one of your top causes, questions where you named a trap, right
 * answers you changed to wrong, and right guesses. Each appears once (by its
 * latest answer); ones you have since answered right with confidence are left out.
 */
export function sessionQuestions(input: RecoveryInput, rows: CauseRow[], size = SESSION_SIZE): SessionPick[] {
  const top = new Set(rows.slice(0, 3).map((r) => r.cause))
  const byAttempt = new Map(input.answered.filter((q) => q.attempt_id).map((q) => [q.attempt_id!, q]))
  const byId = new Map(input.answered.map((q) => [q.id, q]))
  const why = new Map<string, string>()
  const add = (q: PracticeQuestion | undefined, reason: string) => {
    if (!q) return
    const k = questionKey(q)
    if (!why.has(k)) why.set(k, reason)
  }
  for (const m of input.mistakes) {
    if (m.attempt_id && m.mistake_type !== 'lucky_guess' && top.has(m.mistake_type)) add(byAttempt.get(m.attempt_id), CAUSES[m.mistake_type].label)
  }
  for (const e of input.training) {
    const c = readChange(e)
    if (c && c.first === c.answer) add(e.question_ref ? byId.get(e.question_ref) : undefined, 'Changed a right answer')
    const d = readDistractor(e)
    if (d?.mode === 'fell') add(e.question_ref ? byId.get(e.question_ref) : undefined, `Trap: ${trapInfo(d.trap as TrapId).label}`)
  }
  for (const q of input.answered) if (q.is_correct && q.confidence === 'guessed') add(q, 'Right by guessing')
  const items = reviewItems(input.answered)
  return items
    .filter((it) => why.has(questionKey(it.latest)) && !(it.latest.is_correct && it.latest.confidence && isConfident(it.latest.confidence)))
    .map((item) => ({ item, why: why.get(questionKey(item.latest))! }))
    .slice(0, size)
}

export const areaLabel = (code: string) => `${code} · ${categoryTitle(code)}`
