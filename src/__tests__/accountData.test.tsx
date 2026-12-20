import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import { BackupReminder } from '@/features/dashboard/BackupReminder'
import { DataCard, DeleteAccountCard } from '@/features/settings/DataCards'
import { backupDue, backupEvery, lastExport, setBackupEvery } from '@/lib/backup'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

const wrap = (repo: LocalRepository, ui: React.ReactNode) =>
  render(
    <ThemeProvider>
      <AuthProvider>
        <DataProvider repository={repo}>
          <MemoryRouter>{ui}</MemoryRouter>
        </DataProvider>
      </AuthProvider>
    </ThemeProvider>,
  )

describe('backup reminder', () => {
  it('is due after the chosen number of days, counting from the account start before any export', () => {
    const now = new Date('2026-12-20T12:00:00Z')
    expect(backupDue(now, '2026-12-01T12:00:00Z', 14, null)).toBe(19)
    expect(backupDue(now, '2026-12-10T12:00:00Z', 14, null)).toBeNull()
    expect(backupDue(now, null, 14, '2026-12-19T00:00:00Z')).toBeNull()
    expect(backupDue(now, null, 7, '2026-12-01T00:00:00Z')).toBe(19)
    expect(backupDue(now, '2026-01-01T00:00:00Z', 0, null)).toBeNull()
    expect(backupEvery()).toBe(14)
    setBackupEvery(30)
    expect(backupEvery()).toBe(30)
  })

  it('shows on the dashboard and can be snoozed for today', () => {
    wrap(new LocalRepository(), <BackupReminder since="2026-01-01T00:00:00Z" />)
    expect(screen.getByText("You haven't backed up your data yet.")).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Not today' }))
    expect(screen.queryByText(/backed up/)).not.toBeInTheDocument()
  })
})

describe('your data and deleting it', () => {
  it('backs up in one tap and remembers when', async () => {
    URL.createObjectURL = vi.fn(() => 'blob:x')
    URL.revokeObjectURL = vi.fn()
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    const repo = new LocalRepository()
    await repo.createTask({ title: 'Glycolysis' })
    wrap(repo, <DataCard local />)
    expect(screen.getByText('Last backup from this browser: never')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Back up everything/ }))
    await waitFor(() => expect(lastExport()).not.toBeNull())
    expect(click).toHaveBeenCalled()
    expect(await screen.findByText(/Saved 1 items/)).toBeInTheDocument()
    expect(screen.queryByText(/never/)).not.toBeInTheDocument()
  })

  it('erases local data only after typing DELETE', async () => {
    const repo = new LocalRepository()
    await repo.createTask({ title: 'Keep me?' })
    const assign = vi.fn()
    Object.defineProperty(window, 'location', { value: { ...window.location, assign }, writable: true })
    wrap(repo, <DeleteAccountCard local />)
    fireEvent.click(screen.getByRole('button', { name: /Erase local data/ }))
    const go = screen.getByRole('button', { name: /Erase everything/ })
    expect(go).toBeDisabled()
    fireEvent.change(screen.getByLabelText('Type DELETE to confirm'), { target: { value: 'delete' } })
    expect(go).toBeDisabled()
    fireEvent.change(screen.getByLabelText('Type DELETE to confirm'), { target: { value: 'DELETE' } })
    fireEvent.click(go)
    await waitFor(() => expect(assign).toHaveBeenCalledWith('/'))
    expect(await repo.listTasks()).toEqual([])
  })
})
