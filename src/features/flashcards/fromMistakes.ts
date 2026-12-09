import type { Flashcard, NewFlashcard, PracticeQuestion } from '@/data/types'

const LETTERS = 'ABCDEFGH'
export const MISSED_DECK = 'Missed questions'

/** Which card a missed question becomes (one card per question, however often it was missed). */
export function mistakeRef(q: Pick<PracticeQuestion, 'id' | 'bank_question_id'>): string {
  return q.bank_question_id ? `bank:${q.bank_question_id}` : `practice:${q.id}`
}

/**
 * A card from a missed question: the question and its choices on the front,
 * the right answer, what you picked, and the explanation on the back. The
 * passage is left out to keep the card short; the card says it had one.
 */
export function cardFromQuestion(q: PracticeQuestion): NewFlashcard {
  const choices = q.options.map((o, i) => `${LETTERS[i]}. ${o}`).join('\n')
  const intro = q.passage_title || q.passage ? `(From the passage${q.passage_title ? ` "${q.passage_title}"` : ''})\n` : ''
  const front = `${intro}${q.stem.trim()}\n\n${choices}`.slice(0, 5000)
  const right = `Answer: ${LETTERS[q.answer]}. ${q.options[q.answer] ?? ''}`.trim()
  const picked = q.selected != null && q.selected !== q.answer ? `\nYou picked ${LETTERS[q.selected]}.` : ''
  const back = `${right}${picked}\n\n${q.explanation.trim()}`.trim().slice(0, 10000)
  return {
    front,
    back,
    deck: MISSED_DECK,
    category_code: q.category_codes[0] ?? null,
    source: 'mistake',
    source_ref: mistakeRef(q),
  }
}

/** Missed questions that do not have a card yet. */
export function questionsWithoutCards(questions: PracticeQuestion[], cards: Pick<Flashcard, 'source_ref'>[]): PracticeQuestion[] {
  const have = new Set(cards.map((c) => c.source_ref).filter(Boolean))
  const seen = new Set<string>()
  return questions.filter((q) => {
    const ref = mistakeRef(q)
    if (have.has(ref) || seen.has(ref)) return false
    seen.add(ref)
    return true
  })
}
