import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { BankQuestion, NewBankQuestion } from '@/data/types'
import { carsAnswers, carsStats, groupBankPassages, passageResults, pickPassages, type CarsAnswer } from '@/features/cars/cars'
import { CarsPage } from '@/features/cars/CarsPage'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

let n = 0
const a = (o: Partial<CarsAnswer>): CarsAnswer => ({ id: `a${n++}`, set_id: 's1', passage: 'P1 text', category_codes: ['CARS-1'], is_correct: true, time_seconds: 100, answered_at: '2026-12-15T10:00:00Z', ...o })

describe('CARS tracking', () => {
  it('finds CARS answers by tag or by set name, and groups them into passages', () => {
    const answers = [
      a({ set_id: 's1', passage: 'P1 text' }),
      a({ set_id: 's1', passage: 'P1  text', is_correct: false, category_codes: ['CARS-2'] }),
      a({ set_id: 's2', passage: 'P2', category_codes: [], time_seconds: null }),
      a({ set_id: 's3', passage: 'Bio', category_codes: ['1A'] }),
      a({ set_id: 's1', is_correct: null }),
    ]
    const cars = carsAnswers(answers, [{ id: 's2', title: 'CARS · 1 passage from your files' }, { id: 's3', title: 'Biochem' }])
    expect(cars).toHaveLength(3)
    const ps = passageResults(cars)
    expect(ps.map((p) => [p.questions, p.correct, p.seconds])).toEqual([[2, 1, 200], [1, 1, null]])
    const s = carsStats(cars, new Date('2026-12-16T12:00:00Z'))
    expect(s.passages).toBe(2)
    expect(s.minutesPerPassage).toBeCloseTo(200 / 60)
    expect(s.timedPassages).toBe(1)
    expect(s.bySkill.map((x) => [x.code, x.n, x.correct])).toEqual([['CARS-1', 1, 1], ['CARS-2', 1, 0], ['CARS-3', 0, 0]])
    expect(s.weeks.at(-1)).toEqual({ start: '2026-12-14', n: 3, correct: 2 })
    expect(s.weeks).toHaveLength(8)
  })

  it('groups file questions into passages and picks new passages first', () => {
    const q = (id: string, position: number, passage: string | null): BankQuestion => ({ id, user_id: 'u', resource_id: 'r', answer_resource_id: null, position, question_ref: null, passage, stem: 's', options: ['a', 'b', 'c', 'd'], answer: 0, explanation: null, source_pages: [1], category_codes: [], parsed_by: 'parser', created_at: '' })
    const ps = groupBankPassages([q('2', 2, 'Alpha'), q('1', 1, 'Alpha'), q('3', 3, 'Beta'), q('4', 4, null)])
    expect(ps.map((p) => p.questions.map((x) => x.id))).toEqual([['1', '2'], ['3']])
    expect(pickPassages(ps, new Set(['1']), 1, () => 0).map((p) => p.key)).toEqual([ps[1].key])
  })
})

describe('CARS Trainer page', () => {
  it('starts a set of passages from your CARS files', async () => {
    const repo = new LocalRepository()
    const r = await repo.createResource({ title: 'UWorld CARS 题目', kind: 'question_bank', url: 'https://example.com/c' })
    const nq = (passage: string, stem: string): NewBankQuestion => ({ question_ref: null, passage, stem, options: ['w', 'x', 'y', 'z'], answer: 2, explanation: 'Because.', source_pages: [1], category_codes: [], parsed_by: 'parser', answer_resource_id: null })
    await repo.saveBankQuestions(r.id, [nq('The museum passage.', 'Q1?'), nq('The museum passage.', 'Q2?'), nq('The jazz passage.', 'Q3?')])
    render(
      <ThemeProvider>
        <AuthProvider>
          <DataProvider repository={repo}>
            <MemoryRouter initialEntries={['/cars']}>
              <Routes>
                <Route path="/cars" element={<CarsPage rand={() => 0} />} />
                <Route path="/practice/:id" element={<p>Practice set page</p>} />
              </Routes>
            </MemoryRouter>
          </DataProvider>
        </AuthProvider>
      </ThemeProvider>,
    )
    expect(await screen.findByText('No CARS answers yet')).toBeInTheDocument()
    expect(await screen.findByText('2 passages; new ones first.')).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText('Passages'), { target: { value: '2' } })
    fireEvent.click(screen.getByRole('button', { name: 'Start 2 passages' }))
    expect(await screen.findByText('Practice set page')).toBeInTheDocument()
    await waitFor(async () => {
      const [set] = await repo.listPracticeSets()
      expect(set.title).toBe('CARS · 2 passages from your files')
      expect((await repo.listPracticeQuestions(set.id)).map((x) => x.stem).sort()).toEqual(['Q1?', 'Q2?', 'Q3?'])
    })
  })

  it('shows your CARS stats while passages from files are still loading', async () => {
    const repo = new LocalRepository()
    repo.getBankQuestions = () => new Promise(() => {})
    render(
      <ThemeProvider><AuthProvider><DataProvider repository={repo}><MemoryRouter><CarsPage /></MemoryRouter></DataProvider></AuthProvider></ThemeProvider>,
    )
    expect(await screen.findByText('No CARS answers yet')).toBeInTheDocument()
    expect(screen.getByText('Finding the passages in your question files…')).toBeInTheDocument()
    expect(screen.queryByText(/Loading your CARS practice/)).toBeNull()
  })
})
