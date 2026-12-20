import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { NewPracticeQuestion, TrainingEntry } from '@/data/types'
import { addEvidence, contentWords, evidenceStats, layeredSegments, reviewEvidence, sentences } from '@/features/cars/evidence'
import { PracticeSetPage } from '@/features/practice-sets/PracticeSetPage'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

const PASSAGE = 'Public gardens were once places of strict order. Victorian planners believed that straight hedges taught citizens discipline.\n\nThe author doubts that such order is natural. Wild meadows, she argues, show that beauty can grow without a plan.'

describe('evidence logic', () => {
  it('adds evidence without duplicates or pieces of a line you already have', () => {
    let l = addEvidence([], '  The author doubts\n that such order is natural. ')
    expect(l).toEqual(['The author doubts that such order is natural.'])
    expect(addEvidence(l, 'doubts that')).toBe(l)
    l = addEvidence(['order is natural'], 'The author doubts that such order is natural.')
    expect(l).toEqual(['The author doubts that such order is natural.'])
    expect(addEvidence([], 'a')).toEqual([])
  })

  it('splits sentences and finds content words', () => {
    expect(sentences(PASSAGE).map((s) => s.text)).toHaveLength(4)
    expect(contentWords('The author argued that gardens matter')).toEqual(new Set(['argued', 'garden', 'matter']))
  })

  it('compares your evidence with the lines the explanation leans on', () => {
    const base = { passage: PASSAGE, explanation: 'The author says wild meadows show beauty can grow without a plan, so she doubts natural order in gardens.', correct: 'Beauty does not need planning.' }
    const good = reviewEvidence({ ...base, evidence: ['Wild meadows, she argues, show that beauty can grow without a plan.'] })
    expect(good.verdict).toBe('matched')
    expect(good.support.some((s) => s.startsWith('Wild meadows'))).toBe(true)
    const off = reviewEvidence({ ...base, evidence: ['Victorian planners believed that straight hedges taught citizens discipline.'], picked: 'Straight hedges taught discipline.' })
    expect(off.verdict).toBe('elsewhere')
    expect(off.sharedWithPick.length).toBeGreaterThan(0)
    const quoted = reviewEvidence({ passage: PASSAGE, explanation: 'See "Public gardens were once places of strict order."', correct: 'x', evidence: ['Public gardens were once places of strict order.'] })
    expect(quoted.support).toEqual(['Public gardens were once places of strict order.'])
    expect(reviewEvidence({ passage: PASSAGE, explanation: 'Because.', correct: 'x', evidence: ['Wild meadows'] }).verdict).toBe('unknown')
  })

  it('marks layers ignoring spacing differences', () => {
    const segs = layeredSegments('one two\nthree four', [['two three'], ['four']])
    expect(segs).toEqual([{ text: 'one ', layers: [] }, { text: 'two\nthree', layers: [0] }, { text: ' ', layers: [] }, { text: 'four', layers: [1] }])
    expect(layeredSegments('abc', [[]])).toEqual([{ text: 'abc', layers: [] }])
  })

  it('counts accuracy by verdict', () => {
    const e = (verdict: string, selected: number): TrainingEntry => ({ id: verdict + selected, user_id: 'u', kind: 'evidence', attempt_id: null, question_ref: 'q', created_at: '2026-12-20T00:00:00Z', data: { evidence: ['a', 'b'], selected, answer: 1, verdict, code: null } })
    const s = evidenceStats([e('matched', 1), e('matched', 0), e('elsewhere', 0), { ...e('x', 1), kind: 'predict' }])
    expect(s.questions).toBe(3)
    expect(s.byVerdict.find((v) => v.verdict === 'matched')).toEqual({ verdict: 'matched', n: 2, correct: 1 })
    expect(s.linesPerQuestion).toBe(2)
  })
})

const q = (stem: string): NewPracticeQuestion => ({
  question_type: 'passage', passage_title: 'On gardens', passage: PASSAGE, stem, options: ['Order is natural', 'Beauty does not need planning', 'Hedges are ugly', 'Planners were right'], answer: 1,
  explanation: 'The author says wild meadows show beauty can grow without a plan, so she doubts natural order in gardens.', skill: null, category_codes: ['CARS-2'], resource_id: null, cited_pages: [],
})

function selectText(text: string) {
  const root = screen.getByTestId('evidence-passage')
  const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT)
  for (let n = walker.nextNode(); n; n = walker.nextNode()) {
    const at = n.textContent!.indexOf(text)
    if (at >= 0) {
      const range = document.createRange()
      range.setStart(n, at)
      range.setEnd(n, at + text.length)
      const sel = window.getSelection()!
      sel.removeAllRanges()
      sel.addRange(range)
      return
    }
  }
  throw new Error('text not found')
}

describe('Evidence mode in a CARS set', () => {
  it('needs evidence before submitting, saves it and compares it after the answer', async () => {
    const repo = new LocalRepository()
    const set = await repo.createPracticeSet({ title: 'CARS · 1 passage from your files' }, [q('Main idea?')])
    render(
      <ThemeProvider>
        <AuthProvider>
          <DataProvider repository={repo}>
            <MemoryRouter initialEntries={[`/practice/${set.id}`]}>
              <Routes>
                <Route path="/practice/:setId" element={<PracticeSetPage />} />
              </Routes>
            </MemoryRouter>
          </DataProvider>
        </AuthProvider>
      </ThemeProvider>,
    )
    fireEvent.click(await screen.findByRole('button', { name: /Tutor mode/ }))
    fireEvent.click(screen.getByRole('button', { name: /Evidence mode: off/ }))
    expect(localStorage.getItem('mcat-os:evidence-mode')).toBe('1')
    fireEvent.click(screen.getByRole('radio', { name: /Beauty does not need planning/ }))
    fireEvent.click(screen.getByRole('radio', { name: /^Unsure$/ }))
    expect(screen.getByRole('button', { name: 'Submit answer' })).toBeDisabled()
    expect(screen.getByText(/Mark at least one line of evidence/)).toBeInTheDocument()
    selectText('Wild meadows, she argues, show that beauty can grow without a plan.')
    fireEvent.click(screen.getByRole('button', { name: /Mark as evidence/ }))
    expect(screen.getByRole('list', { name: 'Your evidence' })).toHaveTextContent('Wild meadows')
    fireEvent.click(screen.getByRole('button', { name: 'Submit answer' }))
    expect(await screen.findByText(/Your evidence matches/)).toBeInTheDocument()
    await waitFor(async () => expect(await repo.listTraining('evidence')).toHaveLength(1))
    const [entry] = await repo.listTraining('evidence')
    expect(entry.data).toMatchObject({ evidence: ['Wild meadows, she argues, show that beauty can grow without a plan.'], selected: 1, answer: 1, verdict: 'matched' })
  })
})
