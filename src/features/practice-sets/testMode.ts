import type { Confidence } from '@/data/catalog'
import type { PracticeQuestion } from '@/data/types'

/**
 * Real exam pace, from the AAMC section overviews (checked 2026-12-09):
 * science sections are 59 questions in 95 minutes; CARS is 53 questions in 90 minutes.
 */
export const SCIENCE_SECONDS_PER_QUESTION = (95 * 60) / 59
export const CARS_SECONDS_PER_QUESTION = (90 * 60) / 53

/** Time allowed for a timed test of these questions, at the AAMC pace of their section (`carsSet`: a CARS set whose questions may have no CARS tag). */
export function timeLimitSeconds(questions: Pick<PracticeQuestion, 'category_codes'>[], carsSet = false): number {
  const cars = carsSet || questions.length > 0 && questions.every((q) => q.category_codes.length > 0 && q.category_codes.every((c) => c.startsWith('CARS')))
  return Math.round(questions.length * (cars ? CARS_SECONDS_PER_QUESTION : SCIENCE_SECONDS_PER_QUESTION))
}

/** "1:05:09" or "4:07". */
export function formatClock(seconds: number): string {
  const s = Math.max(0, Math.floor(seconds))
  const h = Math.floor(s / 3600)
  const m = Math.floor((s % 3600) / 60)
  const sec = String(s % 60).padStart(2, '0')
  return h ? `${h}:${String(m).padStart(2, '0')}:${sec}` : `${m}:${sec}`
}

/** A timed test in progress, kept in this browser until the test ends and the answers are saved. */
export interface TestDraft {
  version: 1
  setId: string
  limitSeconds: number
  /** Seconds used so far (the clock pauses while the page is closed). */
  usedSeconds: number
  answers: Record<string, number>
  confidence: Record<string, Confidence>
  flags: string[]
  /** Choices crossed out, per question. */
  struck: Record<string, number[]>
  /** Text the user highlighted, per question (passage and question). */
  highlights: Record<string, string[]>
  /** Seconds spent on each question. */
  timeOn: Record<string, number>
  current: number
  /** Test-day mode (full-length exams): no pause and an exam-style screen. */
  testDay?: boolean
  /** Timing drills: the target seconds per question, shown as a per-question clock. */
  drill?: { perQuestion: number; skipReturn?: boolean }
  /** Skip-and-return drills: questions skipped once they passed the target time. */
  skipped?: string[]
  /** Skipped questions you have come back to on the return pass. */
  revisited?: string[]
  /** The first choice you picked on each question, so answer changes can be counted. */
  first?: Record<string, number>
  /** Times each question was opened (reading performance: revisits). */
  visits?: Record<string, number>
  /** Seconds on a question when you first picked an answer there (reading time on a passage's first question). */
  firstPickAt?: Record<string, number>
  /** Daily CARS passage: its difficulty level on the ladder. */
  carsLevel?: number
}

/** Picks a choice, remembering the first one you ever picked on that question. */
export function choose(d: TestDraft, id: string, choice: number): TestDraft {
  const first = d.first ?? {}
  const at = d.firstPickAt ?? {}
  return { ...d, answers: { ...d.answers, [id]: choice }, first: id in first ? first : { ...first, [id]: choice }, firstPickAt: id in at ? at : { ...at, [id]: d.timeOn[id] ?? 0 } }
}

/** The first choice on a question when your final answer differs from it, else null. */
export function changedFrom(d: Pick<TestDraft, 'answers' | 'first'>, id: string): number | null {
  const first = d.first?.[id]
  const final = d.answers[id]
  return first != null && final != null && first !== final ? first : null
}

const key = (setId: string) => `mcat-os:test:${setId}`

export function newDraft(setId: string, limitSeconds: number, drill?: TestDraft['drill']): TestDraft {
  return { version: 1, setId, limitSeconds, usedSeconds: 0, answers: {}, confidence: {}, flags: [], struck: {}, highlights: {}, timeOn: {}, current: 0, ...(drill ? { drill } : {}) }
}

/** Where a timing drill stands: seconds on this question, and ahead (+) or behind (−) the pace overall. */
export function drillPace(d: TestDraft, questionId: string | undefined): { onThis: number; target: number; ahead: number } | null {
  if (!d.drill) return null
  const target = d.drill.perQuestion
  // Pace: each answered question earns its share of time; the one on screen earns it once you move on.
  const done = Object.keys(d.answers).filter((id) => id !== questionId).length
  return { onThis: questionId ? (d.timeOn[questionId] ?? 0) : 0, target, ahead: Math.round(done * target - (d.usedSeconds - (questionId ? (d.timeOn[questionId] ?? 0) : 0))) }
}

export function loadDraft(setId: string): TestDraft | null {
  try {
    const raw = localStorage.getItem(key(setId))
    if (!raw) return null
    const d = JSON.parse(raw) as TestDraft
    return d && d.version === 1 && d.setId === setId ? d : null
  } catch {
    return null
  }
}

export function saveDraft(d: TestDraft) {
  try {
    localStorage.setItem(key(d.setId), JSON.stringify(d))
  } catch {
    // Storage full or blocked: the test still works, it just won't survive a reload.
  }
}

export function clearDraft(setId: string) {
  localStorage.removeItem(key(setId))
}

/** Answered questions that still need a confidence rating before the test can be saved. */
export function unrated(d: TestDraft): string[] {
  return Object.keys(d.answers).filter((id) => !d.confidence[id])
}

/** Score of a finished test: omitted questions count as not correct (raw percent of all questions). */
export function testScore(questions: Pick<PracticeQuestion, 'id' | 'answer'>[], d: TestDraft) {
  const answered = questions.filter((q) => d.answers[q.id] != null).length
  const correct = questions.filter((q) => d.answers[q.id] === q.answer).length
  return { total: questions.length, answered, omitted: questions.length - answered, correct, percent: questions.length ? Math.round((correct / questions.length) * 100) : null }
}

/** Splits text around highlighted snippets, for rendering marks. */
export function splitHighlights(text: string, marks: string[]): { text: string; marked: boolean }[] {
  const ranges: [number, number][] = []
  for (const m of marks) {
    if (!m) continue
    let from = 0
    for (;;) {
      const at = text.indexOf(m, from)
      if (at < 0) break
      ranges.push([at, at + m.length])
      from = at + m.length
    }
  }
  if (!ranges.length) return [{ text, marked: false }]
  ranges.sort((a, b) => a[0] - b[0])
  const merged: [number, number][] = []
  for (const r of ranges) {
    const last = merged[merged.length - 1]
    if (last && r[0] <= last[1]) last[1] = Math.max(last[1], r[1])
    else merged.push([...r])
  }
  const out: { text: string; marked: boolean }[] = []
  let pos = 0
  for (const [a, b] of merged) {
    if (a > pos) out.push({ text: text.slice(pos, a), marked: false })
    out.push({ text: text.slice(a, b), marked: true })
    pos = b
  }
  if (pos < text.length) out.push({ text: text.slice(pos), marked: false })
  return out
}
