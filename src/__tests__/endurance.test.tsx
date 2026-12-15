import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { NewPracticeQuestion } from '@/data/types'
import { endurance, quarterOf, sittings, timedSetIds, type EnduranceAnswer } from '@/features/endurance/endurance'
import { EndurancePage } from '@/features/endurance/EndurancePage'
import { compare, meanOf, proportion } from '@/lib/stats'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

let n = 0
const T0 = new Date('2026-12-01T09:00:00Z').getTime()
/** A tutor-mode answer finished `min` minutes after T0 + day offset. */
const a = (o: Partial<EnduranceAnswer> & { min: number; day?: number }): EnduranceAnswer => {
  const { min, day = 0, ...rest } = o
  return {
    id: `q${n++}`, set_id: `s${day}`, position: n, question_type: 'discrete', passage: null, category_codes: ['1A'],
    is_correct: true, confidence: 'mostly', time_seconds: 60,
    answered_at: new Date(T0 + day * 86400000 + min * 60000).toISOString(), ...rest,
  }
}

describe('stats helpers', () => {
  it('gives a rate with a Wilson interval and compares cautiously', () => {
    const p = proportion(8, 10)
    expect(p.rate).toBe(0.8)
    expect(p.low!).toBeGreaterThan(0.4)
    expect(p.high!).toBeLessThan(1)
    expect(proportion(0, 0).rate).toBeNull()
    expect(compare(proportion(18, 20), proportion(4, 20))).toBe('lower')
    expect(compare(proportion(10, 20), proportion(12, 20))).toBe('unclear')
    expect(compare(proportion(1, 2), proportion(0, 2))).toBe('too_few')
    expect(meanOf([10, 20, 30]).mean).toBe(20)
  })
})

describe('mental endurance', () => {
  it('splits sittings at long gaps and marks breaks', () => {
    const list = [a({ min: 1 }), a({ min: 2 }), a({ min: 12 }), a({ min: 13 }), a({ min: 120 })]
    const s = sittings(list)
    expect(s.map((x) => x.items.length)).toEqual([4, 1])
    expect(s[0].breaks).toBe(1)
    expect(s[0].items[2].afterBreak).toBe(true)
  })

  it('lays out a timed test in question order using time spent', () => {
    const saved = new Date(T0).toISOString()
    const list = [3, 1, 2].map((p) => a({ min: 0, set_id: 'timed', position: p, answered_at: saved, time_seconds: 90 }))
    expect(timedSetIds(list).has('timed')).toBe(true)
    const [s] = sittings(list)
    expect(s.items.map((i) => i.q.position)).toEqual([1, 2, 3])
    expect(s.items[0].start).toBe(T0 - 270_000)
    expect(s.items.every((i) => i.timed)).toBe(true)
  })

  it('waits for enough sittings and finds a fade from first to last quarter', () => {
    const few = endurance(Array.from({ length: 12 }, (_, i) => a({ min: i * 2 })))
    expect(few.enough).toBe(false)
    expect(few.quarters[0].accuracy.n).toBe(3)

    // Three 40-question sittings: right for the first 20, wrong for the last 20.
    const list = [0, 1, 2].flatMap((day) => Array.from({ length: 40 }, (_, i) => a({ day, min: i * 2, is_correct: i < 20, confidence: i < 30 ? 'mostly' : 'guessed' })))
    const e = endurance(list)
    expect(e.enough).toBe(true)
    expect(e.firstLast.verdict).toBe('lower')
    expect(e.beginEnd.verdict).toBe('lower')
    expect(e.quarters[3].guessed.rate).toBe(1)
    expect(e.declines).toEqual({ judged: 3, dropped: 3 })
    expect(e.dropOff?.minute).toBe(30)
    expect(quarterOf(39, 40)).toBe(3)
  })

  it('compares answers after a hard passage with answers after a fine one', () => {
    const list = [
      a({ min: 1, passage: 'P1', question_type: 'passage', is_correct: false }),
      a({ min: 2, passage: 'P1', question_type: 'passage', is_correct: false }),
      a({ min: 3, is_correct: false }),
      a({ min: 4, passage: 'P2', question_type: 'passage' }),
      a({ min: 5, passage: 'P2', question_type: 'passage' }),
      a({ min: 6 }),
    ]
    const e = endurance(list)
    expect(e.afterHard.hardPassages).toBe(1)
    expect(e.afterHard.b.accuracy.n).toBe(4)
    expect(e.afterHard.a.accuracy.n).toBe(1)
    expect(e.afterHard.verdict).toBe('too_few')
  })
})

const nq = (stem: string): NewPracticeQuestion => ({
  question_type: 'discrete', passage_title: null, passage: null, stem, options: ['w', 'x', 'y', 'z'], answer: 1, explanation: 'e', skill: 1, category_codes: ['1D'], resource_id: null, cited_pages: [],
})

function renderPage(repo: LocalRepository) {
  return render(
    <ThemeProvider>
      <AuthProvider>
        <DataProvider repository={repo}>
          <MemoryRouter>
            <EndurancePage />
          </MemoryRouter>
        </DataProvider>
      </AuthProvider>
    </ThemeProvider>,
  )
}

describe('Mental Endurance page', () => {
  it('shows an honest empty state with no answers', async () => {
    renderPage(new LocalRepository())
    expect(await screen.findByText('No answers yet')).toBeInTheDocument()
  })

  it('keeps trends locked until there are enough sittings', async () => {
    const repo = new LocalRepository()
    const set = await repo.createPracticeSet({ title: 'Set' }, Array.from({ length: 10 }, (_, i) => nq(`Q${i}`)))
    const qs = await repo.listPracticeQuestions(set.id)
    for (const [i, q] of qs.entries()) {
      await repo.answerPracticeQuestion(q.id, { selected: 1, confidence: 'mostly', is_correct: i % 2 === 0, time_seconds: 50, attempt_id: null, answered_at: new Date(T0 + i * 60000).toISOString() })
    }
    renderPage(repo)
    expect(await screen.findByText(/Trends unlock after 3 sittings/)).toBeInTheDocument()
    expect(screen.getByText('1 with 10+ answers')).toBeInTheDocument()
    expect(screen.getAllByText(/needs 10/).length).toBeGreaterThan(0)
  })
})
