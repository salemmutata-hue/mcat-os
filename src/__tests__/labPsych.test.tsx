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
  afterTrials,
  ASCH_GROUP,
  cumulativeRecord,
  interpolate,
  nForPower,
  operantKind,
  phi,
  power,
  ppv,
  retention,
  reviewCurve,
  rwStep,
  stabilityAt,
  type Associations,
} from '@/features/lab/psych/models'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

describe('psych models: conditioning', () => {
  it('Rescorla–Wagner acquisition, extinction and blocking', () => {
    let v: Associations = { a: 0, b: 0 }
    v = rwStep(v, 'pair', 0.3, 0)
    expect(v.a).toBeCloseTo(0.3)
    expect(afterTrials(0.3, 2)).toBeCloseTo(0.51)
    for (let i = 0; i < 30; i++) v = rwStep(v, 'pair', 0.3, 1)
    expect(v.a).toBeGreaterThan(0.99)
    const blocked = Array.from({ length: 10 }).reduce<Associations>((x) => rwStep(x, 'pairAB', 0.3, 1), v)
    expect(blocked.b).toBeLessThan(0.02)
    let ext = v
    for (let i = 0; i < 10; i++) ext = rwStep(ext, 'alone', 0.3, 1)
    expect(ext.a).toBeLessThan(0.05)
    expect(rwStep(ext, 'rest', 0.3, 1).a).toBeGreaterThan(ext.a)
  })

  it('operant grid and schedule shapes', () => {
    expect(operantKind('remove', 'aversive')).toEqual({ name: 'Negative reinforcement', effect: 'increases' })
    expect(operantKind('add', 'aversive').effect).toBe('decreases')
    const vr = cumulativeRecord('VR', 10).points.at(-1)![1]
    const vi = cumulativeRecord('VI', 10).points.at(-1)![1]
    const fi = cumulativeRecord('FI', 10)
    expect(vr).toBeGreaterThan(vi)
    expect(fi.rewards.length).toBeGreaterThan(40)
    expect(cumulativeRecord('FR', 10).rewards.length).toBeGreaterThan(10)
  })
})

describe('psych models: memory', () => {
  it('forgets exponentially and spacing beats cramming with the same number of reviews', () => {
    expect(retention(1, 1)).toBeCloseTo(Math.exp(-1))
    const spaced = reviewCurve(30, [1, 3, 7, 14]).at(-1)![1]
    const cram = reviewCurve(30, [1, 1.1, 1.2, 1.3]).at(-1)![1]
    expect(spaced).toBeGreaterThan(cram)
    expect(stabilityAt(30, [1, 3, 7, 14])).toBeGreaterThan(stabilityAt(30, [1, 1.1, 1.2, 1.3]))
    expect(stabilityAt(0.5, [1])).toBe(1)
  })
})

describe('psych models: statistics', () => {
  it('normal CDF, power and sample size match tables', () => {
    expect(phi(0)).toBeCloseTo(0.5, 6)
    expect(phi(1.96)).toBeCloseTo(0.975, 3)
    expect(power(0.5, 64)).toBeCloseTo(0.8, 1)
    expect(nForPower(0.5)).toBeGreaterThanOrEqual(62)
    expect(nForPower(0.5)).toBeLessThanOrEqual(64)
    expect(nForPower(0.8)).toBeLessThan(nForPower(0.5))
    expect(power(0.5, 50, 0.01)).toBeLessThan(power(0.5, 50))
  })

  it('base rates', () => {
    expect(ppv(0.001, 0.99, 0.99)).toBeCloseTo(0.09, 2)
    expect(ppv(0.5, 0.9, 0.9)).toBeCloseTo(0.9)
  })

  it('interpolates published curves', () => {
    expect(interpolate(ASCH_GROUP, 3)).toBeCloseTo(31.8)
    expect(interpolate(ASCH_GROUP, 6)).toBeCloseTo(33.55)
    expect(interpolate(ASCH_GROUP, 40)).toBe(31.2)
  })
})

describe('Psych/Soc in the lab', () => {
  it('lists all six modules', () => {
    expect(modulesFor('psychsoc').map((m) => m.id)).toEqual(['classical-conditioning', 'operant-conditioning', 'memory', 'cognitive-biases', 'research-methods', 'social-interaction'])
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

  it('runs conditioning trials', async () => {
    wrap('/lab/classical-conditioning')
    fireEvent.click(await screen.findByRole('button', { name: /Tone with food ×5/ }))
    expect(screen.getByText('Acquisition')).toBeInTheDocument()
    fireEvent.click(screen.getByRole('button', { name: /Tone alone ×5/ }))
    expect(screen.getByText('Extinction')).toBeInTheDocument()
  })

  it('links research methods to the skills mnemonics', async () => {
    wrap('/lab/research-methods')
    expect(await screen.findByRole('link', { name: /Research & math mnemonics/ })).toBeInTheDocument()
  })
})
