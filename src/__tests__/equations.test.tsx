import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import { EquationsPage } from '@/features/equations/EquationsPage'
import { buildRound, cleanEqHistory, EQUATIONS, isKnown, recordAnswer } from '@/features/equations/equations'
import { ThemeProvider } from '@/theme/ThemeProvider'
import katex from 'katex'

beforeEach(() => localStorage.clear())

describe('equation drills', () => {
  it('has unique equations that all typeset', () => {
    expect(new Set(EQUATIONS.map((e) => e.id)).size).toBe(EQUATIONS.length)
    for (const e of EQUATIONS) expect(() => katex.renderToString(e.tex, { throwOnError: true }), e.id).not.toThrow()
  })

  it('builds rounds from the chosen sections, weakest first, with 4 distinct choices', () => {
    const phys = EQUATIONS.filter((e) => e.section === 'phys')
    let h = {}
    for (const e of phys.slice(0, -1)) h = recordAnswer(recordAnswer(h, e.id, true, '2026-12-10'), e.id, true, '2026-12-10')
    const round = buildRound(['phys'], h, 5, 42)
    expect(round).toHaveLength(5)
    expect(round[0].eq.id).toBe(phys.at(-1)!.id)
    for (const it of round) {
      expect(new Set(it.choices.map((c) => c.id)).size).toBe(4)
      expect(it.choices[it.answer].id).toBe(it.eq.id)
      expect(it.choices.every((c) => c.section === 'phys')).toBe(true)
    }
    expect(isKnown(h[phys[0].id as keyof typeof h])).toBe(true)
    expect(cleanEqHistory({ nope: { right: 1, seen: 1, last: 'x' }, ohm: { right: 1, seen: 2, last: '2026-12-10' } })).toEqual({ ohm: { right: 1, seen: 2, last: '2026-12-10' } })
  })

  it('runs a drill and saves progress to the profile', async () => {
    const repo = new LocalRepository()
    render(<ThemeProvider><AuthProvider><DataProvider repository={repo}><MemoryRouter><EquationsPage /></MemoryRouter></DataProvider></AuthProvider></ThemeProvider>)
    fireEvent.click(await screen.findByRole('button', { name: 'Start 10 equations' }))
    fireEvent.click(screen.getByRole('button', { name: 'Choice 1' }))
    expect(await screen.findByRole('button', { name: 'Next' })).toBeInTheDocument()
    await new Promise((r) => setTimeout(r, 10))
    const prefs = (await repo.getProfile())?.preferences as { equations?: Record<string, { seen: number }> }
    expect(Object.values(prefs.equations ?? {})).toEqual([expect.objectContaining({ seen: 1 })])
  })
})
