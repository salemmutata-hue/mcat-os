import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import { AamcPage } from '@/features/aamc/AamcPage'
import { AAMC_NOTE } from '@/features/aamc/materials'
import { savePreference } from '@/lib/preferences'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

const page = (repo: LocalRepository) =>
  render(
    <ThemeProvider>
      <AuthProvider>
        <DataProvider repository={repo}>
          <MemoryRouter><AamcPage /></MemoryRouter>
        </DataProvider>
      </AuthProvider>
    </ThemeProvider>,
  )

describe('AAMC Materials page', () => {
  it('ticks off logged exams, saves progress, and adds the schedule to the planner', async () => {
    const repo = new LocalRepository()
    const future = new Date()
    future.setDate(future.getDate() + 100)
    await repo.updateProfile({ exam_date: future.toISOString().slice(0, 10), preferences: { personal: { v: 1, at: 1, looks: {} } } })
    await repo.createScoreLog({ taken_on: '2026-11-01', exam_name: 'AAMC Practice Exam 1', source: 'aamc', total: 505 })
    page(repo)
    expect(await screen.findByText(/Taken .* \(Score Log\)/)).toBeInTheDocument()
    fireEvent.change(screen.getByLabelText('Chemistry Question Pack questions done'), { target: { value: '40' } })
    await waitFor(async () => expect((await repo.getProfile())?.preferences?.aamc).toMatchObject({ done: { chem_qp: 40 } }), { timeout: 2000 })
    // other preferences are kept
    expect((await repo.getProfile())?.preferences?.personal).toBeTruthy()
    fireEvent.click(screen.getByRole('button', { name: /Show all \d+ weeks/ }))
    expect(screen.getByText('AAMC Chemistry Question Pack: Qs 41–60')).toBeInTheDocument()
    expect(screen.queryByText(/AAMC Practice Exam 1 \(full-length\)/)).not.toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Add to my plan' }))
    expect(await screen.findByText(/Added \d+ tasks to your planner/)).toBeInTheDocument()
    const tasks = await repo.listTasks()
    expect(tasks.length).toBeGreaterThan(20)
    expect(tasks.every((t) => t.notes === AAMC_NOTE)).toBe(true)
    // running it again replaces the open tasks instead of doubling them
    fireEvent.click(await screen.findByRole('button', { name: 'Update my plan' }))
    await screen.findByText(/replacing \d+ open ones/)
    expect((await repo.listTasks()).length).toBe(tasks.length)
  })

  it('asks for a test date before scheduling', async () => {
    const repo = new LocalRepository()
    await savePreference(repo, 'aamc', { v: 1, done: {}, skip: { sb1: true }, totals: {}, examDay: 6 })
    page(repo)
    expect(await screen.findByText(/Set your test date in/)).toBeInTheDocument()
    expect(screen.getAllByRole('checkbox', { name: 'Skip' }).filter((c) => (c as HTMLInputElement).checked)).toHaveLength(1)
  })
})
