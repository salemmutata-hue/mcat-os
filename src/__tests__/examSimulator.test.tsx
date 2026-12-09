import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { BankQuestionSummary, NewBankQuestion, Resource } from '@/data/types'
import { breakEnd, endBreak, planExam, sectionOfQuestion, sectionScore, startBreak, totalScore } from '@/features/exam/exam'
import { ExamPage } from '@/features/exam/ExamPage'
import { ExamSimulatorPage } from '@/features/exam/ExamSimulatorPage'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

const file = (id: string, title: string, subject: Resource['subject'] = null) => ({ id, title, subject, folder_path: null }) as Resource
const sq = (id: string, resource_id: string, position: number, codes: string[] = [], answer: number | null = 1): BankQuestionSummary => ({ id, resource_id, position, answer, category_codes: codes, options: ['a', 'b', 'c', 'd'] })

describe('exam building', () => {
  it('puts questions in sections by their AAMC tags, else by the file subject or name', () => {
    expect(sectionOfQuestion({ category_codes: ['4A', '5B', '1A'] }, undefined)).toBe('cp')
    expect(sectionOfQuestion({ category_codes: ['CARS-2'] }, undefined)).toBe('cars')
    expect(sectionOfQuestion({ category_codes: [] }, file('f', 'x', 'sociology'))).toBe('ps')
    expect(sectionOfQuestion({ category_codes: [] }, file('f', '2.题目Identity and Social Interaction Psych/Soc'))).toBe('ps')
    expect(sectionOfQuestion({ category_codes: [] }, file('f', 'UWorld Biochemistry Q&A'))).toBe('bb')
    expect(sectionOfQuestion({ category_codes: [] }, file('f', 'Kaplan Physics block'))).toBe('cp')
    expect(sectionOfQuestion({ category_codes: [] }, file('f', 'Random file'))).toBeNull()
  })

  it('picks up to the section length, skips used and unplayable ones, and keeps file order', () => {
    const files = [file('p', 'UWorld Physics'), file('u', 'Mystery')]
    const summaries = [sq('p3', 'p', 3), sq('p1', 'p', 1), sq('p2', 'p', 2), sq('p4', 'p', 4, [], null), sq('u1', 'u', 1), sq('c1', 'u', 2, ['CARS-1'])]
    const plan = planExam(summaries, files, new Set(['p2']), 'half', true, () => 0)
    expect(plan.picks.cp.map((q) => q.id)).toEqual(['p1', 'p3'])
    expect(plan.picks.cars.map((q) => q.id)).toEqual(['c1'])
    expect(plan.available).toEqual({ cp: 2, cars: 1, bb: 0, ps: 0 })
    expect(plan.unsorted).toBe(1)
  })

  it('scores raw percent of all questions, omitted as not correct', () => {
    const s = sectionScore('cp', [{ is_correct: true, selected: 1 }, { is_correct: false, selected: 0 }, { is_correct: null, selected: null }, { is_correct: true, selected: 2 }])
    expect(s).toEqual({ section: 'cp', total: 4, answered: 3, correct: 2, percent: 50 })
    expect(totalScore([s, sectionScore('cars', [{ is_correct: true, selected: 1 }])])).toEqual({ total: 5, correct: 3, percent: 60 })
  })

  it('remembers breaks in this browser', () => {
    expect(breakEnd('e', 1)).toBeNull()
    expect(startBreak('e', 1, 10, 1000)).toBe(601_000)
    expect(breakEnd('e', 1)).toBe(601_000)
    endBreak('e', 1)
    expect(breakEnd('e', 1)).toBeLessThan(Date.now())
  })
})

const bq = (stem: string, codes: string[]): NewBankQuestion => ({ question_ref: null, passage: null, stem, options: ['w', 'x', 'y', 'z'], answer: 1, explanation: `Because ${stem}`, source_pages: [1], category_codes: codes, parsed_by: 'parser', answer_resource_id: null })

function renderApp(repo: LocalRepository) {
  return render(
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
}

async function finishSection() {
  fireEvent.click(await screen.findByRole('radio', { name: /x/ }))
  fireEvent.click(screen.getByRole('button', { name: /Finish/ }))
  fireEvent.click(screen.getByRole('button', { name: 'End test' }))
  for (const r of screen.queryAllByRole('radio', { name: 'Mostly confident' })) fireEvent.click(r)
  fireEvent.click(screen.getByRole('button', { name: 'See results and explanations' }))
}

describe('Exam Simulator', () => {
  it('builds an exam from question files, runs each section with a break offer, and shows raw scores', async () => {
    const repo = new LocalRepository()
    const a = await repo.createResource({ title: 'UWorld Physics', kind: 'question_bank', url: 'https://example.org/a' })
    const b = await repo.createResource({ title: 'UWorld Psych', kind: 'question_bank', url: 'https://example.org/b' })
    await repo.saveBankQuestions(a.id, [bq('Force?', ['4A'])])
    await repo.saveBankQuestions(b.id, [bq('Memory?', ['7A'])])
    renderApp(repo)
    expect(await screen.findAllByText('1 of 59 questions')).toHaveLength(2)
    fireEvent.change(screen.getByLabelText('Length'), { target: { value: 'half' } })
    expect(screen.getAllByText('1 of 30 questions')).toHaveLength(2)
    fireEvent.click(screen.getByRole('button', { name: /Build and start/ }))

    fireEvent.click(await screen.findByRole('button', { name: /Start section 1/ }))
    expect(await screen.findByText(/Section 1 of 2: Chem\/Phys/)).toBeInTheDocument()
    await finishSection()

    expect(await screen.findByRole('button', { name: /Take the 10-minute break/ })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Take the 10-minute break/ }))
    expect(screen.getByRole('timer')).toHaveTextContent('10:00')
    fireEvent.click(screen.getByRole('button', { name: /End break and continue/ }))
    fireEvent.click(screen.getByRole('button', { name: /Start section 2/ }))
    await finishSection()

    expect(await screen.findByText('2 of 2 correct')).toBeInTheDocument()
    await waitFor(async () => expect((await repo.listExams())[0].status).toBe('done'))
    expect((await repo.listExams())[0].sections).toEqual(['cp', 'ps'])
  })
})
