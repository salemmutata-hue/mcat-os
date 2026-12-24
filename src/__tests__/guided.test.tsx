import { cleanup, fireEvent, render, screen, waitFor, within } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AppRoutes } from '@/App'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import { observations } from '@/features/brain/brain'
import { loadBrainInput } from '@/features/brain/load'
import { judge, readNumber } from '@/features/guided/check'
import { canDo, cleanGuided, countsForLog, EMPTY_GUIDED, finishSolo, finishStage, nextSkill, skillOf, soloIndex, stageOf } from '@/features/guided/progress'
import { skillById, SKILLS } from '@/features/guided/skills'
import type { Ask } from '@/features/guided/types'
import { lessonInfo } from '@/features/learn/content/library'
import { savePreference } from '@/lib/preferences'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

/** Worked by hand, in the order of the problems. */
const ANSWERS: Record<string, string[]> = {
  'half-life-left': ['10 mg', '6 MBq', '50 MBq', '30 µg', '10 g', '56 ng'],
  'half-life-age': ['11,400 years', '18 h', '32 days', '17,100 years', '60 min'],
  'decay-product': ['Rn-222', 'Pb-208', 'O-18', 'Th-228', 'Pb-210', 'Pa-234'],
  'binding-energy': ['7.07 MeV', '7.67 MeV', '5.59 MeV', '1.12 MeV', '8.78 MeV'],
  'average-mass': ['35.5 u', '10.8 u', '63.62 u', '24.32 u', '69.8 u'],
  'level-jump': ['10.2 eV', '2.55 eV', '1.89 eV', '3.4 eV', '12.75 eV'],
  'photon-energy': ['3.3 × 10⁻¹⁹ J', '6.6 × 10⁻¹⁹ J', '4 × 10⁻¹⁹ J', '2 × 10⁻¹⁵ J', '2 × 10⁻¹⁹ J'],
  photoelectric: ['0.8 eV', '2.1 eV', '1.9 eV', '0 eV: no electron leaves', '2.1 eV'],
  'unit-chain': ['10 mL', '15 mL', '7 mL', '3 mL', '8 mL'],
  'grams-to-particles': ['1.2 × 10²⁴', '3 × 10²³', '1.8 × 10²⁴', '3.6 × 10²³', '1.5 × 10²³'],
  'make-a-solution': ['58.5 g', '18 g', '4 g', '5.55 g', '4.2 g'],
  'percent-to-formula': ['C₂H₄O₂', 'C₂H₆', 'N₂O₄', 'Fe₂O₃', 'C₂H₄', 'P₂O₅'],
  'grams-to-grams': ['68 g', '66 g', '32 g', '72 g', '9.6 g', '11 g'],
  'limiting-yield': ['50%', '75%', '80%', '90.1%', '80%'],
  'oxidation-number': ['+7', '+6', '+6', '+5', '+3', '−3'],
  'coulomb-force': ['0.6 N', '0.5 N', '1.8 N', '0.9 N', '10.8 N'],
  'plate-force': ['4 × 10⁻⁴ N', '1.5 × 10⁻⁴ N', '3.2 × 10⁻¹⁵ N', '0.12 N', '1.6 × 10⁻¹² N'],
  'volts-to-speed': ['2 × 10⁵ m/s', '1 × 10⁶ m/s', '3 × 10⁵ m/s', '10 m/s', '2 m/s'],
  'current-heat': ['240 J', '72,000 J', '90 J', '86,400 J', '720 J'],
  'mixed-circuit': ['2 A', '3 A', '10 V', '0.5 A', '3 V'],
  'capacitor-energy': ['400 J', '2 J', '0.03 J', '90 J', '0.1 J'],
  'magnet-circle': ['0.04 m', '0.02 m', '0.2 m', '0.018 m', '0.01 m'],
  'battery-energy': ['−212 kJ/mol', '−88.8 kJ/mol', '−301 kJ/mol', '−151 kJ/mol', '−1,160 kJ/mol'],
  'nernst-battery': ['1.04 V', '1.16 V', '0.20 V', '1.70 V', '0.72 V'],
  electroplating: ['3.2 g', '5.2 g', '10.8 g', '2.7 g', '1.3 g'],
  'membrane-voltage': ['−60 mV', '60 mV', '−60 mV', '120 mV', '−78 mV'],
  'speed-distance': ['40 m', '75 m', '600 m', '30 m', '16 m'],
  'thrown-sideways': ['16 m', '36 m', '2 m', '100 m', '18 m'],
  'thrown-angle': ['60 m', '240 m', '34.8 m', '2.4 m', '9.6 m'],
  'pull-friction': ['3 m/s²', '2.5 m/s²', '2 m/s²', '1 m/s²', '2.5 m/s²'],
  'ramp-slide': ['4 m/s²', '5 m/s²', '2 m/s²', '5.2 m/s²', '3.26 m/s²'],
  seesaw: ['1.5 m', '1.2 m', '1.8 m', '0.8 m', '0.3 m'],
  biceps: ['450 N', '320 N', '800 N', '280 N', '145 N'],
  'stopping-force': ['5,000 N', '13,500 N', '600 N', '50 N', '8,000 N'],
  'hill-speed': ['10 m/s', '12 m/s', '8 m/s', '15 m/s', '10 m/s'],
  'climb-power': ['1,200 W', '1,000 W', '1,800 W', '625 W', '2,400 W'],
  'wave-speed': ['1.5 m/s', '1.2 m/s', '2 m/s', '1 m/s', '0.5 m/s'],
  'strong-ph': ['3', '12', '3.3', '11.3', '12'],
  'weak-ph': ['3', '4', '2.7', '3.7', '5'],
  'buffer-ph': ['5.8', '7.4', '6.9', '10.2', '2.8'],
  'molar-solubility': ['1 × 10⁻⁵ M', '2 × 10⁻⁴ M', '7 × 10⁻⁵ M', '1 × 10⁻⁴ M', '2 × 10⁻³ M'],
  'common-ion': ['1 × 10⁻⁸ M', '2 × 10⁻⁸ M', '7 × 10⁻⁸ M', '1 × 10⁻⁸ M', '1.8 × 10⁻⁹ M'],
  titration: ['0.2 M', '0.1 M', '0.6 M', '0.2 M', '0.04 M'],
  'heating-curve': ['4,560 J', '10,800 J', '3,750 J', '37,200 J', '24,300 J'],
  calorimeter: ['0.28 J/(g·°C)', '0.42 J/(g·°C)', '0.375 J/(g·°C)', '0.21 J/(g·°C)', '0.5 J/(g·°C)'],
  'reaction-heat': ['−891 kJ', '−1,412 kJ', '−92 kJ', '178 kJ', '−2,222 kJ'],
  'free-energy': ['−32 kJ/mol', '18 kJ/mol', '−0.6 kJ/mol', '−10 kJ/mol', '10 kJ/mol'],
  'rate-law': ['0.2', '3', '0.05', '0.4', '6'],
  'find-k': ['0.2', '4', '0.025', '0.25', '0.0156'],
  'depth-pressure': ['200,000 Pa', '350,000 Pa', '140,000 Pa', '168,000 Pa', '120,000 Pa'],
  'buoyancy-density': ['3,000 kg/m³', '2,700 kg/m³', '7,800 kg/m³', '8,400 kg/m³', '2,000 kg/m³'],
  'narrow-pipe': ['2 m/s', '1.8 m/s', '6 m/s', '0.2 m/s', '2.7 m/s'],
  'bernoulli-drop': ['4,000 Pa', '6,000 Pa', '12,000 Pa', '1,000 Pa', '1,500 Pa'],
  'ideal-gas': ['3 L', '8 L', '12 L', '4 L', '8 L'],
  'gas-change': ['4 L', '10 L', '6 L', '18 L', '4 L'],
  'partial-pressure': ['1 atm', '6 atm', '0.4 atm', '1 atm', '2 atm'],
  decibels: ['70 dB', '100 dB', '40 dB', '63 dB', '90 dB'],
  doppler: ['1,000 Hz', '850 Hz', '680 Hz', '1,000 Hz', '850 Hz'],
  'pipe-note': ['200 Hz', '100 Hz', '680 Hz', '3,400 Hz', '1,000 Hz'],
  'double-slit': ['0.01 m', '0.003 m', '0.024 m', '0.026 m', '0.009 m'],
  snell: ['0.4', '0.6', '0.25', '0.6', '0.5'],
  'thin-lens': ['−0.5', '−2', '0.5', '2', '−4'],
  glasses: ['3 D', '−2 D', '2 D', '−4 D', '1.5 D'],
}

