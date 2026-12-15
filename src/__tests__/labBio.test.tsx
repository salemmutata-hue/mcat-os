import { fireEvent, render, screen } from '@testing-library/react'
import { MemoryRouter, Route, Routes } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import {
  axisSteadyState,
  breathe,
  BREATHING_DEFAULTS,
  carrier,
  cellVolume,
  clearance,
  effectiveOsm,
  fick,
  ghk,
  heart,
  ION_DEFAULTS,
  kidney,
  KIDNEY_DEFAULTS,
  mapFromCuff,
  nernstIon,
  osmoticPressure,
  pressureAtAltitude,
  relResistance,
  SOLUTES,
  tonicity,
} from '@/features/lab/bio/models'
import { LabModulePage } from '@/features/lab/LabModulePage'
import { LabPage } from '@/features/lab/LabPage'
import { modulesFor } from '@/features/lab/modules'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

const solute = (id: string) => SOLUTES.find((s) => s.id === id)!

describe('bio models: membranes', () => {
  it('diffusion is linear, carriers saturate', () => {
    expect(fick(0.5, 1, 20)).toBe(10)
    expect(carrier(10, 5, 5)).toBeCloseTo(5)
    expect(carrier(10, 5, 1000)).toBeLessThan(10)
    expect(carrier(10, 5, 0)).toBe(0)
  })

  it('Nernst and GHK give textbook potentials', () => {
    expect(nernstIon(1, 5, 140)).toBeCloseTo(-89, 0)
    expect(nernstIon(1, 145, 15)).toBeCloseTo(60.6, 0)
    expect(nernstIon(-1, 110, 10)).toBeCloseTo(-64, 0)
    const vm = ghk(ION_DEFAULTS)
    expect(vm).toBeGreaterThan(-75)
    expect(vm).toBeLessThan(-60)
    expect(ghk({ ...ION_DEFAULTS, kOut: 10 })).toBeGreaterThan(vm)
  })
})

describe('bio models: osmosis', () => {
  it('tonicity, volume and osmotic pressure', () => {
    expect(effectiveOsm(solute('nacl'), 145)).toBe(290)
    expect(effectiveOsm(solute('urea'), 300)).toBe(0)
    expect(tonicity(290)).toBe('isotonic')
    expect(tonicity(100)).toBe('hypotonic')
    expect(cellVolume(290)).toBeCloseTo(1)
    expect(cellVolume(580)).toBeCloseTo(0.7)
    expect(cellVolume(0)).toBe(Infinity)
    expect(osmoticPressure(0.29)).toBeCloseTo(7.38, 1)
  })
})

describe('bio models: cardiovascular', () => {
  it('CO, MAP and pressures', () => {
    const o = heart({ hr: 70, edv: 120, esv: 50, tpr: 18 })
    expect(o.sv).toBe(70)
    expect(o.co).toBeCloseTo(4.9)
    expect(o.map).toBeCloseTo(88.2)
    expect(o.sbp).toBeGreaterThan(o.map)
    expect(o.dbp).toBeLessThan(o.map)
    expect(mapFromCuff(120, 80)).toBeCloseTo(93.3, 1)
    expect(relResistance(0.5)).toBe(16)
  })
})

describe('bio models: endocrine feedback', () => {
  it('healthy is 1, 1, 1 and each lesion gives the textbook pattern', () => {
    const h = axisSteadyState('none')
    expect([h.hyp, h.pit, h.gland].map((v) => Number(v.toFixed(3)))).toEqual([1, 1, 1])
    const pattern = (l: Parameters<typeof axisSteadyState>[0]) => {
      const s = axisSteadyState(l)
      return [s.hyp, s.pit, s.gland].map((v) => (v > 1.1 ? 'up' : v < 0.9 ? 'down' : 'same'))
    }
    expect(pattern('glandFailure')).toEqual(['up', 'up', 'down'])
    expect(pattern('glandTumor')).toEqual(['down', 'down', 'up'])
    expect(pattern('pitFailure')).toEqual(['up', 'down', 'down'])
    expect(pattern('pitTumor')).toEqual(['down', 'up', 'up'])
    expect(pattern('hypFailure')).toEqual(['down', 'down', 'down'])
    expect(pattern('exogenous')).toEqual(['down', 'down', 'down'])
    expect(axisSteadyState('exogenous').total).toBeGreaterThan(1)
  })
})

describe('bio models: respiratory', () => {
  it('normal values and the classic changes', () => {
    const n = breathe(BREATHING_DEFAULTS)
    expect(n.va).toBeCloseTo(4.2)
    expect(n.paco2).toBeCloseTo(41.1, 0)
    expect(n.pao2).toBeCloseTo(98.4, 0)
    expect(n.ph).toBeCloseTo(7.39, 1)
    const shallow = breathe({ ...BREATHING_DEFAULTS, rr: 24, vt: 250 })
    expect(shallow.ve).toBeCloseTo(n.ve)
    expect(shallow.paco2).toBeGreaterThan(n.paco2)
    expect(breathe({ ...BREATHING_DEFAULTS, rr: 24 }).ph).toBeGreaterThan(7.45)
    expect(pressureAtAltitude(0)).toBe(760)
    expect(pressureAtAltitude(5500)).toBeCloseTo(395, -1)
  })
})

describe('bio models: kidney', () => {
  it('normal GFR 125 and arteriole effects', () => {
    const n = kidney(KIDNEY_DEFAULTS)
    expect(n.rpf).toBeCloseTo(650)
    expect(n.pgc).toBeCloseTo(55)
    expect(n.gfr).toBeCloseTo(125)
    expect(n.ff).toBeCloseTo(0.192, 2)
    const aff = kidney({ ...KIDNEY_DEFAULTS, ra: 2 })
    expect(aff.gfr).toBeLessThan(n.gfr)
    expect(aff.rpf).toBeLessThan(n.rpf)
    const eff = kidney({ ...KIDNEY_DEFAULTS, re: 1.5 })
    expect(eff.gfr).toBeGreaterThan(n.gfr)
    expect(eff.rpf).toBeLessThan(n.rpf)
    expect(eff.ff).toBeGreaterThan(n.ff)
    expect(clearance(125, 1, 1)).toBe(125)
  })
})

describe('Biology in the lab', () => {
  it('lists all six modules', () => {
    expect(modulesFor('bio').map((m) => m.id)).toEqual(['membrane-transport', 'osmosis', 'cardiovascular', 'endocrine-feedback', 'respiratory', 'kidney'])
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

  it('shows the Biology tab', async () => {
    wrap('/lab')
    fireEvent.click(await screen.findByRole('tab', { name: /Biology/ }))
    expect(screen.getByText('Kidney physiology')).toBeInTheDocument()
  })

  it('switches the endocrine lesion', async () => {
    wrap('/lab/endocrine-feedback')
    fireEvent.click(await screen.findByRole('radio', { name: /pituitary tumour/ }))
    expect(screen.getAllByText('↑').length).toBeGreaterThan(0)
  })
})
