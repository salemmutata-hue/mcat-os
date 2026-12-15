import type { FlashcardReview, QuestionAttempt, Reflection, StudySession } from '@/data/types'
import { addDays, parseDateKey, toDateKey } from '@/lib/dates'
import { proportion, type Proportion } from '@/lib/stats'

/**
 * Training Load & Readiness, Garmin-style, from your own records only.
 *
 * Daily load = minutes in your Study Log + flashcard review time + question
 * time from answers (only on days with no question session in the Study Log,
 * so nothing is counted twice).
 * Acute load = the last 7 days. Chronic load = the weekly average of the last
 * 28 days. Their ratio says whether this week is below, at or above your usual.
 * The 0.8–1.3 "productive" band is a rule of thumb borrowed from sports
 * training load research, not an MCAT finding; the page says so.
 */

export const PREF_KEY = 'recoveryLog'
export const MAX_LOG = 120
/** Days of records needed before the ratio is shown. */
export const BASELINE_DAYS = 14

export interface RecoveryEntry {
  day: string
  /** Hours slept last night. */
  sleep: number | null
  /** 1 = drained … 5 = fresh. */
  energy: number | null
}

export function readRecovery(prefs: Record<string, unknown> | undefined): RecoveryEntry[] {
  const raw = prefs?.[PREF_KEY]
  if (!Array.isArray(raw)) return []
  return raw.filter((e): e is RecoveryEntry => e && typeof e === 'object' && /^\d{4}-\d{2}-\d{2}$/.test(e.day))
}

export function addRecovery(log: RecoveryEntry[], e: RecoveryEntry): RecoveryEntry[] {
  return [e, ...log.filter((x) => x.day !== e.day)].sort((a, b) => b.day.localeCompare(a.day)).slice(0, MAX_LOG)
}

const QUESTION_KINDS = new Set(['practice_questions', 'cars_passages', 'practice_exam'])
const dayOf = (iso: string) => toDateKey(new Date(iso))

export interface LoadDay {
  day: string
  minutes: number
  questions: number
}

export interface LoadInput {
  today: string
  sessions: Pick<StudySession, 'started_at' | 'actual_minutes' | 'activity_type'>[]
  reviews: Pick<FlashcardReview, 'review' | 'duration_ms'>[]
  attempts: Pick<QuestionAttempt, 'attempted_at' | 'time_seconds' | 'is_correct'>[]
}

/** Load per day for the last `n` days, oldest first. */
export function loadDays(input: LoadInput, n = 28): LoadDay[] {
  const days: LoadDay[] = []
  const idx = new Map<string, LoadDay>()
  for (let i = n - 1; i >= 0; i--) {
    const d: LoadDay = { day: toDateKey(addDays(parseDateKey(input.today), -i)), minutes: 0, questions: 0 }
    days.push(d)
    idx.set(d.day, d)
  }
  const questionSessionDays = new Set<string>()
  const sessionMin = new Map<string, number>()
  for (const s of input.sessions) {
    const k = dayOf(s.started_at)
    if (!idx.has(k)) continue
    sessionMin.set(k, (sessionMin.get(k) ?? 0) + (s.actual_minutes ?? 0))
    if (QUESTION_KINDS.has(s.activity_type)) questionSessionDays.add(k)
  }
  const extraSec = new Map<string, number>()
  for (const r of input.reviews) {
    const k = dayOf(r.review)
    if (idx.has(k) && r.duration_ms) extraSec.set(k, (extraSec.get(k) ?? 0) + Math.min(r.duration_ms, 300_000) / 1000)
  }
  for (const a of input.attempts) {
    const k = dayOf(a.attempted_at)
    const d = idx.get(k)
    if (!d) continue
    d.questions++
    if (!questionSessionDays.has(k) && a.time_seconds) extraSec.set(k, (extraSec.get(k) ?? 0) + Math.min(a.time_seconds, 1800))
  }
  for (const d of days) d.minutes = Math.round((sessionMin.get(d.day) ?? 0) + (extraSec.get(d.day) ?? 0) / 60)
  return days
}

export type LoadZone = 'baseline' | 'low' | 'productive' | 'high' | 'overreaching'

export interface LoadStatus {
  acute: number
  /** Weekly average over the last 28 days. */
  chronic: number
  ratio: number | null
  zone: LoadZone
  activeDays: number
}

export function loadStatus(days: LoadDay[]): LoadStatus {
  const last7 = days.slice(-7)
  const acute = last7.reduce((a, d) => a + d.minutes, 0)
  const chronic = Math.round(days.reduce((a, d) => a + d.minutes, 0) / (days.length / 7))
  const firstActive = days.findIndex((d) => d.minutes > 0)
  const activeDays = firstActive < 0 ? 0 : days.length - firstActive
  if (activeDays < BASELINE_DAYS || chronic === 0) return { acute, chronic, ratio: null, zone: 'baseline', activeDays }
  const ratio = Math.round((acute / chronic) * 100) / 100
  const zone: LoadZone = ratio < 0.8 ? 'low' : ratio <= 1.3 ? 'productive' : ratio <= 1.5 ? 'high' : 'overreaching'
  return { acute, chronic, ratio, zone, activeDays }
}