describe('guided problems: content', () => {
  it('has the hand-worked answer for every problem', () => {
    expect(Object.fromEntries(SKILLS.map((s) => [s.id, s.problems.map((p) => p.answer.show)]))).toEqual(ANSWERS)
  })

  it('accepts its own answers and never one of its slips', () => {
    const bad: string[] = []
    const look = (where: string, ask: Ask) => {
      if (ask.kind === 'pick') {
        if (ask.options.length !== ask.why.length || new Set(ask.options).size !== ask.options.length || ask.options.length < 3) bad.push(`${where}: options`)
        return
      }
      const shown = ask.show.split(':')[0]
      if (!judge(ask, shown).ok) bad.push(`${where}: refuses ${shown}`)
      for (const s of ask.slips ?? []) {
        const v = judge(ask, String(s.value))
        if (v.ok || !v.say) bad.push(`${where}: slip ${s.value}`)
      }
    }
    for (const s of SKILLS) {
      look(s.id, s.first)
      s.problems.forEach((p, i) => {
        look(`${s.id} ${i}`, p.answer)
        p.steps.forEach((x, k) => x.ask && look(`${s.id} ${i} step ${k}`, x.ask))
      })
    }
    expect(bad).toEqual([])
  })

  it('has clean text, a real lesson, blanks to fill in and three or more to do alone', () => {
    expect(new Set(SKILLS.map((s) => s.id)).size).toBe(SKILLS.length)
    for (const s of SKILLS) {
      expect(lessonInfo(s.lesson)?.sub.code, s.id).toBe(s.code)
      expect(s.problems.length, s.id).toBeGreaterThanOrEqual(5)
      expect(s.problems[1].steps.slice(0, -1).some((x) => x.ask), s.id).toBe(true)
      for (const p of s.problems) expect(JSON.stringify(p, (k, v: unknown) => (k === 'value' ? undefined : v)), s.id).not.toMatch(/undefined|NaN|Infinity|\d\.\d{6,}|--/)
    }
  })
})

