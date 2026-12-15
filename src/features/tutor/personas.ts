import type { Repository } from '@/data/repository'
import type { Profile, StudentLevel, StudentMove, StudySession, StudyTask } from '@/data/types'
import { addDays, daysUntil, startOfWeek, toDateKey, todayKey } from '@/lib/dates'

export type TutorPersona = 'none' | 'professor' | 'examiner' | 'researcher' | 'socratic' | 'skeptic' | 'storyteller' | 'surgeon' | 'coach'

/**
 * The tutor's personalities. They all use the same AI function and the same
 * grounding rules (answers only from your read books); only the voice and the
 * way of teaching change. The function holds the full instructions.
 */
export const PERSONAS: { id: Exclude<TutorPersona, 'none'>; name: string; emoji: string; tint: number; does: string; catchphrase: string; example: string }[] = [
  { id: 'professor', name: 'The Professor', emoji: '👩‍🏫', tint: 0, does: 'Detailed scientific instruction', catchphrase: '"Now, notice something lovely here…"', example: 'Why does a competitive inhibitor raise Km?' },
  { id: 'examiner', name: 'The Examiner', emoji: '🧐', tint: 1, does: 'Hard questions, minimal help', catchphrase: '"Correct. Next: what if the pH drops?"', example: 'Test me on oxidative phosphorylation.' },
  { id: 'researcher', name: 'The Researcher', emoji: '🔬', tint: 2, does: 'Experiments and data interpretation', catchphrase: '"Let\'s look at the data…"', example: 'How would you show an enzyme is allosteric?' },
  { id: 'socratic', name: 'The Socratic Tutor', emoji: '🏛️', tint: 3, does: 'Learning through guided questions', catchphrase: '"What do you think happens next?"', example: 'Help me figure out why water has a high boiling point.' },
  { id: 'skeptic', name: 'The Skeptic', emoji: '🤨', tint: 4, does: 'Challenges assumptions and reasoning', catchphrase: '"Hold on. Is that always true?"', example: 'Endothermic reactions are never spontaneous, right?' },
  { id: 'storyteller', name: 'The Storyteller', emoji: '📖', tint: 5, does: 'Analogies and memorable explanations', catchphrase: '"Picture a nightclub with one bouncer…"', example: 'Explain the sodium-potassium pump.' },
  { id: 'surgeon', name: 'The Surgeon', emoji: '🩺', tint: 0, does: 'Foundational science connected to medicine', catchphrase: '"This is why, in the OR…"', example: 'Why does hyperventilation cause tingling?' },
  { id: 'coach', name: 'The Accountability Coach', emoji: '📣', tint: 1, does: 'Your progress and study commitments', catchphrase: '"One small promise for the next 24 hours."', example: 'How did my week go, and what should I commit to?' },
]

export function personaOf(id: string | null | undefined) {
  return PERSONAS.find((p) => p.id === id) ?? null
}

/** The label written in front of a saved question, so the chat history shows who answered. */
export function personaLabel(id: TutorPersona): string {
  const p = personaOf(id)
  return p ? `${p.emoji} ${p.name} · ` : ''
}

/**
 * Plain facts for the Accountability Coach, only from the student's own log:
 * minutes this week vs goal, sessions, tasks done and overdue, days to the exam.
 * Nothing is estimated; a missing number is left out.
 */
