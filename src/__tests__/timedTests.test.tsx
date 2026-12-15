import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { NewPracticeQuestion, PracticeQuestion } from '@/data/types'
import { PracticeSetPage } from '@/features/practice-sets/PracticeSetPage'
import { formatClock, loadDraft, newDraft, splitHighlights, testScore, timeLimitSeconds } from '@/features/practice-sets/testMode'
import { matchesFilter, redoQuestions, reviewItems } from '@/features/review/review'
import { ReviewPage } from '@/features/review/ReviewPage'
import { ThemeProvider } from '@/theme/ThemeProvider'

const nq = (stem: string, answer = 1, codes = ['1A']): NewPracticeQuestion => ({
  question_type: 'discrete', passage_title: null, passage: null, stem, options: ['w', 'x', 'y', 'z'], answer, explanation: `Because ${stem}`, skill: 1, category_codes: codes, resource_id: null, cited_pages: [],
})

beforeEach(() => localStorage.clear())

function renderAt(repo: LocalRepository, path: string) {
  return render(
    <ThemeProvider>
      <AuthProvider>
        <DataProvider repository={repo}>
          <MemoryRouter initialEntries={[path]}>
            <Routes>
              <Route path="/practice/:setId" element={<PracticeSetPage />} />
              <Route path="/exam-review" element={<ReviewPage />} />
            </Routes>
          </MemoryRouter>
        </DataProvider>
      </AuthProvider>
    </ThemeProvider>,
  )
}

describe('timed test helpers', () => {
  it('uses the AAMC pace, formats the clock, scores omitted as not correct and splits highlights', () => {
    expect(timeLimitSeconds(Array(59).fill({ category_codes: ['1A'] }))).toBe(95 * 60)
    expect(timeLimitSeconds(Array(53).fill({ category_codes: ['CARS-1'] }))).toBe(90 * 60)
    expect(timeLimitSeconds(Array(53).fill({ category_codes: [] }), true)).toBe(90 * 60)
    expect(formatClock(3909)).toBe('1:05:09')
    expect(formatClock(247)).toBe('4:07')
    const d = { ...newDraft('s', 100), answers: { a: 1, b: 0 } }
    expect(testScore([{ id: 'a', answer: 1 }, { id: 'b', answer: 1 }, { id: 'c', answer: 2 }], d)).toMatchObject({ answered: 2, omitted: 1, correct: 1, percent: 33 })
    expect(splitHighlights('the cell membrane and the cell wall', ['cell membrane', 'membrane and', 'wall'])).toEqual([
      { text: 'the ', marked: false }, { text: 'cell membrane and', marked: true }, { text: ' the cell ', marked: false }, { text: 'wall', marked: true },
    ])
  })
})

describe('timed test', () => {
  it('runs a test with flag, cross-out and review screen, then asks confidence and shows results', async () => {
    const repo = new LocalRepository()
    const set = await repo.createPracticeSet({ title: 'Bio block' }, [nq('First?', 1), nq('Second?', 2)])
    renderAt(repo, `/practice/${set.id}`)
    fireEvent.click(await screen.findByRole('button', { name: /Timed test · 3:13/ }))
    expect(screen.getByText('Item 1 of 2')).toBeInTheDocument()
    expect(screen.getByRole('timer')).toHaveTextContent('3:13 left')
    fireEvent.click(screen.getAllByRole('radio')[1])
    fireEvent.click(screen.getByRole('button', { name: 'Cross out choice A' }))
    expect(screen.getByRole('button', { name: 'Bring back choice A' })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Flag/ }))
    expect(loadDraft(set.id)).toMatchObject({ flags: [expect.any(String)], struck: { [Object.keys(loadDraft(set.id)!.answers)[0]]: [0] } })
    fireEvent.click(screen.getByRole('button', { name: /Next/ }))
    fireEvent.click(screen.getByRole('button', { name: /Finish/ }))
    expect(screen.getByText('1 of 2 answered · 1 flagged. Pick a question to go back to it.')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'End test' }))
    expect(screen.getByText(/1 answered · 1 omitted/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('radio', { name: 'Guessed' }))
    fireEvent.click(screen.getByRole('button', { name: 'See results and explanations' }))
    // Blind review is offered before the answer key.
    fireEvent.click(await screen.findByRole('button', { name: 'Skip, show the answer key' }))
    expect(await screen.findByText('1 omitted')).toBeInTheDocument()
    expect(screen.getByText('50%')).toBeInTheDocument()
    const qs = await repo.listPracticeQuestions(set.id)
    expect(qs.map((x) => [x.selected, x.is_correct, x.confidence])).toEqual([[1, true, 'guessed'], [null, null, null]])
    expect(await repo.listAttempts()).toHaveLength(1)
    expect(loadDraft(set.id)).toBeNull()
  })
})

describe('review', () => {
  it('judges each question by its latest answer and makes redo sets of misses', async () => {
    const at = (stem: string, correct: boolean, when: string, conf: PracticeQuestion['confidence'] = 'certain') =>
      ({ ...nq(stem), id: stem + when, set_id: 's', user_id: 'u', position: 1, selected: correct ? 1 : 0, is_correct: correct, confidence: conf, time_seconds: 30, attempt_id: null, answered_at: when }) as PracticeQuestion
    const items = reviewItems([at('A?', false, '2026-12-01'), at('A?', true, '2026-12-05', 'guessed'), at('B?', false, '2026-12-02'), at('C?', true, '2026-12-03')])
    expect(items.map((i) => [i.latest.stem, i.tries, i.misses])).toEqual([['A?', 2, 1], ['C?', 1, 0], ['B?', 1, 1]])
    expect(items.filter((i) => matchesFilter(i, 'missed')).map((i) => i.latest.stem)).toEqual(['B?'])
    expect(items.filter((i) => matchesFilter(i, 'unsure')).map((i) => i.latest.stem)).toEqual(['A?'])
    expect(redoQuestions(items.slice(2))[0]).toEqual(nq('B?'))

    const repo = new LocalRepository()
    const set = await repo.createPracticeSet({ title: 'Earlier' }, [nq('Which enzyme?'), nq('Which bond?')])
    const [q1] = await repo.listPracticeQuestions(set.id)
    await repo.answerPracticeQuestion(q1.id, { selected: 0, confidence: 'mostly', is_correct: false, time_seconds: 40, attempt_id: null, answered_at: new Date().toISOString() })
    renderAt(repo, '/exam-review')
    fireEvent.click(await screen.findByText('Which enzyme?'))
    expect(screen.getByText('Your answer')).toBeInTheDocument()
    expect(screen.getByText('Because Which enzyme?')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Redo 1 question/ }))
    await waitFor(async () => expect((await repo.listPracticeSets()).map((s) => s.title)).toContainEqual(expect.stringMatching(/^Redo: missed/)))
  })
})
