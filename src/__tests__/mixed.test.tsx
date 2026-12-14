import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { BankQuestionSummary, NewBankQuestion, PracticeQuestion, Resource } from '@/data/types'
import { buildMix, interleave, repeats, seeded, type MixItem } from '@/features/mixed/mixed'
import { MixedPage } from '@/features/mixed/MixedPage'
import { loadDraft } from '@/features/practice-sets/testMode'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

const sum = (id: string, codes: string[]): BankQuestionSummary => ({ id, resource_id: 'r', position: 0, answer: 0, options: ['a', 'b', 'c', 'd'], category_codes: codes })
const answer = (i: number, codes: string[], correct: boolean, day: string) =>
  ({ id: `p${i}`, set_id: 's', position: i, question_type: 'discrete', passage_title: null, passage: null, stem: `Old ${i}`, options: ['a', 'b', 'c', 'd'], answer: 0, explanation: '', skill: null, category_codes: codes, resource_id: null, cited_pages: [], selected: correct ? 0 : 1, is_correct: correct, confidence: 'unsure', time_seconds: 60, attempt_id: null, answered_at: `${day}T10:00:00Z` }) as unknown as PracticeQuestion
const res = [{ id: 'r', title: 'My questions', subject: null, folder_path: null }] as unknown as Resource[]

describe('interleaved mixed sets', () => {
  it('never puts the same topic twice in a row when it can avoid it', () => {
    const items = ['1A', '1A', '1A', '5A', '5A', '4B'].map((key, i) => ({ reason: 'fresh', key, section: null, label: key, bank: sum(`x${i}`, [key]) }) as MixItem)
    const out = interleave(items, seeded('t'))
    expect(out).toHaveLength(6)
    expect(repeats(out)).toBe(0)
  })

  it('weights the mix toward due redos and weak topics, then fills with fresh questions', () => {
    // 5 misses in 1D a week ago: each is a due redo, and 1D is a weak topic.
    const answered = Array.from({ length: 5 }, (_, i) => answer(i, ['1D'], false, '2026-12-01'))
    const summaries = [
      ...Array.from({ length: 6 }, (_, i) => sum(`d${i}`, ['1D'])),
      ...Array.from({ length: 6 }, (_, i) => sum(`a${i}`, ['1A'])),
      ...Array.from({ length: 6 }, (_, i) => sum(`p${i}`, ['6B'])),
    ]
    const mix = buildMix({ answered, summaries, resources: res, used: new Set(), size: 10, today: '2026-12-14', rand: seeded('x') })
    expect(mix).toHaveLength(10)
    const count = (r: string) => mix.filter((m) => m.reason === r).length
    expect(count('redo')).toBe(4)
    expect(count('weak')).toBe(4)
    expect(count('fresh')).toBe(2)
    expect(mix.filter((m) => m.reason === 'weak').every((m) => m.bank!.category_codes.includes('1D'))).toBe(true)
    // Same day + same seed gives the same mix.
    const again = buildMix({ answered, summaries, resources: res, used: new Set(), size: 10, today: '2026-12-14', rand: seeded('x') })
    expect(again.map((m) => m.bank?.id ?? m.redo?.latest.id)).toEqual(mix.map((m) => m.bank?.id ?? m.redo?.latest.id))
  })

  it('works from files alone and skips questions you already did when it can', () => {
    const summaries = [sum('a', ['1A']), sum('b', ['5A']), sum('c', ['1A']), { ...sum('bad', ['1A']), answer: null }]
    const mix = buildMix({ answered: [], summaries, resources: res, used: new Set(['c']), size: 10, today: '2026-12-14', rand: seeded('y') })
    expect(mix.map((m) => m.bank!.id).sort()).toEqual(['a', 'b'])
  })
})

describe('Mixed Practice page', () => {
  function renderPage(repo: LocalRepository) {
    render(
      <ThemeProvider>
        <AuthProvider>
          <DataProvider repository={repo}>
            <MemoryRouter initialEntries={['/mixed']}>
              <Routes>
                <Route path="/mixed" element={<MixedPage />} />
                <Route path="/practice/:setId" element={<p>Set opened</p>} />
              </Routes>
            </MemoryRouter>
          </DataProvider>
        </AuthProvider>
      </ThemeProvider>,
    )
  }

  it('shows an honest empty state with no questions', async () => {
    renderPage(new LocalRepository())
    expect(await screen.findByText('Nothing to mix yet')).toBeInTheDocument()
  })

  it('starts a timed mixed set from your files', async () => {
    const repo = new LocalRepository()
    const r = await repo.createResource({ title: 'Mixed file', kind: 'question_bank', url: 'https://example.org/q' })
    const bq = (stem: string, code: string): NewBankQuestion => ({ question_ref: null, passage: null, stem, options: ['w', 'x', 'y', 'z'], answer: 1, explanation: 'e', source_pages: [1], category_codes: [code], parsed_by: 'parser', answer_resource_id: null })
    await repo.saveBankQuestions(r.id, [bq('Q1', '1A'), bq('Q2', '5A'), bq('Q3', '1A'), bq('Q4', '4B')])
    renderPage(repo)
    expect(await screen.findByText(/Fresh:/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Timed/ }))
    fireEvent.click(screen.getByRole('button', { name: /Start the mix/ }))
    expect(await screen.findByText('Set opened')).toBeInTheDocument()
    const sets = await repo.listPracticeSets()
    const set = sets.find((s) => s.title.startsWith('Mixed set'))!
    const qs = await repo.listPracticeQuestions(set.id)
    expect(qs).toHaveLength(4)
    expect(repeatsOf(qs.map((q) => q.category_codes[0]))).toBe(0)
    await waitFor(() => expect(loadDraft(set.id)?.limitSeconds).toBeGreaterThan(0))
  })
})

function repeatsOf(keys: string[]) {
  return keys.filter((k, i) => i > 0 && keys[i - 1] === k).length
}
