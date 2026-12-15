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
  apparentWeight,
  bernoulliP2,
  buoyant,
  continuity,
  criticalAngle,
  decibels,
  describeImage,
  diopters,
  doppler,
  harmonic,
  imageDistance,
  intensityFromDb,
  magnification,
  parallel,
  poiseuille,
  pressureAt,
  projectile,
  rcCharge,
  series,
  slide,
  snell,
  solveCircuit,
  submergedFraction,
  trajectoryY,
  P_ATM,
} from '@/features/lab/physics/models'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

describe('physics models: circuits', () => {
  it('combines resistors and splits current and voltage correctly', () => {
    expect(series(2, 3, 5)).toBe(10)
    expect(parallel(6, 3)).toBeCloseTo(2)
    const s = solveCircuit('series', 12, [2, 4, 6])
    expect(s.i).toBeCloseTo(1)
    expect(s.parts.map((p) => p.v)).toEqual([2, 4, 6])
    const p = solveCircuit('parallel', 12, [6, 6, 6])
    expect(p.req).toBeCloseTo(2)
    expect(p.i).toBeCloseTo(6)
    const c = solveCircuit('combo', 12, [4, 4, 4])
    expect(c.req).toBeCloseTo(6)
    expect(c.parts[0].v + c.parts[1].v).toBeCloseTo(12)
    expect(c.parts[1].i + c.parts[2].i).toBeCloseTo(c.i)
    expect(rcCharge(10, 1000, 1e-3, 1)).toBeCloseTo(6.32, 2)
  })
})

describe('physics models: fluids and buoyancy', () => {
  it('continuity, Bernoulli and Poiseuille', () => {
    expect(continuity(1, 2, 1)).toBeCloseTo(4)
    expect(bernoulliP2(200000, 1000, 1, 4)).toBeCloseTo(192500)
    expect(poiseuille(0.5, 1, 1, 1) / poiseuille(1, 1, 1, 1)).toBeCloseTo(1 / 16)
  })

  it('hydrostatic pressure and Archimedes', () => {
    expect(pressureAt(10, 1000) - P_ATM).toBeCloseTo(98000)
    expect(submergedFraction(917, 1000)).toBeCloseTo(0.917)
    expect(submergedFraction(7800, 1000)).toBe(1)
    expect(buoyant(1000, 0.001)).toBeCloseTo(9.8)
    expect(apparentWeight(2700, 1000, 0.001)).toBeCloseTo(16.66)
  })
})

describe('physics models: optics', () => {
  it('Snell law and total internal reflection', () => {
    expect(snell(1, 1.5, 30)).toBeCloseTo(19.47, 1)
    expect(snell(1.52, 1, 60)).toBeNull()
    expect(criticalAngle(1.33, 1)).toBeCloseTo(48.8, 1)
    expect(criticalAngle(1, 1.33)).toBeNull()
  })

  it('thin lens and mirror images', () => {
    const di = imageDistance(10, 30)
    expect(di).toBeCloseTo(15)
    expect(magnification(30, di)).toBeCloseTo(-0.5)
    expect(describeImage(di, magnification(30, di))).toEqual({ real: true, upright: false, size: 'smaller' })
    const inside = imageDistance(10, 5)
    expect(inside).toBeCloseTo(-10)
    expect(describeImage(inside, magnification(5, inside))).toEqual({ real: false, upright: true, size: 'larger' })
    const div = imageDistance(-10, 20)
    expect(describeImage(div, magnification(20, div)).upright).toBe(true)
    expect(imageDistance(10, 10)).toBe(Infinity)
    expect(diopters(0.5)).toBe(2)
  })
})

describe('physics models: waves, motion and energy', () => {
  it('Doppler, decibels and standing waves', () => {
    expect(doppler(440, 0)).toBeCloseTo(440)
    expect(doppler(440, 34.3)).toBeCloseTo(488.9, 0)
    expect(doppler(440, -34.3)).toBeLessThan(440)
    expect(decibels(1e-12)).toBeCloseTo(0)
    expect(decibels(1e-2)).toBeCloseTo(100)
    expect(intensityFromDb(60) / intensityFromDb(50)).toBeCloseTo(10)
    expect(harmonic('open', 1, 1)).toBeCloseTo(171.5)
    expect(harmonic('closed', 1, 1)).toBeCloseTo(85.75)
    expect(harmonic('closed', 1, 2)).toBeCloseTo(257.25)
  })

  it('projectiles: complementary angles share a range, 45° goes farthest', () => {
    const a = projectile(20, 30)
    const b = projectile(20, 60)
    expect(a.range).toBeCloseTo(b.range)
    expect(projectile(20, 45).range).toBeCloseTo(400 / 9.8)
    expect(b.hMax).toBeGreaterThan(a.hMax)
    expect(trajectoryY(a.range, 20, 30)).toBeCloseTo(0, 6)
  })

  it('energy on a ramp: frictionless speed is √(2gh), friction turns some into heat', () => {
    const free = slide(2, 5, 30, 0)
    expect(free.vBottom).toBeCloseTo(Math.sqrt(2 * 9.8 * 5))
    expect(free.heat).toBe(0)
    const rough = slide(2, 5, 30, 0.2)
    expect(rough.vBottom).toBeLessThan(free.vBottom)
    expect(0.5 * 2 * rough.vBottom ** 2 + rough.heat).toBeCloseTo(2 * 9.8 * 5)
    expect(slide(2, 5, 10, 0.5).vBottom).toBe(0)
  })
})

describe('Physics in the lab', () => {
  it('lists all eight modules', () => {
    expect(modulesFor('physics').map((m) => m.id)).toEqual(['circuits', 'fluid-dynamics', 'pressure-buoyancy', 'optics', 'lenses-mirrors', 'waves-sound', 'forces-motion', 'work-energy'])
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

  it('shows the Physics tab', async () => {
    wrap('/lab')
    fireEvent.click(await screen.findByRole('tab', { name: /Physics/ }))
    expect(screen.getByText('Electrical circuits')).toBeInTheDocument()
    expect(screen.getByText('Work and energy')).toBeInTheDocument()
  })

  it('switches the circuit network', async () => {
    wrap('/lab/circuits')
    fireEvent.click(await screen.findByRole('radio', { name: /All in parallel/ }))
    expect(screen.getByText('R equivalent')).toBeInTheDocument()
  })
})
