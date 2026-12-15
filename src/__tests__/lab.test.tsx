import { fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import { ticks } from '@/features/lab/Chart'
import { mnemonicCategories } from '@/features/lab/CodeLinks'
import { LabModulePage } from '@/features/lab/LabModulePage'
import { LabPage } from '@/features/lab/LabPage'
import { LAB_MODULES } from '@/features/lab/modules'
import { cleanRecord, EMPTY_RECORD, recordAnswer, totals } from '@/features/lab/progress'
import { closeEnough, fmt, type Rng } from '@/features/lab/types'
import { lbPattern, effectLabel } from '@/features/lab/biochem/enzymes'
import { migration } from '@/features/lab/biochem/aminoAcids'
import { brokenLevels } from '@/features/lab/biochem/protein'
import { ENZYMES, enzymeState, type EnzymeId, type Signal } from '@/features/lab/biochem/metabolism'
import {
  adjustedP50,
  aminoByCode,
  apparent,
  fractionFolded,
  HILL_HB,
  hill,
  inhibitedRate,
  isoelectric,
  lineweaver,
  mmRate,
  netCharge,
  P50_NORMAL,
  pHFromPco2,
  pIShortcut,
  po2For,
  substrateFor,
  unfoldingDG,
} from '@/features/lab/biochem/models'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

/** A small seeded random source so generated items are repeatable. */
function seeded(seed: number): Rng {
  let s = seed >>> 0
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0
    return s / 2 ** 32
  }
}

describe('lab models: enzyme kinetics', () => {
  it('Michaelis–Menten gives half Vmax at Km and inverts cleanly', () => {
    expect(mmRate(4, 100, 4)).toBeCloseTo(50)
    expect(mmRate(0, 100, 4)).toBe(0)
    expect(substrateFor(75, 100, 4)).toBeCloseTo(12)
    expect(substrateFor(100, 100, 4)).toBe(Infinity)
  })

  it('inhibitors move Km and Vmax the textbook way', () => {
    const base = { i: 2, ki: 1, kiPrime: 1 }
    expect(apparent(100, 4, { kind: 'competitive', ...base })).toEqual({ vmax: 100, km: 12 })
    const un = apparent(100, 4, { kind: 'uncompetitive', ...base })
    expect(un.vmax).toBeCloseTo(100 / 3)
    expect(un.km).toBeCloseTo(4 / 3)
    const non = apparent(100, 4, { kind: 'noncompetitive', ...base })
    expect(non.vmax).toBeCloseTo(100 / 3)
    expect(non.km).toBeCloseTo(4)
    expect(effectLabel(100, 4, { kind: 'competitive', ...base })).toBe('Km ↑, Vmax same')
    expect(effectLabel(100, 4, { kind: 'noncompetitive', ...base })).toBe('Km same, Vmax ↓')
    expect(effectLabel(100, 4, { kind: 'uncompetitive', ...base })).toBe('Km ↓, Vmax ↓')
    expect(effectLabel(100, 4, { kind: 'mixed', i: 2, ki: 1, kiPrime: 6 })).toBe('Km ↑, Vmax ↓')
    // a competitive inhibitor is overcome by lots of substrate
    expect(inhibitedRate(1e6, 100, 4, { kind: 'competitive', ...base })).toBeCloseTo(100, 1)
  })

  it('Lineweaver–Burk intercepts and line patterns come from the model', () => {
    expect(lineweaver(50, 4)).toEqual({ slope: 0.08, yInt: 0.02, xInt: -0.25 })
    const b = { i: 2, ki: 1, kiPrime: 1 }
    expect(lbPattern(100, 4, { kind: 'competitive', ...b })).toBe(0)
    expect(lbPattern(100, 4, { kind: 'uncompetitive', ...b })).toBe(1)
    expect(lbPattern(100, 4, { kind: 'noncompetitive', ...b })).toBe(2)
    expect(lbPattern(100, 4, { kind: 'mixed', i: 2, ki: 1, kiPrime: 5 })).toBe(3)
  })
})

