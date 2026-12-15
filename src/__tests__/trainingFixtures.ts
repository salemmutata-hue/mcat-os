import type { NewPracticeQuestion } from '@/data/types'

/** A discrete enzyme-kinetics practice question; the answer is A. */
export function question(over: Partial<NewPracticeQuestion> = {}): NewPracticeQuestion {
  return {
    question_type: 'discrete', passage_title: null, passage: null,
    stem: 'A competitive inhibitor is added. What happens to Km and Vmax?',
    options: ['Km up, Vmax same', 'Km same, Vmax down', 'Both down', 'Both up'],
    answer: 0, explanation: 'Competitive inhibitors raise apparent Km; Vmax is unchanged.',
    skill: 1, category_codes: ['1A'], resource_id: null, cited_pages: [], ...over,
  }
}