export function progressFacts(data: { profile: Profile | null; sessions: StudySession[]; tasks: StudyTask[] }, now: Date = new Date()): string {
  const today = todayKey(now)
  const weekStart = toDateKey(startOfWeek(now))
  const lastWeekStart = toDateKey(addDays(startOfWeek(now), -7))
  const day = (iso: string) => toDateKey(new Date(iso))
  const thisWeek = data.sessions.filter((s) => day(s.started_at) >= weekStart)
  const lastWeek = data.sessions.filter((s) => day(s.started_at) >= lastWeekStart && day(s.started_at) < weekStart)
  const minutes = (ss: StudySession[]) => ss.reduce((n, s) => n + (s.actual_minutes || 0), 0)
  const out: string[] = [`Today: ${today}`]
  const goal = data.profile?.weekly_hours_goal
  out.push(`Study logged this week (since ${weekStart}): ${minutes(thisWeek)} minutes in ${thisWeek.length} session${thisWeek.length === 1 ? '' : 's'}${goal ? ` (weekly goal: ${goal} hours = ${goal * 60} minutes)` : ' (no weekly goal set)'}`)
  out.push(`Study logged last week: ${minutes(lastWeek)} minutes in ${lastWeek.length} session${lastWeek.length === 1 ? '' : 's'}`)
  const days = new Set(data.sessions.map((s) => day(s.started_at)))
  let streak = 0
  for (let d = days.has(today) ? now : addDays(now, -1); days.has(toDateKey(d)); d = addDays(d, -1)) streak++
  out.push(`Days in a row with logged study (up to ${days.has(today) ? 'today' : 'yesterday'}): ${streak}`)
  const q = thisWeek.reduce((a, s) => ({ done: a.done + (s.questions_completed ?? 0), right: a.right + (s.questions_correct ?? 0) }), { done: 0, right: 0 })
  if (q.done) out.push(`Questions logged this week: ${q.done}, ${q.right} correct`)
  const open = data.tasks.filter((t) => t.status === 'todo' || t.status === 'in_progress')
  const dueToday = open.filter((t) => t.scheduled_date === today)
  const overdue = open.filter((t) => t.scheduled_date && t.scheduled_date < today)
  const doneThisWeek = data.tasks.filter((t) => t.status === 'done' && t.completed_at && day(t.completed_at) >= weekStart)
  out.push(`Planner tasks: ${doneThisWeek.length} done this week, ${dueToday.length} still open today, ${overdue.length} overdue`)
  if (dueToday.length) out.push(`Open today: ${dueToday.slice(0, 6).map((t) => t.title).join('; ')}`)
  if (overdue.length) out.push(`Overdue: ${overdue.slice(0, 6).map((t) => `${t.title} (${t.scheduled_date})`).join('; ')}`)
  if (data.profile?.exam_date) out.push(`Exam date: ${data.profile.exam_date} (${daysUntil(data.profile.exam_date, now)} days away)`)
  if (data.profile?.target_score) out.push(`Target score: ${data.profile.target_score}`)
  return out.join('\n')
}

/** Loads the facts the Accountability Coach may use. */
export async function loadProgress(repo: Repository, now: Date = new Date()): Promise<string> {
  const since = addDays(startOfWeek(now), -7).toISOString()
  const [profile, sessions, tasks] = await Promise.all([
    repo.getProfile().catch(() => null),
    repo.listSessions({ since }),
    repo.listTasks({ from: toDateKey(addDays(now, -30)), to: toDateKey(now) }),
  ])
  return progressFacts({ profile, sessions, tasks }, now)
}

/* ---------- Teach Me, Professor Salem ---------- */

export const LEVELS: { id: StudentLevel; student: string; who: string; emoji: string; tint: number; blurb: string }[] = [
  { id: 'kid', student: 'Maya', who: 'a curious 10-year-old', emoji: '🧒', tint: 4, blurb: 'No jargon allowed. Expect a lot of "but why?"' },
  { id: 'undergrad', student: 'Jordan', who: 'an undergrad student', emoji: '🎓', tint: 2, blurb: 'Wants the mechanism, step by step, and an example.' },
  { id: 'examiner', student: 'Dr. Reyes', who: 'an MCAT examiner', emoji: '🧑‍⚖️', tint: 3, blurb: 'Probes edge cases, units, graphs and traps.' },
]

export const MOVES: Record<StudentMove, { label: string; emoji: string }> = {
  question: { label: 'Question', emoji: '❓' },
  challenge: { label: 'Challenge', emoji: '🤨' },
  example: { label: 'Example, please', emoji: '💡' },
  confused: { label: 'Confused', emoji: '😵‍💫' },
  got_it: { label: 'Got it!', emoji: '🎉' },
}

/** Must match STUDENT_TURNS in the ai function: teacher messages before class ends. */
export const CLASS_TURNS = 5

const LADDER_KEY = 'mcat-os:teach-ladder'

/** Which levels you have finished teaching for a topic (this browser). */
export function ladderFor(topic: string): StudentLevel[] {
  try {
    const all = JSON.parse(localStorage.getItem(LADDER_KEY) || '{}') as Record<string, StudentLevel[]>
    return all[topic.trim().toLowerCase()] ?? []
  } catch {
    return []
  }
}

export function markLadder(topic: string, level: StudentLevel): StudentLevel[] {
  const key = topic.trim().toLowerCase()
  if (!key) return []
  let all: Record<string, StudentLevel[]> = {}
  try {
    all = JSON.parse(localStorage.getItem(LADDER_KEY) || '{}')
  } catch {
    all = {}
  }
  const next = LEVELS.map((l) => l.id).filter((id) => id === level || all[key]?.includes(id))
  all[key] = next
  localStorage.setItem(LADDER_KEY, JSON.stringify(all))
  return next
}

/** The saved transcript of one class, as Markdown. */
export function classTranscript(level: StudentLevel, history: { role: 'teacher' | 'student'; text: string }[]): string {
  const l = LEVELS.find((x) => x.id === level)!
  return history.map((h) => (h.role === 'teacher' ? `**🧑‍🏫 You:** ${h.text}` : `**${l.emoji} ${l.student}:** ${h.text}`)).join('\n\n')
}
