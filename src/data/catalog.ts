/**
 * Fixed reference lists used by the foundation release. These are labels, not
 * user data. A full curriculum (topics, subtopics, concepts) will move into
 * database tables in the Subjects and Topics phase.
 */

export const EXAM_SECTIONS = [
  { id: 'cp', short: 'Chem/Phys', name: 'Chemical and Physical Foundations of Biological Systems' },
  { id: 'cars', short: 'CARS', name: 'Critical Analysis and Reasoning Skills' },
  { id: 'bb', short: 'Bio/Biochem', name: 'Biological and Biochemical Foundations of Living Systems' },
  { id: 'ps', short: 'Psych/Soc', name: 'Psychological, Social, and Biological Foundations of Behavior' },
] as const

export const SUBJECTS = [
  { id: 'gen_chem', name: 'General Chemistry' },
  { id: 'orgo', name: 'Organic Chemistry' },
  { id: 'physics', name: 'Physics' },
  { id: 'biology', name: 'Biology' },
  { id: 'biochem', name: 'Biochemistry' },
  { id: 'psychology', name: 'Psychology' },
  { id: 'sociology', name: 'Sociology' },
  { id: 'cars', name: 'CARS' },
  { id: 'math', name: 'Math and Scientific Reasoning' },
  { id: 'research', name: 'Research Methods and Statistics' },
  { id: 'general', name: 'General / Mixed' },
] as const

export type SubjectId = (typeof SUBJECTS)[number]['id']

export const TASK_TYPES = [
  { id: 'content_review', name: 'Content review' },
  { id: 'practice_questions', name: 'Practice questions' },
  { id: 'flashcards', name: 'Flashcards' },
  { id: 'practice_exam', name: 'Practice exam' },
  { id: 'exam_review', name: 'Exam review' },
  { id: 'cars_passages', name: 'CARS passages' },
  { id: 'video', name: 'Video lesson' },
  { id: 'rest', name: 'Rest' },
  { id: 'other', name: 'Other' },
] as const

export type TaskType = (typeof TASK_TYPES)[number]['id']

/** Activity types for logged study sessions; `active` separates recall/practice from passive study. */
export const ACTIVITY_TYPES = [
  { id: 'practice_questions', name: 'Practice questions', active: true },
  { id: 'flashcards', name: 'Flashcards', active: true },
  { id: 'cars_passages', name: 'CARS passages', active: true },
  { id: 'practice_exam', name: 'Practice exam', active: true },
  { id: 'exam_review', name: 'Exam review', active: true },
  { id: 'active_recall', name: 'Active recall / teaching back', active: true },
  { id: 'reading', name: 'Reading', active: false },
  { id: 'video', name: 'Video', active: false },
  { id: 'note_taking', name: 'Note taking', active: false },
  { id: 'other', name: 'Other', active: false },
] as const

export type ActivityType = (typeof ACTIVITY_TYPES)[number]['id']

export const PRIORITIES = [
  { id: 'high', name: 'High' },
  { id: 'medium', name: 'Medium' },
  { id: 'low', name: 'Low' },
] as const

export type Priority = (typeof PRIORITIES)[number]['id']

export const TASK_STATUSES = [
  { id: 'todo', name: 'To do' },
  { id: 'in_progress', name: 'In progress' },
  { id: 'done', name: 'Done' },
  { id: 'skipped', name: 'Skipped' },
] as const

export type TaskStatus = (typeof TASK_STATUSES)[number]['id']

/** The MCAT total is reported on a 472-528 scale. */
export const MCAT_SCORE_MIN = 472
export const MCAT_SCORE_MAX = 528

export function labelOf<T extends { id: string; name: string }>(list: readonly T[], id: string | null | undefined): string {
  if (!id) return ''
  return list.find((x) => x.id === id)?.name ?? id
}

export function isActiveActivity(id: string): boolean {
  return ACTIVITY_TYPES.find((a) => a.id === id)?.active ?? false
}
