import { beforeEach, describe, expect, it } from 'vitest'
import type { StudyTask } from '@/data/types'
import { applySync, busyTimes, CalendarError, ensureCalendar, eventIdFor, freeByWeekday, listEvents, planSync, taskEvent } from '@/lib/googleCalendar'

beforeEach(() => localStorage.clear())

const task = (o: Partial<StudyTask>): StudyTask => ({
  id: '3f2a-1', user_id: 'u', title: 'Read 1A', subject: null, topic: null, topic_id: null, task_type: 'content_review', priority: 'medium', status: 'todo',
  scheduled_date: '2026-12-14', estimated_minutes: 60, actual_minutes: null, resource_note: 'Kaplan pp. 1–10', notes: null, completed_at: null, created_at: '', updated_at: '', ...o,
})

/** A fake fetch that records calls and answers from a list of [status, body]. */
function fakeFetch(answers: [number, unknown?][]) {
  const calls: { url: string; method: string; body?: unknown }[] = []
  const fn = (async (url: string, init?: RequestInit) => {
    calls.push({ url, method: init?.method ?? 'GET', body: init?.body ? JSON.parse(init.body as string) : undefined })
    const [status, body] = answers.shift() ?? [200, {}]
    return new Response(status === 204 ? null : JSON.stringify(body ?? {}), { status })
  }) as unknown as typeof fetch
  return { fn, calls }
}

describe('Google Calendar sync', () => {
  it('makes stable, Google-safe event ids and all-day free events', () => {
    const id = eventIdFor('3f2a-1')
    expect(id).toMatch(/^[a-v0-9]{5,1024}$/)
    expect(eventIdFor('3f2a-1')).toBe(id)
    expect(eventIdFor('3f2a-2')).not.toBe(id)
    expect(taskEvent(task({ status: 'done' }))).toEqual({
      id, summary: '✓ Read 1A', description: 'About 60 min.\nKaplan pp. 1–10', start: { date: '2026-12-14' }, end: { date: '2026-12-15' }, transparency: 'transparent',
    })
  })

  it('plans adds, updates and removals inside the window only', () => {
    const a = task({ id: 'a' })
    const b = task({ id: 'b', title: 'Practice 1A' })
    const c = task({ id: 'c', status: 'done' })
    const d = task({ id: 'd', scheduled_date: '2027-02-01' })
    const existing = [taskEvent(a), { ...taskEvent(b), summary: 'Old title' }, { id: eventIdFor('gone'), summary: 'Deleted task', start: { date: '2026-12-15' }, end: { date: '2026-12-16' } }, { id: eventIdFor('x'), status: 'cancelled' }]
    const p = planSync([a, b, c, d], existing, '2026-12-01', '2026-12-31', true)
    expect(p.unchanged).toBe(1)
    expect(p.update.map((e) => e.summary)).toEqual(['Practice 1A'])
    expect(p.add).toEqual([])
    expect(p.remove).toEqual([eventIdFor('gone')])
    expect(planSync([c], [], '2026-12-01', '2026-12-31', false).add.map((e) => e.summary)).toEqual(['✓ Read 1A'])
  })

  it('reuses the saved calendar, or makes a new one when it was deleted', async () => {
    const f1 = fakeFetch([[200, { id: 'new-cal' }]])
    expect(await ensureCalendar('t', f1.fn)).toBe('new-cal')
    expect(f1.calls[0]).toMatchObject({ method: 'POST', body: { summary: 'MCAT OS study plan' } })
    const f2 = fakeFetch([[200, { id: 'new-cal' }]])
    expect(await ensureCalendar('t', f2.fn)).toBe('new-cal')
    expect(f2.calls.map((c) => c.method)).toEqual(['GET'])
    const f3 = fakeFetch([[404, { error: { message: 'Not Found' } }], [200, { id: 'newer' }]])
    expect(await ensureCalendar('t', f3.fn)).toBe('newer')
    expect(localStorage.getItem('mcat-os:gcal-calendar-id')).toBe('newer')
  })

  it('applies a plan, bringing back events deleted earlier, and explains API errors', async () => {
    const plan = planSync([task({ id: 'a' }), task({ id: 'b' })], [{ ...taskEvent(task({ id: 'b' })), summary: 'x' }, { id: 'old', start: { date: '2026-12-14' } }], '2026-12-01', '2026-12-31', true)
    const f = fakeFetch([[409, { error: { message: 'duplicate' } }], [200, {}], [200, {}], [204]])
    const steps: number[] = []
    await applySync('t', 'cal', plan, f.fn, (n) => steps.push(n))
    expect(f.calls.map((c) => c.method)).toEqual(['POST', 'PUT', 'PUT', 'DELETE'])
    expect(f.calls[1].body).toMatchObject({ status: 'confirmed' })
    expect(steps).toEqual([1, 2, 3])
    expect(localStorage.getItem('mcat-os:gcal-last-sync')).toBeTruthy()

    const off = fakeFetch([[403, { error: { message: 'Google Calendar API has not been used in project 5228 before or it is disabled.' } }]])
    await expect(listEvents('t', 'cal', '2026-12-01', '2026-12-31', off.fn)).rejects.toThrow(/not enabled/)
    const expired = fakeFetch([[401]])
    await expect(listEvents('t', 'cal', '2026-12-01', '2026-12-31', expired.fn)).rejects.toBeInstanceOf(CalendarError)
  })

  it('reads busy times and turns them into free time per weekday', async () => {
    const at = (day: string, h: number, m = 0) => new Date(Number(day.slice(0, 4)), Number(day.slice(5, 7)) - 1, Number(day.slice(8)), h, m).toISOString()
    const busy = [
      { start: at('2026-12-14', 9), end: at('2026-12-14', 17) }, // Monday work 9–5
      { start: at('2026-12-14', 16), end: at('2026-12-14', 18) }, // overlaps: busy until 6
      { start: at('2026-12-21', 9), end: at('2026-12-21', 17) }, // next Monday work 9–5
      { start: at('2026-12-20', 10), end: at('2026-12-20', 12) }, // Sunday church
      { start: at('2026-12-19', 6), end: at('2026-12-19', 9) }, // Saturday, partly before 8
    ]
    const f = fakeFetch([[200, { calendars: { primary: { busy } } }]])
    expect(await busyTimes('t', '2026-12-14', 14, f.fn)).toEqual(busy)
    expect(f.calls[0].body).toMatchObject({ items: [{ id: 'primary' }] })
    const { week, sampled } = freeByWeekday(busy, '2026-12-14', 14, 8, 22)
    expect(sampled).toEqual([2, 2, 2, 2, 2, 2, 2])
    // Monday: 14h window − 9h (9–6) one week and − 8h the next → avg 5.5h.
    expect(week[1]).toBe(330)
    expect(week[2]).toBe(840)
    expect(week[0]).toBe(780) // 14h, then 12h → 13h
    expect(week[6]).toBe(810) // 13h, then 14h → 13.5h
    const err = fakeFetch([[200, { calendars: { primary: { errors: [{ reason: 'notFound' }] } } }]])
    await expect(busyTimes('t', '2026-12-14', 14, err.fn)).rejects.toThrow(/notFound/)
  })
})
