import { act, fireEvent, render, screen } from '@testing-library/react'
import katex from 'katex'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import { MentalMathPage } from '@/features/mental-math/MentalMathPage'
import { choose, frac, makeProblem, num, sciOf, seeded, SKILL_IDS, type Level } from '@/features/mental-math/problems'
import { cleanProgress, emptyProgress, recordAnswer, recordRace, weakest } from '@/features/mental-math/progress'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

/** Every $…$ piece must typeset. */
function typesets(text: string) {
  for (const m of text.matchAll(/\$([^$]+)\$/g)) katex.renderToString(m[1], { throwOnError: true })
}

describe('mental math problems', () => {
  it('builds 4 distinct choices with one right answer for every skill and level, and all math typesets', () => {
    const r = seeded(7)
    for (const skill of SKILL_IDS) {
      for (const level of [1, 2, 3] as Level[]) {
        for (let i = 0; i < 60; i++) {
          const p = makeProblem(skill, level, r)
          expect(p.choices, `${skill} L${level}: ${p.prompt}`).toHaveLength(4)
          expect(new Set(p.choices).size).toBe(4)
          expect(p.answer).toBeGreaterThanOrEqual(0)
          expect(p.answer).toBeLessThan(4)
          for (const t of [p.prompt, p.explain, ...p.choices]) {
            expect(t).not.toMatch(/NaN|Infinity|undefined/)
            expect(() => typesets(t), `${skill} L${level}: ${t}`).not.toThrow()
          }
        }
      }
    }
  })

  it('computes known answers exactly', () => {
    expect(num(0.0123)).toBe('0.0123')
    expect(num(1234, 2)).toBe('1200')
    expect(num(-2.5)).toBe('−2.5')
    expect(sciOf(98000, 1)).toBe('$1 \\times 10^{5}$')
    expect(frac(6, 8)).toBe('$\\frac{3}{4}$')
    expect(frac(4, 2)).toBe('$2$')
    expect(() => choose(seeded(1), 'a', ['a', 'b'])).toThrow()
    // Parallel resistors: product over sum.
    const r = seeded(3)
    for (let i = 0; i < 40; i++) {
      const p = makeProblem('fractions', 3, r)
      const [a, b] = p.prompt.match(/\d+/g)!.map(Number)
      const right = p.choices[p.answer]
      const g = (x: number, y: number): number => (y ? g(y, x % y) : x)
      const n = a * b
      const d = a + b
      expect(right).toBe(d / g(n, d) === 1 ? `$${n / g(n, d)}$` : `$\\frac{${n / g(n, d)}}{${d / g(n, d)}}$`)
    }
    // Percent of: exact.
    for (let i = 0; i < 40; i++) {
      const p = makeProblem('percent', 1, r)
      const [pc, y] = p.prompt.match(/\d+/g)!.map(Number)
      expect(p.choices[p.answer]).toBe(num((pc * y) / 100, 4))
    }
  })
})

describe('mental math progress', () => {
  it('levels up after 3 quick right answers and down after 2 misses', () => {
    let p = emptyProgress()
    for (let i = 0; i < 2; i++) p = recordAnswer(p, 'logs', true, 3000).progress
    const up = recordAnswer(p, 'logs', true, 3000)
    expect(up.change).toBe('up')
    expect(up.progress.skills.logs!.level).toBe(2)
    // Slow right answers don't count toward the streak.
    p = recordAnswer(up.progress, 'logs', true, 99_000).progress
    expect(p.skills.logs!.streak).toBe(0)
    p = recordAnswer(p, 'logs', false, 3000).progress
    const down = recordAnswer(p, 'logs', false, 3000)
    expect(down.change).toBe('down')
    expect(down.progress.skills.logs).toMatchObject({ level: 1, seen: 6, right: 4 })
    expect(cleanProgress(JSON.parse(JSON.stringify(down.progress)))).toEqual(down.progress)
    expect(cleanProgress({ skills: { logs: { level: 9, seen: 1, right: 1 } }, records: { 'bad key': {} } })).toEqual(emptyProgress())
  })

  it('keeps personal records per skill and race length, and finds weak skills', () => {
    let p = emptyProgress()
    let res = recordRace(p, ['sci'], 60, 12, 2, '2026-12-14T10:00:00Z')
    expect(res.best).toBe(true)
    res = recordRace(res.progress, ['sci'], 60, 10, 0, '2026-12-14T11:00:00Z')
    expect(res.best).toBe(false)
    expect(res.previous?.score).toBe(12)
    expect(res.progress.records['sci:60'].score).toBe(12)
    expect(res.progress.races).toHaveLength(2)
    expect(recordRace(res.progress, ['sci', 'logs'], 60, 5, 0, 'x').progress.records['mixed:60'].score).toBe(5)
    p = res.progress
    for (let i = 0; i < 6; i++) p = recordAnswer(p, 'roots', i === 0, 5000).progress
    expect(weakest(p)).toEqual(['roots'])
  })
})

describe('mental math page', () => {
  it('runs a practice round and saves progress', async () => {
    const repo = new LocalRepository()
    render(<ThemeProvider><AuthProvider><DataProvider repository={repo}><MemoryRouter><MentalMathPage /></MemoryRouter></DataProvider></AuthProvider></ThemeProvider>)
    fireEvent.click(await screen.findByRole('button', { name: /Practice 10/ }))
    fireEvent.click(screen.getByRole('button', { name: 'Choice 1' }))
    expect(await screen.findByRole('button', { name: 'Next' })).toBeInTheDocument()
    await act(() => new Promise((r) => setTimeout(r, 10)))
    const prefs = (await repo.getProfile())?.preferences as { mentalMath?: { skills: Record<string, { seen: number }> } }
    expect(Object.values(prefs.mentalMath?.skills ?? {})).toEqual([expect.objectContaining({ seen: 1 })])
    fireEvent.click(screen.getByRole('button', { name: /Stop/ }))
    expect(await screen.findByRole('status')).toHaveTextContent(/of 1 right/)
  })
})
