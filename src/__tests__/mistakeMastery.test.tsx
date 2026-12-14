import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { Mistake } from '@/data/types'
import { validateMistake } from '@/data/validation'
import { MistakeNotebookPage } from '@/features/practice/MistakeNotebookPage'
import { checkDue, masteryCounts, recordTry, stageOf, writeFix } from '@/features/practice/mastery'
import { todayKey } from '@/lib/dates'
import { ThemeProvider } from '@/theme/ThemeProvider'

const T = '2026-12-14'
const m = (over: Partial<Mistake>): Mistake =>
  ({ id: 'm', user_id: 'u', attempt_id: null, topic_id: null, mistake_type: 'conceptual', description: 'x', lesson: null, review_on: null, status: 'open', created_at: '', updated_at: '', ...over }) as Mistake

describe('mistake to mastery', () => {
  it('climbs fix → redo tomorrow → retest in a week → mastered, and a miss drops back', () => {
    expect(stageOf(m({}))).toBe(0)
    expect(stageOf(m({ lesson: 'rule' }))).toBe(1)
    expect(stageOf(m({ status: 'resolved' }))).toBe(3)
    expect(writeFix(' rule ', T)).toEqual({ lesson: 'rule', mastery_step: 1, status: 'reviewed', review_on: '2026-12-15' })
    const fixed = m({ lesson: 'rule', mastery_step: 1, review_on: '2026-12-15' })
    expect(checkDue(fixed, T)).toBe(false)
    expect(checkDue(fixed, '2026-12-15')).toBe(true)
    const up = recordTry(fixed, true, '2026-12-15', new Date('2026-12-15T10:00:00Z'))
    expect(up).toMatchObject({ mastery_step: 2, review_on: '2026-12-22' })
    expect(up.mastery_log).toEqual([{ at: '2026-12-15T10:00:00.000Z', step: 1, ok: true }])
    const redone = m({ ...fixed, ...up })
    expect(recordTry(redone, true, '2026-12-22')).toMatchObject({ mastery_step: 3, status: 'resolved', review_on: null })
    expect(recordTry(redone, false, '2026-12-22')).toMatchObject({ mastery_step: 1, review_on: '2026-12-23' })
    expect(masteryCounts([m({}), fixed, redone, m({ status: 'resolved' })])).toEqual([1, 1, 1, 1])
    expect(validateMistake({ mastery_step: 4 })).toMatch(/Mastery/)
  })
})

describe('Mistake Notebook ladder', () => {
  beforeEach(() => localStorage.clear())
  it('writes the fix, then records tries until mastered', async () => {
    const repo = new LocalRepository()
    await repo.createMistake({ mistake_type: 'conceptual', description: 'Mixed up inhibitors' })
    const page = () => render(
      <ThemeProvider>
        <AuthProvider>
          <DataProvider repository={repo}>
            <MemoryRouter>
              <MistakeNotebookPage />
            </MemoryRouter>
          </DataProvider>
        </AuthProvider>
      </ThemeProvider>,
    )
    const view = page()
    fireEvent.change(await screen.findByLabelText('The fix'), { target: { value: 'Same y-intercept = competitive' } })
    fireEvent.click(screen.getByRole('button', { name: /Save the fix/ }))
    await waitFor(async () => expect((await repo.listMistakes())[0]).toMatchObject({ mastery_step: 1, lesson: 'Same y-intercept = competitive' }))
    expect(await screen.findByText(/Next try is due/)).toBeInTheDocument()
    // Come back when it's due.
    const id = (await repo.listMistakes())[0].id
    await repo.updateMistake(id, { review_on: todayKey() })
    view.unmount()
    page()
    fireEvent.click(await screen.findByRole('button', { name: /Make a flashcard/ }))
    await screen.findByText(/Added to the Mistakes deck/)
    fireEvent.click(screen.getByRole('button', { name: /Got it right/ }))
    await waitFor(async () => expect((await repo.listMistakes())[0].mastery_step).toBe(2))
    expect((await repo.listFlashcards())[0]).toMatchObject({ front: 'Mixed up inhibitors', back: 'Same y-intercept = competitive', deck: 'Mistakes' })
  })
})
