import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import { applyStress, shiftOf } from '@/features/lab/genchem/equilibrium'
import {
  acidPH,
  basePH,
  bufferPH,
  cell,
  cellG,
  cellK,
  cellQ,
  crossover,
  equilibrate,
  equilibriumABC,
  equivalenceVolume,
  gibbs,
  hh,
  idealP,
  kFromG,
  nernst,
  percentIonized,
  pressures,
  quadrant,
  titrationPH,
  vantHoff,
  vdwP,
  VDW,
  KP_298,
  DH_N2O4,
} from '@/features/lab/genchem/models'
import { LabModulePage } from '@/features/lab/LabModulePage'
import { LabPage } from '@/features/lab/LabPage'
import { modulesFor } from '@/features/lab/modules'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

describe('gen chem models: acids, bases, titrations, buffers', () => {
  it('matches textbook pH values', () => {
    expect(acidPH(0.1, 1e8)).toBeCloseTo(1, 2)
    expect(acidPH(0.1, 10 ** -4.76)).toBeCloseTo(2.88, 1)
    expect(acidPH(1e-8, 1e8)).toBeCloseTo(6.98, 2)
    expect(basePH(0.1, 10 ** -4.75)).toBeCloseTo(11.13, 1)
    expect(percentIonized(0.001, 10 ** -4.76)).toBeGreaterThan(percentIonized(0.1, 10 ** -4.76))
  })

  it('titration curve hits pKa at half-equivalence and lands on the right side of 7', () => {
    const weak = { analyte: 'weakAcid' as const, ca: 0.1, va: 25, ct: 0.1, pK: 4.76 }
    expect(equivalenceVolume(weak)).toBeCloseTo(25)
    expect(titrationPH(weak, 12.5)).toBeCloseTo(4.76, 1)
    expect(titrationPH(weak, 25)).toBeCloseTo(8.72, 1)
    expect(titrationPH({ ...weak, analyte: 'strongAcid' }, 25)).toBeCloseTo(7, 1)
    const base = { analyte: 'weakBase' as const, ca: 0.1, va: 25, ct: 0.1, pK: 4.75 }
    expect(titrationPH(base, 25)).toBeLessThan(6)
    expect(titrationPH(base, 0)).toBeGreaterThan(10)
  })

  it('buffers follow Henderson–Hasselbalch and resist added acid', () => {
    expect(hh(4.76, 0.1, 0.1)).toBeCloseTo(4.76)
    expect(bufferPH(4.76, 0.1, 0.1, 0)).toBeCloseTo(4.76, 1)
    expect(bufferPH(4.76, 0.1, 0.1, 0.02)).toBeCloseTo(hh(4.76, 0.12, 0.08), 1)
    expect(Math.abs(bufferPH(4.76, 1, 1, -0.05) - 4.76)).toBeLessThan(Math.abs(bufferPH(4.76, 0.1, 0.1, -0.05) - 4.76))
  })
})

describe('gen chem models: equilibrium and Le Chatelier', () => {
  it('solves A + B ⇌ C so Q equals K', () => {
    const eq = equilibriumABC(10, 1, 0.6, 0)
    expect(eq.c / (eq.a * eq.b)).toBeCloseTo(10, 3)
    const back = equilibriumABC(0.5, 0.1, 0.1, 1)
    expect(back.x).toBeLessThan(0)
  })

  it('N2O4 ⇌ 2NO2 responds to every stress the textbook way', () => {
    const start = equilibrate({ n2o4: 0.1, no2: 0, inert: 0, V: 2, T: 298 })
    const p = pressures(start)
    expect(p.no2 ** 2 / p.n2o4).toBeCloseTo(KP_298, 3)
    expect(shiftOf(start, 'addN2O4')).toBe(1)
    expect(shiftOf(start, 'addNO2')).toBe(-1)
    expect(shiftOf(start, 'halfV')).toBe(-1)
    expect(shiftOf(start, 'doubleV')).toBe(1)
    expect(shiftOf(start, 'heat')).toBe(1)
    expect(shiftOf(start, 'cool')).toBe(-1)
    expect(shiftOf(start, 'inert')).toBe(0)
    expect(applyStress(start, 'halfV').V).toBe(1)
    expect(vantHoff(KP_298, DH_N2O4, 298, 350)).toBeGreaterThan(KP_298)
  })
})

describe('gen chem models: gases, thermodynamics, electrochemistry', () => {
  it('gas laws', () => {
    expect(idealP(1, 273.15, 22.4)).toBeCloseTo(1, 2)
    expect(vdwP(1, 300, 1, VDW.CO2.a, VDW.CO2.b)).toBeLessThan(idealP(1, 300, 1))
  })

  it('Gibbs energy and K', () => {
    expect(gibbs(-92, -198, 298)).toBeCloseTo(-33, 0)
    expect(crossover(40, 120)).toBeCloseTo(333.3, 0)
    expect(quadrant(-1, 1)).toBe('always')
    expect(quadrant(1, 1)).toBe('highT')
    expect(kFromG(-5.708, 298)).toBeCloseTo(10, 0)
  })

  it('Daniell cell and Nernst', () => {
    const c = cell('Zn', 'Cu')
    expect(c.n).toBe(2)
    expect(c.e0).toBeCloseTo(1.1)
    expect(nernst(c.e0, c.n, 1)).toBeCloseTo(1.1)
    expect(nernst(c.e0, c.n, 10)).toBeCloseTo(1.1 - 0.0296, 3)
    expect(cellG(2, 1.1)).toBeCloseTo(-212.3, 0)
    expect(cellK(2, 1.1)).toBeGreaterThan(1e36)
    const al = cell('Al', 'Cu')
    expect(al.n).toBe(6)
    expect(cellQ(al, 0.1, 1)).toBeCloseTo(0.01)
  })
})

describe('General Chemistry in the lab', () => {
  it('lists all eight modules', () => {
    expect(modulesFor('genchem').map((m) => m.id)).toEqual(['acid-base', 'titration', 'buffers', 'chemical-equilibrium', 'le-chatelier', 'gas-laws', 'thermodynamics', 'electrochemistry'])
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

  it('shows the Gen Chem tab and runs a Le Chatelier stress', async () => {
    wrap('/lab')
    fireEvent.click(await screen.findByRole('tab', { name: /General Chemistry/ }))
    expect(screen.getByText('Titration curves')).toBeInTheDocument()
  })

  it('switches the Le Chatelier stress', async () => {
    wrap('/lab/le-chatelier')
    fireEvent.click(await screen.findByRole('button', { name: /Add argon/ }))
    expect(screen.getByText('No shift')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Heat to 350 K/ }))
    expect(screen.getByText('→ toward NO₂')).toBeInTheDocument()
  })
})
