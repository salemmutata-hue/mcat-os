import { render, screen, fireEvent } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { NewPracticeQuestion } from '@/data/types'
import { blocks, classify, loadReplay, saveReplay, tally } from '@/features/game-review/gameReview'
import { GameReviewPage } from '@/features/game-review/GameReviewPage'
import { newDraft } from '@/features/practice-sets/testMode'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

const q = (o: Partial<Parameters<typeof classify>[0]>) => ({ selected: 1, is_correct: true, confidence: 'certain' as const, time_seconds: 60, answer: 1, ...o })

describe('game review moves', () => {
  it('labels answers from time, confidence and changes', () => {
    expect(classify(q({ time_seconds: 50 }), null)).toBe('brilliant')
    expect(classify(q({ confidence: 'mostly' }), null)).toBe('best')
    expect(classify(q({ time_seconds: 200 }), null)).toBe('slow')
    expect(classify(q({ confidence: 'guessed' }), null)).toBe('lucky')
    expect(classify(q({ is_correct: false, selected: 2, confidence: 'unsure' }), null)).toBe('mistake')
    expect(classify(q({ is_correct: false, selected: 2, confidence: 'certain' }), null)).toBe('blunder')
    expect(classify(q({ is_correct: false, selected: 2, confidence: 'unsure' }), 1)).toBe('blunder')
    expect(classify(q({ selected: null, is_correct: null }), null)).toBe('omitted')
    expect(tally(['best', 'best', 'blunder']).best).toBe(2)
  })

  it('keeps a replay record after a timed test', () => {
    const d = { ...newDraft('s1', 600), flags: ['q1'], highlights: { q1: ['enzyme'] }, first: { q1: 0 } }
    saveReplay(d)
    expect(loadReplay('s1')).toMatchObject({ flags: ['q1'], highlights: { q1: ['enzyme'] }, first: { q1: 0 } })
    expect(loadReplay('nope')).toBeNull()
  })
})

const nq = (stem: string, passage: string | null): NewPracticeQuestion => ({
  question_type: passage ? 'passage' : 'discrete', passage_title: passage ? 'Kinase study' : null, passage, stem, options: ['w', 'x', 'y', 'z'], answer: 1, explanation: 'Because x.', skill: 1, category_codes: ['1A'], resource_id: null, cited_pages: [],
})

describe('Game Review page', () => {
  it('replays a set with labels, recorded details and a passage autopsy', async () => {
    const repo = new LocalRepository()
    const set = await repo.createPracticeSet({ title: 'Enzymes' }, [nq('Q one', 'P text'), nq('Q two', 'P text'), nq('Q three', null)])
    const qs = await repo.listPracticeQuestions(set.id)
    const now = new Date().toISOString()
    await repo.answerPracticeQuestion(qs[0].id, { selected: 1, confidence: 'certain', is_correct: true, time_seconds: 40, attempt_id: null, answered_at: now })
    await repo.answerPracticeQuestion(qs[1].id, { selected: 2, confidence: 'certain', is_correct: false, time_seconds: 150, attempt_id: null, answered_at: now })
    await repo.answerPracticeQuestion(qs[2].id, { selected: 1, confidence: 'guessed', is_correct: true, time_seconds: 90, attempt_id: null, answered_at: now })
    saveReplay({ ...newDraft(set.id, 600), flags: [qs[1].id], highlights: { [qs[1].id]: ['rate doubles'] }, first: { [qs[1].id]: 1 } })
    expect(blocks(await repo.listPracticeQuestions(set.id)).map((b) => b.questions.length)).toEqual([2, 1])
    render(
      <ThemeProvider>
        <AuthProvider>
          <DataProvider repository={repo}>
            <MemoryRouter initialEntries={[`/game-review/${set.id}`]}>
              <Routes><Route path="/game-review/:setId" element={<GameReviewPage />} /></Routes>
            </MemoryRouter>
          </DataProvider>
        </AuthProvider>
      </ThemeProvider>,
    )
    expect(await screen.findByText('🎬 Enzymes')).toBeInTheDocument()
    expect(screen.getByText('🔬 Passage Autopsy')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Question 2: Blunder' }))
    expect(screen.getByText(/changed away from the right answer/)).toBeInTheDocument()
    expect(screen.getByText('rate doubles')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Next question' }))
    expect(screen.getByText('Lucky.')).toBeInTheDocument()
  })
})
