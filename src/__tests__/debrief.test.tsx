import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { DebriefItem, ScoreLog } from '@/data/types'
import { byExam, findings, statusOf } from '@/features/debrief/debrief'
import { DebriefPage } from '@/features/debrief/DebriefPage'
import { ScoreLogPage } from '@/features/scores/ScoreLogPage'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

const log = (id: string, name: string, taken_on: string) => ({ id, exam_name: name, taken_on, total: 505, source: 'aamc' }) as ScoreLog
let n = 0
const item = (score_log_id: string, kind: DebriefItem['kind'], pick_reason: DebriefItem['pick_reason'] = null, fixed = false) =>
  ({ id: `i${n++}`, score_log_id, section: 'bb', kind, pick_reason, fixed, question_ref: null, topic: null, why: null, fix: null }) as DebriefItem

describe('full-length debrief logic', () => {
  it('tracks the two days', () => {
    expect(statusOf([])).toBe('not_started')
    expect(statusOf([item('a', 'content')])).toBe('sorting')
    expect(statusOf([item('a', 'content', null, true), item('a', 'timing')])).toBe('fixing')
    expect(statusOf([item('a', 'content', null, true)])).toBe('done')
  })

  it('finds the biggest kind, the top reason and changes between exams', () => {
    const logs = [log('a', 'FL 1', '2026-11-01'), log('b', 'FL 2', '2026-11-15'), log('c', 'FL 3', '2026-11-20')]
    const items = [
      ...Array.from({ length: 5 }, () => item('a', 'misread', 'sounded_right')),
      item('a', 'content', 'guessed'),
      ...Array.from({ length: 6 }, () => item('b', 'content', 'sounded_right')),
      item('b', 'misread'),
    ]
    const exams = byExam(logs, items)
    expect(exams.map((e) => e.log.id)).toEqual(['a', 'b'])
    const f = findings(exams)
    expect(f[0]).toMatch(/Content misses are your biggest group: 7 of 13/)
    expect(f[1]).toMatch(/"It sounded right" is behind 11 of 12 misses/)
    expect(f.some((l) => /Misread misses went down from 5 on FL 1 to 1 on FL 2/.test(l))).toBe(true)
    expect(f.some((l) => /Content misses went up from 1 on FL 1 to 6 on FL 2/.test(l))).toBe(true)
  })

  it('stays quiet with fewer than 5 misses', () => {
    expect(findings(byExam([log('a', 'FL 1', '2026-11-01')], [item('a', 'content')]))).toEqual([])
  })
})

describe('debrief page', () => {
  it('sorts a miss on day 1, fixes it on day 2, and shows on the Score Log', async () => {
    const repo = new LocalRepository()
    const l = await repo.createScoreLog({ taken_on: '2026-12-05', exam_name: 'AAMC Practice Exam 2', source: 'aamc', total: 507 })
    render(
      <ThemeProvider>
        <AuthProvider>
          <DataProvider repository={repo}>
            <MemoryRouter initialEntries={[`/scores/${l.id}/debrief`]}>
              <Routes>
                <Route path="/scores" element={<ScoreLogPage />} />
                <Route path="/scores/:logId/debrief" element={<DebriefPage />} />
              </Routes>
            </MemoryRouter>
          </DataProvider>
        </AuthProvider>
      </ThemeProvider>,
    )
    expect(await screen.findByText(/Debrief: AAMC Practice Exam 2/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Add this miss' }))
    expect(await screen.findByText('Pick what kind of miss it was.')).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText('Section'), { target: { value: 'bb' } })
    fireEvent.change(screen.getByLabelText('Question #'), { target: { value: '23' } })
    fireEvent.change(screen.getByLabelText('Topic'), { target: { value: 'Enzyme kinetics' } })
    fireEvent.click(screen.getByRole('button', { name: 'Content' }))
    fireEvent.click(screen.getByRole('button', { name: /It sounded right/ }))
    fireEvent.change(screen.getByLabelText(/In your words/), { target: { value: 'Mixed up Km and Vmax' } })
    fireEvent.click(screen.getByRole('button', { name: 'Add this miss' }))
    expect(await screen.findByText('Bio/Biochem #23')).toBeInTheDocument()
    const [saved] = await repo.listDebriefItems(l.id)
    expect(saved).toMatchObject({ section: 'bb', kind: 'content', pick_reason: 'sounded_right', question_ref: '23', topic: 'Enzyme kinetics', why: 'Mixed up Km and Vmax', fixed: false })

    fireEvent.click(screen.getByRole('button', { name: /Done sorting/ }))
    fireEvent.click(await screen.findByRole('button', { name: 'Add a review to today' }))
    expect(await screen.findByText(/Added to today's plan/)).toBeInTheDocument()
    expect((await repo.listTasks())[0].title).toBe('Review Enzyme kinetics (from a full-length miss)')
    fireEvent.change(screen.getByLabelText('What I did'), { target: { value: 'Made 2 cards' } })
    fireEvent.click(screen.getByRole('button', { name: 'Mark fixed ✓' }))
    expect(await screen.findByText(/Every miss is fixed/)).toBeInTheDocument()
    await waitFor(async () => expect((await repo.listDebriefItems(l.id))[0]).toMatchObject({ fixed: true, fix: 'Made 2 cards' }))

    fireEvent.click(screen.getByRole('link', { name: /Score Log/ }))
    expect(await screen.findByRole('link', { name: /Debrief done/ })).toBeInTheDocument()
    expect(screen.getByText('🔎 Debrief trends')).toBeInTheDocument()
  })

  it('removes a log\'s debrief with the log', async () => {
    const repo = new LocalRepository()
    const l = await repo.createScoreLog({ taken_on: '2026-12-05', exam_name: 'FL', total: 500 })
    await repo.createDebriefItem({ score_log_id: l.id, section: 'cp', kind: 'timing' })
    await repo.deleteScoreLog(l.id)
    expect(await repo.listDebriefItems()).toEqual([])
    await expect(repo.createDebriefItem({ score_log_id: l.id, section: 'cp', kind: 'timing' })).rejects.toThrow(/no longer in your Score Log/)
  })
})