describe('guided problems: reading answers', () => {
  it('reads the ways people type numbers', () => {
    const cases: [string, number | null][] = [
      ['0.25', 0.25], ['.5', 0.5], ['1/8', 0.125], ['12.5%', 0.125], ['11,400', 11400], ['0,5', 0.5], ['+6', 6], ['−3', -3], ['- 3', -3],
      ['1.2e24', 1.2e24], ['1.2 x 10^24', 1.2e24], ['1.2 × 10²⁴', 1.2e24], ['1.2*10^24', 1.2e24], ['10^-3', 1e-3], ['3.3 × 10⁻¹⁹ J', 3.3e-19], ['3.3x10^-19', 3.3e-19],
      ['9.6 g', 9.6], ['20 g/mol', 20], ['10.2eV', 10.2], ['≈ 5', 5], ['', null], ['abc', null], ['5 + 5', null], ['3 4', null], ['1/0', null],
    ]
    for (const [typed, v] of cases) {
      const got = readNumber(typed)
      if (v === null) expect(got, typed).toBeNull()
      else expect(got! / v, typed).toBeCloseTo(1, 9)
    }
  })

  it('says what went wrong when it can tell', () => {
    const ask = skillById('photon-energy')!.problems[0].answer
    expect(judge(ask, '3.3e-28')).toMatchObject({ ok: false, say: expect.stringContaining('power of ten') })
    expect(judge(skillById('oxidation-number')!.problems[0].answer, '-7')).toMatchObject({ ok: false, say: expect.stringContaining('sign') })
    expect(judge(skillById('limiting-yield')!.problems[0].answer, '50%')).toEqual({ ok: true })
    expect(judge(skillById('limiting-yield')!.problems[0].answer, '50')).toEqual({ ok: true })
    const iron = skillById('percent-to-formula')!.problems[3].answer
    expect(judge(iron, 'fe2o3')).toEqual({ ok: true })
    expect(judge(iron, 'FeO2')).toMatchObject({ ok: false, say: expect.stringContaining('rounded') })
    expect(judge(ask, 'hello')).toMatchObject({ ok: false, unreadable: true })
  })
})

describe('guided problems: progress', () => {
  it('moves through the stages, needs two alone in a row, and survives saving', () => {
    const s = SKILLS[0]
    let r = finishStage(EMPTY_GUIDED, s.id, 'watched')
    expect(stageOf(skillOf(r, s.id))).toBe('fill')
    r = finishStage(r, s.id, 'filled')
    expect(stageOf(skillOf(r, s.id))).toBe('solo')
    expect(nextSkill(r, SKILLS)).toBe(s)
    for (const alone of [true, false, true]) r = finishSolo(r, s.id, soloIndex(s, skillOf(r, s.id).n), alone)
    expect(canDo(skillOf(r, s.id))).toBe(false)
    r = finishSolo(r, s.id, soloIndex(s, 3), true)
    expect(canDo(skillOf(r, s.id))).toBe(true)
    expect(nextSkill(r, SKILLS)).toBe(SKILLS[1])
    expect(cleanGuided(JSON.parse(JSON.stringify(r)))).toEqual(r)
    expect(cleanGuided({ skills: { x: { solo: 5, n: 'a', log: [] } } }).skills.x).toEqual({ solo: '', n: 0, log: {} })
  })

  it('goes round all solo problems and logs a repeat only after a week', () => {
    const s = SKILLS[0]
    const n = s.problems.length - 2
    expect(new Set(Array.from({ length: n }, (_, i) => soloIndex(s, i))).size).toBe(n)
    expect(soloIndex(s, n)).toBe(2)
    const r = finishSolo(EMPTY_GUIDED, s.id, 2, true, new Date('2026-12-01'))
    expect(countsForLog(r, s.id, 2, new Date('2026-12-03'))).toBe(false)
    expect(countsForLog(r, s.id, 2, new Date('2026-12-09'))).toBe(true)
    expect(countsForLog(r, s.id, 3, new Date('2026-12-03'))).toBe(true)
  })
})

