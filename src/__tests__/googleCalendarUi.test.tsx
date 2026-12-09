import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { beforeEach, describe, expect, it, vi } from 'vitest'
import type { StudyTask } from '@/data/types'
import { CalendarExport } from '@/features/planner/CalendarExport'
import * as gcal from '@/lib/googleCalendar'
import { addDays, toDateKey, todayKey } from '@/lib/dates'

vi.mock('@/lib/googleCalendar', async (orig) => {
  const real = await orig<typeof import('@/lib/googleCalendar')>()
  return { ...real, connectCalendar: vi.fn(async () => 'tok'), ensureCalendar: vi.fn(async () => 'cal'), listEvents: vi.fn(async () => []), applySync: vi.fn(async () => undefined),
    listCalendars: vi.fn(async () => [{ id: 'me', name: 'Salem' }, { id: 'w', name: 'Work' }]),
    readBusy: vi.fn(async () => ({ busy: [], failed: [] })) }
})

beforeEach(() => localStorage.clear())

const task = (id: string, date: string): StudyTask => ({
  id, user_id: 'u', title: `Task ${id}`, subject: null, topic: null, topic_id: null, task_type: 'content_review', priority: 'medium', status: 'todo',
  scheduled_date: date, estimated_minutes: 30, actual_minutes: null, resource_note: null, notes: null, completed_at: null, created_at: '', updated_at: '',
})

describe('Sync with Google Calendar', () => {
  it('previews the changes and only writes after you confirm', async () => {
    const soon = (n: number) => toDateKey(addDays(new Date(), n))
    render(<CalendarExport tasks={[task('a', soon(1)), task('b', soon(2))]} today={todayKey()} onClose={() => {}} />)
    fireEvent.click(screen.getByRole('button', { name: /Connect and preview sync/ }))
    expect(await screen.findByText('+ 2 new')).toBeInTheDocument()
    expect(screen.getByText('2 tasks got a time.')).toBeInTheDocument()
    expect(screen.getByText(/Checked 2 calendars: Salem, Work\./)).toBeInTheDocument()
    expect(vi.mocked(gcal.readBusy).mock.calls[0][4]).toEqual(['me', 'w'])
    expect(gcal.applySync).not.toHaveBeenCalled()
    fireEvent.click(screen.getByRole('button', { name: 'Make these 2 changes' }))
    expect(await screen.findByText(/Done: 2 added, 0 updated, 0 removed/)).toBeInTheDocument()
    await waitFor(() => expect(gcal.applySync).toHaveBeenCalledTimes(1))
    expect(vi.mocked(gcal.applySync).mock.calls[0][1]).toBe('cal')
  })
})