export const ZONES: Record<LoadZone, { label: string; emoji: string; tone: string; advice: string }> = {
  baseline: { label: 'Building your baseline', emoji: '🧱', tone: 'bg-surface-2 text-ink', advice: `Your usual load needs ${BASELINE_DAYS} days of records. Keep logging study time, cards and questions.` },
  low: { label: 'Below your usual', emoji: '🐢', tone: 'bg-tint-1-soft text-tint-1', advice: 'This week is lighter than your last month. Fine for a rest week; otherwise add a block or two.' },
  productive: { label: 'Productive', emoji: '✅', tone: 'bg-tint-5-soft text-tint-5', advice: 'This week is close to what you have been handling. A steady build like this tends to last.' },
  high: { label: 'High', emoji: '⚠️', tone: 'bg-tint-2-soft text-tint-2', advice: 'This week is well above your usual. Keep it if you are sleeping well, and watch for fading accuracy.' },
  overreaching: { label: 'Overreaching', emoji: '🔥', tone: 'bg-tint-4-soft text-tint-4', advice: 'Much more than your usual, very fast. Sudden jumps are when burnout and sloppy misses show up. Plan a lighter day.' },
}

export type Signal = 'good' | 'ok' | 'low' | 'unknown'

export interface Readiness {
  sleep: { value: number | null; signal: Signal }
  energy: { value: number | null; signal: Signal; from: 'today' | 'check-in' | null }
  load: { signal: Signal }
  /** The weakest known part decides the day. */
  verdict: 'go' | 'normal' | 'light' | 'unknown'
}

/** Today's readiness from last night's sleep, your energy (or yesterday's check-in mood) and this week's load. */
export function readiness(today: string, log: RecoveryEntry[], reflections: Pick<Reflection, 'day' | 'mood'>[], status: LoadStatus): Readiness {
  const entry = log.find((e) => e.day === today)
  const sleepV = entry?.sleep ?? null
  const sleep: Signal = sleepV == null ? 'unknown' : sleepV >= 7 ? 'good' : sleepV >= 6 ? 'ok' : 'low'
  const yesterday = toDateKey(addDays(parseDateKey(today), -1))
  const mood = reflections.find((r) => r.day === yesterday)?.mood ?? null
  const energyV = entry?.energy ?? mood
  const energy: Signal = energyV == null ? 'unknown' : energyV >= 4 ? 'good' : energyV === 3 ? 'ok' : 'low'
  const load: Signal = status.zone === 'baseline' ? 'unknown' : status.zone === 'productive' || status.zone === 'low' ? 'good' : status.zone === 'high' ? 'ok' : 'low'
  const known = [sleep, energy, load].filter((s) => s !== 'unknown')
  const verdict = known.length === 0 ? 'unknown' : known.includes('low') ? 'light' : known.includes('ok') ? 'normal' : 'go'
  return { sleep: { value: sleepV, signal: sleep }, energy: { value: energyV, signal: energy, from: entry?.energy != null ? 'today' : mood != null ? 'check-in' : null }, load: { signal: load }, verdict }
}

export const VERDICT = {
  go: { emoji: '🟢', label: 'Ready to push', advice: 'Good day for a full-length, a long timed block or the hardest topic on your list.' },
  normal: { emoji: '🟡', label: 'Normal day', advice: 'Do the plan as written. Save the hardest block for when you feel fresh.' },
  light: { emoji: '🔴', label: 'Go light', advice: 'Reviews, cards and short untimed sets today. A hard sitting now mostly measures tiredness.' },
  unknown: { emoji: '⚪', label: 'Not enough to go on', advice: 'Add last night’s sleep and how you feel to get a readiness read.' },
} as const

export interface WeekAccuracy { from: string; p: Proportion }

/** Accuracy per Monday-to-Sunday week, oldest first (last `n` weeks, this week included). */
export function weeklyAccuracy(attempts: LoadInput['attempts'], today: string, n = 8): WeekAccuracy[] {
  const t = parseDateKey(today)
  const monday = addDays(t, -((t.getDay() + 6) % 7))
  const out: WeekAccuracy[] = []
  for (let i = n - 1; i >= 0; i--) {
    const from = toDateKey(addDays(monday, -7 * i))
    const to = toDateKey(addDays(monday, -7 * i + 6))
    const list = attempts.filter((a) => { const d = dayOf(a.attempted_at); return d >= from && d <= to })
    out.push({ from, p: proportion(list.filter((a) => a.is_correct).length, list.length) })
  }
  return out
}
