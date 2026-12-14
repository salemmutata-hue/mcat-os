import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { BankQuestionSummary, NewBankQuestion, PracticeQuestion, Resource } from '@/data/types'
import { DrillsPage, drillSection } from '@/features/drills/DrillsPage'
import { paceBySection, paceTips, pickDrill, targetSeconds } from '@/features/drills/drills'
import { drillPace, loadDraft, newDraft } from '@/features/practice-sets/testMode'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

const ans = (i: number, secs: number, correct: boolean, codes = ['1A']) =>
  ({ id: `q${i}`, set_id: 's', user_id: 'u', position: i, question_type: 'discrete', passage_title: null, passage: null, stem: `S${i}`, options: ['a', 'b', 'c', 'd'], answer: 0, explanation: '', skill: null, category_codes: codes, resource_id: null, cited_pages: [], selected: correct ? 0 : 1, is_correct: correct, confidence: 'certain', time_seconds: secs, attempt_id: null, answered_at: '2026-12-01' }) as unknown as PracticeQuestion

describe('timing drills', () => {
  it('measures pace by section and gives tips from the numbers', () => {
    const t = targetSeconds('bb')
    const qs = [
      ...Array.from({ length: 6 }, (_, i) => ans(i, Math.round(t * 2), i < 2)), // slow: 2/6
      ...Array.from({ length: 6 }, (_, i) => ans(10 + i, Math.round(t), i < 5)), // on pace: 5/6
      ans(30, 0, true), // no time: ignored
    ]
    const [p] = paceBySection(qs, () => 'bb')
    expect(p).toMatchObject({ section: 'bb', n: 12, slow: { n: 6, correct: 2 }, onPace: { n: 6, correct: 5 }, fast: { n: 0, correct: 0 } })
    const tips = paceTips(p)
    expect(tips[0]).toMatch(/Extra time isn't paying off: 33% right .* vs 83% on pace/)
    expect(tips.some((x) => /15% faster/.test(x))).toBe(true)
    expect(paceTips({ ...p, n: 9 })).toEqual([])
  })

  it('picks consecutive questions from the chosen section', () => {
    const res = [{ id: 'r1', title: 'UWorld CARS', subject: null, folder_path: null }, { id: 'r2', title: 'UWorld Biology', subject: null, folder_path: null }] as unknown as Resource[]
    const sum = (id: string, r: string, pos: number): BankQuestionSummary => ({ id, resource_id: r, position: pos, answer: 0, options: ['a', 'b', 'c', 'd'], category_codes: [] })
    const all = [...Array.from({ length: 8 }, (_, i) => sum(`c${i}`, 'r1', i)), ...Array.from({ length: 5 }, (_, i) => sum(`b${i}`, 'r2', i))]
    expect(pickDrill(all, res, new Set(), 'cars', 3, true, () => 0.5).map((q) => q.id)).toEqual(['c3', 'c4', 'c5'])
    expect(pickDrill(all, res, new Set(['c0', 'c1']), 'cars', 10, true).map((q) => q.id)).toEqual(['c2', 'c3', 'c4', 'c5', 'c6', 'c7'])
    expect(pickDrill(all, res, new Set(), 'ps', 3, true)).toEqual([])
  })

  it('shows the pace on the question in a drill', () => {
    const d = { ...newDraft('s', 300, { perQuestion: 100 }), usedSeconds: 130, answers: { a: 0 }, timeOn: { a: 90, b: 40 } }
    expect(drillPace(d, 'b')).toEqual({ onThis: 40, target: 100, ahead: 10 })
    expect(drillPace({ ...d, usedSeconds: 260, timeOn: { a: 90, b: 170 } }, 'b')).toEqual({ onThis: 170, target: 100, ahead: 10 })
    expect(drillPace(newDraft('s', 300), 'b')).toBeNull()
    expect(drillSection({ title: 'Timing drill · Bio/Biochem · Dec 10' })).toBe('bb')
    expect(drillSection({ title: 'Biochem set' })).toBeNull()
  })

  it('starts a drill as a timed set with a per-question clock', async () => {
    const repo = new LocalRepository()
    const r = await repo.createResource({ title: 'UWorld CARS', kind: 'question_bank', url: 'https://example.org/c' })
    const bq = (stem: string): NewBankQuestion => ({ question_ref: null, passage: 'P', stem, options: ['w', 'x', 'y', 'z'], answer: 1, explanation: 'e', source_pages: [1], category_codes: [], parsed_by: 'parser', answer_resource_id: null })
    await repo.saveBankQuestions(r.id, Array.from({ length: 12 }, (_, i) => bq(`Q${i}`)))
    render(
      <ThemeProvider>
        <AuthProvider>
          <DataProvider repository={repo}>
            <MemoryRouter initialEntries={['/drills']}>
              <Routes>
                <Route path="/drills" element={<DrillsPage />} />
                <Route path="/practice/:setId" element={<p>Drill opened</p>} />
              </Routes>
            </MemoryRouter>
          </DataProvider>
        </AuthProvider>
      </ThemeProvider>,
    )
    expect(await screen.findByRole('option', { name: 'CARS (12 available)' })).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText('Questions'), { target: { value: '5' } })
    fireEvent.click(screen.getByRole('button', { name: /Start the drill/ }))
    expect(await screen.findByText('Drill opened')).toBeInTheDocument()
    const [set] = await repo.listPracticeSets()
    expect(set.title).toMatch(/^Timing drill · CARS · /)
    await waitFor(async () => expect(await repo.listPracticeQuestions(set.id)).toHaveLength(5))
    const draft = loadDraft(set.id)!
    expect(draft.drill).toEqual({ perQuestion: Math.round(targetSeconds('cars')) })
    expect(draft.limitSeconds).toBe(5 * Math.round(targetSeconds('cars')))
  })

  it('sorts answers by the file they came from and shows every section', async () => {
    const repo = new LocalRepository()
    const bio = await repo.createResource({ title: 'UWorld Biology', kind: 'question_bank', url: 'https://example.org/b' })
    const set = await repo.createPracticeSet({ title: 'Biology set', category_codes: [], origin: 'files' }, [
      { question_type: 'discrete', passage_title: null, passage: null, stem: 'Q', options: ['a', 'b', 'c', 'd'], answer: 0, explanation: 'e', skill: null, category_codes: [], resource_id: bio.id, cited_pages: [] },
    ])
    const [pq] = await repo.listPracticeQuestions(set.id)
    await repo.answerPracticeQuestion(pq.id, { selected: 0, is_correct: true, confidence: 'certain', time_seconds: 80, attempt_id: null, answered_at: new Date().toISOString() })
    render(
      <ThemeProvider>
        <AuthProvider>
          <DataProvider repository={repo}>
            <MemoryRouter initialEntries={['/drills']}>
              <Routes><Route path="/drills" element={<DrillsPage />} /></Routes>
            </MemoryRouter>
          </DataProvider>
        </AuthProvider>
      </ThemeProvider>,
    )
    expect((await screen.findAllByText('Bio/Biochem')).length).toBe(2) // pace card + heatmap row
    expect(screen.getByRole('columnheader', { name: 'Stand-alone' })).toBeInTheDocument()
    expect(screen.getByText('1 timed answer')).toBeInTheDocument()
    expect(screen.getByText(/No timed CARS answers yet/)).toBeInTheDocument()
    expect(screen.getByText(/No timed Psych\/Soc answers yet/)).toBeInTheDocument()
  })
})
