import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { NewBankQuestion } from '@/data/types'
import { dailyStreak, dailyTitle, dayRand } from '@/features/cars/cars'
import { CarsPage } from '@/features/cars/CarsPage'
import { loadDraft } from '@/features/practice-sets/testMode'
import { ReviewPage } from '@/features/review/ReviewPage'
import { todayKey } from '@/lib/dates'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

const wrap = (repo: LocalRepository, path: string) =>
  render(
    <ThemeProvider>
      <AuthProvider>
        <DataProvider repository={repo}>
          <MemoryRouter initialEntries={[path]}>
            <Routes>
              <Route path="/cars" element={<CarsPage />} />
              <Route path="/exam-review" element={<ReviewPage />} />
              <Route path="/practice/:id" element={<p>Practice set page</p>} />
            </Routes>
          </MemoryRouter>
        </DataProvider>
      </AuthProvider>
    </ThemeProvider>,
  )

describe('daily CARS passage', () => {
  it('keeps the same pick all day and counts a streak', () => {
    const r1 = dayRand('2026-12-10'), r2 = dayRand('2026-12-10')
    expect([r1(), r1()]).toEqual([r2(), r2()])
    expect(dayRand('2026-12-11')()).not.toBe(dayRand('2026-12-10')())
    const sets = ['2026-12-08', '2026-12-09', '2026-12-10', '2026-12-05'].map((d) => ({ id: d, title: dailyTitle(d) }))
    const ans = (id: string) => ({ set_id: id, answered_at: `${id}T10:00:00Z` })
    expect(dailyStreak(sets, [ans('2026-12-08'), ans('2026-12-09'), ans('2026-12-10'), ans('2026-12-05')], '2026-12-10')).toBe(3)
    expect(dailyStreak(sets, [ans('2026-12-08'), ans('2026-12-09')], '2026-12-10')).toBe(2)
    expect(dailyStreak(sets, [ans('2026-12-08')], '2026-12-10')).toBe(0)
  })

  it('starts today’s passage as a timed set at its ladder level and links to the review', async () => {
    const repo = new LocalRepository()
    const r = await repo.createResource({ title: 'UWorld CARS', kind: 'question_bank', url: 'https://example.com/c' })
    const nq = (passage: string, stem: string): NewBankQuestion => ({ question_ref: null, passage, stem, options: ['w', 'x', 'y', 'z'], answer: 2, explanation: 'Because.', source_pages: [1], category_codes: [], parsed_by: 'parser', answer_resource_id: null })
    await repo.saveBankQuestions(r.id, [nq('Museum.', 'Q1?'), nq('Museum.', 'Q2?'), nq('Jazz.', 'Q3?')])
    const view = wrap(repo, '/cars')
    fireEvent.click(await screen.findByRole('button', { name: /Start today’s passage/ }))
    expect(await screen.findByText('Practice set page')).toBeInTheDocument()
    const [set] = await repo.listPracticeSets()
    expect(set.title).toBe(dailyTitle(todayKey()))
    const qs = await repo.listPracticeQuestions(set.id)
    const draft = loadDraft(set.id)!
    expect(draft.limitSeconds).toBe(660) // level 1 of the ladder: 11 minutes
    expect(draft.carsLevel).toBeGreaterThanOrEqual(1)
    expect(draft.drill?.perQuestion).toBe(Math.round(660 / qs.length))
    await repo.answerPracticeQuestion(qs[0].id, { selected: 0, confidence: 'mostly', is_correct: false, time_seconds: 200, attempt_id: null, answered_at: new Date().toISOString() })
    await repo.updatePracticeSet(set.id, { status: 'done', completed_at: new Date().toISOString() })
    view.unmount()

    wrap(repo, '/cars')
    expect(await screen.findByText(/Done: 0 of 1 right in 3\.3 min/)).toBeInTheDocument()
    expect(screen.getByText(/1-day streak/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Review my reasoning' })).toHaveAttribute('href', `/exam-review?set=${set.id}`)
  })

  it('shows one set on Exam Review from the link', async () => {
    const repo = new LocalRepository()
    const nq = (stem: string) => ({ question_type: 'discrete' as const, passage_title: null, passage: null, stem, options: ['a', 'b', 'c', 'd'], answer: 1, explanation: 'e', skill: null, category_codes: [], resource_id: null, cited_pages: [] })
    const a = await repo.createPracticeSet({ title: 'Set A' }, [nq('Only in A?')])
    const b = await repo.createPracticeSet({ title: 'Set B' }, [nq('Only in B?')])
    for (const s of [a, b]) {
      const [q] = await repo.listPracticeQuestions(s.id)
      await repo.answerPracticeQuestion(q.id, { selected: 0, confidence: 'mostly', is_correct: false, time_seconds: 30, attempt_id: null, answered_at: new Date().toISOString() })
    }
    wrap(repo, `/exam-review?set=${a.id}`)
    expect(await screen.findByText('Only in A?')).toBeInTheDocument()
    expect(screen.queryByText('Only in B?')).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Show everything' }))
    await waitFor(() => expect(screen.getByText('Only in B?')).toBeInTheDocument())
  })

  it('starts today’s passage over and resets CARS sets from files, keeping AI and other sets', async () => {
    const repo = new LocalRepository()
    const r = await repo.createResource({ title: 'UWorld CARS', kind: 'question_bank', url: 'https://example.com/c' })
    const nq = (passage: string, stem: string): NewBankQuestion => ({ question_ref: null, passage, stem, options: ['w', 'x', 'y', 'z'], answer: 2, explanation: 'Because.', source_pages: [1], category_codes: [], parsed_by: 'parser', answer_resource_id: null })
    await repo.saveBankQuestions(r.id, [nq('Museum.', 'Q1?'), nq('Jazz.', 'Q2?')])
    const pq = { question_type: 'passage' as const, passage_title: null, passage: 'P', stem: 'S?', options: ['a', 'b', 'c', 'd'], answer: 1, explanation: 'e', skill: null, category_codes: [], resource_id: null, cited_pages: [] }
    const daily = await repo.createPracticeSet({ title: dailyTitle(todayKey()), origin: 'files' }, [pq])
    const [dq] = await repo.listPracticeQuestions(daily.id)
    await repo.answerPracticeQuestion(dq.id, { selected: 0, confidence: 'mostly', is_correct: false, time_seconds: 60, attempt_id: null, answered_at: new Date().toISOString() })
    await repo.createPracticeSet({ title: 'CARS · 2 passages from your files', origin: 'files' }, [pq])
    await repo.createPracticeSet({ title: 'CARS · 1 AI-written passage', origin: 'ai' }, [pq])
    await repo.createPracticeSet({ title: 'Mixed practice', origin: 'files' }, [pq])
    wrap(repo, '/cars')

    fireEvent.click(await screen.findByRole('button', { name: /Start over/ }))
    expect(screen.getByText(/your 1 answer on it/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Delete and start over/ }))
    expect(await screen.findByRole('button', { name: /Start today’s passage/ })).toBeInTheDocument()
    expect((await repo.listPracticeSets()).map((s) => s.title).sort()).toEqual(['CARS · 1 AI-written passage', 'CARS · 2 passages from your files', 'Mixed practice'])

    fireEvent.click(screen.getByRole('button', { name: /Reset CARS from my files/ }))
    expect(screen.getByText(/deletes 1 set and 0 answers/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Delete and reset' }))
    await waitFor(async () => expect((await repo.listPracticeSets()).map((s) => s.title).sort()).toEqual(['CARS · 1 AI-written passage', 'Mixed practice']))
  })
})
