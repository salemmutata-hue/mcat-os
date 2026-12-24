import type { ReactNode } from 'react'
import type { QuestionType } from '@/data/catalog'
import type { MindNode } from '@/data/types'

/**
 * The learning dashboard's content model. Lessons are data plus drawings, so
 * a new subtopic is a new file in `content/` and never a new screen.
 */

/** A drawing that changes with the step the reader is on. */
export type StepVisual = (p: { step: number }) => ReactNode

export interface Question {
  id: string
  prompt: string
  options: string[]
  answer: number
  /** One line per option, in the same order: why it is right, or why it is wrong. */
  why: string[]
  visual?: () => ReactNode
}

export type Level = 1 | 2 | 3 | 4

export interface LevelQuestion extends Question {
  level: Level
  type: QuestionType
  /** Id of the lesson that teaches it, so a miss can send you back. */
  lesson: string
  passage?: string
}

export type Slide =
  | { kind: 'story'; title: string; emoji: string; text: string[] }
  | { kind: 'teach'; title: string; text: string[]; visual?: () => ReactNode; remember?: string; deeper?: { title: string; text: string } }
  | { kind: 'animate'; title: string; intro?: string; visual: StepVisual; steps: string[] }
  | { kind: 'explore'; title: string; text: string; visual: () => ReactNode; lab?: { id: string; label: string } }
  | { kind: 'mnemonic'; title: string; phrase: string; parts: { cue: string; means: string }[]; note?: string }
  | { kind: 'bubbles'; title: string; rounds: BubbleRound[] }
  | { kind: 'match'; title: string; intro: string; pairs: [string, string][] }
  | { kind: 'check'; question: Question }

/** Pop every bubble that fits the target. */
export interface BubbleRound {
  target: string
  hits: string[]
  misses: string[]
  /** Shown when the round ends. */
  lesson: string
}

export interface Lesson {
  id: string
  title: string
  emoji: string
  blurb: string
  /** Positions in the AAMC outline's bullet list for this subtopic that this lesson teaches. */
  covers: number[]
  slides: Slide[]
}

export interface Passage {
  id: string
  title: string
  text: string[]
  figure?: () => ReactNode
}

export interface Connection {
  /** AAMC outline code it leads to. */
  code: string
  label: string
  why: string
}

/** What the maps, XP and progress need to know about a subtopic without its lessons (content/outline.json). */
export interface SubtopicOutline {
  code: string
  lessons: Pick<Lesson, 'id' | 'title' | 'emoji' | 'covers'>[]
  questions: Pick<LevelQuestion, 'id' | 'level'>[]
}

export interface LearnSubtopic {
  code: string
  /** One sentence on why this matters, in plain words. */
  hook: string
  lessons: Lesson[]
  questions: LevelQuestion[]
  passages: Passage[]
  mindMap: MindNode[]
  connections: Connection[]
  /** What the facts were checked against. Say only what was really checked. */
  sources: string[]
}

export const LEVELS: { level: Level; name: string; emoji: string; blurb: string; tint: number }[] = [
  { level: 1, name: 'Do I get it?', emoji: '🌱', blurb: 'Quick recall of the facts.', tint: 8 },
  { level: 2, name: 'Can I use it?', emoji: '🛠️', blurb: 'Apply one idea to a new case.', tint: 1 },
  { level: 3, name: 'Can I combine it?', emoji: '🧩', blurb: 'Two or more ideas at once.', tint: 2 },
  { level: 4, name: 'MCAT style', emoji: '🏔️', blurb: 'A research passage with questions.', tint: 4 },
]
