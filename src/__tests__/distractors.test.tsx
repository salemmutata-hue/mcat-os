import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { PracticeQuestion } from '@/data/types'
import { PracticeSetPage } from '@/features/practice-sets/PracticeSetPage'
import { DetectivePage } from '@/features/training/DetectivePage'
import { detectiveStats, drillQueue, readDistractor, trapCounts } from '@/features/training/distractors'
import { TrainingPage } from '@/features/training/TrainingPage'
import { ThemeProvider } from '@/theme/ThemeProvider'
import { question } from './trainingFixtures'

beforeEach(() => localStorage.clear())

function renderAt(repo: LocalRepository, path: string) {
  return render(
    <ThemeProvider><AuthProvider><DataProvider repository={repo}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/practice/:setId" element={<PracticeSetPage />} />
          <Route path="/training" element={<TrainingPage />} />
          <Route path="/training/detective" element={<DetectivePage />} />
        </Routes>
      </MemoryRouter>
    </DataProvider></AuthProvider></ThemeProvider>,
  )
}

const fell = (trap: string, created_at = '2026-12-14T10:00:00Z') => ({ kind: 'distractor' as const, created_at, data: { mode: 'fell', choice: 1, answer: 0, trap, code: null } })

describe('distractor logic', () => {
  it('counts traps, newest window too, and ignores bad rows', () => {
    const now = Date.parse('2026-12-15T00:00:00Z')
    const counts = trapCounts([fell('opposite'), fell('opposite', '2026-10-01T00:00:00Z'), fell('extreme'), fell('nope'), { kind: 'predict' as const, created_at: '', data: {} }], now)
    expect(counts).toEqual([{ trap: 'opposite', count: 2, recent: 1 }, { trap: 'extreme', count: 1, recent: 1 }])
    expect(readDistractor({ kind: 'distractor', data: { mode: 'detective', answer: 0, verdicts: [{ choice: 1, trap: 'units', why: 'x', matched: true }, { choice: 9, trap: 'bad' }] } })).toMatchObject({ verdicts: [{ choice: 1, trap: 'units' }] })
    const s = detectiveStats([{ kind: 'distractor', data: { mode: 'detective', answer: 0, verdicts: [{ choice: 1, trap: 'units', matched: true }, { choice: 2, trap: 'units', matched: false }, { choice: 3, trap: 'extreme', matched: null }] } }])
    expect(s).toMatchObject({ drills: 1, checked: 2, matchedPct: 50 })
  })

  it('orders the drill: not drilled first, then misses, oldest first', () => {
    const base = { selected: 1, options: ['a', 'b', 'c', 'd'], explanation: 'e' } as unknown as PracticeQuestion
    const qs = [
      { ...base, id: 'right', is_correct: true, answered_at: '2026-12-01' },
      { ...base, id: 'miss-new', is_correct: false, answered_at: '2026-12-10' },
      { ...base, id: 'miss-old', is_correct: false, answered_at: '2026-12-02' },
      { ...base, id: 'drilled', is_correct: false, answered_at: '2026-11-01' },
      { ...base, id: 'no-expl', is_correct: false, explanation: ' ', answered_at: '2026-11-01' },
    ] as PracticeQuestion[]
    expect(drillQueue(qs, new Set(['drilled'])).map((q) => q.id)).toEqual(['miss-old', 'miss-new', 'right', 'drilled'])
  })
})

describe('distractor detective flows', () => {
  it('logs the trap behind a miss in tutor mode and shows it on Question Training', async () => {
    const repo = new LocalRepository()
    const set = await repo.createPracticeSet({ title: 'Enzymes' }, [question()])
    const view = renderAt(repo, `/practice/${set.id}`)
    fireEvent.click(await screen.findByRole('button', { name: /Tutor mode/ }))
    fireEvent.click((await screen.findAllByRole('radio'))[1])
    fireEvent.click(screen.getByRole('radio', { name: /^Unsure$/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Submit answer' }))
    fireEvent.click(await screen.findByRole('button', { name: 'Just show me the answer' }))
    fireEvent.click(await screen.findByText(/What trap got you/))
    fireEvent.click(screen.getByRole('button', { name: /Opposite direction/ }))
    expect(await screen.findByText(/Logged as/)).toBeInTheDocument()
    const [e] = await repo.listTraining('distractor')
    expect(e.data).toMatchObject({ mode: 'fell', choice: 1, answer: 0, trap: 'opposite', code: '1A' })
    expect(e.attempt_id).toBeTruthy()
    view.unmount()
    renderAt(repo, '/training')
    expect(await screen.findByText(/Traps that caught you \(1 logged\)/)).toBeInTheDocument()
  })

  it('runs the drill on an answered question and saves each verdict', async () => {
    const repo = new LocalRepository()
    const set = await repo.createPracticeSet({ title: 'Enzymes' }, [question()])
    const [pq] = await repo.listPracticeQuestions(set.id)
    await repo.answerPracticeQuestion(pq.id, { selected: 2, confidence: 'unsure', is_correct: false, time_seconds: 30, attempt_id: null, answered_at: '2026-12-14T10:00:00Z' })
    renderAt(repo, '/training/detective')
    expect(await screen.findByText('You picked this')).toBeInTheDocument()
    const check = screen.getByRole('button', { name: 'Check with the explanation' })
    expect(check).toBeDisabled()
    for (const l of ['B', 'C', 'D']) fireEvent.click(screen.getByRole('group', { name: `Trap for choice ${l}` }).querySelector('button')!)
    fireEvent.change(screen.getByLabelText('Why choice C is wrong'), { target: { value: 'Vmax is unchanged' } })
    fireEvent.click(check)
    expect(screen.getByText(/Competitive inhibitors raise apparent Km/)).toBeInTheDocument()
    for (const l of ['B', 'C', 'D']) fireEvent.click(screen.getByRole('group', { name: `Did your reason for ${l} match the explanation?` }).querySelector('button')!)
    fireEvent.click(screen.getByRole('button', { name: 'Save and next' }))
    await waitFor(async () => expect(await repo.listTraining('distractor')).toHaveLength(1))
    const [e] = await repo.listTraining('distractor')
    expect(e.question_ref).toBe(pq.id)
    expect(e.data).toMatchObject({ mode: 'detective', answer: 0, verdicts: [{ choice: 1, trap: 'irrelevant', matched: true }, { choice: 2, why: 'Vmax is unchanged' }, { choice: 3 }] })
  })
})
