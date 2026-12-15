import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { NewPracticeQuestion } from '@/data/types'
import { PracticeSetPage } from '@/features/practice-sets/PracticeSetPage'
import { outcome, summarize, takeaway } from '@/features/training/predict'
import { TrainingPage } from '@/features/training/TrainingPage'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

export function question(over: Partial<NewPracticeQuestion> = {}): NewPracticeQuestion {
  return {
    question_type: 'discrete', passage_title: null, passage: null,
    stem: 'A competitive inhibitor is added. What happens to Km and Vmax?',
    options: ['Km up, Vmax same', 'Km same, Vmax down', 'Both down', 'Both up'],
    answer: 0, explanation: 'Competitive inhibitors raise apparent Km; Vmax is unchanged.',
    skill: 1, category_codes: ['1A'], resource_id: null, cited_pages: [], ...over,
  }
}

export function renderWith(repo: LocalRepository, path: string) {
  return render(
    <ThemeProvider><AuthProvider><DataProvider repository={repo}>
      <MemoryRouter initialEntries={[path]}>
        <Routes>
          <Route path="/practice/:setId" element={<PracticeSetPage />} />
          <Route path="/training" element={<TrainingPage />} />
        </Routes>
      </MemoryRouter>
    </DataProvider></AuthProvider></ThemeProvider>,
  )
}

const pd = (matched: number | null, selected: number, answer = 0) => ({ kind: 'predict' as const, data: { prediction: 'x', matched, selected, answer } })

describe('predict the answer: logic', () => {
  it('sorts each answer into an outcome', () => {
    expect(outcome({ matched: 0, selected: 0, answer: 0 })).toBe('confirmed')
    expect(outcome({ matched: 0, selected: 2, answer: 0 })).toBe('misled')
    expect(outcome({ matched: null, selected: 0, answer: 0 })).toBe('rescued')
    expect(outcome({ matched: 1, selected: 0, answer: 0 })).toBe('rescued')
    expect(outcome({ matched: 1, selected: 1, answer: 0 })).toBe('followed_wrong')
    expect(outcome({ matched: null, selected: 3, answer: 0 })).toBe('missed')
  })

  it('summarizes, and only gives a takeaway with enough answers', () => {
    const few = [pd(0, 2), pd(0, 2), pd(0, 0)]
    const s = summarize([...few, { kind: 'reverse' as const, data: {} }, { kind: 'predict' as const, data: { bad: true } }])
    expect(s).toMatchObject({ total: 3, predictionRight: 100, finalRight: 33, rightWhenPredicted: 33, rightWhenNot: null, net: -2 })
    expect(takeaway(s)).toBeNull()
    const many = summarize([...few, ...Array.from({ length: 8 }, () => pd(1, 1))])
    expect(takeaway(many)).toMatch(/Tempting choices pulled you off/)
  })
})

describe('training log storage', () => {
  it('saves, lists by kind and validates', async () => {
    const repo = new LocalRepository()
    await repo.createTraining({ kind: 'predict', data: { prediction: 'a' } })
    await repo.createTraining({ kind: 'reverse', data: {} })
    expect(await repo.listTraining('predict')).toHaveLength(1)
    expect(await repo.listTraining()).toHaveLength(2)
    await expect(repo.createTraining({ kind: 'nope' as never, data: {} })).rejects.toThrow(/Unknown training mode/)
    await expect(repo.createTraining({ kind: 'predict', data: { long: 'x'.repeat(13000) } })).rejects.toThrow(/too much text/)
    expect((await repo.exportAll()).question_training).toHaveLength(2)
  })
})

describe('predict the answer in tutor mode', () => {
  it('hides the choices until you predict, logs the prediction, and shows it on Question Training', async () => {
    const repo = new LocalRepository()
    const set = await repo.createPracticeSet({ title: 'Enzymes' }, [question()])
    localStorage.setItem('mcat-os:predict-first', '1')
    const view = renderWith(repo, `/practice/${set.id}`)
    fireEvent.click(await screen.findByRole('button', { name: /Tutor mode/ }))
    expect(await screen.findByText(/Predict first: the choices are hidden/)).toBeInTheDocument()
    expect(screen.queryByText('Km up, Vmax same')).not.toBeInTheDocument()
    fireEvent.change(screen.getByLabelText('Your prediction'), { target: { value: 'Km rises, Vmax same' } })
    fireEvent.click(screen.getByRole('button', { name: /Reveal the choices/ }))
    fireEvent.click(screen.getByRole('button', { name: 'A' }))
    fireEvent.click(screen.getAllByRole('radio')[1])
    fireEvent.click(screen.getByRole('radio', { name: /^Unsure$/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Submit answer' }))
    await waitFor(async () => expect(await repo.listTraining('predict')).toHaveLength(1))
    const [entry] = await repo.listTraining('predict')
    expect(entry.attempt_id).toBeTruthy()
    expect(entry.data).toMatchObject({ prediction: 'Km rises, Vmax same', matched: 0, selected: 1, answer: 0, code: '1A' })
    view.unmount()

    renderWith(repo, '/training')
    expect(await screen.findByText(/Choices misled you: 1/)).toBeInTheDocument()
    expect(screen.getByText(/Patterns show after 10 predictions/)).toBeInTheDocument()
  })
})
