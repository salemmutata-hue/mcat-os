import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import { loopFor, loopHistory, loopStreak, nextStep, type LoopInput } from '@/features/loop/loop'
import { TodaysLoop } from '@/features/loop/TodaysLoop'
import { addDays, parseDateKey, toDateKey, todayKey } from '@/lib/dates'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

const TODAY = '2026-12-15'
/** Noon local time on a day, as an ISO timestamp. */
const at = (day: string) => { const d = parseDateKey(day); d.setHours(12); return d.toISOString() }
const base = (o: Partial<LoopInput> = {}): LoopInput => ({ today: TODAY, dueCards: 0, reviews: [], attempts: [], mistakes: [], sessions: [], topics: [], reflections: [], ...o })
const attempts = (day: string, n: number, wrong = 0) => Array.from({ length: n }, (_, i) => ({ id: `${day}-${i}`, attempted_at: at(day), is_correct: i >= wrong, what_learned: null }))

describe("today's loop", () => {
  it('starts empty and points at the warm-up when cards are due', () => {
    const s = loopFor(base({ dueCards: 30 }))
    expect(s.map((x) => x.done)).toEqual([false, false, false, false, false])
    expect(s[0].status).toBe('0/20 cards')
    expect(nextStep(s)?.id).toBe('warmup')
  })

  it('counts Quick Recall facts in the warm-up, also on past days', () => {
    expect(loopFor(base({ dueCards: 4, dueFacts: 6 }))[0].status).toBe('0/10 cards')
    expect(loopFor(base({ dueFacts: 2, factDays: { [TODAY]: 3, '2026-12-14': 5 } }))[0].status).toBe('3/5 cards')
    expect(loopFor(base({ factDays: { '2026-12-14': 5 } }), '2026-12-14')[0].done).toBe(true)
  })

  it('treats no due cards as a free warm-up and fills practice from answers', () => {
    const s = loopFor(base({ attempts: attempts(TODAY, 10) }))
    expect(s[0].done).toBe(true)
    expect(s[2].progress).toBe(0.5)
    expect(s[3].status).toBe('No misses 🎉')
  })

  it('counts a miss as fixed when it has a mistake entry or a lesson', () => {
    const list = attempts(TODAY, 20, 3)
    list[1].what_learned = 'units' as never
    const s = loopFor(base({ attempts: list, mistakes: [{ attempt_id: list[0].id, created_at: at(TODAY) }] }))
    expect(s[3].status).toBe('2/3 misses')
    expect(s[3].done).toBe(false)
  })

  it('counts learning minutes or a Content Map topic worked on', () => {
    expect(loopFor(base({ sessions: [{ started_at: at(TODAY), actual_minutes: 25, activity_type: 'reading' }] }))[1].done).toBe(true)
    expect(loopFor(base({ sessions: [{ started_at: at(TODAY), actual_minutes: 60, activity_type: 'practice_questions' }] }))[1].done).toBe(false)
    expect(loopFor(base({ topics: [{ outline_code: '1A.1', study_status: 'learning', learned_at: null, updated_at: at(TODAY) }] }))[1].status).toBe('Topic updated')
  })

  it('keeps a streak of closed loops and a 7-day history', () => {
    const yesterday = toDateKey(addDays(parseDateKey(TODAY), -1))
    const full = (day: string) => ({
      reviews: [{ review: at(day) }],
      sessions: [{ started_at: at(day), actual_minutes: 30, activity_type: 'reading' as const }],
      attempts: attempts(day, 20),
      reflections: [{ day }],
    })
    const y = full(yesterday)
    const input = base(y)
    expect(loopStreak(input)).toBe(1)
    const hist = loopHistory(input)
    expect(hist).toHaveLength(7)
    expect(hist[5]).toEqual({ day: yesterday, done: 5 })
  })
})

describe("Today's Loop card", () => {
  it('shows the five steps and the next one to do', async () => {
    const repo = new LocalRepository()
    await repo.createAttempt({ is_correct: false, confidence: 'guessed', attempted_at: new Date().toISOString() })
    await repo.saveReflection({ day: todayKey(), mood: 4 })
    render(
      <ThemeProvider>
        <AuthProvider>
          <DataProvider repository={repo}>
            <MemoryRouter>
              <TodaysLoop />
            </MemoryRouter>
          </DataProvider>
        </AuthProvider>
      </ThemeProvider>,
    )
    expect(await screen.findByText('0/1 misses')).toBeInTheDocument()
    expect(screen.getByText('Checked in')).toBeInTheDocument()
    expect(screen.getByText('1/20 questions')).toBeInTheDocument()
    expect(screen.getByText(/Step 2 of 5 · Learn/)).toBeInTheDocument()
  })
})
