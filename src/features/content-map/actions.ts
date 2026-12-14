import type { Repository } from '@/data/repository'
import type { MistakeType, Confidence } from '@/data/catalog'
import type { StudyTask, Topic, TopicUpdate } from '@/data/types'
import { addDays, parseDateKey, toDateKey } from '@/lib/dates'
import { subjectOf, topicNameOf, type MapEntry } from './contentMap'

/**
 * The topic record that holds this outline subtopic's progress. Uses the one
 * already linked, links `existing` if given, or creates a new topic, so all
 * progress lives on one ordinary topic (notes, planner, questions all use it).
 */
export async function ensureTopic(repo: Repository, entry: MapEntry, topics: Topic[], existing?: Topic | null, extra: TopicUpdate = {}): Promise<Topic> {
  const linked = topics.find((t) => t.outline_code === entry.code)
  if (linked) return Object.keys(extra).length ? repo.updateTopic(linked.id, extra) : linked
  if (existing) {
    const codes = existing.category_codes.includes(entry.category) ? existing.category_codes : [...existing.category_codes, entry.category]
    return repo.updateTopic(existing.id, { outline_code: entry.code, category_codes: codes, ...extra })
  }
  const created = await repo.createTopic({ name: topicNameOf(entry), subject: subjectOf(entry), category_codes: [entry.category], outline_code: entry.code })
  return Object.keys(extra).length ? repo.updateTopic(created.id, extra) : created
}

export const mapLabel = (entry: MapEntry) => `AAMC ${entry.category} · ${entry.name}`

/** Puts the topic into an existing study block (keeps its title, links the topic, adds a line to its notes). */
export async function addToTask(repo: Repository, task: StudyTask, topic: Topic, entry: MapEntry) {
  const line = mapLabel(entry)
  const notes = task.notes?.includes(line) ? task.notes : [task.notes?.trim(), line].filter(Boolean).join('\n')
  return repo.updateTask(task.id, { topic_id: topic.id, topic: topic.name, notes })
}

/** A new content-review block for the topic. */
export async function newBlock(repo: Repository, topic: Topic, entry: MapEntry, day: string, minutes: number) {
  return repo.createTask({
    title: `${entry.category} · ${topicNameOf(entry)}`.slice(0, 200),
    topic_id: topic.id,
    topic: topic.name,
    subject: topic.subject,
    task_type: 'content_review',
    scheduled_date: day,
    estimated_minutes: minutes,
    notes: mapLabel(entry),
  })
}

/** Open study blocks from today through the next week, soonest first. */
export function openBlocks(tasks: StudyTask[], today: string, days = 7): StudyTask[] {
  const end = toDateKey(addDays(parseDateKey(today), days))
  return tasks
    .filter((t) => t.scheduled_date && t.scheduled_date >= today && t.scheduled_date <= end && t.status !== 'done' && t.status !== 'skipped' && t.task_type !== 'rest')
    .sort((a, b) => a.scheduled_date!.localeCompare(b.scheduled_date!) || a.title.localeCompare(b.title))
}

export interface PracticeLog {
  answered: number
  correct: number
  source: string
  confidence: Confidence
  mistake?: { type: MistakeType; description: string; lesson: string } | null
}

export const MAX_LOG = 60

/** Logs practice questions on the topic (one Question Bank attempt each) and an optional mistake on the first miss. */
export async function logPractice(repo: Repository, topic: Topic, entry: MapEntry, log: PracticeLog, today: string) {
  if (!Number.isInteger(log.answered) || log.answered < 1 || log.answered > MAX_LOG) throw new Error(`Log between 1 and ${MAX_LOG} questions at a time.`)
  if (!Number.isInteger(log.correct) || log.correct < 0 || log.correct > log.answered) throw new Error('Right answers must be between 0 and the number of questions.')
  const at = new Date().toISOString()
  let firstMiss: string | null = null
  for (let i = 0; i < log.answered; i++) {
    const correct = i < log.correct
    const a = await repo.createAttempt({
      attempted_at: at,
      source: log.source.trim() || 'Content Map log',
      section_id: entry.section,
      subject: topic.subject,
      topic_id: topic.id,
      category_code: entry.category,
      is_correct: correct,
      confidence: log.confidence,
      needs_review: !correct,
    })
    if (!correct && !firstMiss) firstMiss = a.id
  }
  if (log.mistake && log.mistake.description.trim()) {
    await repo.createMistake({
      attempt_id: firstMiss,
      topic_id: topic.id,
      mistake_type: log.mistake.type,
      description: log.mistake.description.trim(),
      lesson: log.mistake.lesson.trim() || null,
      review_on: toDateKey(addDays(parseDateKey(today), 3)),
    })
  }
}
