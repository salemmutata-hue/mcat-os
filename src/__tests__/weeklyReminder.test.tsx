import { describe, expect, it } from 'vitest'
import { nextWeekday, weeklyReminderIcs } from '@/features/planner/ics'
import { weekPlanText } from '@/features/coach/weekPlan'
import type { StudyTask } from '@/data/types'

describe('weekly plan reminder', () => {
  it('makes a weekly repeating event with an alert', () => {
    const ics = weeklyReminderIcs({ weekday: 0, time: '19:00', firstDay: '2026-12-13', title: 'Plan your MCAT week', description: 'Open Coach', url: 'https://mcat-os.vercel.app/coach' }, new Date('2026-12-10T00:00:00Z'))
    expect(ics).toContain('DTSTART:20261213T190000')
    expect(ics).toContain('DTEND:20261213T192000')
    expect(ics).toContain('RRULE:FREQ=WEEKLY;BYDAY=SU')
    expect(ics).toContain('BEGIN:VALARM')
    expect(nextWeekday('2026-12-10', 0)).toBe('2026-12-13')
    expect(nextWeekday('2026-12-10', 4)).toBe('2026-12-10')
  })

  it('lists open tasks for the next 7 days as text', () => {
    const t = (title: string, scheduled_date: string, status: StudyTask['status'] = 'todo', estimated_minutes = 30) => ({ title, scheduled_date, status, estimated_minutes })
    const p = weekPlanText([t('Read 4B', '2026-12-10'), t('Done one', '2026-12-10', 'done'), t('Cards', '2026-12-12', 'todo', 60), t('Too late', '2026-12-17')], '2026-12-10')
    expect(p.count).toBe(2)
    expect(p.minutes).toBe(90)
    expect(p.text).toMatch(/^My MCAT week: 2 tasks, about 1.5 h planned\./)
    expect(p.text).toContain('  • Read 4B · 30 min')
    expect(p.text).not.toContain('Done one')
    expect(p.text).not.toContain('Too late')
  })
})
