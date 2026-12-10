import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { NewBankQuestion } from '@/data/types'
import { breakOverrun, isTestDayMode, sectionLimitAfterBreak, setTestDayMode, startBreak, testDaySteps } from '@/features/exam/exam'
import { ExamPage } from '@/features/exam/ExamPage'
import { ExamSimulatorPage } from '@/features/exam/ExamSimulatorPage'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

describe('test-day mode rules', () => {
  it('remembers the switch per exam', () => {
    expect(isTestDayMode('e')).toBe(false)
    setTestDayMode('e', true)
    expect(isTestDayMode('e')).toBe(true)
    setTestDayMode('e', false)
    expect(isTestDayMode('e')).toBe(false)
  })

  it('takes time past a break off the next section, never below a minute', () => {
    expect(breakOverrun(null, 5000)).toBe(0)
    expect(breakOverrun(1, 5000)).toBe(0) // ended early
    expect(breakOverrun(10_000, 5000)).toBe(0) // still running
    expect(breakOverrun(10_000, 100_000)).toBe(90)
    expect(sectionLimitAfterBreak(5400, 90)).toBe(5310)
    expect(sectionLimitAfterBreak(5400, 9000)).toBe(60)
  })

  it('lays out the day with the 10, 30 and 10 minute breaks', () => {
    const steps = testDaySteps(['cp', 'cars', 'bb', 'ps'], [95, 90, 95, 95])
    expect(steps.map((s) => `${s.label} ${s.minutes}`)).toEqual([
      'Optional tutorial 10', 'Chem/Phys 95', 'Break 10', 'CARS 90', 'Lunch break 30', 'Bio/Biochem 95', 'Break 10', 'Psych/Soc 95', 'Void or score question + survey 5',
    ])
  })
})

const bq = (stem: string, codes: string[]): NewBankQuestion => ({ question_ref: null, passage: null, stem, options: ['w', 'x', 'y', 'z'], answer: 1, explanation: `Because ${stem}`, source_pages: [1], category_codes: codes, parsed_by: 'parser', answer_resource_id: null })

describe('test-day mode in an exam', () => {
  it('hides pause, uses the exam-style screen, and charges a late return to the section clock', async () => {
    const repo = new LocalRepository()
    const a = await repo.createResource({ title: 'UWorld Physics', kind: 'question_bank', url: 'https://example.org/a' })
    const b = await repo.createResource({ title: 'UWorld Psych', kind: 'question_bank', url: 'https://example.org/b' })
    await repo.saveBankQuestions(a.id, [bq('Force?', ['4A'])])
    await repo.saveBankQuestions(b.id, [bq('Memory?', ['7A'])])
    render(
      <ThemeProvider>
        <AuthProvider>
          <DataProvider repository={repo}>
            <MemoryRouter initialEntries={['/exam-simulator']}>
              <Routes>
                <Route path="/exam-simulator" element={<ExamSimulatorPage />} />
                <Route path="/exam-simulator/:examId" element={<ExamPage />} />
              </Routes>
            </MemoryRouter>
          </DataProvider>
        </AuthProvider>
      </ThemeProvider>,
    )
    fireEvent.change(await screen.findByLabelText('Length'), { target: { value: 'half' } })
    fireEvent.click(screen.getByRole('button', { name: /Build and start/ }))
    fireEvent.click(await screen.findByRole('checkbox', { name: /Test-day mode/ }))
    expect(screen.getByText(/Your test day if you start now/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Start section 1/ }))
    expect(await screen.findByText('Test-day mode · no pause')).toBeInTheDocument()
    expect(screen.queryByRole('button', { name: /Pause/ })).toBeNull()
    expect(screen.getByRole('button', { name: 'Flag for Review' })).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /Navigation/ })).toBeInTheDocument()

    fireEvent.click(screen.getByRole('radio', { name: /x/ }))
    fireEvent.click(screen.getByRole('button', { name: /Finish/ }))
    fireEvent.click(screen.getByRole('button', { name: 'End test' }))
    for (const r of screen.queryAllByRole('radio', { name: 'Mostly confident' })) fireEvent.click(r)
    fireEvent.click(screen.getByRole('button', { name: 'See results and explanations' }))

    // A 10-minute break that ended 2 minutes ago.
    const examId = (await repo.listExams())[0].id
    expect(await screen.findByRole('button', { name: /Take the 10-minute break/ })).toBeInTheDocument()
    startBreak(examId, 1, 10, Date.now() - 12 * 60_000)
    fireEvent.click(screen.getByRole('checkbox', { name: /Test-day mode/ }))
    fireEvent.click(screen.getByRole('checkbox', { name: /Test-day mode/ }))
    expect(await screen.findByText(/Your break ended (1:5\d|2:0\d) ago/)).toBeInTheDocument()
  })
})
