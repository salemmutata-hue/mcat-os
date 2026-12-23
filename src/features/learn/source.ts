import type { Level } from './types'

/** How answers from the learning dashboard are labelled in the question log. */
const PREFIX = 'Learning dashboard · Level '
export const learnSource = (level: Level) => `${PREFIX}${level}`
export const isLearnSource = (source: string | null | undefined) => !!source?.startsWith(PREFIX)
/** Level 1 questions are plain recall, so the Brain Model files them under Recall. */
export const isLearnRecall = (source: string | null | undefined) => source === learnSource(1)
