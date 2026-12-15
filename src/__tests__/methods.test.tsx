import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { PracticeQuestion, StudySession, Topic } from '@/data/types'
import { addToLog, cellVerdict, episodes, experiment, firstTries, readLog, type MethodInput } from '@/features/methods/methods'
import { MethodsPage } from '@/features/methods/MethodsPage'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

let n = 0
const q = (o: Partial<PracticeQuestion>): PracticeQuestion => ({
  id: `q${n++}`, user_id: 'u', set_id: 's', position: 1, question_type: 'discrete', passage_title: null, passage: null, stem: `Stem ${n}`, options: ['a', 'b', 'c', 'd'], answer: 0,
  explanation: '', skill: 1, category_codes: ['1A'], resource_id: null, cited_pages: [], selected: 0, confidence: 'mostly', is_correct: true, time_seconds: 60, attempt_id: null,
  answered_at: '2026-12-10T10:00:00Z', created_at: '', ...o,
})
const empty: MethodInput = { answered: [], sessions: [], topics: [], cards: [], reviews: [], videos: [], canvas: [], notebooks: [], log: [] }

describe('study method experiment', () => {
  it('builds episodes from sessions, answers and your log', () => {
    const t = { id: 't', category_codes: ['5A'] } as Topic
    const sessions = [{ activity_type: 'reading', topic_id: 't', started_at: '2026-12-01T09:00:00Z' }] as StudySession[]
    const eps = episodes({ ...empty, topics: [t], sessions, answered: [q({})], log: [{ method: 'diagrams', code: '1A', day: '2026-12-02' }] })
    expect(eps.map((e) => `${e.method}:${e.code}:${e.day}:${e.source}`).sort()).toEqual([
      'diagrams:1A:2026-12-02:you', 'practice:1A:2026-12-10:auto', 'textbook:5A:2026-12-01:auto',
    ])
  })

  it('counts only first tries as new questions', () => {
    expect(firstTries([q({ stem: 'X', answered_at: '2026-12-01T00:00:00Z' }), q({ stem: 'X', answered_at: '2026-12-05T00:00:00Z' })])).toHaveLength(1)
  })

  it('scores new questions in each window after a method, against your usual', () => {
    // Diagrams on 1A on Dec 1; next day 12 new 1A questions all right. Your usual in 1A is lower because of older misses.
    const before = Array.from({ length: 12 }, () => q({ is_correct: false, answered_at: '2026-11-01T10:00:00Z' }))
    const after = Array.from({ length: 12 }, () => q({ is_correct: true, answered_at: '2026-12-02T10:00:00Z' }))
    const rows = experiment({ ...empty, answered: [...before, ...after], log: [{ method: 'diagrams', code: '1A', day: '2026-12-01' }] })
    const diagrams = rows.find((r) => r.id === 'diagrams')!
    expect(diagrams.cells[0].accuracy.n).toBe(12)
    expect(diagrams.cells[0].accuracy.rate).toBe(1)
    expect(diagrams.cells[0].vsUsual.mean).toBeCloseTo(0.5)
    expect(cellVerdict(diagrams.cells[0])).toBe('better')
    // Nothing a week later.
    expect(cellVerdict(diagrams.cells[1])).toBe('too_few')
    expect(rows.find((r) => r.id === 'video')!.episodes).toBe(0)
  })

  it('reads and adds to the saved log safely', () => {
    expect(readLog({ methodLog: [{ method: 'diagrams', code: '1A', day: '2026-12-01' }, { method: 'nope', code: '1A', day: 'x' }] })).toHaveLength(1)
    expect(readLog(undefined)).toEqual([])
    const log = addToLog([{ method: 'diagrams', code: '1A', day: '2026-12-01' }], { method: 'diagrams', code: '1A', day: '2026-12-01' })
    expect(log).toHaveLength(1)
  })
})

describe('Study Method Experiment page', () => {
  it('says no results yet and logs a method', async () => {
    const repo = new LocalRepository()
    render(
      <ThemeProvider>
        <AuthProvider>
          <DataProvider repository={repo}>
            <MemoryRouter>
              <MethodsPage />
            </MemoryRouter>
          </DataProvider>
        </AuthProvider>
      </ThemeProvider>,
    )
    expect(await screen.findByText('No results yet')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('radio', { name: /Teaching aloud/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Log it' }))
    expect(await screen.findByText(/Logged\. Answer new questions/)).toBeInTheDocument()
    await waitFor(async () => expect(readLog((await repo.getProfile()).preferences)[0].method).toBe('teaching'))
    expect(await screen.findByRole('button', { name: /Remove Teaching aloud/ })).toBeInTheDocument()
  })
})
