import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import { DataDrillsPage } from '@/features/data-drills/DataDrillsPage'
import { cleanHistory, dailyDrill, streak } from '@/features/data-drills/generate'
import { todayKey } from '@/lib/dates'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

describe('data drill generator', () => {
  it('makes the same six items for a date and different ones for another', () => {
    const a = dailyDrill('2026-12-10')
    expect(a).toHaveLength(6)
    expect(dailyDrill('2026-12-10')).toEqual(a)
    expect(dailyDrill('2026-12-11').map((i) => i.prompt)).not.toEqual(a.map((i) => i.prompt))
  })

  it('always has 4 distinct choices with the answer among them, over a year of days', () => {
    const d = new Date('2026-01-01T12:00:00Z')
    for (let k = 0; k < 365; k++) {
      const date = d.toISOString().slice(0, 10)
      for (const it of dailyDrill(date)) {
        expect(new Set(it.choices).size, `${date} ${it.id}`).toBe(4)
        expect(it.answer).toBeGreaterThanOrEqual(0)
        expect(it.answer).toBeLessThan(4)
      }
      d.setUTCDate(d.getUTCDate() + 1)
    }
  })

  it('reads graph values that match the chart', () => {
    for (const date of ['2026-12-01', '2026-12-02', '2026-12-03', '2026-12-04']) {
      const it = dailyDrill(date)[0]
      const m = it.prompt.match(/value for (.+) at (\d+) on the x-axis/)
      if (!m) continue
      const s = it.chart!.series.find((x) => x.name === m[1])!
      const p = s.points.find((x) => x[0] === Number(m[2]))!
      expect(it.choices[it.answer]).toBe(String(p[1]))
    }
  })

  it('counts a streak and cleans stored history', () => {
    const h = cleanHistory({ '2026-12-08': { n: 6, correct: 5 }, '2026-12-09': { n: 6, correct: 6 }, bad: { n: 1, correct: 1 }, '2026-12-07': { n: 6, correct: 9 } })
    expect(Object.keys(h)).toEqual(['2026-12-08', '2026-12-09'])
    expect(streak(h, '2026-12-10')).toBe(2)
    expect(streak({ ...h, '2026-12-10': { n: 6, correct: 3 } }, '2026-12-10')).toBe(3)
    expect(streak(h, '2026-12-12')).toBe(0)
  })
})

describe('data drills page', () => {
  it('reveals each answer and saves the day once all six are done', async () => {
    const repo = new LocalRepository()
    render(
      <ThemeProvider>
        <AuthProvider>
          <DataProvider repository={repo}>
            <MemoryRouter><DataDrillsPage /></MemoryRouter>
          </DataProvider>
        </AuthProvider>
      </ThemeProvider>,
    )
    const items = dailyDrill(todayKey())
    await screen.findByText(items[0].prompt)
    for (const it of items) {
      const right = screen.getAllByRole('button', { name: new RegExp(`^${'ABCD'[it.answer]}\\.`) }).find((b) => !(b as HTMLButtonElement).disabled)!
      fireEvent.click(right)
    }
    expect(screen.getAllByText(/✅ Right\./)).toHaveLength(6)
    expect(await screen.findByText('6/6 right ✓')).toBeInTheDocument()
    await waitFor(async () => expect((await repo.getProfile())?.preferences?.dataDrills).toEqual({ [todayKey()]: { n: 6, correct: 6 } }))
  })
})
