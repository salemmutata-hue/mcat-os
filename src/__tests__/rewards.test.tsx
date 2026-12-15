import { fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import type { PracticeQuestion } from '@/data/types'
import { EMPTY_HISTORY } from '@/features/rewards/badges'
import {
  boxes, challengeDefs, cleanRewards, DEFAULT_REWARDS, drawPrize, protectedStreak, themeVars, weekChallenges, type RewardPrefs,
} from '@/features/rewards/rewards'
import { RewardsPage } from '@/features/rewards/RewardsPage'
import { resetRewardsStore } from '@/features/rewards/store'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => {
  localStorage.clear()
  resetRewardsStore()
})

const at = (day: string, hour = 10) => {
  const [y, m, d] = day.split('-').map(Number)
  return new Date(y, m - 1, d, hour).toISOString()
}

describe('reward settings', () => {
  it('cleans saved settings and keeps sensible defaults', () => {
    expect(cleanRewards(null)).toEqual(DEFAULT_REWARDS)
    const r = cleanRewards({ on: false, off: ['mystery', 'nope'], theme: 'galaxy', restWeekdays: [0, 0, 9, 6], restDates: ['2026-12-01', 'x'], list: [{ title: 'Boba', cost: 99999 }, { title: '  ' }], spent: -5 })
    expect(r.on).toBe(false)
    expect(r.off).toEqual(['mystery'])
    expect(r.theme).toBe('galaxy')
    expect(r.restWeekdays).toEqual([0, 6])
    expect(r.restDates).toEqual(['2026-12-01'])
    expect(r.list).toHaveLength(1)
    expect(r.list[0].cost).toBe(5000)
    expect(r.spent).toBe(0)
  })

  it('themes only use color tokens', () => {
    expect(themeVars('classic')).toEqual({})
    expect(themeVars('ocean')).toEqual({ '--app-primary': 'var(--app-tint-10)', '--app-primary-soft': 'var(--app-tint-10-soft)', '--app-accent': 'var(--app-tint-5)', '--app-accent-soft': 'var(--app-tint-5-soft)' })
  })
})

describe('weekly challenges', () => {
  it('picks three different challenges per week, the same every time', () => {
    const a = challengeDefs('2026-12-14', 'normal')
    expect(new Set(a.map((x) => x.def.id)).size).toBe(3)
    expect(challengeDefs('2026-12-14', 'normal').map((x) => x.def.id)).toEqual(a.map((x) => x.def.id))
    const easy = challengeDefs('2026-12-14', 'easy')
    easy.forEach((x, i) => expect(x.target).toBeLessThanOrEqual(a[i].target))
  })

  it('counts progress only inside the week', () => {
    const checkIns = ['2026-12-13', '2026-12-14', '2026-12-15', '2026-12-16', '2026-12-17'].map((day) => ({ day }))
    const tasks = Array.from({ length: 6 }, () => ({ status: 'done' as const, completed_at: at('2026-12-15') }))
    const list = weekChallenges({ ...EMPTY_HISTORY, checkIns, tasks }, '2026-12-14', 'normal')
    for (const c of list) {
      if (c.id === 'checkins') expect(c.done).toBe(4)
      if (c.id === 'days') expect(c.done).toBe(4)
      if (c.id === 'tasks') expect(c.finishedOn).toBe('2026-12-15')
    }
  })
})

describe('protected streak', () => {
  const prefs = { restWeekdays: [] as number[], restDates: [] as string[] }
  it('breaks on a missed day without protection', () => {
    const s = protectedStreak(new Set(['2026-12-10', '2026-12-11', '2026-12-13', '2026-12-14']), [], prefs, '2026-12-15')
    expect(s.current).toBe(2)
    expect(s.recent.at(-1)!.kind).toBe('today')
  })

  it('rest days bridge without counting, and a banked freeze covers a missed day', () => {
    const active = new Set(['2026-12-10', '2026-12-11', '2026-12-13', '2026-12-15', '2026-12-16'])
    const rest = { restWeekdays: [], restDates: ['2026-12-12'] }
    const s = protectedStreak(active, ['2026-12-11'], rest, '2026-12-16')
    expect(s).toMatchObject({ current: 5, restDaysUsed: 1, freezesUsed: 1, banked: 0 })
    expect(s.recent.find((d) => d.day === '2026-12-14')?.kind).toBe('freeze')
    // Switched off: plain streak.
    expect(protectedStreak(active, ['2026-12-11'], rest, '2026-12-16', false).current).toBe(2)
  })
})

