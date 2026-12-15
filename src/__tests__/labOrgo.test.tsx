import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import { LabModulePage } from '@/features/lab/LabModulePage'
import { LabPage } from '@/features/lab/LabPage'
import { modulesFor } from '@/features/lab/modules'
import {
  acidBaseK,
  ACIDS,
  bandAt,
  carbonylOutcome,
  configuration,
  maxStereoisomers,
  MOLECULES,
  multiplet,
  PRESETS,
  rotate180,
  rotate90,
  shapeOf,
  substitutionOutcome,
  suffixGroup,
  swap,
  transmittance,
  TRENDS,
  unsaturation,
} from '@/features/lab/orgo/models'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

const preset = (id: string) => PRESETS.find((p) => p.id === id)!.f

describe('orgo models: VSEPR', () => {
  it('gives the textbook shapes', () => {
    expect(shapeOf(3, 1)?.molecular).toBe('Trigonal pyramidal')
    expect(shapeOf(2, 2)?.molecular).toBe('Bent')
    expect(shapeOf(2, 3)?.molecular).toBe('Linear')
    expect(shapeOf(4, 2)?.molecular).toBe('Square planar')
    expect(shapeOf(4, 1)?.molecular).toBe('Seesaw')
    expect(shapeOf(4, 0)?.hybrid).toBe('sp³')
    expect(shapeOf(4, 2)?.polar).toBe(false)
    expect(shapeOf(1, 0)).toBeNull()
  })
})

describe('orgo models: R/S from Fischer projections', () => {
  it('assigns known molecules correctly', () => {
    expect(configuration(preset('dGlyceraldehyde'))).toBe('R')
    expect(configuration(preset('lAlanine'))).toBe('S')
    expect(configuration(preset('lSerine'))).toBe('S')
    expect(configuration(preset('dLactic'))).toBe('R')
  })

  it('swaps invert, 180° keeps, 90° inverts, duplicates are not stereocentres', () => {
    const f = preset('dGlyceraldehyde')
    expect(configuration(swap(f, 'left', 'right'))).toBe('S')
    expect(configuration(swap(swap(f, 'left', 'right'), 'top', 'bottom'))).toBe('R')
    expect(configuration(rotate180(f))).toBe('R')
    expect(configuration(rotate90(f))).toBe('S')
    expect(configuration({ ...f, left: 'OH' })).toBeNull()
    expect(maxStereoisomers(3)).toBe(8)
  })
})

describe('orgo models: functional groups and reactions', () => {
  it('names by the highest-priority group', () => {
    const by = (id: string) => suffixGroup(MOLECULES.find((m) => m.id === id)!).id
    expect(by('aspirin')).toBe('acid')
    expect(by('acetaminophen')).toBe('amide')
    expect(by('glucoseOpen')).toBe('aldehyde')
    expect(by('acrylonitrile')).toBe('nitrile')
  })

  it('substitution vs elimination follows the standard rules', () => {
    expect(substitutionOutcome('methyl', 'strongBase', 'aprotic', false).major).toBe('SN2')
    expect(substitutionOutcome('primary', 'goodNucWeakBase', 'aprotic', false).major).toBe('SN2')
    expect(substitutionOutcome('primary', 'bulkyBase', 'aprotic', false).major).toBe('E2')
    expect(substitutionOutcome('secondary', 'strongBase', 'protic', false).major).toBe('E2')
    expect(substitutionOutcome('tertiary', 'weak', 'protic', false).major).toBe('SN1')
    expect(substitutionOutcome('tertiary', 'weak', 'protic', true).major).toBe('E1')
    expect(substitutionOutcome('tertiary', 'goodNucWeakBase', 'aprotic', false).major).not.toBe('SN2')
    expect(substitutionOutcome('secondary', 'bulkyBase', 'aprotic', false).stereo).toMatch(/Hofmann/)
  })

  it('carbonyl and redox outcomes', () => {
    expect(carbonylOutcome('primaryAlcohol', 'PCC')).toMatchObject({ product: expect.stringMatching(/Aldehyde/) })
    expect(carbonylOutcome('primaryAlcohol', 'Jones')).toMatchObject({ product: expect.stringMatching(/Carboxylic acid/) })
    expect(carbonylOutcome('tertiaryAlcohol', 'Jones')).toHaveProperty('none')
    expect(carbonylOutcome('ester', 'NaBH4')).toHaveProperty('none')
    expect(carbonylOutcome('ester', 'NaOH_H2O')).toMatchObject({ type: expect.stringMatching(/Saponification/) })
  })
})

