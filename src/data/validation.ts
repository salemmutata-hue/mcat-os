import { MCAT_SCORE_MAX, MCAT_SCORE_MIN } from './catalog'
import type { NewStudySession, NewStudyTask, ProfileUpdate } from './types'

/** Validation shared by the UI and both storage backends. Returns an error message or null. */

export function validateProfile(u: ProfileUpdate): string | null {
  if (u.target_score != null) {
    if (!Number.isInteger(u.target_score) || u.target_score < MCAT_SCORE_MIN || u.target_score > MCAT_SCORE_MAX) {
      return `Target score must be a whole number from ${MCAT_SCORE_MIN} to ${MCAT_SCORE_MAX}.`
    }
  }
  if (u.exam_date != null && !/^\d{4}-\d{2}-\d{2}$/.test(u.exam_date)) {
    return 'Exam date must be a valid date.'
  }
  if (u.weekly_hours_goal != null && (u.weekly_hours_goal < 0 || u.weekly_hours_goal > 100)) {
    return 'Weekly hours goal must be between 0 and 100.'
  }
  if (u.display_name != null && u.display_name.length > 80) return 'Name is too long.'
  return null
}

export function validateTask(t: Partial<NewStudyTask>): string | null {
  if (t.title !== undefined && !t.title.trim()) return 'Give the task a title.'
  if (t.title && t.title.length > 200) return 'Title is too long (200 characters max).'
  if (t.estimated_minutes != null && (t.estimated_minutes < 0 || t.estimated_minutes > 1440)) {
    return 'Estimated minutes must be between 0 and 1440.'
  }
  return null
}

export function validateSession(s: Partial<NewStudySession>): string | null {
  if (s.actual_minutes !== undefined && (!Number.isFinite(s.actual_minutes) || s.actual_minutes <= 0 || s.actual_minutes > 1440)) {
    return 'Duration must be between 1 and 1440 minutes.'
  }
  const done = s.questions_completed
  const correct = s.questions_correct
  if (done != null && done < 0) return 'Questions completed cannot be negative.'
  if (correct != null && correct < 0) return 'Questions correct cannot be negative.'
  if (correct != null && (done == null || correct > done)) return 'Questions correct cannot exceed questions completed.'
  if (s.focus_level != null && (s.focus_level < 1 || s.focus_level > 5)) return 'Focus must be from 1 to 5.'
  return null
}