describe('lab models: amino acids, hemoglobin, folding', () => {
  it('finds textbook pI values', () => {
    const pI = (c: string) => isoelectric(aminoByCode(c))
    expect(pI('Gly')).toBeCloseTo(5.97, 1)
    expect(pI('Asp')).toBeCloseTo(2.77, 1)
    expect(pI('Lys')).toBeCloseTo(9.74, 1)
    expect(pI('His')).toBeCloseTo(7.59, 1)
    expect(pIShortcut(aminoByCode('Glu'))).toBeCloseTo(3.22, 2)
    expect(pIShortcut(aminoByCode('Arg'))).toBeCloseTo(10.76, 2)
    expect(netCharge(aminoByCode('Glu'), 7.4)).toBeCloseTo(-1, 1)
    expect(netCharge(aminoByCode('Lys'), 1)).toBeGreaterThan(1.9)
    expect(migration(netCharge(aminoByCode('Lys'), 7))).toBe('cathode')
    expect(migration(netCharge(aminoByCode('Asp'), 7))).toBe('anode')
    expect(migration(0.02)).toBe('none')
  })

  it('hemoglobin is half saturated at P50 and shifts right with acid and heat', () => {
    expect(hill(P50_NORMAL, P50_NORMAL, HILL_HB)).toBeCloseTo(0.5)
    expect(po2For(0.5, 26.8, 2.7)).toBeCloseTo(26.8)
    expect(pHFromPco2(40)).toBeCloseTo(7.4, 2)
    expect(adjustedP50(7.4, 37)).toBeCloseTo(P50_NORMAL)
    expect(adjustedP50(7.2, 37)).toBeGreaterThan(P50_NORMAL)
    expect(adjustedP50(7.4, 40)).toBeGreaterThan(P50_NORMAL)
    expect(adjustedP50(7.4, 37, 'low')).toBeLessThan(P50_NORMAL)
  })

  it('a two-state protein is half folded at Tm, and urea lowers stability', () => {
    expect(unfoldingDG(333.15, 400, 333.15)).toBeCloseTo(0)
    expect(fractionFolded(0, 333.15)).toBeCloseTo(0.5)
    expect(unfoldingDG(310, 400, 333.15)).toBeGreaterThan(unfoldingDG(310, 400, 333.15, 10, 2))
    expect([...brokenLevels(['bme'])].sort()).toEqual(['quaternary', 'tertiary'])
    expect(brokenLevels(['protease']).has('primary')).toBe(true)
    expect(brokenLevels(['heat']).has('primary')).toBe(false)
  })
})

describe('lab: metabolic regulation', () => {
  const dir = (id: EnzymeId, s: Signal[]) => enzymeState(ENZYMES.find((e) => e.id === id)!, new Set(s)).direction
  it('follows textbook regulation, including the hormone switch on F2,6BP', () => {
    expect(dir('pfk1', ['insulin'])).toBe('up')
    expect(dir('pfk1', ['glucagon'])).toBe('down')
    expect(dir('fbpase1', ['glucagon'])).toBe('up')
    expect(dir('pfk1', ['highATP'])).toBe('down')
    expect(dir('gs', ['insulin'])).toBe('up')
    expect(dir('gp', ['glucagon'])).toBe('up')
    expect(dir('cpt1', ['insulin'])).toBe('down')
    expect(dir('cpt1', ['glucagon'])).toBe('up')
    expect(dir('pc', ['acetylCoA'])).toBe('up')
    expect(dir('pdh', ['acetylCoA'])).toBe('down')
    expect(dir('hmgr', [])).toBe('baseline')
  })
})

describe('lab: every module produces sound items', () => {
  it('predictions and challenges are well formed for many seeds', () => {
    for (const mod of LAB_MODULES) {
      for (let seed = 1; seed <= 60; seed++) {
        const rng = seeded(seed * 7919 + mod.id.length)
        const p = mod.predict(rng)
        expect(p.options.length, mod.id).toBeGreaterThanOrEqual(2)
        expect(new Set(p.options).size, `${mod.id} duplicate options: ${p.options.join(' | ')}`).toBe(p.options.length)
        expect(p.answer).toBeGreaterThanOrEqual(0)
        expect(p.answer).toBeLessThan(p.options.length)
        expect(p.why.length).toBeGreaterThan(5)
        const c = mod.challenge(rng)
        expect(c.steps.length, mod.id).toBeGreaterThan(0)
        if (c.kind === 'number') {
          expect(Number.isFinite(c.answer), `${mod.id}: ${c.prompt}`).toBe(true)
          expect(c.tolerance).toBeGreaterThan(0)
        } else {
          expect(new Set(c.options).size).toBe(c.options.length)
          expect(c.answer).toBeLessThan(c.options.length)
        }
      }
      expect(mod.assumptions.length, mod.id).toBeGreaterThan(0)
      expect(mod.sources.length, mod.id).toBeGreaterThan(0)
      expect(mod.codes.every((c) => /^\d+[A-E]\.\d+$/.test(c)), mod.id).toBe(true)
    }
  })

  it('helpers: tolerance, formatting, ticks, mnemonic links', () => {
    expect(closeEnough(102, 100, 0.03)).toBe(true)
    expect(closeEnough(104, 100, 0.03)).toBe(false)
    expect(closeEnough(Number.NaN, 100, 0.03)).toBe(false)
    expect(fmt(0.333333)).toBe('0.333')
    expect(fmt(26.8)).toBe('26.8')
    expect(ticks([0, 50])).toEqual([0, 10, 20, 30, 40, 50])
    expect(mnemonicCategories(['1A.4', '3A.6'])).toContain('3A')
  })
})