describe('orgo models: spectroscopy', () => {
  it('IR bands sit where textbooks put them', () => {
    expect(transmittance(['coKetone'], 1715)).toBeLessThan(10)
    expect(transmittance(['coKetone'], 3300)).toBeGreaterThan(95)
    expect(bandAt(['ohAlcohol', 'chSp3', 'co'], 3350)?.id).toBe('ohAlcohol')
    expect(bandAt(['chSp3'], 1700)).toBeNull()
  })

  it('n + 1 rule and degrees of unsaturation', () => {
    expect(multiplet(0)).toEqual([1])
    expect(multiplet(3)).toEqual([1, 3, 3, 1])
    expect(multiplet(6)).toEqual([1, 6, 15, 20, 15, 6, 1])
    expect(unsaturation(6, 6)).toBe(4)
    expect(unsaturation(6, 14)).toBe(0)
    expect(unsaturation(5, 5, 1)).toBe(4)
  })
})

describe('orgo models: acidity', () => {
  it('every trend is ordered the way the lesson says', () => {
    const pk = (id: string) => ACIDS[id].pKa
    for (const t of TRENDS) {
      const ks = t.acids.map(pk)
      // Each trend is listed from weakest to strongest acid (highest pKa first)…
      // except the amine one, which goes from weakest to strongest base.
      if (t.id === 'bases') expect([...ks].sort((a, b) => a - b)).toEqual(ks)
      else expect([...ks].sort((a, b) => b - a)).toEqual(ks)
    }
  })

  it('proton-transfer equilibrium constants', () => {
    expect(acidBaseK(4.76, 15.7)).toBeGreaterThan(1e10)
    expect(Math.log10(acidBaseK(25, 38))).toBeCloseTo(13)
    expect(acidBaseK(16, 25)).toBeGreaterThan(1)
    expect(acidBaseK(19.3, 16)).toBeLessThan(1)
  })
})

describe('Organic Chemistry in the lab', () => {
  it('lists all six modules', () => {
    expect(modulesFor('orgo').map((m) => m.id)).toEqual(['molecular-geometry', 'stereochemistry', 'functional-groups', 'reaction-recognition', 'spectroscopy', 'acidity-trends'])
  })

  const wrap = (path: string) =>
    render(
      <ThemeProvider>
        <AuthProvider>
          <DataProvider repository={new LocalRepository()}>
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

  it('shows the Orgo tab', async () => {
    wrap('/lab')
    fireEvent.click(await screen.findByRole('tab', { name: /Organic Chemistry/ }))
    expect(screen.getByText('Stereochemistry')).toBeInTheDocument()
  })

  it('swaps two groups on the Fischer projection and flips R to S', async () => {
    wrap('/lab/stereochemistry')
    expect(await screen.findByText('R')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: 'left: H' }))
    fireEvent.click(screen.getByRole('button', { name: 'right: OH' }))
    expect(screen.getByText('S')).toBeInTheDocument()
    expect(screen.getByText(/R → S \(the enantiomer\)/)).toBeInTheDocument()
  })

  it('switches the substitution reagent to a bulky base', async () => {
    wrap('/lab/reaction-recognition')
    fireEvent.click(await screen.findByRole('radio', { name: /Strong bulky base/ }))
    expect(screen.getByText(/Hofmann/)).toBeInTheDocument()
  })
})
