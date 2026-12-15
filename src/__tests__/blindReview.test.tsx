import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import { PracticeSetPage } from '@/features/practice-sets/PracticeSetPage'
import { blindOutcome, blindTakeaway, readBlind, suggestBlind, summarizeBlind, type BlindData } from '@/features/training/blindReview'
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
        </Routes>
      </MemoryRouter>
    </DataProvider></AuthProvider></ThemeProvider>,
  )
}

const bd = (original: number | null, revised: number, answer = 0): BlindData => ({ setTitle: 's', original, originalConfidence: 'unsure', originalSeconds: 90, flagged: false, revised, revisedConfidence: 'mostly', reasoning: '', reviewSeconds: 40, answer, code: null })

describe('blind review logic', () => {
  it('sorts timed vs untimed answers and summarizes them', () => {
    expect([bd(0, 0), bd(1, 0), bd(0, 1), bd(null, 2)].map(blindOutcome)).toEqual(['kept_right', 'fixed', 'broke', 'still_wrong'])
    const s = summarizeBlind([bd(0, 0), bd(1, 0), bd(2, 0), bd(0, 1)])
    expect(s).toMatchObject({ total: 4, timedRight: 50, untimedRight: 75, confidentRevisedRight: 75, avgTimedSeconds: 90, avgReviewSeconds: 40 })
    expect(blindTakeaway(s)).toBeNull()
    expect(blindTakeaway(summarizeBlind([...Array(6).fill(bd(1, 0)), bd(0, 0), bd(0, 0)]))).toMatch(/6 of your timed misses were right once the clock was gone/)
    expect(readBlind({ kind: 'blind_review', data: { ...bd(1, 0), revisedConfidence: 'nope' } })).toBeNull()
    expect(suggestBlind(['a', 'b', 'c', 'd'], { a: 0, b: 1, c: 2 }, { a: 'certain', b: 'guessed', c: 'mostly' }, ['c'])).toEqual(['b', 'c', 'd'])
  })
})

describe('blind review after a timed set', () => {
  it('re-answers chosen questions before the key, saves timed vs untimed, and shows it on Question Training', async () => {
    const repo = new LocalRepository()
    const set = await repo.createPracticeSet({ title: 'Kinetics' }, [question(), question({ stem: 'Second one?' })])
    const view = renderAt(repo, `/practice/${set.id}`)
    fireEvent.click(await screen.findByRole('button', { name: /Timed test/ }))
    fireEvent.click(screen.getAllByRole('radio')[2])
    fireEvent.click(screen.getByRole('button', { name: /Next/ }))
    fireEvent.click(screen.getAllByRole('radio')[0])
    fireEvent.click(screen.getByRole('button', { name: /Finish/ }))
    fireEvent.click(screen.getByRole('button', { name: 'End test' }))
    const rates = screen.getAllByRole('radiogroup', { name: 'How sure were you?' })
    fireEvent.click(within(rates[0]).getByRole('radio', { name: 'Unsure' }))
    fireEvent.click(within(rates[1]).getByRole('radio', { name: /^Completely confident$/ }))
    fireEvent.click(screen.getByRole('button', { name: 'See results and explanations' }))

    // Only the unsure one is suggested; the answer key is not shown yet.
    expect(await screen.findByRole('button', { name: 'Start blind review (1)' })).toBeInTheDocument()
    expect(screen.getByRole('checkbox', { name: 'Review question 1' })).toBeChecked()
    expect(screen.getByRole('checkbox', { name: 'Review question 2' })).not.toBeChecked()
    fireEvent.click(screen.getByRole('button', { name: 'Start blind review (1)' }))
    expect(screen.getByText(/timed answer:/)).toHaveTextContent('timed answer: C')
    fireEvent.click(screen.getAllByRole('radio')[0])
    fireEvent.click(screen.getByRole('radio', { name: /^Mostly confident$/ }))
    fireEvent.change(screen.getByLabelText('Your reasoning now'), { target: { value: 'Km rises, so competitive' } })
    fireEvent.click(screen.getByRole('button', { name: 'Reveal the answer key' }))
    expect(await screen.findByText(/1 right without the clock/)).toBeInTheDocument()
    expect(screen.getByText(/Fixed without the clock: 1/)).toBeInTheDocument()

    const [e] = await repo.listTraining('blind_review')
    expect(e.attempt_id).toBeTruthy()
    expect(e.data).toMatchObject({ setTitle: 'Kinetics', original: 2, originalConfidence: 'unsure', revised: 0, revisedConfidence: 'mostly', reasoning: 'Km rises, so competitive', answer: 0, flagged: false })
    fireEvent.click(screen.getByRole('button', { name: 'See all answers and explanations' }))
    expect(await screen.findByText(/Raw score/)).toBeInTheDocument()
    view.unmount()

    renderAt(repo, '/training')
    expect(await screen.findByText(/Patterns show after 8 reviewed questions \(1 so far\)/)).toBeInTheDocument()
  })
})
