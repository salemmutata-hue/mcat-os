import { fireEvent, render, screen, waitFor} from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { ScoreLog } from '@/data/types'
import { validateScoreLog } from '@/data/validation'
import { buildBriefing } from '@/features/coach/briefing'
import { summarize, sumSections } from '@/features/scores/scores'
import { ScoreLogPage } from '@/features/scores/ScoreLogPage'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

const log = (taken_on: string, total: number, s: Partial<ScoreLog> = {}): ScoreLog => ({
  id: taken_on, user_id: 'u', taken_on, exam_name: `FL ${taken_on}`, source: 'aamc', chem_phys: null, cars: null, bio_biochem: null, psych_soc: null, total, notes: null, created_at: taken_on, updated_at: taken_on, ...s,
})

describe('score log', () => {
  it('validates scores in the official ranges', () => {
    const ok = { taken_on: '2027-01-10', exam_name: 'AAMC FL1', total: 506, chem_phys: 126, cars: 125, bio_biochem: 127, psych_soc: 128 }
    expect(validateScoreLog(ok)).toBeNull()
    expect(validateScoreLog({ ...ok, cars: 117 })).toMatch(/118 to 132/)
    expect(validateScoreLog({ ...ok, total: 507 })).toMatch(/sum of the four/)
    expect(validateScoreLog({ taken_on: '2027-01-10', exam_name: 'x', total: 600 })).toMatch(/472 to 528/)
    expect(validateScoreLog({ taken_on: '2027-01-10', exam_name: ' ', total: 500 })).toMatch(/Name the exam/)
    expect(sumSections({ chem_phys: 126, cars: 125, bio_biochem: 127, psych_soc: 128 })).toBe(506)
    expect(sumSections({ chem_phys: 126 })).toBeNull()
  })

  it('summarizes the trend, the gap to target and the weakest section', () => {
    const s = summarize([
      log('2027-01-01', 500, { cars: 123, chem_phys: 125 }),
      log('2027-01-08', 505, { cars: 124, chem_phys: 126 }),
      log('2027-01-15', 503, { cars: 122, chem_phys: 127 }),
      log('2027-01-22', 510, { cars: 124, chem_phys: 128 }),
    ], 515)
    expect(s.latest?.total).toBe(510)
    expect(s.change).toBe(7)
    expect(s.best?.total).toBe(510)
    expect(s.recentAverage).toBe(506)
    expect(s.gap).toBe(9)
    expect(s.sections.find((x) => x.key === 'cars')).toMatchObject({ average: 123.3, n: 3 })
    expect(s.weakest).toBe('cars')
    expect(summarize([], 515)).toMatchObject({ latest: null, recentAverage: null, gap: null, weakest: null })
  })

  it('asks for a full-length in the practice phase when none is logged lately', () => {
    const base = { today: '2027-03-01', examDate: '2027-04-15', tasks: [], topics: [], milestones: [], dueCards: 0, findings: [] }
    expect(buildBriefing(base).steps.some((s) => s.id === 'full-length')).toBe(false)
    expect(buildBriefing({ ...base, lastScoreOn: null }).steps.find((s) => s.id === 'full-length')?.why).toMatch(/No full-length score logged yet/)
    expect(buildBriefing({ ...base, lastScoreOn: '2027-02-10' }).steps.find((s) => s.id === 'full-length')?.why).toMatch(/19 days ago/)
    expect(buildBriefing({ ...base, lastScoreOn: '2027-02-25' }).steps.some((s) => s.id === 'full-length')).toBe(false)
    expect(buildBriefing({ ...base, examDate: '2027-08-01', lastScoreOn: null }).steps.some((s) => s.id === 'full-length')).toBe(false)
  })

  it('adds, edits and deletes a score on the page', async () => {
    const repo = new LocalRepository()
    render(
      <ThemeProvider>
        <AuthProvider>
          <DataProvider repository={repo}>
            <MemoryRouter initialEntries={['/scores']}>
              <Routes><Route path="/scores" element={<ScoreLogPage />} /></Routes>
            </MemoryRouter>
          </DataProvider>
        </AuthProvider>
      </ThemeProvider>,
    )
    expect(await screen.findByText(/After a full-length, type the scores in/)).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText('Exam'), { target: { value: 'AAMC Full-Length 1' } })
    fireEvent.change(screen.getByLabelText('Chem/Phys'), { target: { value: '126' } })
    fireEvent.change(screen.getByLabelText('CARS'), { target: { value: '125' } })
    fireEvent.change(screen.getByLabelText('Bio/Biochem'), { target: { value: '127' } })
    fireEvent.change(screen.getByLabelText('Psych/Soc'), { target: { value: '128' } })
    expect(screen.getByLabelText('Total')).toHaveValue(506)
    fireEvent.click(screen.getByRole('button', { name: 'Add score' }))
    await waitFor(async () => expect((await repo.listScoreLogs()).map((l) => l.total)).toEqual([506]))
    expect(await screen.findByRole('img', { name: /AAMC Full-Length 1 506/ })).toBeInTheDocument()
    // 506 is the 67th percentile in AAMC's 2026–27 table; CARS 125 is the 62nd.
    expect(screen.getByText('67th pct')).toBeInTheDocument()
    expect(screen.getByText(/CARS 125 \(62nd\)/)).toBeInTheDocument()
    expect(screen.getByText('🏔️ AAMC percentiles')).toBeInTheDocument()

    fireEvent.click(screen.getByRole('button', { name: 'Edit AAMC Full-Length 1' }))
    fireEvent.change(screen.getByLabelText('CARS'), { target: { value: '127' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save changes' }))
    await waitFor(async () => expect((await repo.listScoreLogs())[0]).toMatchObject({ cars: 127, total: 508 }))

    fireEvent.click(await screen.findByRole('button', { name: 'Delete AAMC Full-Length 1' }))
    fireEvent.click(screen.getByRole('button', { name: 'Delete it' }))
    await waitFor(async () => expect(await repo.listScoreLogs()).toEqual([]))
  })

  it('shows an honest error for a bad total', async () => {
    const repo = new LocalRepository()
    await expect(repo.createScoreLog({ taken_on: '2027-01-10', exam_name: 'x', total: 999 })).rejects.toThrow(/472 to 528/)
    await repo.createScoreLog({ taken_on: '2027-01-10', exam_name: 'x', total: 500 })
    await repo.resetData(['scores'])
    expect(await repo.listScoreLogs()).toEqual([])
  })
})
