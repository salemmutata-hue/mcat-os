import { fireEvent, render, screen, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { FlashcardReview, Mistake, PracticeQuestion, StudySession, TrainingEntry } from '@/data/types'
import { activityByDay, badges, comebacks, EMPTY_HISTORY, streakRuns } from '@/features/rewards/badges'
import { periodFor, slotOf, summaryLines, wrapped, type WrappedInput } from '@/features/wrapped/wrapped'
import { wrappedHtml } from '@/features/wrapped/exportWrapped'
import { WrappedPage } from '@/features/wrapped/WrappedPage'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

let n = 0
/** Local-time ISO for a day and hour, so day bucketing matches the browser's time zone. */
const at = (day: string, hour = 10) => {
  const [y, m, d] = day.split('-').map(Number)
  return new Date(y, m - 1, d, hour, n % 50).toISOString()
}
const q = (o: Partial<PracticeQuestion> & { day?: string; hour?: number }): PracticeQuestion => {
  const { day = '2026-12-14', hour = 10, ...rest } = o
  n++
  return {
    id: `q${n}`, user_id: 'u', set_id: 's1', position: n, question_type: 'discrete', passage_title: null, passage: null, stem: `Stem ${n}`, options: ['a', 'b', 'c', 'd'], answer: 0,
    explanation: '', skill: 1, category_codes: ['1A'], resource_id: null, cited_pages: [], selected: 0, confidence: 'mostly', is_correct: true, time_seconds: 60, attempt_id: null,
    answered_at: at(day, hour), created_at: at(day, hour), ...rest,
  }
}
const empty: WrappedInput = { ...EMPTY_HISTORY, answered: [], sessions: [], cards: [], mistakes: [], attempts: [], topics: [], training: [] }

describe('periods', () => {
  it('builds Monday-to-Sunday weeks and calendar months, with offsets', () => {
    const w = periodFor('week', '2026-12-16')
    expect([w.start, w.end, w.days.length]).toEqual(['2026-12-14', '2026-12-20', 7])
    expect(periodFor('week', '2026-12-16', -1).start).toBe('2026-12-07')
    const m = periodFor('month', '2026-12-16', -10)
    expect([m.start, m.end, m.label]).toEqual(['2026-02-01', '2026-02-28', 'February 2026'])
  })

  it('puts late-night hours in the night slot', () => {
    expect(slotOf(2).id).toBe('night')
    expect(slotOf(6).id).toBe('early')
    expect(slotOf(19).id).toBe('evening')
  })
})

describe('wrapped', () => {
  const week = periodFor('week', '2026-12-16')

  it('is empty with no activity', () => {
    const w = wrapped(empty, week)
    expect(w.empty).toBe(true)
    expect(w.mostImproved).toBeNull()
    expect(w.nemesis).toBeNull()
    expect(w.records).toEqual([])
  })

  it('finds the most improved section only with enough answers on both sides', () => {
    const before = Array.from({ length: 12 }, (_, i) => q({ day: '2026-12-09', category_codes: ['1A'], is_correct: i < 4 }))
    const now = Array.from({ length: 12 }, (_, i) => q({ day: '2026-12-15', category_codes: ['1A'], is_correct: i < 11 }))
    const w = wrapped({ ...empty, answered: [...before, ...now] }, week)
    expect(w.mostImproved?.section).toBe('bb')
    expect(w.mostImproved?.change).toBe(Math.round((11 / 12 - 4 / 12) * 100))
    expect(w.mostImproved?.verdict).toBe('higher')
    // Too few before: no claim.
    expect(wrapped({ ...empty, answered: [...before.slice(0, 5), ...now] }, week).mostImproved).toBeNull()
  })

  it('names a nemesis, comebacks, the productive time and new records', () => {
    const missOld = q({ day: '2026-12-01', stem: 'Redo me', is_correct: false, category_codes: ['5A'] })
    const redo = q({ day: '2026-12-15', stem: 'Redo me', is_correct: true, category_codes: ['5A'], hour: 20 })
    const misses = Array.from({ length: 4 }, () => q({ day: '2026-12-15', category_codes: ['4B'], is_correct: false, hour: 20 }))
    const w = wrapped({ ...empty, answered: [missOld, redo, ...misses] }, week)
    expect(w.nemesis?.code).toBe('4B')
    expect(w.nemesis?.misses).toBe(4)
    expect(w.comeback).toEqual({ count: 1, topCode: '5A', topCount: 1 })
    expect(w.productive?.slot.id).toBe('evening')
    expect(w.records.find((r) => r.id === 'questions-day')).toMatchObject({ value: 5, isNew: true })
    expect(w.consistency.activeDays).toBe(1)
  })

  it('reports traps, mistake types, mastery and retention from what was logged', () => {
    const training = [
      { id: 't', kind: 'distractor', data: { mode: 'fell', choice: 1, answer: 0, trap: 'extreme', code: null }, created_at: at('2026-12-15'), attempt_id: null, question_ref: null, user_id: 'u' },
    ] as TrainingEntry[]
    const mistakes = [
      { id: 'm', mistake_type: 'calculation', description: 'confused osmolarity and osmolality', created_at: at('2026-12-15'), mastery_log: [{ at: at('2026-12-16'), step: 3, ok: true }] },
    ] as Mistake[]
    const reviews = [
      { card_id: 'c', review: at('2026-12-15'), rating: 3, state: 2, scheduled_days: 25 },
      { card_id: 'c', review: at('2026-12-16'), rating: 1, state: 2, scheduled_days: 1 },
    ] as FlashcardReview[]
    const w = wrapped({ ...empty, training, mistakes, reviews }, week)
    expect(w.confused.traps[0]).toMatchObject({ label: 'Extreme language', count: 1 })
    expect(w.confused.types[0]).toMatchObject({ label: 'Calculation error', count: 1 })
    expect(w.mastered).toEqual({ mistakes: 1, cards: 1 })
    expect(w.retention.cardsNow).toMatchObject({ n: 2, k: 1 })
  })

  it('exports a summary and a stand-alone report without inventing anything', () => {
    const w = wrapped({ ...empty, answered: [q({ day: '2026-12-15' })], sessions: [{ started_at: at('2026-12-15'), actual_minutes: 30, activity_type: 'reading' }] as StudySession[] }, week)
    const text = summaryLines(w).join('\n')
    expect(text).toMatch(/Questions: 1 \(100% right\)/)
    expect(text).not.toMatch(/nemesis/i)
    const html = wrappedHtml(w)
    expect(html).toMatch(/^<!doctype html>/)
    expect(html).toContain('Reading: 30 min')
  })
})

describe('badges', () => {
  it('unlocks on the day the line is crossed, with progress otherwise', () => {
    const answered = Array.from({ length: 100 }, (_, i) => q({ day: i < 60 ? '2026-12-01' : '2026-12-03' }))
    const list = badges({ ...EMPTY_HISTORY, answered })
    expect(list.find((b) => b.id === 'q1')?.unlockedOn).toBe('2026-12-01')
    expect(list.find((b) => b.id === 'q100')?.unlockedOn).toBe('2026-12-03')
    expect(list.find((b) => b.id === 'q500')).toMatchObject({ unlockedOn: null, have: 100, need: 500 })
    expect(list.find((b) => b.id === 'run10')?.unlockedOn).toBe('2026-12-01')
    expect(list.find((b) => b.id === 'perfect')?.unlockedOn).toBe('2026-12-03')
    expect(list.find((b) => b.id === 'sub-bb-bronze')?.unlockedOn).toBe('2026-12-01')
  })

  it('counts streaks of active days', () => {
    expect(streakRuns(['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-05'])).toEqual([{ end: '2026-12-03', length: 3 }, { end: '2026-12-05', length: 1 }])
    const checkIns = ['2026-12-01', '2026-12-02', '2026-12-03'].map((day) => ({ day }))
    const list = badges({ ...EMPTY_HISTORY, checkIns })
    expect(list.find((b) => b.id === 's3')?.unlockedOn).toBe('2026-12-03')
    expect(activityByDay({ ...EMPTY_HISTORY, checkIns }).size).toBe(3)
  })

  it('finds comebacks only after an earlier miss', () => {
    const a = q({ day: '2026-12-01', stem: 'X', is_correct: true })
    const b = q({ day: '2026-12-02', stem: 'X', is_correct: false })
    const c = q({ day: '2026-12-03', stem: 'X', is_correct: true })
    expect(comebacks([a, b, c]).map((x) => x.id)).toEqual([c.id])
  })
})

function renderPage(repo: LocalRepository) {
  return render(
    <ThemeProvider>
      <AuthProvider>
        <DataProvider repository={repo}>
          <MemoryRouter>
            <WrappedPage />
          </MemoryRouter>
        </DataProvider>
      </AuthProvider>
    </ThemeProvider>,
  )
}

describe('MCAT Wrapped page', () => {
  it('shows an honest empty state', async () => {
    renderPage(new LocalRepository())
    expect(await screen.findByText(/Nothing recorded this week yet/)).toBeInTheDocument()
    fireEvent.click(screen.getByRole('tab', { name: 'Monthly' }))
    expect(await screen.findByText(/Nothing recorded this month yet/)).toBeInTheDocument()
  })

  it('shows the story cards and plays them full screen', async () => {
    const repo = new LocalRepository()
    await repo.createSession({ activity_type: 'reading', started_at: new Date().toISOString(), actual_minutes: 45 })
    renderPage(repo)
    const totals = await screen.findByRole('region', { name: /Your week in numbers/ })
    expect(within(totals).getByText('0.8h')).toBeInTheDocument()
    expect(screen.getByRole('region', { name: 'Academic nemesis' })).toHaveTextContent(/No nemesis/)
    fireEvent.click(screen.getByRole('button', { name: /Play story/ }))
    const dialog = screen.getByRole('dialog', { name: /MCAT Wrapped story/ })
    expect(within(dialog).getByText(/1 \/ \d+/)).toBeInTheDocument()
    fireEvent.click(within(dialog).getByRole('button', { name: 'Next card' }))
    expect(within(dialog).getByText(/2 \/ \d+/)).toBeInTheDocument()
    fireEvent.click(within(dialog).getByRole('button', { name: 'Close story' }))
    expect(screen.queryByRole('dialog')).toBeNull()
  })
})
