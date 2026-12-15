import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import { validateComparison } from '@/data/validation'
import { ConfusionPairPage } from '@/features/confusions/ConfusionPairPage'
import { ConfusionsPage } from '@/features/confusions/ConfusionsPage'
import { cleanConfusions, recordSort, suggestNewPairs, suggestPairs, EMPTY_CONFUSIONS, type MissText } from '@/features/confusions/confusions'
import { CONFUSIONS } from '@/features/confusions/library'
import { entryByCode } from '@/features/content-map/contentMap'
import { labModule } from '@/features/lab/modules'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

const t = (text: string, at = '2026-12-01T00:00:00Z'): MissText => ({ text, at })

describe('Confusion Library data', () => {
  it('has the ten starting pairs, each complete and linked to real outline codes', () => {
    expect(CONFUSIONS).toHaveLength(10)
    for (const c of CONFUSIONS) {
      expect(c.rows.length, c.id).toBeGreaterThanOrEqual(3)
      expect(c.examples.length, c.id).toBeGreaterThanOrEqual(5)
      expect(c.examples.some((e) => e.side === 'a') && c.examples.some((e) => e.side === 'b'), c.id).toBe(true)
      expect(c.traps.length, c.id).toBeGreaterThan(0)
      for (const code of c.codes) expect(entryByCode(code), `${c.id} ${code}`).toBeTruthy()
      if (c.lab) expect(labModule(c.lab), c.id).toBeTruthy()
    }
    expect(new Set(CONFUSIONS.map((c) => c.id)).size).toBe(10)
  })
})

describe('suggestions from mistakes', () => {
  it('ranks built-in pairs by how many misses mention them', () => {
    const s = suggestPairs([t('Confused negative reinforcement with punishment again'), t('Mixed up SN1 and SN2 solvent rules'), t('positive reinforcement example', '2026-12-05T00:00:00Z')])
    expect(s[0].pair.id).toBe('pos-neg-reinforcement')
    expect(s[0].hits).toBe(2)
    expect(s[0].example).toMatch(/positive reinforcement example/)
    expect(s.map((x) => x.pair.id)).toContain('sn1-sn2')
    expect(suggestPairs([t('nothing relevant here')])).toEqual([])
  })

  it('finds new pairs in your own words and skips covered or already-made ones', () => {
    const ideas = suggestNewPairs([
      t('I confused osmolarity with tonicity.'),
      t('Picked the ventral tegmental area instead of the nucleus accumbens'),
      t('mixed up osmolarity and tonicity again'),
      t('ADH vs aldosterone'),
      t('confused SN1 with SN2'),
    ])
    expect(ideas[0]).toMatchObject({ a: 'osmolarity', b: 'tonicity', hits: 2 })
    expect(ideas.map((i) => `${i.a}|${i.b}`)).toEqual(expect.arrayContaining(['ventral tegmental area|nucleus accumbens', 'ADH|aldosterone']))
    expect(ideas.some((i) => /sn1/i.test(i.a))).toBe(false)
    expect(suggestNewPairs([t('confused osmolarity with tonicity')], [{ a: 'Tonicity', b: 'Osmolarity' }])).toEqual([])
  })
})

describe('confusion record', () => {
  it('adds sort scores and cleans malformed custom pairs', () => {
    const r = recordSort(recordSort(EMPTY_CONFUSIONS, 'sn1-sn2', 5, 7), 'sn1-sn2', 7, 7)
    expect(r.scores['sn1-sn2']).toEqual([12, 14])
    const clean = cleanConfusions({ scores: { x: [9, 3] }, custom: [{ id: 'my-1', a: 'A', b: 'B', rows: [{ aspect: 'x', a: 'y', b: 'z' }, {}] }, { id: 'bad id', a: 'A', b: 'B' }, { id: 'my-2', a: '', b: 'B' }] })
    expect(clean.scores.x).toEqual([3, 3])
    expect(clean.custom).toHaveLength(1)
    expect(clean.custom[0].rows).toEqual([{ aspect: 'x', a: 'y', b: 'z' }])
    expect(validateComparison({ a: 'X', b: 'x' })).toMatch(/different/)
    expect(validateComparison({ a: '', b: 'x' })).toMatch(/Name both/)
    expect(validateComparison({ a: 'Osmolarity', b: 'Tonicity' })).toBeNull()
  })
})

const wrap = (repo: LocalRepository, path: string) =>
  render(
    <ThemeProvider>
      <AuthProvider>
        <DataProvider repository={repo}>
          <MemoryRouter initialEntries={[path]}>
            <Routes>
              <Route path="/confusions" element={<ConfusionsPage />} />
              <Route path="/confusions/:pairId" element={<ConfusionPairPage />} />
            </Routes>
          </MemoryRouter>
        </DataProvider>
      </AuthProvider>
    </ThemeProvider>,
  )

describe('Confusion Library pages', () => {
  it('suggests pairs from logged mistakes and makes a new comparison from your words', async () => {
    const repo = new LocalRepository()
    await repo.createMistake({ mistake_type: 'conceptual', description: 'Confused competitive inhibition with noncompetitive on a Km question' })
    await repo.createMistake({ mistake_type: 'conceptual', description: 'I confused osmolarity with tonicity.' })
    wrap(repo, '/confusions')
    expect(await screen.findByText(/1 miss$/)).toBeInTheDocument()
    expect(screen.getByText('osmolarity vs tonicity')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Make it/ }))
    expect(screen.getByLabelText('First thing')).toHaveValue('osmolarity')
    fireEvent.change(screen.getByLabelText('Difference 1: aspect'), { target: { value: 'Counts' } })
    fireEvent.change(screen.getByLabelText('Difference 1: first'), { target: { value: 'All solute particles' } })
    fireEvent.change(screen.getByLabelText('Difference 1: second'), { target: { value: 'Only non-penetrating ones' } })
    fireEvent.click(screen.getByRole('button', { name: 'Save comparison' }))
    expect(await screen.findByRole('heading', { name: 'osmolarity vs tonicity' })).toBeInTheDocument()
    expect(screen.getByText('Only non-penetrating ones')).toBeInTheDocument()
    const saved = (await repo.getProfile())?.preferences?.confusions as { custom: { a: string }[] }
    expect(saved.custom[0].a).toBe('osmolarity')
  })

  it('plays the sorting game to the end and saves the score', async () => {
    const repo = new LocalRepository()
    wrap(repo, '/confusions/retro-proactive')
    expect(await screen.findByRole('heading', { name: /Retroactive vs proactive interference/ })).toBeInTheDocument()
    const pair = CONFUSIONS.find((c) => c.id === 'retro-proactive')!
    for (let k = 0; k < pair.examples.length; k++) {
      fireEvent.click(screen.getByRole('button', { name: /⬅ Retroactive interference/ }))
    }
    expect(await screen.findByRole('button', { name: /Sort again/ })).toBeInTheDocument()
    await waitFor(async () => {
      const rec = (await repo.getProfile())?.preferences?.confusions as { scores: Record<string, number[]> }
      expect(rec.scores['retro-proactive']).toEqual([pair.examples.filter((e) => e.side === 'a').length, pair.examples.length])
    })
    fireEvent.click(screen.getByRole('button', { name: /Reveal/ }))
    expect(screen.getByText(/direction it acts/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /AAMC 6B.4/ })).toHaveAttribute('href', '/content-map/6B.4')
  })
})
