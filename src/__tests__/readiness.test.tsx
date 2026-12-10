import { render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { CONTENT_CATEGORIES } from '@/data/curriculum'
import { LocalRepository } from '@/data/localRepository'
import type { ScoreLog } from '@/data/types'
import type { AreaInfo } from '@/features/knowledge-map/map'
import { ReadinessCard } from '@/features/readiness/ReadinessCard'
import { contentGate, scoreGate } from '@/features/readiness/readiness'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

let k = 0
const log = (total: number, taken_on: string, source: ScoreLog['source'] = 'aamc') => ({ id: `l${k++}`, total, taken_on, source, created_at: `${taken_on}T10:00:00Z`, exam_name: 'FL' }) as ScoreLog

describe('readiness gate logic', () => {
  it('needs the last 3 AAMC scores all at goal', () => {
    const logs = [log(500, '2026-10-01'), log(512, '2026-10-10'), log(515, '2026-10-20'), log(520, '2026-10-25', 'third_party'), log(511, '2026-11-01')]
    const g = scoreGate(logs, 511)
    expect(g.recent.map((l) => l.total)).toEqual([512, 515, 511])
    expect(g.pass).toBe(true)
    expect(scoreGate(logs, 513)).toMatchObject({ atGoal: 1, pass: false })
    expect(scoreGate(logs.slice(1, 3), 500).pass).toBe(false)
    expect(scoreGate(logs, null).pass).toBe(false)
  })

  it('counts weak and unreviewed areas as gaps, weak first', () => {
    const info = new Map<string, AreaInfo>(CONTENT_CATEGORIES.map((c) => [c.code, { code: c.code, section: 'bb', status: 'learned', answers: null, topics: { learned: 1, total: 1 } }]))
    expect(contentGate(info).pass).toBe(true)
    info.set('5E', { code: '5E', section: 'cp', status: 'new', answers: null, topics: { learned: 0, total: 0 } })
    info.set('1A', { code: '1A', section: 'bb', status: 'weak', answers: { n: 10, missed: 6 }, topics: { learned: 1, total: 1 } })
    const g = contentGate(info)
    expect(g.gaps.map((x) => [x.code, x.kind])).toEqual([['1A', 'weak'], ['5E', 'not_reviewed']])
    expect(g.gaps[0].detail).toBe('6 of 10 missed')
    expect(g.gaps[1].detail).toBe('no topics yet · no answers yet')
    expect(g.pass).toBe(false)
  })
})

describe('readiness card', () => {
  it('shows both checks from the repository', async () => {
    const repo = new LocalRepository()
    await repo.updateProfile({ target_score: 515 })
    for (const [t, d] of [[516, '2026-11-01'], [517, '2026-11-08'], [512, '2026-11-15']] as const) await repo.createScoreLog({ taken_on: d, exam_name: 'AAMC FL', source: 'aamc', total: t })
    render(
      <ThemeProvider><AuthProvider><DataProvider repository={repo}><MemoryRouter><ReadinessCard /></MemoryRouter></DataProvider></AuthProvider></ThemeProvider>,
    )
    expect(await screen.findByText(/at your goal \(515\): 2\/3/)).toBeInTheDocument()
    expect(screen.getByText(new RegExp(`Content gaps: ${CONTENT_CATEGORIES.length} of ${CONTENT_CATEGORIES.length} areas`))).toBeInTheDocument()
    expect(screen.queryByText(/you are through/)).toBeNull()
  })
})