function open(repo: LocalRepository, path: string) {
  return render(
    <ThemeProvider><AuthProvider><DataProvider repository={repo}><MemoryRouter initialEntries={[path]}><AppRoutes /></MemoryRouter></DataProvider></AuthProvider></ThemeProvider>,
  )
}
const click = async (name: string | RegExp) => fireEvent.click(await screen.findByRole('button', { name }, { timeout: 5000 }))
const type = (v: string) => fireEvent.change(screen.getByRole('textbox', { name: /\?/ }), { target: { value: v } })

describe('guided problems: pages', () => {
  it('goes from watching to filling in to solving alone, and tells the Brain Model', async () => {
    const repo = new LocalRepository()
    open(repo, '/problems/half-life-left')
    await click('Show the first move')
    for (const name of [/Show step 1/, /Show step 2/, /Show step 3/]) await click(name)
    await click(/Your turn/)
    // Fill in: a wrong first move explains itself.
    await click(/Divide the start amount by the time/)
    expect(screen.getByText(/Decay isn’t a fixed amount/)).toBeInTheDocument()
    await click(/Divide the time by the half-life/)
    type('3')
    await click('Check')
    expect(screen.getByText(/Not yet\./)).toBeInTheDocument()
    type('4')
    await click('Check')
    type('1/16')
    await click('Check')
    type('6 MBq')
    await click('Check')
    await click(/Now one on your own/)
    type('50')
    await click(/💪 Sure/)
    expect(await screen.findByText(/Solved on your own/)).toBeInTheDocument()
    await waitFor(async () => {
      const [a] = await repo.listAttempts()
      expect(a).toMatchObject({ is_correct: true, confidence: 'certain', source: 'Guided problems', question_ref: 'guided:half-life-left:2', category_code: '4E', question_type: 'calculation' })
      expect(cleanGuided((await repo.getProfile())?.preferences?.guided).skills['half-life-left']).toMatchObject({ solo: '1', n: 1 })
    })
    expect(observations(await loadBrainInput(repo)).filter((o) => o.dim === 'application')).toMatchObject([{ hit: true }])
  }, 30000)

  it('counts a hinted or wrong first try as not alone yet, and then moves to a fresh problem', async () => {
    const repo = new LocalRepository()
    await savePreference(repo, 'guided', finishStage(finishStage(EMPTY_GUIDED, 'half-life-left', 'watched'), 'half-life-left', 'filled'))
    open(repo, '/problems/half-life-left')
    await click(/how do I start/)
    type('350')
    await click(/Guessing/)
    expect(screen.getByText(/That is what decayed/)).toBeInTheDocument()
    type('50')
    await click('Check again')
    expect(await screen.findByText(/You got there/)).toBeInTheDocument()
    await click('Another one like this')
    expect(await screen.findByText(/Phosphorus-32/)).toBeInTheDocument()
    await waitFor(async () => expect((await repo.listAttempts()).map((a) => a.is_correct)).toEqual([false]))
  }, 30000)

  it('saves nothing while just looking around', async () => {
    const repo = new LocalRepository()
    await savePreference(repo, 'learn', { v: 1, lessons: {}, answers: {}, skipped: {}, look: true })
    open(repo, '/problems/half-life-left')
    await click(/On your own/)
    type('50')
    await click(/💪 Sure/)
    await click('Another one like this')
    expect(await screen.findByText(/Phosphorus-32/)).toBeInTheDocument()
    expect(await repo.listAttempts()).toEqual([])
    expect((await repo.getProfile())?.preferences?.guided).toBeUndefined()
  }, 30000)

  it('is on the menu page, and on the subtopics that have problems', async () => {
    open(new LocalRepository(), '/problems')
    expect(await screen.findByRole('link', { name: /Start here/ }, { timeout: 5000 })).toHaveAttribute('href', `/problems/${SKILLS[0].id}`)
    expect(screen.queryByText('Balance a seesaw')).toBeNull()
    await click(/^4A/)
    expect(screen.getByText('Balance a seesaw')).toBeInTheDocument()
    cleanup()
    open(new LocalRepository(), '/learn/4E.5')
    const box = (await screen.findByRole('heading', { name: 'Work a problem' }, { timeout: 5000 })).closest('section')!
    expect(within(box).getAllByRole('link')).toHaveLength(SKILLS.filter((s) => s.code === '4E.5').length)
  }, 30000)
})
