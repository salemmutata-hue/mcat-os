import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import { fold, icsText, tasksToIcs } from '@/features/planner/ics'
import { PlannerPage } from '@/features/planner/PlannerPage'
import { todayKey } from '@/lib/dates'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

describe('.ics export', () => {
  it('writes all-day events with escaped text and folded lines', () => {
    const ics = tasksToIcs(
      [
        { id: 't1', title: 'Read 1A; amino acids, peptides', scheduled_date: '2026-12-31', estimated_minutes: 45, resource_note: 'Kaplan pp. 1–34', notes: 'Line one\nLine two', status: 'todo' },
        { id: 't2', title: 'No date', scheduled_date: null, estimated_minutes: null, resource_note: null, notes: null, status: 'todo' },
      ],
      new Date('2026-12-09T10:00:00Z'),
    )
    expect(ics.startsWith('BEGIN:VCALENDAR\r\nVERSION:2.0\r\n')).toBe(true)
    expect(ics).toContain('DTSTART;VALUE=DATE:20261231\r\nDTEND;VALUE=DATE:20270101')
    expect(ics).toContain('SUMMARY:Read 1A\\; amino acids\\, peptides')
    expect(ics).toContain('UID:t1@mcat-os')
    expect(ics).toContain('DTSTAMP:20261209T100000Z')
    expect(ics.match(/BEGIN:VEVENT/g)).toHaveLength(1)
    expect(ics.endsWith('END:VCALENDAR\r\n')).toBe(true)
    for (const line of ics.split('\r\n')) expect(new TextEncoder().encode(line).length).toBeLessThanOrEqual(75)
    expect(icsText('a\\b')).toBe('a\\\\b')
    expect(fold('x'.repeat(80))).toBe(`${'x'.repeat(75)}\r\n ${'x'.repeat(5)}`)
  })

  it('downloads tasks from the planner', async () => {
    URL.createObjectURL = vi.fn(() => 'blob:x')
    URL.revokeObjectURL = vi.fn()
    const click = vi.spyOn(HTMLAnchorElement.prototype, 'click').mockImplementation(() => {})
    const repo = new LocalRepository()
    await repo.createTask({ title: 'Read 1A', scheduled_date: todayKey() })
    render(
      <ThemeProvider>
        <AuthProvider>
          <DataProvider repository={repo}>
            <MemoryRouter>
              <PlannerPage />
            </MemoryRouter>
          </DataProvider>
        </AuthProvider>
      </ThemeProvider>,
    )
    fireEvent.click(await screen.findByRole('button', { name: /Add to calendar/ }))
    fireEvent.click(await screen.findByRole('button', { name: /Download 1 task \(\.ics\)/ }))
    expect(click).toHaveBeenCalled()
    expect(await screen.findByText(/Import & export/)).toBeInTheDocument()
  })
})