describe('mystery boxes', () => {
  it('earns one box per 200 points and never more than were earned', () => {
    const p: RewardPrefs = { ...DEFAULT_REWARDS, prizes: [{ at: '2026-12-01', kind: 'fact', text: 'x' }] }
    expect(boxes(450, p)).toEqual({ earned: 2, opened: 1, ready: 1, toNext: 150 })
    expect(boxes(100, p).ready).toBe(0)
  })

  it('draws from your own list and skips freezes when the bank is full', () => {
    const p: RewardPrefs = { ...DEFAULT_REWARDS, list: [{ id: 'a', title: 'Boba', cost: 100, redeemed: [] }] }
    const kinds = new Set(Array.from({ length: 60 }, (_, i) => drawPrize(p, '2026-12-15', 3, () => (i % 7) / 7).kind))
    expect(kinds.has('freeze')).toBe(false)
    expect(kinds.has('own')).toBe(true)
  })
})

function renderPage(repo: LocalRepository) {
  return render(
    <ThemeProvider>
      <AuthProvider>
        <DataProvider repository={repo}>
          <MemoryRouter>
            <RewardsPage />
          </MemoryRouter>
        </DataProvider>
      </AuthProvider>
    </ThemeProvider>,
  )
}

async function answered(repo: LocalRepository, count: number) {
  const qs = Array.from({ length: count }, (_, i) => ({ question_type: 'discrete' as const, passage_title: null, passage: null, stem: `S${i}`, options: ['a', 'b', 'c', 'd'], answer: 0, explanation: 'E', skill: 1, category_codes: ['1A'], resource_id: null, cited_pages: [] }))
  const set = await repo.createPracticeSet({ title: 'Set', source_kind: 'ai' } as never, qs)
  for (const q of await repo.listPracticeQuestions(set.id)) {
    await repo.answerPracticeQuestion(q.id, { selected: 0, confidence: 'mostly', is_correct: true, time_seconds: 30, attempt_id: null, answered_at: new Date().toISOString() } as Partial<PracticeQuestion> as never)
  }
}

describe('Rewards page', () => {
  it('shows locked badges with progress when nothing is done yet', async () => {
    renderPage(new LocalRepository())
    const cabinet = await screen.findByText('🏅 Achievement badges')
    expect(cabinet).toBeInTheDocument()
    expect(screen.getByText('First step').closest('li')).toHaveTextContent('0 / 1')
    expect(screen.getByRole('button', { name: 'No box ready yet' })).toBeDisabled()
  })

  it('earns badges, opens a mystery box, adds and redeems a reward', async () => {
    const repo = new LocalRepository()
    await answered(repo, 110)
    renderPage(repo)
    expect((await screen.findByText('Century')).closest('li')).toHaveTextContent(/Earned/)
    fireEvent.click(screen.getByRole('button', { name: /Open a mystery box \(1 ready\)/ }))
    expect(await screen.findByRole('status', {}, { timeout: 2000 })).toBeInTheDocument()

    fireEvent.change(screen.getByLabelText('Reward'), { target: { value: 'Boba' } })
    fireEvent.change(screen.getByLabelText('Points'), { target: { value: '100' } })
    fireEvent.click(screen.getByRole('button', { name: /Add/ }))
    const row = (await screen.findByText('Boba')).closest('li')!
    fireEvent.click(within(row).getByRole('button', { name: 'Redeem' }))
    await waitFor(() => expect(within(row).getByText(/redeemed 1×/)).toBeInTheDocument())
    expect(JSON.parse(localStorage.getItem('mcat-os:rewards')!).spent).toBe(100)
  })

  it('can be switched off entirely, or one part at a time', async () => {
    renderPage(new LocalRepository())
    fireEvent.click(await screen.findByRole('switch', { name: /Mystery rewards/ }))
    expect(screen.queryByRole('button', { name: 'No box ready yet' })).toBeNull()
    fireEvent.click(screen.getByRole('button', { name: 'Switch all rewards off' }))
    expect(await screen.findByText('Rewards are switched off.')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'Switch rewards on' }))
    expect(await screen.findByText('🏅 Achievement badges')).toBeInTheDocument()
  })
})
