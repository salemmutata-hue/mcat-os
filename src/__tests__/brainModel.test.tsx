import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { Flashcard, FlashcardReview, NewPracticeQuestion, NotebookItem, PracticeQuestion, QuestionAttempt } from '@/data/types'
import {
  brainProfiles,
  diagnose,
  explainChecks,
  findings,
  matchConcepts,
  MIN_EVIDENCE,
  nextAssignments,
  observations,
  type BrainInput,
} from '@/features/brain/brain'
import { BrainPage } from '@/features/brain/BrainPage'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

let n = 0
const q = (o: Partial<PracticeQuestion>): PracticeQuestion => {
  n++
  return {
    id: `q${n}`, user_id: 'u', set_id: `s${n}`, position: 1, question_type: 'discrete', passage_title: null, passage: null, stem: `Stem ${n}`, options: ['a', 'b', 'c', 'd'], answer: 0,
    explanation: '', skill: 2, category_codes: ['1A.5'], resource_id: null, cited_pages: [], selected: 0, confidence: 'mostly', is_correct: true, time_seconds: 60, attempt_id: null,
    answered_at: `2026-12-10T10:${String(n % 60).padStart(2, '0')}:00Z`, created_at: '2026-12-10T10:00:00Z', ...o,
  }
}
const empty: BrainInput = { answered: [], attempts: [], topics: [], cards: [], reviews: [], explains: [] }
const card = { id: 'c1', category_code: '1A.5', topic_id: null } as Flashcard
const review = (rating: 1 | 2 | 3 | 4, o: Partial<FlashcardReview> = {}) => ({ card_id: 'c1', rating, state: 1, elapsed_days: 1, review: '2026-12-09T10:00:00Z', ...o }) as FlashcardReview
const profileOf = (input: Partial<BrainInput>, code: string) => {
  const cats = brainProfiles(observations({ ...empty, ...input }))
  const cat = cats.find((c) => c.code === code.split('.')[0])!
  return code.includes('.') ? cat.subtopics.find((s) => s.code === code)! : cat
}

describe('brain model observations', () => {
  it('has nothing with no data, and drops answers with no AAMC code', () => {
    expect(observations(empty)).toEqual([])
    expect(observations({ ...empty, answered: [q({ category_codes: [] }), q({ category_codes: ['CARS1'] })] })).toEqual([])
  })

  it('sorts answers into dimensions by skill and keeps counts', () => {
    const answered = [q({ skill: 1 }), q({ skill: 2, is_correct: false }), q({ skill: 3 }), q({ skill: 4, is_correct: false }), q({ skill: null })]
    const p = profileOf({ answered }, '1A.5')
    expect(p.dims.recall).toMatchObject({ k: 1, n: 1 })
    expect(p.dims.application).toMatchObject({ k: 1, n: 2 })
    expect(p.dims.evidence).toMatchObject({ k: 1, n: 2 })
    expect(p.dims.unfamiliar).toMatchObject({ k: 3, n: 5 })
    // Confidence: of the 3 right answers, all were "mostly".
    expect(p.dims.confidence).toMatchObject({ k: 3, n: 3 })
    // The category row includes its subtopic's evidence.
    expect(profileOf({ answered }, '1A').total).toBe(p.total)
  })

  it('counts speed against exam pace, retention after 7 days and cross-category links', () => {
    const first = q({ stem: 'Same', time_seconds: 200, answered_at: '2026-12-01T10:00:00Z', is_correct: false })
    const again = q({ stem: 'Same', time_seconds: 40, answered_at: '2026-12-09T10:00:00Z' })
    const mixed = q({ category_codes: ['1A.5', '5E'] })
    const p = profileOf({ answered: [first, again, mixed] }, '1A.5')
    expect(p.dims.speed).toMatchObject({ k: 2, n: 3 })
    expect(p.dims.retention).toMatchObject({ k: 1, n: 1 })
    expect(p.dims.unfamiliar.n).toBe(2)
    expect(p.dims.connections).toMatchObject({ k: 1, n: 1 })
    expect(p.linked).toEqual(['5E'])
  })

  it('uses card reviews for recall and long-gap retention, and skips logged attempts a set already saved', () => {
    const reviews = [review(3), review(1), review(3, { state: 2, elapsed_days: 10 }), review(3, { state: 0 })]
    const answered = [q({ attempt_id: 'a1' })]
    const attempts = [
      { id: 'a1', attempted_at: '2026-12-10T10:00:00Z', category_code: '1A.5', topic_id: null, question_type: 'discrete', is_correct: true, confidence: 'certain', time_seconds: 50 },
      { id: 'a2', attempted_at: '2026-12-10T11:00:00Z', category_code: '1A.5', topic_id: null, question_type: 'data', is_correct: false, confidence: 'unsure', time_seconds: null },
    ] as QuestionAttempt[]
    const p = profileOf({ cards: [card], reviews, answered, attempts }, '1A.5')
    expect(p.dims.recall).toMatchObject({ k: 2, n: 3 })
    expect(p.dims.retention).toMatchObject({ k: 1, n: 1 })
    expect(p.dims.application.n).toBe(1)
    expect(p.dims.evidence).toMatchObject({ k: 0, n: 1 })
    expect(p.sources).toMatchObject({ practice: 1, logged: 1, card: 3 })
  })
})

