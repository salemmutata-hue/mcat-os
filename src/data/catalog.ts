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

/** Confidence scale for question attempts (PROJECT.md §16). */
export const CONFIDENCE_LEVELS = [
  { id: 'certain', name: 'Completely confident' },
  { id: 'mostly', name: 'Mostly confident' },
  { id: 'between_two', name: 'Between two answers' },
  { id: 'unsure', name: 'Unsure' },
  { id: 'guessed', name: 'Guessed' },
] as const
export type Confidence = (typeof CONFIDENCE_LEVELS)[number]['id']

/** A correct answer only counts as solid evidence when given with confidence. */
export function isConfident(c: Confidence): boolean {
  return c === 'certain' || c === 'mostly'
}

export const QUESTION_TYPES = [
  { id: 'discrete', name: 'Discrete' },
  { id: 'passage', name: 'Passage-based' },
  { id: 'experimental', name: 'Experimental reasoning' },
  { id: 'calculation', name: 'Calculation' },
  { id: 'data', name: 'Graph / data interpretation' },
] as const
export type QuestionType = (typeof QUESTION_TYPES)[number]['id']

/** Mistake categories (PROJECT.md §18). */
export const MISTAKE_TYPES = [
  { id: 'knowledge_gap', name: 'Knowledge gap' },
  { id: 'conceptual', name: 'Conceptual misunderstanding' },
  { id: 'calculation', name: 'Calculation error' },
  { id: 'formula_recall', name: 'Formula recall' },
  { id: 'vocabulary', name: 'Vocabulary misunderstanding' },
  { id: 'misread_question', name: 'Misread the question' },
  { id: 'passage_comprehension', name: 'Passage comprehension' },
  { id: 'graph_interpretation', name: 'Graph interpretation' },
  { id: 'experimental_reasoning', name: 'Experimental reasoning' },
  { id: 'incorrect_assumption', name: 'Incorrect assumption' },
  { id: 'timing', name: 'Timing pressure' },
  { id: 'careless', name: 'Careless mistake' },
  { id: 'overthinking', name: 'Overthinking' },
  { id: 'second_guessing', name: 'Second-guessing' },
  { id: 'overconfidence', name: 'Overconfidence' },
  { id: 'lucky_guess', name: 'Correct by guessing' },
] as const
export type MistakeType = (typeof MISTAKE_TYPES)[number]['id']

export const MISTAKE_STATUSES = [
  { id: 'open', name: 'Open' },
  { id: 'reviewed', name: 'Reviewed' },
  { id: 'resolved', name: 'Resolved' },
] as const
export type MistakeStatus = (typeof MISTAKE_STATUSES)[number]['id']

export const RESOURCE_KINDS = [
  { id: 'textbook', name: 'Textbook' },
  { id: 'pdf', name: 'PDF / handout' },
  { id: 'slides', name: 'Slides' },
  { id: 'video', name: 'Video' },
  { id: 'notes', name: 'Notes' },
  { id: 'question_bank', name: 'Question bank' },
  { id: 'practice_exam', name: 'Practice exam' },
  { id: 'flashcards', name: 'Flashcards' },
  { id: 'folder', name: 'Folder' },
  { id: 'other', name: 'Other' },
] as const
export type ResourceKind = (typeof RESOURCE_KINDS)[number]['id']