describe('lab record', () => {
  it('counts answers and streaks, and drops malformed data', () => {
    let r = recordAnswer(EMPTY_RECORD, 'hemoglobin', 'predict', true)
    r = recordAnswer(r, 'hemoglobin', 'predict', true)
    r = recordAnswer(r, 'hemoglobin', 'challenge', false)
    expect(r.mods.hemoglobin).toMatchObject({ predict: [2, 2], challenge: [0, 1], streak: 0, best: 2 })
    expect(totals(r)).toEqual({ right: 2, tried: 3, modules: 1 })
    expect(cleanRecord({ mods: { 'BAD ID': {}, ok: { predict: [5, 3], challenge: 'x' } } }).mods).toEqual({ ok: { predict: [3, 3], challenge: [0, 0], streak: 0, best: 0, last: null } })
    expect(cleanRecord(null)).toEqual(EMPTY_RECORD)
  })
})

const wrap = (repo: LocalRepository, path: string) =>
  render(
    <ThemeProvider>
      <AuthProvider>
        <DataProvider repository={repo}>
          <MemoryRouter initialEntries={[path]}>
            <Routes>
              <Route path="/lab" element={<LabPage />} />
              <Route path="/lab/:moduleId" element={<LabModulePage />} />
            </Routes>
          </MemoryRouter>
        </DataProvider>
      </AuthProvider>
    </ThemeProvider>,
  )

describe('Science Lab pages', () => {
  it('lists the Biochem simulations and switches subjects', async () => {
    wrap(new LocalRepository(), '/lab')
    expect(await screen.findByText('Michaelis–Menten kinetics')).toBeInTheDocument()
    expect(screen.getByText('Hemoglobin O₂ dissociation')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('tab', { name: /Psychology/ }))
    expect(screen.getByText('Classical conditioning')).toBeInTheDocument()
    expect(screen.queryByText(/being built next/)).not.toBeInTheDocument()
    expect(screen.queryByText('Michaelis–Menten kinetics')).not.toBeInTheDocument()
  })

  it('runs a prediction, reveals the outcome and saves the record', async () => {
    const repo = new LocalRepository()
    wrap(repo, '/lab/michaelis-menten?mode=predict')
    expect(await screen.findByText(/Predict first/i)).toBeInTheDocument()
    const options = screen.getAllByRole('button').filter((b) => /^[A-D]/.test(b.textContent ?? '') && !b.hasAttribute('aria-selected'))
    fireEvent.click(options[0])
    expect(await screen.findByRole('button', { name: /Next prediction/ })).toBeInTheDocument()
    await waitFor(async () => expect((await repo.getProfile())?.preferences?.lab).toMatchObject({ mods: { 'michaelis-menten': { predict: [expect.any(Number), 1] } } }))
  })

  it('checks a numeric challenge and shows the worked steps', async () => {
    wrap(new LocalRepository(), '/lab/hemoglobin?mode=challenge')
    const box = await screen.findByLabelText('Your answer')
    fireEvent.change(box, { target: { value: '12345' } })
    fireEvent.click(screen.getByRole('button', { name: 'Check' }))
    expect(await screen.findByText(/Not this time/)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /New challenge/ })).toBeInTheDocument()
  })

  it('explores freely with sliders and shows the assumptions', async () => {
    wrap(new LocalRepository(), '/lab/amino-acid-charge')
    expect(await screen.findByRole('img', { name: /Net charge of Histidine/ })).toBeInTheDocument()
    fireEvent.click(screen.getByRole('radio', { name: 'Lys' }))
    expect(screen.getByRole('img', { name: /Net charge of Lysine/ })).toBeInTheDocument()
    expect(screen.getByText(/Lehninger Principles of Biochemistry, Table 3-1/)).toBeInTheDocument()
    expect(screen.getAllByRole('link', { name: /AAMC 1A.1/ }).length).toBeGreaterThan(0)
  })
})