describe('explain it back', () => {
  it('pairs saved checks with their topic', () => {
    const items = [
      { kind: 'question', body: '🗣️ Explain it back: Enzyme kinetics\n\nIt goes...', data: null, created_at: '2026-12-10T10:00:00Z' },
      { kind: 'answer', body: 'check', data: { recall: { rating: 4, right: [], missing: [], wrong: [] } }, created_at: '2026-12-10T10:00:05Z' },
      { kind: 'question', body: 'Some other chat question', data: null, created_at: '2026-12-10T11:00:00Z' },
      { kind: 'answer', body: 'chat answer', data: {}, created_at: '2026-12-10T11:00:05Z' },
    ] as Pick<NotebookItem, 'kind' | 'body' | 'data' | 'created_at'>[]
    expect(explainChecks(items)).toEqual([{ topic: 'Enzyme kinetics', rating: 4, at: '2026-12-10T10:00:05Z' }])
  })

  it('places a typed topic on a subtopic only when it is specific enough', () => {
    expect(matchConcepts('Enzyme kinetics')).toContain('1A.5')
    expect(matchConcepts('Glycolysis')).toContain('1D.3')
    expect(matchConcepts('stuff')).toEqual([])
    expect(matchConcepts('protein')).toEqual([])
  })
})

describe('diagnosis and next assignment', () => {
  it('finds "knows it but can\'t apply it" and turns it into an experiment-free practice task', () => {
    const reviews = Array.from({ length: 20 }, () => review(3))
    const answered = Array.from({ length: 12 }, (_, i) => q({ is_correct: i < 3 }))
    const p = profileOf({ cards: [card], reviews, answered }, '1A.5')
    const f = diagnose(p)!
    expect(f).toMatchObject({ strength: 'clear', strong: 'recall', weak: 'application' })
    expect(f.text).toMatch(/know the facts but miss when you have to use them/)
    const [a] = nextAssignments(findings(brainProfiles(observations({ ...empty, cards: [card], reviews, answered }))), '2026-12-20')
    expect(a.link.to).toBe('/content-map/1A.5')
    expect(a.task).toMatchObject({ scheduled_date: '2026-12-20', task_type: 'practice_questions', priority: 'high' })
    expect(a.why).toMatch(/Recall 100% \(20\) vs application 25% \(12\)/)
  })

  it('sends weak experimental reasoning to experiment passages', () => {
    const answered = [...Array.from({ length: 12 }, () => q({ skill: 2 })), ...Array.from({ length: 12 }, (_, i) => q({ skill: 3, is_correct: i < 4 }))]
    const [a] = nextAssignments(findings(brainProfiles(observations({ ...empty, answered }))), '2026-12-20')
    expect(a.finding.weak).toBe('evidence')
    expect(a.link.to).toBe('/experiments')
  })

  it('makes no claim from too little evidence', () => {
    const answered = Array.from({ length: MIN_EVIDENCE - 1 }, () => q({ is_correct: false }))
    const reviews = Array.from({ length: MIN_EVIDENCE - 1 }, () => review(4))
    expect(findings(brainProfiles(observations({ ...empty, cards: [card], reviews, answered })))).toEqual([])
  })
})

const nq = (stem: string, skill: number): NewPracticeQuestion => ({
  question_type: 'discrete', passage_title: null, passage: null, stem, options: ['a', 'b', 'c', 'd'], answer: 0, explanation: 'Because.', skill, category_codes: ['1A.5'], resource_id: null, cited_pages: [],
})

function renderPage(repo: LocalRepository) {
  return render(
    <ThemeProvider>
      <AuthProvider>
        <DataProvider repository={repo}>
          <MemoryRouter>
            <BrainPage />
          </MemoryRouter>
        </DataProvider>
      </AuthProvider>
    </ThemeProvider>,
  )
}

describe('Brain Model page', () => {
  it('shows an honest empty state', async () => {
    renderPage(new LocalRepository())
    expect(await screen.findByText('No evidence yet')).toBeInTheDocument()
  })

  it('shows evidence counts, flags thin evidence, and adds the next assignment to today', async () => {
    const repo = new LocalRepository()
    const qs = [...Array.from({ length: 12 }, (_, i) => nq(`Know ${i}`, 1)), ...Array.from({ length: 12 }, (_, i) => nq(`Use ${i}`, 2))]
    const set = await repo.createPracticeSet({ title: 'Set' }, qs)
    const list = await repo.listPracticeQuestions(set.id)
    for (const [i, x] of list.entries()) {
      const right = x.skill === 1 || i % 4 === 0
      await repo.answerPracticeQuestion(x.id, { selected: 0, confidence: 'mostly', is_correct: right, time_seconds: 60, attempt_id: null, answered_at: new Date(Date.now() - (30 - i) * 600000).toISOString() })
    }
    renderPage(repo)
    expect(await screen.findByText(/You know the facts but miss when you have to use them/)).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: /Biochemistry/ })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getAllByText('n=12').length).toBeGreaterThan(0)
    expect(screen.getAllByText('too little').length).toBeGreaterThan(0)
    fireEvent.click(screen.getByRole('button', { name: /Add to today/ }))
    expect(await screen.findByText(/In today's plan/)).toBeInTheDocument()
    await waitFor(async () => expect((await repo.listTasks()).some((t) => t.title.startsWith('Brain model: 10 practice questions on 1A.5'))).toBe(true))
    fireEvent.click(screen.getByRole('button', { name: /1A Structure and function of proteins/ }))
    expect(await screen.findByRole('link', { name: /1A.5 Control of Enzyme Activity/ })).toBeInTheDocument()
  })
})
