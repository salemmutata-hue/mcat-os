import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { NewPracticeQuestion, PracticeQuestion } from '@/data/types'
import { loadSkipLog, minuteSinks, nextAfterSkip, paceGrid, returnTarget, saveSkipLog, skipSummary, targetSeconds } from '@/features/drills/drills'
import { PracticeSetPage } from '@/features/practice-sets/PracticeSetPage'
import { loadDraft, newDraft, saveDraft } from '@/features/practice-sets/testMode'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

const ans = (i: number, secs: number, correct: boolean, o: Partial<PracticeQuestion> = {}) =>
  ({ id: `q${i}`, set_id: 's', question_type: 'discrete', skill: null, category_codes: ['1A'], is_correct: correct, time_seconds: secs, ...o }) as unknown as PracticeQuestion

describe('pacing heatmap', () => {
  it('averages time by section and question type, and finds where the minutes go', () => {
    const t = targetSeconds('bb')
    const list = [
      ...Array.from({ length: 4 }, (_, i) => ans(i, Math.round(t * 2), i < 1, { question_type: 'passage', skill: 4 })),
      ...Array.from({ length: 3 }, (_, i) => ans(10 + i, Math.round(t / 2), true)),
      ans(20, 0, true), // no time: ignored
    ]
    const grid = paceGrid(list, () => 'bb')
    const passage = grid.find((c) => c.column === 'passage')!
    expect(passage).toMatchObject({ section: 'bb', n: 4, correct: 1 })
    expect(passage.ratio).toBeCloseTo(2, 1)
    expect(grid.find((c) => c.column === 'skill4')!.n).toBe(4)
    expect(grid.find((c) => c.column === 'discrete')!.overSeconds).toBe(0)
    const sinks = minuteSinks(grid)
    expect(sinks.map((c) => c.column)).toEqual(['passage'])
  })
})

describe('skip and return', () => {
  it('moves on to the next open question, then back to the skipped ones', () => {
    const ids = ['a', 'b', 'c']
    expect(nextAfterSkip(ids, {}, ['a'], 0)).toBe(1)
    expect(nextAfterSkip(ids, { a: 1, b: 2 }, ['c'], 2)).toBe(-1)
    expect(nextAfterSkip(ids, { a: 1, b: 2 }, ['a', 'c'], 2)).toBe(0)
    expect(nextAfterSkip(ids, { a: 1, b: 2 }, ['a', 'c'], 2, ['a'])).toBe(-1)
    expect(returnTarget(ids, ['b'], [])).toBe(1)
    expect(skipSummary([{ id: 'a', is_correct: true }, { id: 'b', is_correct: false }, { id: 'c', is_correct: true }], ['a', 'b'])).toEqual({ skipped: 2, skippedRight: 1, others: 1, othersRight: 1 })
    saveSkipLog('s1', ['a'])
    expect(loadSkipLog('s1')).toEqual(['a'])
    expect(loadSkipLog('nope')).toBeNull()
  })

  it('nudges you to skip once a question passes its target, then brings you back', async () => {
    const repo = new LocalRepository()
    const nq = (stem: string): NewPracticeQuestion => ({ question_type: 'discrete', passage_title: null, passage: null, stem, options: ['w', 'x', 'y', 'z'], answer: 1, explanation: 'e', skill: 1, category_codes: ['1A'], resource_id: null, cited_pages: [] })
    const set = await repo.createPracticeSet({ title: 'Timing drill · C/P · Dec 14 · skip & return' }, [nq('First stem?'), nq('Second stem?')])
    const qs = await repo.listPracticeQuestions(set.id)
    saveDraft({ ...newDraft(set.id, 200, { perQuestion: 100, skipReturn: true }), usedSeconds: 120, timeOn: { [qs[0].id]: 120 } })
    render(
      <ThemeProvider>
        <AuthProvider>
          <DataProvider repository={repo}>
            <MemoryRouter initialEntries={[`/practice/${set.id}`]}>
              <Routes><Route path="/practice/:setId" element={<PracticeSetPage />} /></Routes>
            </MemoryRouter>
          </DataProvider>
        </AuthProvider>
      </ThemeProvider>,
    )
    expect(await screen.findByText('First stem?')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Skip & come back/ }))
    expect(await screen.findByText('Second stem?')).toBeInTheDocument()
    expect(loadDraft(set.id)!.skipped).toEqual([qs[0].id])
    fireEvent.click(screen.getByRole('button', { name: /Return to skipped/ }))
    expect(await screen.findByText(/Return pass/)).toBeInTheDocument()
    expect(loadDraft(set.id)!.revisited).toEqual([qs[0].id])
  })
})
