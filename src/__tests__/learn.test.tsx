import { cleanup, fireEvent, render, screen, waitFor } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { beforeEach, describe, expect, it } from 'vitest'
import { AppRoutes } from '@/App'
import { AuthProvider } from '@/auth/AuthProvider'
import { DataProvider } from '@/data/DataProvider'
import { LocalRepository } from '@/data/localRepository'
import { observations } from '@/features/brain/brain'
import { entryByCode, MAP_ENTRIES } from '@/features/content-map/contentMap'
import { COURSE, SUBTOPICS } from '@/features/learn/content'
import * as electrons from '@/features/learn/content/electrons/models'
import * as groups from '@/features/learn/content/groups/models'
import * as amino from '@/features/learn/content/aminoacids/models'
import * as fold from '@/features/learn/content/protein3d/models'
import * as binding from '@/features/learn/content/binding/models'
import * as lipid from '@/features/learn/content/lipids/models'
import * as sugar from '@/features/learn/content/sugars/models'
import * as carbonyl from '@/features/learn/content/carbonyls/models'
import * as alcohol from '@/features/learn/content/alcohols/models'
import * as acid from '@/features/learn/content/acids/models'
import * as derivative from '@/features/learn/content/derivatives/models'
import * as phenol from '@/features/learn/content/phenols/models'
import * as hetero from '@/features/learn/content/heterocycles/models'
import * as amino1a from '@/features/learn/content/amino1a/models'
import * as structure1a from '@/features/learn/content/structure1a/models'
import * as function1a from '@/features/learn/content/function1a/models'
import * as enzyme from '@/features/learn/content/enzymes/models'
import * as kinetic from '@/features/learn/content/kinetics/models'
import * as statics from '@/features/learn/content/electrostatics/models'
import * as circuit from '@/features/learn/content/circuits/models'
import * as magnet from '@/features/learn/content/magnetism/models'
import * as electro from '@/features/learn/content/electrochem/models'
import * as nerve from '@/features/learn/content/nerve/models'
import * as membrane from '@/features/learn/content/membrane/models'
import * as cell from '@/features/learn/content/organelles/models'
import { MOTORS, travelDays } from '@/features/learn/content/cytoskeleton/models'
import { LAYERS, placeOf, SHAPES } from '@/features/learn/content/tissues/models'
import * as motion from '@/features/learn/content/motion/models'
import * as force from '@/features/learn/content/force/models'
import * as balance from '@/features/learn/content/equilibrium/models'
import * as labor from '@/features/learn/content/work/models'
import * as energy from '@/features/learn/content/energy/models'
import * as waves from '@/features/learn/content/waves/models'
import * as nervous from '@/features/learn/content/nervous/models'
import * as neuron from '@/features/learn/content/neuron/models'
import * as ionBattery from '@/features/learn/content/ionbattery/models'
import * as signals from '@/features/learn/content/signals/models'
import * as steroids from '@/features/learn/content/steroids/models'
import * as glands from '@/features/learn/content/glands/models'
import * as hormones from '@/features/learn/content/hormones/models'
import * as acidbase from '@/features/learn/content/acidbase/models'
import * as ions from '@/features/learn/content/ions/models'
import * as solu from '@/features/learn/content/solubility/models'
import * as titr from '@/features/learn/content/titration/models'
import * as bio from '@/features/learn/content/biobehavior/models'
import * as pers from '@/features/learn/content/personality/models'
import * as dis from '@/features/learn/content/disorders/models'
import * as mot from '@/features/learn/content/motivation/models'
import * as att from '@/features/learn/content/attitudes/models'
import * as dna from '@/features/learn/content/dna/models'
import * as repl from '@/features/learn/content/replication/models'
import * as rep from '@/features/learn/content/repair/models'
import * as gcode from '@/features/learn/content/code/models'
import * as trx from '@/features/learn/content/transcription/models'
import * as trl from '@/features/learn/content/translation/models'
import * as chrom from '@/features/learn/content/chromosomes/models'
import * as oper from '@/features/learn/content/operons/models'
import * as euk from '@/features/learn/content/eukcontrol/models'
import * as bt from '@/features/learn/content/biotech/models'
import * as flu from '@/features/learn/content/fluids/models'
import * as cir from '@/features/learn/content/circulation/models'
import * as gas from '@/features/learn/content/gases/models'
import * as pres from '@/features/learn/content/presence/models'
import * as gt from '@/features/learn/content/groupthink/models'
import * as nrm from '@/features/learn/content/norms/models'
import * as soc from '@/features/learn/content/socialization/models'
import * as proof from '@/features/learn/content/dnaproof/models'
import * as men from '@/features/learn/content/mendel/models'
import * as mei from '@/features/learn/content/meiosis/models'
import * as gmap from '@/features/learn/content/genemaps/models'
import * as evo from '@/features/learn/content/evolution/models'
import * as erev from '@/features/learn/content/enzymereview/models'
import * as bioe from '@/features/learn/content/bioenergetics/models'
import * as therm from '@/features/learn/content/thermo/models'
import * as rates from '@/features/learn/content/rates/models'
import * as sens from '@/features/learn/content/senses/models'
import * as vis from '@/features/learn/content/vision/models'
import * as hear from '@/features/learn/content/hearing/models'
import * as othr from '@/features/learn/content/othersenses/models'
import * as perc from '@/features/learn/content/perception/models'
import * as fub from '@/features/learn/content/fuelbasics/models'
import * as suf from '@/features/learn/content/sugarfuel/models'
import * as gly from '@/features/learn/content/glycolysis/models'
import * as met from '@/features/learn/content/metcontrol/models'
import * as cit from '@/features/learn/content/citric/models'
import * as fat from '@/features/learn/content/fatfuel/models'
import * as res from '@/features/learn/content/respchain/models'
import * as fus from '@/features/learn/content/fuelswitch/models'
import * as snd from '@/features/learn/content/sound/models'
import * as lig from '@/features/learn/content/light/models'
import * as ray from '@/features/learn/content/rays/models'
import * as spe from '@/features/learn/content/spectra/models'
import * as slf from '@/features/learn/content/selfconcept/models'
import * as idn from '@/features/learn/content/identity/models'
import * as cth from '@/features/learn/content/celltheory/models'
import * as pro from '@/features/learn/content/prokaryotes/models'
import * as gro from '@/features/learn/content/growth/models'
import * as bge from '@/features/learn/content/bacgenes/models'
import * as vir from '@/features/learn/content/virus/models'
import * as vcy from '@/features/learn/content/viruscycle/models'
import * as sep from '@/features/learn/content/separate/models'
import * as thy from '@/features/learn/content/theories/models'
import * as ins from '@/features/learn/content/institutions/models'
import * as cul from '@/features/learn/content/culture/models'
import * as mit from '@/features/learn/content/mitosis/models'
import * as onc from '@/features/learn/content/oncogenes/models'
import * as gam from '@/features/learn/content/gametes/models'
import * as emb from '@/features/learn/content/embryo/models'
import * as dev from '@/features/learn/content/development/models'
import * as foc from '@/features/learn/content/attention/models'
import * as thk from '@/features/learn/content/thinking/models'
import * as slp from '@/features/learn/content/sleep/models'
import * as mem from '@/features/learn/content/remember/models'
import * as lan from '@/features/learn/content/language/models'
import * as brt from '@/features/learn/content/breathing/models'
import * as hrt from '@/features/learn/content/heart/models'
import * as lym from '@/features/learn/content/lymph/models'
import * as imm from '@/features/learn/content/immune/models'
import * as dig from '@/features/learn/content/digestion/models'
import * as kid from '@/features/learn/content/kidney/models'
import * as rpr from '@/features/learn/content/repro/models'
import * as mus from '@/features/learn/content/muscle/models'
import * as sar from '@/features/learn/content/sarcomere/models'
import * as bon from '@/features/learn/content/bone/models'
import * as ski from '@/features/learn/content/skin/models'
import * as atr from '@/features/learn/content/attribution/models'
import * as prj from '@/features/learn/content/prejudice/models'
import * as ste from '@/features/learn/content/stereotypes/models'
import * as emo from '@/features/learn/content/emotion/models'
import * as str from '@/features/learn/content/stress/models'
import * as hab from '@/features/learn/content/habituation/models'
import * as con from '@/features/learn/content/conditioning/models'
import * as mdl from '@/features/learn/content/modeling/models'
import * as prs from '@/features/learn/content/persuasion/models'
import * as sty from '@/features/learn/content/society/models'
import * as stg from '@/features/learn/content/stage/models'
import * as beh from '@/features/learn/content/social/models'
import * as dsc from '@/features/learn/content/discrimination/models'
import * as ppl from '@/features/learn/content/people/models'
import * as shf from '@/features/learn/content/shifts/models'
import * as plc from '@/features/learn/content/places/models'
import * as lad from '@/features/learn/content/ladder/models'
import * as hgp from '@/features/learn/content/healthgap/models'
import * as cgp from '@/features/learn/content/caregap/models'
import { SortLab } from '@/features/learn/SortLab'
import { nernstIon, osmoticPressure } from '@/features/lab/bio/models'
import { cellG, nernst } from '@/features/lab/genchem/models'
import { peptideCharge } from '@/features/learn/content/aminoacids/models'
import * as covalent from '@/features/learn/content/covalent/models'
import * as forces from '@/features/learn/content/forces/models'
import * as nucleic from '@/features/learn/content/nucleotides/models'
import * as stoich from '@/features/learn/content/stoichiometry/models'
import * as trends from '@/features/learn/content/trends/models'
import { averageMass, decay, decayConstant, effectiveHalfLife, helium4, relativeRadius, remaining } from '@/features/learn/content/nucleus/models'
import { answerQuestion, cleanLearn, countsForLog, EMPTY_LEARN, finishLesson, levelState, nextStep, pointsToUntick, resetRecord, setLook, skipSubtopic, skipTest, subtopicState, xpOf } from '@/features/learn/progress'
import { learnSource } from '@/features/learn/source'
import type { Question } from '@/features/learn/types'
import { WORLDS } from '@/features/learn/worlds'
import { ThemeProvider } from '@/theme/ThemeProvider'

beforeEach(() => localStorage.clear())

const open = (path: string) =>
  render(
    <ThemeProvider>
      <AuthProvider>
        <DataProvider>
          <MemoryRouter initialEntries={[path]}>
            <AppRoutes />
          </MemoryRouter>
        </DataProvider>
      </AuthProvider>
    </ThemeProvider>,
  )

const sub = SUBTOPICS[0]

describe('learn: content is complete and well formed', () => {
  it('covers every AAMC subtopic on the path once, starting with 4E', () => {
    expect(COURSE).toHaveLength(MAP_ENTRIES.length)
    expect(new Set(COURSE.map((e) => e.code)).size).toBe(COURSE.length)
    expect(COURSE[0].code).toBe('4E.1')
    expect(COURSE.map((e) => e.category)).toContain('10A')
    expect(WORLDS.map((w) => w.concept)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
  })

  it.each(SUBTOPICS.map((s) => [s.code, s] as const))('%s teaches every outline point and has sound questions', (code, s) => {
    const entry = entryByCode(code)!
    const covered = new Set(s.lessons.flatMap((l) => l.covers))
    expect([...covered].sort((a, b) => a - b)).toEqual(entry.items.map((_, i) => i))
    const checks = s.lessons.flatMap((l) => l.slides.flatMap((x) => (x.kind === 'check' ? [x.question] : [])))
    const all: Question[] = [...checks, ...s.questions]
    expect(new Set(all.map((q) => q.id)).size).toBe(all.length)
    for (const q of all) {
      expect(q.options, q.id).toHaveLength(4)
      expect(new Set(q.options).size, q.id).toBe(4)
      expect(q.why, q.id).toHaveLength(4)
      expect(q.answer).toBeGreaterThanOrEqual(0)
      expect(q.answer).toBeLessThan(4)
    }
    for (const l of [1, 2, 3, 4]) expect(s.questions.filter((q) => q.level === l).length).toBeGreaterThanOrEqual(4)
    for (const q of s.questions) {
      expect(s.lessons.some((l) => l.id === q.lesson), q.id).toBe(true)
      if (q.passage) expect(s.passages.some((p) => p.id === q.passage), q.id).toBe(true)
    }
    for (const c of s.connections) expect(entryByCode(c.code), c.code).toBeTruthy()
    const ids = s.mindMap.map((n) => n.id)
    for (const n of s.mindMap.slice(1)) expect(ids).toContain(n.parent)
    for (const l of s.lessons) for (const x of l.slides) if (x.kind === 'bubbles') for (const r of x.rounds) expect(r.hits.filter((h) => r.misses.includes(h))).toEqual([])
  })
})

describe('learn: the numbers in 4E.1', () => {
  it('match the nuclear equations', () => {
    expect(helium4().defect).toBeCloseTo(0.03038, 4)
    expect(helium4().energy).toBeCloseTo(28.3, 1)
    expect(helium4().perNucleon).toBeCloseTo(7.07, 1)
    expect(averageMass([[34.97, 75.8], [36.97, 24.2]])).toBeCloseTo(35.45, 1)
    expect(averageMass([[10, 20], [11, 80]])).toBeCloseTo(10.8)
    expect(decay({ z: 84, a: 210 }, 'alpha')).toEqual({ z: 82, a: 206 })
    expect(decay({ z: 53, a: 131 }, 'beta-minus')).toEqual({ z: 54, a: 131 })
    expect(decay({ z: 9, a: 18 }, 'beta-plus')).toEqual({ z: 8, a: 18 })
    expect(decay({ z: 7, a: 13 }, 'beta-plus')).toEqual({ z: 6, a: 13 })
    expect(decay(decay(decay({ z: 92, a: 238 }, 'alpha'), 'beta-minus'), 'beta-minus')).toEqual({ z: 92, a: 234 })
    expect(80 * remaining(24, 8)).toBeCloseTo(10)
    expect(400 * remaining(330, 110)).toBeCloseTo(50)
    expect(remaining(3.9, 1.3)).toBeCloseTo(1 / 8)
    expect(Math.LN2 / 0.1).toBeCloseTo(7, 0)
    expect(decayConstant(20)).toBeGreaterThan(decayConstant(110))
    expect(effectiveHalfLife(110, 110)).toBeCloseTo(55)
    expect(relativeRadius(50) / relativeRadius(100)).toBeCloseTo(1 / Math.SQRT2)
  })
})

describe('learn: the numbers in 4E.2', () => {
  const { bandOf, BALMER, boxes, configuration, jump, levelEnergy, maxInShell, photoelectron, photonEnergy, shorthand, speedSpread, thresholdWavelength, unpaired, wavelength, written, zeff } = electrons
  it('match the Bohr model and the photoelectric equation', () => {
    expect(levelEnergy(2)).toBeCloseTo(-3.4)
    expect(levelEnergy(3)).toBeCloseTo(-1.51, 2)
    expect(jump(1, 3)).toBeCloseTo(12.1, 1)
    expect(jump(1, 2)).toBeCloseTo(10.2, 1)
    expect(jump(2, 3)).toBeCloseTo(1.9, 1)
    expect(jump(3, 6)).toBeCloseTo(1.1, 1)
    expect(BALMER.map((b) => Math.round(b.nm / 2) * 2)).toEqual([656, 486, 434, 410])
    expect(wavelength(jump(2, 1))).toBeCloseTo(121.6, 0)
    expect([wavelength(jump(4, 1)), wavelength(jump(6, 3))].map(bandOf)).toEqual(['ultraviolet', 'infrared'])
    expect(photonEnergy(620)).toBeCloseTo(2)
    expect(photonEnergy(486)).toBeGreaterThan(2.3)
    expect(photonEnergy(656)).toBeLessThan(2.3)
    expect(photoelectron(5, 3.2)).toBeCloseTo(1.8)
    expect(photoelectron(8, 4 - 1.5)).toBeCloseTo(5.5)
    expect(photoelectron(3, 4.3)).toBeNull()
    expect(thresholdWavelength(4.3)).toBeCloseTo(288, 0)
    expect(speedSpread(0.1) / 1000).toBeCloseTo(579, 0)
    expect(maxInShell(3)).toBe(18)
    expect([11, 12, 16, 17].map((z) => zeff(z, 10))).toEqual([1, 2, 6, 7])
  })

  it('fill orbitals by the rules, with chromium, copper and ions', () => {
    expect(written(configuration(8))).toBe('1s² 2s² 2p⁴')
    expect(shorthand(26)).toBe('[Ar] 3d⁶ 4s²')
    expect(shorthand(26, 2)).toBe('[Ar] 3d⁶')
    expect(shorthand(26, 3)).toBe('[Ar] 3d⁵')
    expect(shorthand(24)).toBe('[Ar] 3d⁵ 4s¹')
    expect(shorthand(29)).toBe('[Ar] 3d¹⁰ 4s¹')
    expect(written(configuration(20, 2))).toBe('1s² 2s² 2p⁶ 3s² 3p⁶')
    expect(written(configuration(17, -1))).toBe(written(configuration(18)))
    for (let z = 1; z <= 36; z++) expect(configuration(z).reduce((s, x) => s + x.e, 0)).toBe(z)
    expect(boxes(1, 4)).toEqual([2, 1, 1])
    expect([8, 7, 26, 11, 6].every((z) => unpaired(configuration(z)) > 0)).toBe(true)
    expect([10, 12, 30, 2].every((z) => unpaired(configuration(z)) === 0)).toBe(true)
    expect([configuration(8), configuration(30, 2), configuration(25, 2), configuration(26, 2)].map(unpaired)).toEqual([2, 0, 5, 4])
  })
})

describe('learn: the table in 4E.3', () => {
  const { blockOf, displaces, GIVERS, HALOGENS, isRepresentative, kindOf, placeOf, stateAt, symbol, usualCharge, valence } = groups
  it('places and classifies elements', () => {
    expect([1, 2, 8, 17, 19, 26, 35, 54, 56, 80, 82].map(symbol)).toEqual(['H', 'He', 'O', 'Cl', 'K', 'Fe', 'Br', 'Xe', 'Ba', 'Hg', 'Pb'])
    expect(placeOf(15)).toEqual({ period: 3, group: 15 })
    expect(placeOf(80)).toEqual({ period: 6, group: 12 })
    expect(placeOf(86)).toEqual({ period: 6, group: 18 })
    expect(placeOf(60)).toBeNull()
    const seats = Array.from({ length: 86 }, (_, i) => placeOf(i + 1)).filter(Boolean).map((p) => `${p!.period}-${p!.group}`)
    expect(new Set(seats).size).toBe(seats.length)
    expect([1, 11, 20, 26, 13, 14, 16, 17, 18].map(kindOf)).toEqual(['nonmetal', 'alkali', 'alkaline', 'transition', 'metal', 'metalloid', 'nonmetal', 'halogen', 'noble'])
    expect([2, 11, 26, 17].map(blockOf)).toEqual(['s', 's', 'd', 'p'])
    expect([2, 11, 12, 16, 17, 26].map(valence)).toEqual([2, 1, 2, 6, 7, null])
    expect([11, 20, 13, 16, 35, 18].map(usualCharge)).toEqual([1, 2, 3, -2, -1, 0])
    expect(isRepresentative(12)).toBe(false)
  })
  it('halogen states, displacement and ionization jumps hold', () => {
    expect(HALOGENS.map((h) => stateAt(h, 25))).toEqual(['gas', 'gas', 'liquid', 'solid'])
    expect([displaces(17, 35), displaces(35, 17), displaces(53, 35)]).toEqual([true, false, false])
    for (const g of GIVERS) expect(g.ie[1] / g.ie[0] > 5).toBe(placeOf(g.z)!.group === 1)
  })
})

describe('learn: the trends in 4E.4', () => {
  const { beforeJump, bondOf, ELEMENTS, find, LADDERS, TEN } = trends
  it('hold in the data the lessons use', () => {
    for (const col of [1, 2]) {
      const g = ELEMENTS.filter((x) => x.col === col && x.row > 1)
      for (let i = 1; i < g.length; i++) expect(g[i].radius > g[i - 1].radius && g[i].ie < g[i - 1].ie).toBe(true)
    }
    expect(['Cl', 'Mg', 'Na', 'K'].map((s) => find(s).radius)).toEqual([102, 141, 166, 203])
    expect(find('B').ie).toBeLessThan(find('Be').ie)
    expect(find('O').ie).toBeLessThan(find('N').ie)
    expect(ELEMENTS.reduce((a, b) => (b.ea > a.ea ? b : a)).symbol).toBe('Cl')
    expect(ELEMENTS.reduce((a, b) => ((b.en ?? 0) > (a.en ?? 0) ? b : a)).symbol).toBe('F')
    expect(Object.values(LADDERS).map(beforeJump)).toEqual([1, 2, 3, 4])
    for (const l of Object.values(LADDERS)) expect([...l].sort((a, b) => a - b)).toEqual(l)
    for (let i = 1; i < TEN.length; i++) expect(TEN[i].pm).toBeLessThan(TEN[i - 1].pm)
    const pair = (a: string, b: string) => bondOf(find(a).en!, find(b).en!, ['Na', 'K'].includes(a))
    expect([pair('C', 'H'), pair('O', 'H'), pair('C', 'O'), pair('Na', 'Cl'), pair('K', 'F'), pair('H', 'F')]).toEqual(['nonpolar covalent', 'polar covalent', 'polar covalent', 'ionic', 'ionic', 'polar covalent'])
  })
})

describe('learn: the numbers in 4E.5', () => {
  const { ammonia, atomsOf, empirical, isBalanced, isSimplest, MASS, molarMass, OXIDATION, percentMass, percentYield, REACTIONS } = stoich
  it('formulas, masses and percentages', () => {
    expect(atomsOf('Ca(OH)2')).toEqual({ Ca: 1, O: 2, H: 2 })
    expect(['H2O', 'CO2', 'NaCl', 'O2', 'C6H12O6', 'C7H6O3', 'C4H6O3', 'C9H8O4', 'Fe2O3', 'C4H8'].map((f) => Math.round(molarMass(f) * 2) / 2)).toEqual([18, 44, 58.5, 32, 180, 138, 102, 180, 159.5, 56])
    expect(percentMass('CaCO3')[0].percent).toBeCloseTo(40, 0)
    expect(percentMass('NH3')[0].percent).toBeCloseTo(82, 0)
    expect(empirical({ C: 40, H: 6.7, O: 53.3 })).toEqual({ C: 1, H: 2, O: 1 })
    expect(empirical({ Fe: 70, O: 30 })).toEqual({ Fe: 2, O: 3 })
    // Combustion: 3.0 g gives 4.4 g of CO2 and 1.8 g of water.
    const C = (4.4 / molarMass('CO2')) * MASS.C
    const H = (1.8 / molarMass('H2O')) * 2 * MASS.H
    expect(empirical({ C, H, O: 3 - C - H })).toEqual({ C: 1, H: 2, O: 1 })
  })
  it('equations, limits, yields and oxidation numbers', () => {
    for (const r of REACTIONS) {
      expect(isBalanced(r, r.answer) && isSimplest(r.answer), r.id).toBe(true)
      expect(isBalanced(r, r.answer.map(() => 1)), r.id).toBe(false)
    }
    expect(isBalanced({ id: 'x', name: '', left: ['C3H8', 'O2'], right: ['CO2', 'H2O'], answer: [] }, [1, 5, 3, 4])).toBe(true)
    expect(ammonia(2, 3)).toEqual({ made: 2, leftN2: 1, leftH2: 0, limiting: 'H₂' })
    expect(ammonia(3, 9).limiting).toBeNull()
    const theory = (2 / molarMass('C7H6O3')) * molarMass('C9H8O4')
    expect((3 * 1.08) / molarMass('C4H6O3')).toBeGreaterThan(2 / molarMass('C7H6O3'))
    expect(theory).toBeCloseTo(2.61, 2)
    expect(percentYield(2.09, theory)).toBeCloseTo(80, 0)
    expect((2 / 3) * MASS.Fe).toBeCloseTo(37.2, 1)
    expect((0.5 - 1 / 3) * 160).toBeCloseTo(26.7, 1)
    for (const c of OXIDATION) expect(Object.entries(atomsOf(c.formula)).reduce((t, [el, n]) => t + n * c.numbers[el], 0), c.id).toBe(c.charge)
  })
})

describe('learn: the bonds in 5B.1', () => {
  const { around, BONDS, butane, ezOf, formalCharge, LEWIS, observed, POLAR, RESONANCE, sigmaPi } = covalent
  it('every drawing has the right charge, octets and electron count', () => {
    const forms = RESONANCE.flatMap((r) => r.forms)
    for (const m of [...LEWIS, ...forms]) {
      expect(m.atoms.reduce((s, _, i) => s + formalCharge(m, i), 0), m.id).toBe(m.charge)
      m.atoms.forEach((a, i) => expect(around(m, i), `${m.id} ${a.el}`).toBe(a.el === 'H' ? 2 : a.el === 'B' ? 6 : 8))
    }
    for (const r of RESONANCE) for (const f of r.forms) expect(f.atoms.map((a) => a.el)).toEqual(r.forms[0].atoms.map((a) => a.el))
    const cyanate = RESONANCE.find((r) => r.id === 'cyanate')!.forms
    expect(cyanate.map((f) => [formalCharge(f, 0), formalCharge(f, 2)])).toEqual([[0, -1], [-1, 0], [-2, 1]])
  })
  it('polarity, bond numbers, energies, E/Z and rotation', () => {
    for (const m of POLAR) expect(m.net === null, m.id).toBe(m.debye === 0)
    for (const b of Object.values(BONDS)) for (let i = 1; i < 3; i++) { expect(b[i].pm).toBeLessThan(b[i - 1].pm); expect(b[i].kj).toBeGreaterThan(b[i - 1].kj) }
    expect(sigmaPi([1, 1, 1, 1, 1, 3])).toEqual({ sigma: 6, pi: 2 })
    expect([180, 60, 120, 0].map((d) => Math.round(butane(d) * 10) / 10)).toEqual([0, 3.8, 16, 19])
    expect(ezOf('CH₃', 'H', 'CH₃', 'H')).toBe('Z')
    expect(ezOf('Br', 'Cl', 'H', 'CH₃')).toBe('E')
    expect(ezOf('CH₃', 'H', 'H', 'H')).toBeNull()
    expect(observed(55, 0.1, 1)).toBeCloseTo(5.5)
    expect(observed(55, 0.1, 1, 0.7)).toBeCloseTo(2.2)
    expect(observed(30, 0.2, 2)).toBeCloseTo(12)
  })
})

describe('learn: the forces in 5B.2', () => {
  const { CHAINS, HALOGENS, HYDRIDES, PENTANES, pick, stateAt, strongest, waterWithout } = forces
  it('strongest contact, states and trends', () => {
    const f = (a: string, b: string) => strongest(pick(a), pick(b))
    expect([f('water', 'water'), f('acetone', 'acetone'), f('acetone', 'water'), f('sodium', 'water'), f('hexane', 'iodine'), f('hexane', 'water')]).toEqual(['hydrogen bond', 'dipole–dipole', 'hydrogen bond', 'ion–dipole', 'London', 'dipole–induced dipole'])
    expect(HALOGENS.map((h) => stateAt(h))).toEqual(['gas', 'gas', 'liquid', 'solid'])
    for (let i = 1; i < 3; i++) expect(PENTANES[i].boil).toBeLessThan(PENTANES[i - 1].boil)
    // Only hydrogen bonding breaks the climb down a group.
    expect(HYDRIDES.map((h) => h.boil[0] > h.boil[1])).toEqual([false, true, true])
    expect(waterWithout()).toBeLessThan(-70)
    const gain = CHAINS.alcohol.map((t, i) => t - CHAINS.alkane[i])
    for (let i = 1; i < 6; i++) expect(gain[i]).toBeLessThan(gain[i - 1])
  })
})

describe('learn: the nucleic acids in 5D.1', () => {
  const { chargaff, gcPercent, genomeType, hydrogenBonds, meltingPoint, nameOf, reverseComplement, VIRUSES } = nucleic
  it('names, partners, composition and melting', () => {
    expect(nameOf('A', false, 3)).toEqual({ name: 'adenosine triphosphate', short: 'ATP', kind: 'nucleotide' })
    expect(nameOf('G', true, 1).short).toBe('dGMP')
    expect(nameOf('T', true, 3)).toMatchObject({ name: 'thymidine triphosphate', short: 'dTTP' })
    expect(nameOf('U', false, 0)).toEqual({ name: 'uridine', short: 'U', kind: 'nucleoside' })
    expect(['ATTGCC', 'GACT', 'AAAG', 'GGCA', 'ATCG', 'TTGC'].map(reverseComplement)).toEqual(['GGCAAT', 'AGTC', 'CTTT', 'TGCC', 'CGAT', 'GCAA'])
    expect(hydrogenBonds('GATTACA')).toBe(16)
    expect(gcPercent('ATGC')).toBe(50)
    expect(chargaff(28)).toEqual({ A: 28, T: 28, G: 22, C: 22 })
    expect(meltingPoint(60, 0.1, 500) - meltingPoint(40, 0.1, 500)).toBeCloseTo(8.2)
    expect(meltingPoint(50, 0.5, 500)).toBeGreaterThan(meltingPoint(50, 0.05, 500))
    expect(VIRUSES.map((v) => genomeType(v.c))).toEqual(['double-stranded DNA', 'single-stranded RNA', 'double-stranded RNA'])
    for (const v of VIRUSES) expect(Object.values(v.c).reduce((a, b) => a + b, 0)).toBe(100)
  })
})

describe('learn: the amino acids in 5D.2', () => {
  const { average, peptideCharge, peptidePI, pieces, RESIDUES, SIDE_PKA, TOXIN, trypsin } = amino
  it('families, charges, pI and the toxin', () => {
    expect(RESIDUES).toHaveLength(20)
    expect(new Set(RESIDUES.map((r) => r.code)).size).toBe(20)
    expect(average(2.2, SIDE_PKA.E)).toBeCloseTo(3.25)
    expect(average(9.6, SIDE_PKA.K)).toBeCloseTo(10.05)
    expect(average(9.6, SIDE_PKA.H)).toBeCloseTo(7.8)
    expect(1 / (1 + 10 ** 1.4)).toBeCloseTo(0.04, 2)
    expect(Math.round(peptideCharge('KDGR', 7))).toBe(1)
    expect(peptidePI('KRKR')).toBeGreaterThan(10)
    expect(trypsin(TOXIN)).toEqual(['GCK', 'AEFR', 'CDL'])
    expect([pieces(TOXIN, false, false), pieces(TOXIN, false, true), pieces(TOXIN, true, false), pieces(TOXIN, true, true)]).toEqual([1, 1, 2, 3])
    expect(pieces('GSKAEFRCDL', true, false)).toBe(3)
    expect(Math.round(peptideCharge(TOXIN, 7, true)) + 0).toBe(0)
    expect(Math.round(peptideCharge(TOXIN.replace('E', 'Q'), 7, true))).toBe(1)
  })
})

describe('learn: folding in 5D.3', () => {
  const { bands, COMPLEXES, gibbs, relativeSurface } = fold
  it('surface, free energy and gel bands', () => {
    expect([8, 4, 2, 1].map((n) => Math.round(relativeSurface(n) * 100))).toEqual([100, 79, 63, 50])
    expect(gibbs(-300, -0.9, 300)).toBeCloseTo(-30)
    const [hb, igg, x] = COMPLEXES
    expect([bands(hb, 'native'), bands(hb, 'sds'), bands(hb, 'reduced')]).toEqual([[62], [16, 15], [16, 15]])
    expect([bands(igg, 'native'), bands(igg, 'sds'), bands(igg, 'reduced')]).toEqual([[150], [150], [50, 25]])
    expect([bands(x, 'native'), bands(x, 'sds'), bands(x, 'reduced')]).toEqual([[200], [120, 40], [60, 40]])
  })
})

describe('learn: binding and motors in 5D.4', () => {
  const { atpFor, bound, seconds, span, timeText } = binding
  it('filled sites, teamwork and kinesin trips', () => {
    expect([1, 3, 9, 99].map((x) => bound(x, 1))).toEqual([0.5, 0.75, 0.9, 0.99])
    expect(bound(12, 4)).toBe(0.75)
    expect(bound(180, 20)).toBe(0.9)
    expect([bound(0.9, 1), bound(1.8, 1), bound(46, 4)].map((f) => Math.round(f * 100))).toEqual([47, 64, 92])
    expect(Math.round(bound(20, 2) * 100)).toBe(91)
    expect([100, 40, 20].map((p) => Math.round(bound(p, 27, 2.7) * 100))).toEqual([97, 74, 31])
    expect(span(1)).toBeCloseTo(81)
    expect(span(2.7)).toBeCloseTo(5.09, 1)
    expect(atpFor(1000000)).toBe(125000000)
    expect(timeText(seconds(1000000))).toBe('14.5 days')
  })
})

describe('learn: lipids in 5D.5', () => {
  const { build, FATTY, saponify, terpeneCarbons } = lipid
  const melts = (id: string) => FATTY.find((f) => f.id === id)!.melts
  it('melting points, soap and names', () => {
    expect(melts('palmitic')).toBeLessThan(melts('stearic'))
    expect([melts('stearic'), melts('elaidic'), melts('oleic'), melts('linoleic'), melts('linolenic')]).toEqual([69, 45, 13, -5, -11])
    expect(saponify(0.2, 0.6).soap).toBeCloseTo(0.6)
    expect(saponify(2, 3)).toEqual({ soap: 3, baseLeft: 0, estersLeft: 3 })
    expect(saponify(2, 8)).toEqual({ soap: 6, baseLeft: 2, estersLeft: 0 })
    expect([build('sphingosine', 'pc')?.name, build('sphingosine', 'sugar')?.name, build('sphingosine', 'oligo')?.name, build('glycerol', 'acid')?.name]).toEqual(['Sphingomyelin', 'Cerebroside', 'Ganglioside', 'Triacylglycerol'])
    expect(build('sphingosine', 'acid')).toBeUndefined()
    expect([1, 1.5, 2, 3].map(terpeneCarbons)).toEqual([10, 15, 20, 30])
  })
})

describe('learn: sugars in 5D.6', () => {
  const { ALPHA_EQ, alphaShare, DISACCHARIDES, flip, GLUCOSE, hexose, relation, rotation, stereoisomers } = sugar
  const change = (...at: number[]) => GLUCOSE.map((s, i) => (at.includes(i + 2) ? flip(s) : s))
  it('names, relations and mutarotation', () => {
    expect([[], [2], [3], [4], [5], [2, 4], [2, 3, 4, 5]].map((c) => hexose(change(...c)))).toEqual(['D-glucose', 'D-mannose', 'D-allose', 'D-galactose', 'L-idose', 'D-talose', 'L-glucose'])
    expect([relation(GLUCOSE, change(4)), relation(GLUCOSE, change(2, 3, 4, 5)), relation(change(2), change(4))]).toEqual(['epimers', 'enantiomers', 'diastereomers'])
    expect(stereoisomers(4)).toBe(16)
    expect(rotation(ALPHA_EQ)).toBeCloseTo(52.7, 0)
    expect(alphaShare(0, 1000)).toBeCloseTo(0.364, 3)
    expect(DISACCHARIDES.filter((d) => !d.reducing).map((d) => d.id)).toEqual(['sucrose', 'trehalose'])
  })
})

describe('learn: carbonyls in 5D.7', () => {
  const { aldolCount, HYDRATES, hydrated, PRODUCTS } = carbonyl
  it('hydrates, products and aldol mixtures', () => {
    const share = (id: string) => hydrated(HYDRATES.find((x) => x.id === id)!.K)
    expect(share('formaldehyde')).toBeGreaterThan(0.999)
    expect(share('chloral')).toBeGreaterThan(0.999)
    expect(Math.round(share('acetaldehyde') * 100)).toBe(52)
    expect(share('acetone') * 100).toBeCloseTo(0.14, 2)
    expect(PRODUCTS.ketone.oxidant.formula).toBe('no reaction')
    expect(PRODUCTS.ketone.secondary.kind).toBe('enamine')
    expect([aldolCount('acetaldehyde', 'propanal'), aldolCount('acetaldehyde', 'benzaldehyde'), aldolCount('acetaldehyde', 'acetaldehyde'), aldolCount('benzaldehyde', 'formaldehyde')]).toEqual([4, 2, 1, 0])
  })
})

describe('learn: alcohols in 5D.8', () => {
  const { CHAIN, oxidize, pathway, rateFactor } = alcohol
  it('oxidation ladder, SN1 or SN2, rates', () => {
    expect(CHAIN.every((c, i) => i === 0 || (c.bp > CHAIN[i - 1].bp && c.bp - c.alkane < CHAIN[i - 1].bp - CHAIN[i - 1].alkane))).toBe(true)
    expect([oxidize('primary', 'pcc').formula, oxidize('primary', 'chromic').formula, oxidize('secondary', 'pcc').formula, oxidize('tertiary', 'chromic').formula]).toEqual(['CH₃–CHO', 'CH₃–COOH', 'CH₃–CO–CH₃', 'no reaction'])
    expect([pathway('methyl', 'base', false), pathway('secondary', 'good', false), pathway('secondary', 'base', false), pathway('secondary', 'weak', true), pathway('tertiary', 'good', true), pathway('tertiary', 'base', false)]).toEqual(['SN2', 'SN2', 'both', 'SN1', 'SN1', 'elimination'])
    expect([rateFactor('SN2', 2, 3), rateFactor('SN1', 2, 3)]).toEqual([6, 2])
  })
})

describe('learn: acids in 5D.9 and their derivatives in 5D.10', () => {
  it('acidity, ester balance, loss of CO₂', () => {
    const pKa = (id: string) => acid.ACIDS.find((a) => a.id === id)!.pKa
    expect([pKa('trifluoro') < pKa('dichloro'), pKa('dichloro') < pKa('chloro'), pKa('c2') < pKa('c3'), pKa('c3') < pKa('c4'), pKa('c4') < pKa('acetic')]).toEqual([true, true, true, true, true])
    expect(acid.ionized(5.8, 4.8) / (1 - acid.ionized(5.8, 4.8))).toBeCloseTo(10)
    expect(acid.esterYield(1)).toBeCloseTo(2 / 3)
    expect(Math.round(acid.esterYield(10) * 100)).toBe(97)
    expect(acid.LOSERS.filter((x) => x.loses).map((x) => x.id)).toEqual(['acetoacetic', 'malonic'])
  })
  it('derivatives only turn into calmer ones', () => {
    const { converts, FAMILY, stericRate, TAFT } = derivative
    expect([converts('chloride', 'ester'), converts('ester', 'amide'), converts('amide', 'chloride'), converts('ester', 'ester'), converts('carboxylate', 'ester')]).toEqual(['down', 'down', 'up', 'same', 'up'])
    const p = FAMILY.flatMap((f) => (f.pKa === null ? [] : [f.pKa]))
    expect(p).toEqual([...p].sort((a, b) => a - b))
    expect(TAFT.map((t) => Math.round(stericRate(t.es) * 100))).toEqual([100, 85, 34, 3])
    expect(24 / Math.log2(1 / 0.35)).toBeCloseTo(15.8, 1)
  })
})

describe('learn: phenols in 5D.11 and aromatic rings in 5D.12', () => {
  it('nitro groups, electron flow, pH and quinones', () => {
    const pKa = (id: string) => phenol.PHENOLS.find((x) => x.id === id)!.pKa
    expect([pKa('para') < pKa('meta'), pKa('ortho') < pKa('meta'), pKa('meta') < pKa('none'), pKa('two') < pKa('para'), pKa('methyl') > pKa('none')]).toEqual([true, true, true, true, true])
    const e = phenol.REDOX.map((r) => r.e)
    expect(e.slice(1).every((x, i) => phenol.flows(e[i], x) && !phenol.flows(x, e[i]))).toBe(true)
    expect([5, 7, 8, 9].map((pH) => phenol.quinoneE(0.28, pH).toFixed(2))).toEqual(['0.40', '0.28', '0.22', '0.16'])
  })
  it('the four tests for aromatic rings and basic nitrogens', () => {
    expect(hetero.RINGS.filter(hetero.isAromatic).map((r) => r.id)).toEqual(['benzene', 'pyridine', 'pyrrole', 'naphthalene'])
    expect([2, 4, 6, 8, 10, 14].map(hetero.huckel)).toEqual([true, false, true, false, true, true])
    expect([5, 7, 9].map((pH) => Math.round(hetero.freeBase(pH, 7) * 100))).toEqual([1, 50, 99])
    expect([5, 7, 9].map((pH) => hetero.freeBase(pH, 5.2).toFixed(1))).toEqual(['0.4', '1.0', '1.0'])
  })
})

describe('learn: proteins in 1A.1 to 1A.3', () => {
  it('digests, swaps and charges', () => {
    const { digest, FROG, PUZZLE, swap } = amino1a
    expect(digest(FROG, 'trypsin')).toEqual(['GFK', 'CAYR', 'E'])
    expect(digest(FROG, 'chymotrypsin')).toEqual(['GF', 'KCAY', 'RE'])
    expect([digest(PUZZLE, 'trypsin').length, digest(PUZZLE, 'chymotrypsin').length, digest(PUZZLE, 'cnbr').length, digest('AKPGRS', 'trypsin').length]).toEqual([4, 4, 2, 2])
    expect([FROG, 'KAD', 'RGDK'].map((x) => Math.round(peptideCharge(x, 7)) + 0)).toEqual([1, 0, 1])
    expect([swap('E', 'V'), swap('L', 'I'), swap('S', 'P'), swap('S', 'I'), swap('E', 'D')]).toEqual(['both', 'mild', 'special', 'greasy', 'mild'])
  })
  it('poles, rough mass, rivals and the sarcomere', () => {
    expect([structure1a.pole(5, 8), structure1a.pole(6, 4), structure1a.pole(6, 6)]).toEqual(['anode (+)', 'cathode (−)', 'no movement'])
    expect(structure1a.roughMass(300)).toBe(33)
    const { sarcomere, shared } = function1a
    expect([shared(15, 5, 0, 1), shared(18, 2, 0, 1), shared(8, 800, 0, 1)].map((x) => x.toFixed(2))).toEqual(['0.75', '0.90', '0.01'])
    expect(shared(10, 1, 10, 1)).toBeCloseTo(10 / 21)
    expect(sarcomere(2.6)).toMatchObject({ a: 1.6, h: expect.closeTo(0.6) })
    expect(sarcomere(2.2)).toMatchObject({ a: 1.6, i: expect.closeTo(0.6), h: expect.closeTo(0.2) })
  })
})

describe('learn: enzymes in 1A.4 and their control in 1A.5', () => {
  it('speed-up, best pH, heat and classes', () => {
    expect(enzyme.speedUp(0)).toBe(1)
    expect(Math.log10(enzyme.speedUp(5.93))).toBeCloseTo(1, 1)
    expect(enzyme.PLACES.map((p) => Math.round((p.pK1 + p.pK2) / 2))).toEqual([2, 7, 8])
    expect([6, 7, 8].map((x) => Math.round(enzyme.free(x, 7) * 100))).toEqual([9, 50, 91])
    expect(enzyme.heatActivity(47, 90) / enzyme.heatActivity(37, 90)).toBeCloseTo(2)
    expect(enzyme.heatActivity(60, 50)).toBeLessThan(0.02)
    expect(enzyme.PURIFY.map((_, i) => enzyme.purity(i))).toEqual([{ specific: 5, fold: 1, yield: 100 }, { specific: 10, fold: 2, yield: 80 }, { specific: 50, fold: 10, yield: 62.5 }, { specific: 100, fold: 20, yield: 50 }])
    expect(new Set(enzyme.CASES.map((c) => c.cls)).size).toBe(enzyme.CLASSES.length)
  })
  it('rates of the passage, effectors, feedback', () => {
    const { RIVALS, rate, allosteric, productLevel, cascade } = kinetic
    expect(RIVALS.map((r) => [5, 45].map((s) => Math.round(rate(r.id, s))))).toEqual([[50, 90], [25, 75], [25, 45], [33, 47], [20, 36]])
    expect([allosteric(5, 'none'), allosteric(2.5, 'activator'), allosteric(10, 'inhibitor')]).toEqual([50, 50, 50])
    expect(productLevel(0.2, false) / productLevel(2, false)).toBeCloseTo(10)
    expect(productLevel(0.2, true) / productLevel(2, true)).toBeLessThan(2.5)
    expect(cascade(3)).toBe(1e6)
  })
})

describe('learn: electrostatics in 4C.1', () => {
  it('forces, fields, potentials and speeds', () => {
    const { coulomb, pointField, pointPotential, speedAfter, onLine, E_CHARGE } = statics
    expect(coulomb(2 * E_CHARGE, 2 * E_CHARGE, 1e-13)).toBeCloseTo(0.092, 3)
    expect(coulomb(1, 3, 2) / coulomb(1, 1, 1)).toBeCloseTo(0.75)
    expect(pointField(E_CHARGE, 5.3e-11) / 1e11).toBeCloseTo(5.1, 1)
    expect(pointPotential(E_CHARGE, 5.3e-11)).toBeCloseTo(27.2, 1)
    expect(pointPotential(3.6e-9, 0.036)).toBeCloseTo(900)
    expect(speedAfter(100, 'electron') / speedAfter(100, 'proton')).toBeCloseTo(Math.sqrt(1.67e-27 / 9.11e-31))
    expect(onLine(1, 1, 5).E).toBeCloseTo(0)
    expect(onLine(1, 1, 5).V).toBeCloseTo(360)
    expect(onLine(1, -1, 5).V).toBeCloseTo(0)
    expect(onLine(1, -1, 5).E).toBeCloseTo(7.2)
  })
  it('field lines leave plus and end on minus', () => {
    const { fieldLines } = statics
    const pair = fieldLines([{ q: 2, x: 185, y: 150 }, { q: -1, x: 335, y: 150 }], 520, 300)
    expect(pair).toHaveLength(20)
    const ends = pair.filter((l) => { const [x, y] = l[l.length - 1]; return Math.hypot(x - 335, y - 150) < 17 })
    expect(ends.length).toBeGreaterThanOrEqual(5)
    expect(ends.length).toBeLessThanOrEqual(12)
    const minus = fieldLines([{ q: -1, x: 260, y: 150 }], 520, 300)[0]
    expect(Math.hypot(minus[minus.length - 1][0] - 260, minus[minus.length - 1][1] - 150)).toBeCloseTo(18)
  })
  it('shifts in the cell sorter', () => {
    const { shift, DROPS } = statics
    expect(DROPS.map((d) => Number(shift(d.q, d.volts).toFixed(2)))).toEqual([2.5, 1.25, 0, 1.25, 1.25])
    expect(shift(0.4, 4000, 20)).toBeCloseTo(0.625)
  })
})

describe('learn: circuits in 4C.2', () => {
  it('real battery and passage table', () => {
    const { realBattery, LOADS } = circuit
    expect(LOADS.map((R) => realBattery(9, 1, R)).map((b) => [b.i, b.v])).toEqual([[1, 8], [2, 7], [3, 6], [4, 5]])
    expect(realBattery(9, 1, 2).pLoad).toBeCloseTo(18)
    expect(realBattery(9, 1, 4).v).toBeCloseTo(7.2)
    expect(realBattery(9, 1, 0).pInside).toBeCloseTo(81)
    expect(realBattery(12, 0.05, 0.15).v).toBeCloseTo(9)
  })
  it('wires, bulbs and capacitors', () => {
    const { wireResistance, bulbPower, plates, capParallel, capSeries } = circuit
    expect(wireResistance(1.7e-8, 20, 2) / wireResistance(1.7e-8, 10, 1)).toBeCloseTo(0.5)
    expect([bulbPower(2, 'series'), bulbPower(2, 'parallel')]).toEqual([0.25, 1])
    const start = plates(2, 100, 1, true)
    expect(start.C * 1e12).toBeCloseTo(44.25)
    expect(plates(2, 100, 3, true).Q / start.Q).toBeCloseTo(3)
    expect(plates(2, 100, 1, false).V).toBeCloseTo(100)
    expect(plates(4, 100, 1, false).U / start.U).toBeCloseTo(2)
    expect(plates(4, 100, 1, false).E / start.E).toBeCloseTo(1)
    expect(plates(4, 100, 1, true).U / start.U).toBeCloseTo(0.5)
    expect([capParallel(2, 6), capSeries(2, 6)]).toEqual([8, expect.closeTo(1.5)])
  })
})

describe('learn: magnetism in 4C.3', () => {
  it('directions follow the right hand', () => {
    const { forceDir } = magnet
    expect(forceDir('right', 'in', 1)).toBe('up')
    expect(forceDir('right', 'in', -1)).toBe('down')
    expect(forceDir('up', 'out', 1)).toBe('right')
    expect(forceDir('up', 'right', 1)).toBe('in')
    expect(forceDir('right', 'right', 1)).toBeNull()
  })
  it('sizes, radii and the passage', () => {
    const { magForce, radius, wireField, wireForce, IONS, specRadius, SPEC } = magnet
    expect(magForce(2e-6, 500, 0.3, 90)).toBeCloseTo(3e-4)
    expect(radius(4, 2, 1e6, 0.5) / radius(1, 1, 1e6, 0.5)).toBeCloseTo(2)
    expect(wireField(10, 0.04) * 1e6).toBeCloseTo(50)
    expect(wireForce(30, 0.4, 1e-3, 50)).toBeCloseTo(9.2e-3, 4)
    expect(wireForce(4, 0.5, 0.1, 30)).toBeCloseTo(0.1)
    expect(SPEC.E / SPEC.B1).toBeCloseTo(1e5)
    expect(IONS.map((i) => (specRadius(i.u, i.z) * 100).toFixed(1))).toEqual(['4.2', '8.3', '4.2', '7.3'])
    expect(specRadius(24, 1) * 100).toBeCloseTo(5, 1)
  })
})

describe('learn: electrochemistry in 4C.4', () => {
  it('finds the anode and the voltage', () => {
    const c = electro.pairUp('Ag', 'Zn')
    expect([c.anode.id, c.cathode.id, c.n]).toEqual(['Zn', 'Ag', 2])
    expect(c.e0).toBeCloseTo(1.56)
    expect(electro.pairUp('Ni', 'Ag').e0).toBeCloseTo(1.05)
    expect(cellG(2, electro.pairUp('Cu', 'Zn').e0)).toBeCloseTo(-212.3, 0)
    expect(nernst(1.1, 2, 100)).toBeCloseTo(1.04)
  })
  it('concentration cells and plating', () => {
    const { concentrationCell, SAMPLES, plated } = electro
    expect(SAMPLES.map((s) => Math.round(concentrationCell(1, s.c, 2)))).toEqual([0, 30, 59, 89])
    expect(concentrationCell(1, 1e-4, 2)).toBeCloseTo(118, 0)
    expect(concentrationCell(0.1, 1, 1)).toBeCloseTo(59, 0)
    expect(plated(5, 600, 2, 63.5)).toBeCloseTo(0.99, 1)
    expect(plated(2, 10800, 3, 52)).toBeCloseTo(3.88, 1)
  })
})

describe('learn: nerve cells in 4C.5', () => {
  it('fires all or none, and more often when pushed harder', () => {
    const run = (I: number) => nerve.hodgkinHuxley(I)
    expect(run(0).at(-1)![1]).toBeCloseTo(-65, 0)
    expect(nerve.spikes(run(1))).toBe(0)
    expect(nerve.spikes(run(4))).toBeGreaterThanOrEqual(1)
    expect(nerve.spikes(run(30))).toBeGreaterThan(nerve.spikes(run(10)))
    expect(Math.max(...run(10).map((p) => p[1]))).toBeGreaterThan(30)
  })
  it('balance voltages and speeds', () => {
    expect(nernstIon(1, 4, 140)).toBeCloseTo(-95, 0)
    expect(nernstIon(1, 145, 12)).toBeGreaterThan(60)
    expect(nernstIon(1, 40, 140) - nernstIon(1, 4, 140)).toBeCloseTo(61.5, 0)
    expect(nerve.speed(20, true)).toBe(120)
    expect(nerve.speed(1, false)).toBe(1)
    expect(nerve.velocity(nerve.NERVES[0].ms!)).toBeCloseTo(50)
  })
})

describe('learn: plasma membrane in 2A.1', () => {
  it('prices transport by crowding and charge', () => {
    const { moveCost, pumpCost } = membrane
    expect(moveCost(0, 100, 10, -70)).toBeCloseTo(-5.94, 1)
    expect(moveCost(0, 10, 10, -70)).toBeCloseTo(0)
    expect(moveCost(1, 10, 10, -70)).toBeLessThan(0)
    expect(moveCost(-1, 10, 10, -70)).toBeGreaterThan(0)
    expect(moveCost(1, 140, 4, 70)).toBeLessThan(0)
    expect(pumpCost(-70)).toBeCloseTo(44, 0)
  })
  it('cholesterol buffers both ends, and osmotic pressures match the text', () => {
    const { looseness } = membrane
    expect(looseness(10, 41, true)).toBeGreaterThan(looseness(10, 41, false))
    expect(looseness(37, -17, true)).toBeLessThan(looseness(37, -17, false))
    expect(osmoticPressure(0.3, 310)).toBeCloseTo(7.6, 1)
    expect(osmoticPressure(0.2, 300)).toBeCloseTo(4.9, 1)
  })
})

describe('learn: organelles in 2A.2', () => {
  it('sends proteins the right way, and the label moves along it', () => {
    const { ROUTES, PULSE } = cell
    expect(Object.keys(ROUTES).filter((k) => ROUTES[k].stops.includes('golgi'))).toEqual(['out', 'wall', 'lyso'])
    expect(PULSE.map((p) => (['rer', 'golgi', 'granule'] as const).reduce((a, b) => (p[b] > p[a] ? b : a)))).toEqual(['rer', 'golgi', 'granule'])
    expect(PULSE.every((p) => p.rer + p.golgi + p.granule + p.out <= 100)).toBe(true)
  })
})

describe('learn: cytoskeleton and tissues in 2A.3 and 2A.4', () => {
  it('motors walk in opposite directions, and a meter takes about 12 days', () => {
    expect(MOTORS.kinesin.dir).toBe(-MOTORS.dynein.dir)
    expect(travelDays(1, 1)).toBeCloseTo(11.6, 1)
  })
  it('knows a place for every epithelium', () => {
    expect(LAYERS.flatMap((l) => SHAPES.map((s) => placeOf(l.id, s.id))).every(Boolean)).toBe(true)
  })
})

describe('learn: motion and force in 4A.1 and 4A.2', () => {
  it('adds arrows, brakes and throws', () => {
    expect(motion.add([8, 0], [6, 90])[0]).toBeCloseTo(10)
    expect(motion.brake(20, 8)).toBeCloseTo(4 * motion.brake(10, 8))
    expect(motion.flight(20, 30).t).toBeCloseTo(2)
    expect(motion.flight(30, 90).h).toBeCloseTo(45)
    expect(motion.flight(20, 30).x).toBeCloseTo(motion.flight(20, 60).x)
    expect(motion.PLANET.every((p) => motion.place(0, 4, p.t) === p.d)).toBe(true)
  })
  it('friction gives only what is needed, and ramps let go at tan', () => {
    expect(force.friction(250, 1000, 0.4, 0.3)).toEqual({ f: 250, slides: false })
    expect(force.friction(410, 1000, 0.4, 0.3).f).toBe(300)
    expect(force.ramp(10, 26, 0.5, 0.3).slides).toBe(false)
    expect(force.ramp(10, 27, 0.5, 0.3).slides).toBe(true)
    expect(force.ramp(10, 30, 0, 0).a).toBeCloseTo(5)
    expect(force.fall(55, 60)).toBeCloseTo(55, 1)
    expect(force.center([{ m: 2, x: 20 }, { m: 5, x: 70 }, { m: 3, x: 80 }])).toBeCloseTo(63)
  })
})

describe('learn: equilibrium and work in 4A.3 and 4A.4', () => {
  it('ropes, wrenches and arms', () => {
    const { rope, torque, biceps, LEGS, pawForce } = balance
    expect(rope(100, 30)).toBeCloseTo(100)
    expect(rope(100, 5)).toBeGreaterThan(500)
    expect(torque(0.1, 20, 30)).toBeCloseTo(1)
    expect(biceps(40)).toBe(700)
    expect(biceps(40, 4)).toBe(525)
    expect(LEGS.map((l) => pawForce(l.muscle, l.paw))).toEqual([160, 40])
  })
  it('work, speed and crashes', () => {
    const { work, speedAfter, stopForce, CRASH } = labor
    expect(work(40, 10, 60)).toBeCloseTo(200)
    expect(work(40, 10, 90)).toBeCloseTo(0)
    expect(speedAfter(1000, 10, 150000)).toBeCloseTo(20)
    expect(CRASH.map((c) => Math.round(stopForce(75, c.v, c.d) / 100) / 10)).toEqual([168.8, 16.9, 8.4, 33.8])
    expect(stopForce(50, 15, 1)).toBeCloseTo(5625)
  })
})

describe('learn: energy and periodic motion in 4A.5 and 4A.6', () => {
  it('energy, springs and power', () => {
    expect(energy.kinetic(1000, 20)).toBe(200000)
    expect(energy.fallHeight(40)).toBe(80)
    expect(energy.spring(200, 0.05)).toBeCloseTo(0.25)
    expect(energy.power(60, 7.5, 11.6)).toBeCloseTo(388, 0)
    expect(energy.TENDON.map((t) => Math.round(t.energy * 100) / 100)).toEqual([9, 20.25, 36])
    expect((0.9 * 36) / 0.12).toBeCloseTo(270)
  })
  it('the coaster keeps its energy and fails with too much friction', () => {
    for (const x of [0, 25, 50, 80, 100]) for (const loss of [0, 0.5, 1]) { const c = energy.coaster(x, loss); expect(c.pe + c.ke + c.heat).toBeCloseTo(20) }
    expect(energy.coaster(25, 0).v).toBeCloseTo(20)
    expect(energy.coaster(100, 1).stopped).toBe(false)
    expect(energy.coaster(100, 1.5).stopped).toBe(true)
  })
  it('beats and waves', () => {
    const { pendulum, springPeriod, wavelength, together, LEGS } = waves
    expect(LEGS.map((l) => pendulum(l.L).toFixed(2))).toEqual(['1.26', '1.88', '1.88', '2.51'])
    expect(springPeriod(2, 200)).toBeCloseTo((2 * Math.PI) / 10)
    expect(wavelength(344, 440)).toBeCloseTo(0.78, 2)
    expect(together(6, 4, 180)).toBeCloseTo(2)
    expect(together(5, 3, 0)).toBeCloseTo(8)
  })
})

describe('learn: the nervous system in 3A.1', () => {
  it('cuts, heart rates and paths', () => {
    const { CUTS, HEART, along } = nervous
    const cut = (id: string) => CUTS.find((c) => c.id === id)!
    expect(cut('cord')).toMatchObject({ reflex: true, feel: false, move: false })
    expect(cut('motor')).toMatchObject({ reflex: false, feel: true, move: false })
    expect(cut('sense')).toMatchObject({ reflex: false, feel: false, move: true })
    expect(HEART.map((x) => x.bpm)).toEqual([70, 105, 62, 100])
    expect(along([[0, 0], [10, 0], [10, 10]], 0.75)).toEqual([10, 5])
  })
})

describe('learn: the nerve cell in 3A.2', () => {
  it('has an absolute and a relative refractory period', () => {
    const n = (gap: number, x: number) => nerve.spikes(neuron.twoPushes(gap, x))
    expect(n(5, 5)).toBe(1)
    expect(n(8, 1)).toBe(1)
    expect(n(8, 4)).toBe(2)
    expect(n(16, 1)).toBe(2)
  })
  it('adds up inputs at the hillock', () => {
    const { hillock } = neuron
    expect(hillock(1, 0, 0).fires).toBeNull()
    expect(hillock(2, 0, 0).fires).toBe(5)
    expect(hillock(2, 10, 0).fires).toBeNull()
    expect(hillock(3, 4, 0).fires).not.toBeNull()
    expect(hillock(2, 0, 1).fires).toBeNull()
  })
  it('leaves transmitter in the gap when the cleanup is blocked', () => {
    expect(neuron.inGap('none', 6)).toBeLessThan(1)
    expect(neuron.inGap('clean', 6)).toBeGreaterThan(60)
    expect(neuron.inGap('calcium', 2)).toBe(0)
  })
})

describe('learn: membrane voltage and signals in 3A.3 and 3A.4', () => {
  it('balance voltages', () => {
    const { balance, IONS, mix, CHANNEL } = ionBattery
    expect(IONS.map((i) => Math.round(balance(i.z, i.out, i.inn)))).toEqual([-95, 67, -64, 126])
    expect(balance(1, 8, 140) - balance(1, 4, 140)).toBeCloseTo(18.5, 0)
    expect(mix(0.04)).toBeLessThan(-68)
    expect(mix(0.04)).toBeGreaterThan(-74)
    expect(mix(20)).toBeGreaterThan(50)
    for (const c of CHANNEL) expect(Math.abs(balance(1, c.K, 140) - c.mV)).toBeLessThan(2)
    expect(CHANNEL[0].K + CHANNEL[0].Na).toBe(CHANNEL[1].K + CHANNEL[1].Na)
  })
  it('the avalanche', () => { expect(signals.avalanche(1)).toEqual([1, 10, 10, 1000, 500, 25000]) })
})

describe('learn: lipids and hormones in 3A.5 to 3A.7', () => {
  it('terpenes are named in tens of carbons', () => { expect(steroids.TERPENES.map((t) => steroids.carbons(t.units))).toEqual([10, 15, 20, 30, 40]) })
  it('PTH answers low calcium, calcitonin high calcium', () => {
    expect(glands.pth(1.9)).toBeGreaterThan(0.95)
    expect(glands.pth(2.9)).toBeLessThan(0.01)
    expect(glands.calcitonin(2.9)).toBeGreaterThan(0.9)
    expect(glands.calcitonin(2.4)).toBeLessThan(0.1)
  })
  it('only too little volume calls aldosterone, too much salt calls ADH', () => {
    for (const w of Object.values(glands.WATER)) { expect(w.aldo).toBe(w.vol < 0); expect(w.adh).toBe(w.osm > 0 || w.vol < 0) }
  })
  it('each hormone effect peaks at 1, in the taught order', () => {
    const peak = (id: keyof typeof hormones.COURSE) => { let best = 0; let at = 0; for (let x = -1; x <= 4.6; x += 0.01) { const y = hormones.effect(id, 10 ** x); if (y > best) { best = y; at = x } } expect(best).toBeCloseTo(1, 2); return at }
    const order = (['epi', 'peptide', 'steroid', 'thyroid'] as const).map(peak)
    expect([...order].sort((a, b) => a - b)).toEqual(order)
  })
  it('carrier lowers the free hormone; no receptor, no answer', () => {
    expect(hormones.free(100, 0)).toBeCloseTo(100)
    const f = hormones.free(100, 80)
    expect((f * (80 - (100 - f))) / (100 - f)).toBeCloseTo(10, 5) // Kd holds
    expect(hormones.answer(100, 0)).toBe(0)
  })
})

describe('learn: acids, bases and ions in 5A.1 and 5A.2', () => {
  it('matches the values worked by hand', () => {
    expect(acidbase.pHof('acetic', 0.1)).toBeCloseTo(2.88, 1)
    expect(acidbase.ionized('acetic', 0.01)).toBeCloseTo(4.2, 1)
    expect(acidbase.SALTS.find((s) => s.id === 'NaCH₃COO')!.pH).toBeCloseTo(8.87, 2)
    expect(acidbase.SALTS.find((s) => s.id === 'NH₄Cl')!.pH).toBeCloseTo(5.13, 2)
    expect(acidbase.blood(24, 40)).toBeCloseTo(7.4, 2)
  })
  it('buffer against water, as in the passage', () => {
    expect(acidbase.beaker(0.1, -0.01)).toBeCloseTo(4.67, 2)
    expect(acidbase.beaker(0.1, 0.01)).toBeCloseTo(4.85, 2)
    expect(acidbase.waterPH(-0.01)).toBeCloseTo(2, 2)
    expect(acidbase.BEAKERS.find((b) => b.id === 'B')!.after).toBeLessThan(3.5)
  })
  it('counts ions', () => { expect(ions.ionsMM('MgCl₂', 10)).toBe(30); expect(ions.ionsMM('sugar', 10)).toBe(0) })
})

describe('learn: solubility and titration in 5A.3 and 5A.4', () => {
  it('solubility matches the values worked by hand', () => {
    expect(solu.solubility('PbCl₂')).toBeCloseTo(0.0162, 3)
    expect(solu.solubility('PbCl₂', 0.1)).toBeCloseTo(0.0017, 3)
    expect(solu.solubility('AgCl') * 1e5).toBeCloseTo(1.34, 1)
    expect(solu.solubility('AgCl', 0.1) * 1e9).toBeCloseTo(1.8, 1)
    expect(solu.solubility('Mg(OH)₂') * 1e4).toBeCloseTo(1.1, 1)
    expect(solu.atPH('Mg(OH)₂', 9)).toBeCloseTo(0.056, 3)
    expect(solu.atPH('CaF₂', 3) * 1e4).toBeCloseTo(3.9, 1)
    expect(solu.inAmmonia(1)).toBeCloseTo(0.05, 3)
    expect(solu.inAmmonia(0) * 1e5).toBeCloseTo(1.34, 1)
  })
  it('saline in every unit', () => {
    const u = solu.units(9, 58.44, 1000)
    expect(u.molarity).toBeCloseTo(0.154, 3)
    expect(u.ppm).toBeCloseTo(9000)
  })
  it('titration landmarks', () => {
    expect(titr.curve('ss', 25)).toBeCloseTo(7, 1)
    expect(titr.curve('ss', 22.5)).toBeCloseTo(2.28, 1)
    expect(titr.curve('ws', 12.5)).toBeCloseTo(4.76, 1)
    expect(titr.curve('ws', 25)).toBeCloseTo(8.73, 1)
    expect(titr.curve('wb', 25)).toBeCloseTo(5.27, 1)
    expect(titr.volumeAt('ws', 9)).toBeCloseTo(25, 0)
  })
  it('polyprotic, redox and the unknown acid', () => {
    expect(titr.polyPH('gly', 25)).toBeCloseTo(5.97, 1)
    expect(titr.polyPH('h3po4', 37.5)).toBeCloseTo(7.2, 1)
    expect(titr.redoxE(12.5)).toBeCloseTo(0.77, 2)
    expect(titr.redoxE(25)).toBeCloseTo(1.19, 2)
    expect(titr.unknownPH(10)).toBeCloseTo(4.2, 1)
    expect(titr.unknownPH(20)).toBeCloseTo(8.4, 1)
    expect(titr.unknownPH(0)).toBeCloseTo(2.65, 1)
  })
})

describe('learn: 7A behavior and personality models', () => {
  it('twins: the estimate gives back the share of genes', () => {
    const t = bio.twins(50, 10)
    expect(t).toMatchObject({ identical: 0.6, fraternal: 0.35, apart: 0.5, adopted: 0.1 })
    expect(bio.estimate(t.identical, t.fraternal)).toBeCloseTo(0.5)
    expect(bio.twins(80, 50).identical).toBeCloseTo(1)
    expect(bio.estimate(bio.SHY[0].r, bio.SHY[2].r)).toBeCloseTo(0.52)
  })
  it('PKU harms only when gene and usual diet meet', () => {
    expect([bio.pku(true, false), bio.pku(true, true), bio.pku(false, false), bio.pku(false, true)]).toEqual(['harm', 'fine', 'fine', 'fine'])
  })
  it('the limbic system matures before the prefrontal cortex', () => {
    expect(bio.limbic(15)).toBeGreaterThan(90)
    expect(bio.prefrontal(15)).toBeLessThan(40)
    expect(bio.prefrontal(25)).toBeGreaterThan(90)
  })
  it('introverts peak at less noise, and averages predict better than single acts', () => {
    expect(pers.noiseScore(3, false)).toBeGreaterThan(pers.noiseScore(3, true))
    expect(pers.noiseScore(7, false)).toBeLessThan(pers.noiseScore(7, true))
    expect(pers.consistency(1)).toBeCloseTo(0.25)
    expect(pers.consistency(30)).toBeGreaterThan(0.9)
  })
})

describe('learn: 7A disorders, motivation and attitudes models', () => {
  it('only full mania crosses the mania line', () => {
    const top = (id: string) => Math.max(...Array.from({ length: 121 }, (_, i) => dis.MOODS.find((m) => m.id === id)!.mood(i / 10)))
    expect(top('bp1')).toBeGreaterThan(7)
    for (const id of ['mdd', 'pdd', 'bp2', 'cyc']) expect(top(id)).toBeLessThan(7)
  })
  it('names the somatic group and keeps malingering apart', () => {
    expect(dis.somatic('no', 'loss', 'no')).toBe('conversion')
    expect(dis.somatic('yes', 'symptom', 'no')).toBe('factitious')
    expect(dis.somatic('yes', 'symptom', 'yes')).toBe('malingering')
    expect(dis.load(6, 7, 0)).toBeGreaterThan(dis.LIMIT)
    expect(dis.load(6, 7, 10)).toBeLessThan(dis.LIMIT)
    expect(dis.drop(26, 13)).toBe(50)
    expect(dis.movement(60)).toBe(100)
    expect(dis.movement(20)).toBeLessThan(75)
  })
  it('hard tasks peak at lower arousal and one zero ends expectancy', () => {
    expect(mot.performance(3.2, 'hard')).toBe(100)
    expect(mot.performance(3.2, 'easy')).toBeLessThan(50)
    expect(mot.drive3(10, 0, 10)).toBe(0)
    expect(mot.drive3(10, 10, 10)).toBe(100)
  })
  it('repeated use shrinks the high and deepens the low', () => {
    expect(mot.feeling(9, 20)).toBeLessThan(mot.feeling(9, 1) / 3)
    expect(mot.feeling(12, 20)).toBeLessThan(mot.feeling(12, 1) * 2)
  })
  it('without control there is no planned act, and one dollar beats twenty', () => {
    expect(att.intention(10, 10, 0)).toBe(0)
    expect(att.FESTINGER[1].rating).toBeGreaterThan(att.FESTINGER[2].rating)
  })
})

describe('learn: 1B DNA models', () => {
  it('writes the partner strand 5 to 3 and follows Chargaff', () => {
    expect(dna.complement('ATCGTACCGTTA')).toBe('TAACGGTACGAT')
    expect(dna.complement('GAATTC')).toBe('GAATTC')
    expect(dna.chargaff(30)).toEqual({ A: 30, T: 30, G: 20, C: 20 })
  })
  it('GC, salt and length raise the melting temperature', () => {
    expect(dna.tm(60)).toBeGreaterThan(dna.tm(40))
    expect(dna.tm(50, 0.5)).toBeGreaterThan(dna.tm(50, 0.01))
    expect(dna.tm(50, 0.1, 50)).toBeLessThan(dna.tm(50, 0.1, 1000))
    expect(dna.a260(200, 80)).toBeCloseTo(1.37)
  })
  it('semiconservative copying keeps two hybrids out of 2^n', () => {
    expect(repl.bands('semi', 1)).toEqual([{ heavy: 0.5, share: 1 }])
    expect(repl.bands('semi', 3)[0]).toEqual({ heavy: 0.5, share: 0.25 })
    expect(repl.bands('cons', 2)[0]).toEqual({ heavy: 1, share: 0.25 })
    expect(repl.bands('disp', 2)).toEqual([{ heavy: 0.25, share: 1 }])
  })
  it('origins, telomeres and typos', () => {
    expect(repl.hours(4.6e6, 1, 850) * 60).toBeCloseTo(45, 0)
    expect(repl.hours(150e6, 1, 50) / 24).toBeGreaterThan(14)
    expect(repl.telomere(60, false)).toBeLessThan(repl.LIMIT)
    expect(repl.telomere(60, true)).toBe(10)
    expect(rep.typos(true, true)).toBeCloseTo(0.6)
    expect(rep.typos(true, false)).toBeCloseTo(600)
  })
})

describe('learn: 1B code, transcription and translation models', () => {
  it('reads the standard code', () => {
    const all = gcode.ORDER.flatMap((a) => gcode.ORDER.flatMap((b) => gcode.ORDER.map((c) => a + b + c)))
    expect(all.filter((c) => gcode.codon(c) === '*').sort()).toEqual(['UAA', 'UAG', 'UGA'])
    expect(gcode.translate('AUGCAUUGGUAAGGG').join('')).toBe('MHW*')
    expect(gcode.synonyms('CUU')).toHaveLength(6)
    expect(gcode.synonyms('AUG')).toEqual(['AUG'])
    expect(gcode.anticodon('CAU')).toBe('AUG')
    expect(['UCU', 'CUC', 'UUC', 'CUU'].map(gcode.codon).join('')).toBe('SLFL')
  })
  it('sorts mutations', () => {
    const w = 'AUGGAGUACCCAAAAUGA'
    expect(gcode.classify(w, 'AUGGAAUACCCAAAAUGA')).toBe('silent')
    expect(gcode.classify(w, 'AUGGUGUACCCAAAAUGA')).toBe('missense')
    expect(gcode.classify(w, 'AUGGAGUAGCCAAAAUGA')).toBe('nonsense')
    expect(gcode.classify(w, w.slice(0, 4) + w.slice(5))).toBe('frameshift')
    expect(gcode.classify(w, w.slice(0, 3) + w.slice(6))).toBe('in frame')
    expect(gcode.classify(w, 'AUGGAGUACCCAAAACGA')).toBe('stop lost')
    expect(gcode.classify(w, 'ACGGAGUACCCAAAAUGA')).toBe('start lost')
  })
  it('transcribes the template and adds up the gene', () => {
    expect(trx.transcribe('AGGAGAATCACTTGA')).toBe('UCAAGUGAUUCUCCU')
    expect(trx.codingToRna('TCAAGTGATTCTCCT')).toBe('UCAAGUGAUUCUCCU')
    expect(trx.PRE).toBe(2550)
    expect(trx.MATURE).toBe(1200)
    expect(trx.spliced([1, 2, 3, 4]) % 3).toBe(0)
  })
  it('the first tRNA starts in P and each amino acid costs four bonds', () => {
    expect(trl.CYCLE[0]).toMatchObject({ P: 1, chain: 1 })
    expect(trl.CYCLE[0].A).toBeUndefined()
    expect(trl.cost(100)).toBe(400)
  })
})

describe('learn: 1B chromosomes and gene control models', () => {
  it('counts nucleosomes and genome shares', () => {
    expect(chrom.coreHistones(20000)).toBe(800)
    expect(chrom.metres(6.2e9)).toBeCloseTo(2.1, 1)
    expect(chrom.GENOME.reduce((n, g) => n + g.share, 0)).toBe(100)
  })
  it('switches lac as the four-state table and the mutants say', () => {
    const row = (m: oper.Mutant) => [oper.lac(false, false, m), oper.lac(false, true, m), oper.lac(true, true, m)].map((s) => s.units)
    expect(oper.lac(true, false).units).toBe(1)
    expect(row('none')).toEqual(oper.STRAINS[0].units)
    expect(row('operator')).toEqual(oper.STRAINS[1].units)
    expect(row('noRepressor')).toEqual(oper.STRAINS[2].units)
    expect(row('cap')).toEqual(oper.STRAINS[3].units)
    expect(row('deaf')).toEqual([1, 1, 1])
    expect([oper.trp(true).on, oper.trp(false).on]).toEqual([false, true])
  })
  it('growth pauses between the sugars', () => {
    expect(oper.doublings(2, 4)).toBe(4)
    expect(oper.doublings(2.9, 4)).toBe(4)
    expect(oper.doublings(4, 4)).toBeGreaterThan(4)
  })
  it('one gas allele is enough, brakes need two', () => {
    expect([euk.growth(1, 0).speed, euk.growth(0, 1).speed, euk.growth(0, 2).speed, euk.growth(2, 2).speed]).toEqual([2, 1, 2, 3])
    expect(euk.isOn(['A', 'B'], ['A'])).toBe(false)
    expect(euk.reading(true, false)).toBeGreaterThan(euk.reading(false, false))
  })
})

describe('learn: 1B biotechnology models', () => {
  it('finds palindromes and cuts rings and lines', () => {
    expect(['GAATTC', 'GGATCC', 'GGTACA', 'GATTAC', 'CCATCC'].map(bt.isPalindrome)).toEqual([true, true, false, false, false])
    expect(bt.reverseComplement('GGTTAC')).toBe('GTAACC')
    expect(bt.digest(['E'])).toEqual([6000])
    expect(bt.digest(['H'])).toEqual([4000, 2000])
    expect(bt.digest(['E', 'H'])).toEqual([4000, 1000, 1000])
    expect(bt.fragments(5000, [1000], false)).toEqual([4000, 1000])
  })
  it('doubles in PCR and reads qPCR', () => {
    expect(bt.copies(1, 10)).toBe(1024)
    expect(bt.ct(1e4) - bt.ct(8e4)).toBeCloseTo(3, 6)
    expect(bt.relative(bt.KNOCK.gene, bt.KNOCK.steady)).toBeCloseTo(0.125, 6)
  })
  it('small pieces run farther, and every Sanger band is one letter', () => {
    expect(bt.run(500)).toBeGreaterThan(bt.run(5000))
    expect(['A', 'C', 'G', 'T'].flatMap((b) => bt.stops(b)).sort((x, y) => x - y)).toEqual([1, 2, 3, 4, 5, 6, 7, 8, 9, 10])
  })
  it('only one person fits the trace', () => {
    const [trace, ...rest] = bt.PEOPLE
    expect(rest.filter((p) => JSON.stringify(p.at) === JSON.stringify(trace.at)).map((p) => p.id)).toEqual(['Ben'])
  })
})

describe('learn: 4B fluids, circulation and gas models', () => {
  it('pressure, pistons and floating', () => {
    expect(flu.gauge(10)).toBe(1e5)
    expect(flu.lift(10, 3, 6)).toBe(20)
    expect(flu.buoyancy(600, 1000)).toBeCloseTo(flu.weight(600), 9)
    expect(flu.buoyancy(2700, 1000)).toBe(10)
    expect(flu.under(500, 1100)).toBeCloseTo(0.4545, 3)
  })
  it('flow: continuity, Poiseuille, Reynolds and Bernoulli', () => {
    expect(flu.speedIn(1, 4, 2)).toBe(4)
    expect(flu.flowTimes(0.5)).toBe(1 / 16)
    expect(flu.reynolds(1060, 0.85, 0.02, 0.003)).toBeCloseTo(6007, 0)
    expect(flu.venturi(flu.METER.wide, 1, 4)).toBe(112500)
    expect(flu.jet(1.8)).toBeCloseTo(6, 9)
    expect(flu.pitot(4)).toBe(4 * flu.pitot(2))
  })
  it('circulation: pressure only falls, capillaries are slowest, taps act with the fourth power', () => {
    expect(cir.STOPS.every((s, i) => i === 0 || s.p < cir.STOPS[i - 1].p)).toBe(true)
    expect(cir.totalArea(0.07)).toBeGreaterThan(1000)
    expect(cir.meanPressure(126, 84)).toBe(98)
    expect(cir.tap(1).flow).toBeCloseTo(5, 9)
    expect(cir.tap(1.2).capillary).toBeGreaterThan(cir.tap(1).capillary)
    expect(cir.leak(30, 23)).toBe(0)
    expect((cir.resistance(93, 5) / cir.resistance(70, 7)) ** 0.25).toBeCloseTo(1.17, 2)
  })
  it('gases: laws, energies, speeds and mixtures', () => {
    expect(gas.volume(1, 273, 1)).toBeCloseTo(22.4, 1)
    expect(gas.meanKE(200)).toBeCloseTo(4.14e-21, 23)
    expect(gas.graham(16, 64)).toBe(2)
    expect(gas.column(760, 13600)).toBeCloseTo(0.76, 2)
    expect(gas.partials([1, 4, 0], 5)).toEqual([1, 4, 0])
    const sum = Array.from({ length: 4000 }, (_, v) => gas.maxwell(v, 28, 300)).reduce((a, b) => a + b, 0)
    expect(sum).toBeCloseTo(1, 3)
    const co2 = gas.squeeze(350, 3.64, 0.0427)
    expect(Math.min(...co2.map((p) => p[1]))).toBeLessThan(0.8)
    expect(co2[co2.length - 1][1]).toBeGreaterThan(1)
    expect(gas.heat(false).rise / gas.heat(true).rise).toBeCloseTo(5 / 3, 6)
  })
})

describe('learn: groups and norms models', () => {
  it('lets watchers help practiced tasks and hurt new ones', () => {
    expect(pres.performance(true, 4)).toBeGreaterThan(pres.performance(true, 0))
    expect(pres.performance(false, 4)).toBeLessThan(pres.performance(false, 0))
  })
  it('keeps the published numbers falling with group size', () => {
    for (const c of [pres.LOAFING, pres.DARLEY_LATANE]) c.slice(1).forEach(([, y], i) => expect(y).toBeLessThan(c[i][1]))
    expect(pres.MILGRAM[0].pct).toBe(65)
  })
  it('draws line B exactly as long as the target, and the others clearly not', () => {
    expect(pres.LINES[1]).toBe(pres.TARGET_LINE)
    for (const i of [0, 2]) expect(Math.abs(pres.LINES[i] - pres.TARGET_LINE)).toBeGreaterThan(10)
  })
  it('polarizes in the direction of the first leaning and leaves a split group alone', () => {
    expect(gt.polarize(3, 4)).toBe(6)
    expect(gt.polarize(-3, 4)).toBe(-6)
    expect(gt.polarize(0, 4)).toBe(0)
    expect(gt.polarize(5, 9)).toBe(10)
  })
  it('has every kind of sanction once, and every rung in the game', () => {
    expect(new Set(nrm.SANCTIONS.map((s) => `${s.formal}${s.positive}`)).size).toBe(4)
    for (const r of nrm.RUNGS) expect(nrm.BREAKS.some((b) => b.rung === r.id)).toBe(true)
  })
  it('lets a fad fade while a trend stays', () => {
    expect(nrm.fad(6)).toBeGreaterThan(nrm.trend(6))
    expect(nrm.fad(26)).toBeLessThan(1)
    expect(nrm.trend(26)).toBeGreaterThan(70)
  })
  it('starts life with the family and brings in every agent', () => {
    expect(soc.STAGES[0].agents).toEqual(['family'])
    expect(new Set(soc.STAGES.flatMap((s) => s.agents)).size).toBe(Object.keys(soc.AGENTS).length)
  })
})

describe('learn: heredity and evolution models', () => {
  it('kills the mouse only when live smooth bacteria end up in it, and stops transformation only without DNA', () => {
    expect(proof.GRIFFITH.filter((g) => g.dies).map((g) => g.id)).toEqual(['liveS', 'mix'])
    expect(proof.ENZYMES.filter((e) => !e.works).map((e) => e.cuts)).toEqual(['DNA'])
    expect([proof.whereIs('P'), proof.whereIs('S')]).toEqual(['pellet', 'liquid'])
  })
  it('works out crosses, blood types and coat colors', () => {
    expect(men.share(men.cross('Aa', 'Aa'), 'Aa')).toBe(0.5)
    expect(new Set(men.cross('AO', 'BO').map(men.bloodType))).toEqual(new Set(['A', 'B', 'AB', 'O']))
    expect(men.litter('Bb', 'Ee', 'Bb', 'Ee')).toEqual({ black: 9, brown: 3, yellow: 4 })
    for (const f of men.FAMILIES) expect(men.MODES).toContain(f.answer)
  })
  it('counts chromosomes and gametes', () => {
    expect(mei.gametes('I')).toEqual([2, 2, 0, 0])
    expect(mei.gametes('II').filter((n) => n === 1)).toHaveLength(2)
    expect(mei.combos(23)).toBe(8388608)
    expect(mei.COUNTS.find((c) => c.id === 'm1')).toMatchObject({ chrom: 23, tids: 46, ploidy: 'haploid' })
  })
  it('gives a carrier mother affected sons only, and no son his father’s X', () => {
    const kids = mei.xKids('Xx', 'XY')
    expect(kids.filter((k) => mei.xState(k.g) === 'affected').map((k) => k.sex)).toEqual(['m'])
    expect(mei.xKids('XX', 'xY').map((k) => mei.xState(k.g))).toEqual(['carrier', 'carrier', 'unaffected', 'unaffected'])
  })
  it('lets chance fix alleles in small populations sooner than in large ones', () => {
    const fixed = (n: number) => Array.from({ length: 30 }, (_, s) => mei.drift(n, s).at(-1)![1]).filter((p) => p === 0 || p === 100).length
    expect(fixed(10)).toBeGreaterThan(20)
    expect(fixed(500)).toBe(0)
  })
  it('maps genes and solves Hardy-Weinberg and chi-square', () => {
    const n = gmap.FLIES.map((f) => f.n)
    expect(gmap.recombination(n.slice(0, 2), n.slice(2))).toBe(10)
    expect(gmap.ORDERS.map((o) => gmap.middle(o.d))).toEqual(['B', 'C', 'A'])
    expect(gmap.hardy(0.3).Aa).toBeCloseTo(42, 6)
    expect(gmap.chiSquare(n, [250, 250, 250, 250])).toBeCloseTo(640.7, 1)
    expect(gmap.gameteShares(80)).toEqual([25, 25, 25, 25])
  })
  it('lets selection spread a helpful allele and hold the sickle allele in balance', () => {
    expect(evo.track(0.05, [1, 1, 0.9], 100).at(-1)![1]).toBeGreaterThan(50)
    expect(evo.next(0.4, [1, 1, 1])).toBeCloseTo(0.4, 10)
    expect(100 - evo.track(0.95, evo.sickle(0.15), 400).at(-1)![1]).toBeCloseTo(evo.balance(0.15), 3)
    expect(evo.selfing(5) / 2).toBeCloseTo(1.5625, 6)
    expect(evo.clock(10, 3)).toBe(60)
  })
})

describe('learn: 5E energy and speed', () => {
  it('blocks enzymes the way each inhibitor does', () => {
    expect(erev.velocity(4, 'none')).toBeCloseTo(50, 6)
    expect(erev.velocity(12, 'competitive')).toBeCloseTo(50, 6)
    expect(erev.velocity(4, 'noncompetitive')).toBeCloseTo(25, 6)
    expect(erev.velocity(2, 'uncompetitive')).toBeCloseTo(25, 6)
    expect(erev.CLASSES.map((c) => c.name[0]).join('')).toBe('OTHLIL')
  })
  it('balances the books of the cell', () => {
    expect(bioe.keq(bioe.standard(10))).toBeCloseTo(10, 6)
    expect(bioe.standard(0.1)).toBeCloseTo(5.7, 1)
    expect(bioe.atpEnergy(5, 0.5, 5)).toBeLessThan(-45)
    expect(bioe.energyCharge(1, 0, 0)).toBe(1)
    expect(bioe.transfer('PEP', 'ATP')).toBeCloseTo(-31.4, 1)
    expect(bioe.electronEnergy(0, 5)).toBeCloseTo(-220, 0)
  })
  it('counts heat and work', () => {
    expect(therm.workBy('isobaric', 4)).toBeGreaterThan(therm.workBy('isothermal', 4))
    expect(therm.workBy('isothermal', 4)).toBeGreaterThan(therm.workBy('adiabatic', 4))
    expect(therm.workBy('isochoric', 4)).toBe(0)
    expect(therm.mix(100, 4.2, 80, 300, 4.2, 20)).toBeCloseTo(35, 6)
    expect(therm.heated(200)).toEqual({ T: 0, name: 'ice melts' })
    expect(therm.heated(therm.TOTAL).T).toBe(140)
    expect(therm.molar(0.1, 19)).toBeCloseTo(25.2, 6)
    expect(therm.molar(0.05, 30)).toBeCloseTo(-42, 6)
    expect(therm.stretch(12, 10, 50)).toBeCloseTo(6, 6)
  })
  it('melts ice under pressure, but not the others', () => {
    expect(therm.phase(33, 26, true)).toBe('solid')
    expect(therm.phase(33, 60, true)).toBe('liquid')
    expect(therm.phase(37, 26, false)).toBe('liquid')
    expect(therm.phase(37, 60, false)).toBe('solid')
    expect(therm.phase(95, 95, true)).toBe('supercritical')
    expect(therm.phase(60, 5, true)).toBe('gas')
  })
  it('times reactions', () => {
    for (const o of [0, 1, 2]) expect(rates.left(o, 0.1, rates.halfLife(o, 0.1, 1))).toBeCloseTo(0.5, 6)
    expect(rates.halfLife(1, 0.2, 1)).toBe(rates.halfLife(1, 0.2, 0.5))
    const [a, b, c, d] = rates.TRIALS
    expect(b.r / a.r).toBe(rates.rate(1, 2, 2, 1, 0))
    expect(c.r).toBe(a.r)
    expect(rates.eaFrom(d.r / a.r, 300, 320)).toBeCloseTo(55.3, 1)
    expect(rates.speedUp(80, 298, 308)).toBeGreaterThan(rates.speedUp(40, 298, 308))
    expect(rates.speedUp(55.33, 300, 320)).toBeCloseTo(4, 1)
  })
  it('settles at the same balance from both sides', () => {
    expect(rates.ballsA(0.3, 0.1, 100, 60)).toBeCloseTo(25, 6)
    expect(rates.ballsA(0.3, 0.1, 0, 60)).toBeCloseTo(25, 6)
    expect(rates.hill(0.5, 80, -30)).toBeCloseTo(80, 6)
    expect(rates.hill(1, 80, -30)).toBeCloseTo(-30, 6)
    expect(rates.shareF(220, false)).toBeGreaterThan(95)
    expect(rates.shareF(350, true)).toBeLessThan(5)
  })
})

describe('learn: 6A senses', () => {
  it('puts the threshold at half and keeps Weber\'s ratio', () => {
    expect(sens.notice(5, 5)).toBe(50)
    expect(sens.jnd(0.2, 40)).toBeCloseTo(8, 6)
    expect(sens.firing(9, 2, 10, false)).toBeLessThan(sens.firing(2, 2, 10, false) / 10)
    expect(sens.firing(9, 2, 10, true)).toBeGreaterThan(40)
  })
  it('separates strength from strategy', () => {
    expect(sens.phi(0)).toBeCloseTo(0.5, 6)
    expect(sens.phi(1.96)).toBeCloseTo(0.975, 3)
    const lib = sens.detect(1.5, 0), con = sens.detect(1.5, 2), loud = sens.detect(3, 0)
    expect(lib.hit).toBeGreaterThan(con.hit)
    expect(lib.falseAlarm).toBeGreaterThan(con.falseAlarm)
    expect(loud.hit).toBeGreaterThan(lib.hit)
    expect(loud.falseAlarm).toBe(lib.falseAlarm)
    expect(lib.hit + lib.miss).toBeCloseTo(100, 6)
  })
  it('loses the right part of the view after each cut', () => {
    expect(vis.sees('nerveL')).toEqual({ L: { left: false, right: false }, R: { left: true, right: true } })
    expect(vis.sees('chiasm')).toEqual({ L: { left: false, right: true }, R: { left: true, right: false } })
    expect(vis.sees('tractR')).toEqual({ L: { left: false, right: true }, R: { left: false, right: true } })
    expect(vis.brainSide('left')).toBe('right')
    expect(vis.seen(false, true)).toBe('nothing')
    expect(vis.barCell(0)).toBe(100)
  })
  it('maps pitch on the cochlea and sound to a side', () => {
    expect(hear.pitchAt(0)).toBeCloseTo(20, 0)
    expect(hear.pitchAt(1)).toBeGreaterThan(20000)
    expect(hear.placeOf(hear.pitchAt(0.5))).toBeCloseTo(0.5, 6)
    expect(hear.earDelay(0)).toBe(0)
    expect(hear.earDelay(90)).toBeGreaterThan(600)
    expect(hear.gain()).toBeGreaterThan(20)
  })
  it('spins, stops and feels the wrong way', () => {
    expect(othr.spin(4)).toBe(0)
    expect(othr.spin(6)).toBeGreaterThan(0.8)
    expect(Math.abs(othr.spin(24.9))).toBeLessThan(0.05)
    expect(othr.spin(26)).toBeLessThan(-0.7)
    expect(othr.gate(80, 100)).toBeLessThan(othr.gate(80, 0))
    expect(othr.arrives(1)).toBe(1)
  })
  it('keeps a friend the same size when depth is known', () => {
    expect(perc.judged(perc.retinal(6, 12), 12)).toBe(6)
    expect(perc.judged(perc.retinal(6, 12), 3)).toBe(1.5)
    expect(perc.slide(100, 1)).toBeGreaterThan(perc.slide(100, 10))
    expect(perc.phi(120)).toBe('one light that jumps')
  })
})

describe('learn: 1D fuel models', () => {
  it('drives a pathway like a river, not like a jar', () => {
    const jar = fub.tanks(30, false), cell = fub.tanks(30, true)
    expect(jar.a - jar.b).toBeCloseTo(0, 2)
    expect(cell.a - cell.b).toBeGreaterThan(20)
    expect(fub.drive(100, 1)).toBeLessThan(0)
    expect(fub.gFromK(1)).toBeCloseTo(0)
    expect(fub.joined(14)).toBeCloseTo(-16.5)
    expect(fub.recharges()).toBe(1000)
  })
  it('compares the sugars correctly', () => {
    expect(suf.differs('galactose')).toEqual([4])
    expect(suf.differs('mannose')).toEqual([2])
    expect(suf.differs('fructose')).toEqual([])
    expect(suf.SUGARS.every((x) => suf.isD(x.id))).toBe(true)
    expect(suf.LINKS.filter((x) => !x.human).map((x) => x.id)).toEqual(['cellulose'])
  })
  it('keeps the books of glycolysis', () => {
    expect(gly.ledger(5)).toEqual({ atp: -2, nadh: 0 })
    expect(gly.ledger(10)).toEqual({ atp: 2, nadh: 2 })
    expect(gly.valves()).toEqual([1, 3, 10])
    expect([1, 2, 3, 4, 5, 6].filter(gly.lostAtPdh)).toEqual([3, 4])
    expect(gly.CORI.muscle + gly.CORI.liver).toBe(-4)
  })
  it('steers PFK-1 and the way back in opposite directions', () => {
    const rest = { atp: 80, amp: 5, f26: 10, citrate: 50 }, work = { atp: 40, amp: 80, f26: 10, citrate: 10 }, fed = { ...rest, f26: 100 }
    expect(met.pfk(work)).toBeGreaterThan(met.pfk(rest) + 40)
    expect(met.pfk(fed)).toBeGreaterThan(met.pfk(rest) + 40)
    expect(met.fbpase(rest)).toBeGreaterThan(met.fbpase(work) + 40)
    expect(met.fbpase({ ...rest, citrate: 100 })).toBeGreaterThan(met.fbpase(rest))
    expect(met.fbpase(rest)).toBeGreaterThan(met.fbpase(fed) + 40)
    expect(met.flow([10, 10])).toBeCloseTo(500)
    expect(met.doubling([10, 1, 10], 1)).toBeGreaterThan(10 * met.doubling([10, 1, 10], 0) - 5)
    expect(met.fromStore(true) - met.fromStore(false)).toBe(1)
  })
  it('counts one turn of the citric acid cycle', () => {
    expect(cit.tally(8)).toEqual({ nadh: 3, fadh2: 1, gtp: 1, co2: 2 })
    expect(cit.worth(cit.tally(8))).toBe(10)
    expect(cit.worth(cit.START.pyruvate)).toBe(12.5)
    expect(cit.worth(cit.START.glucose)).toBe(25)
    let c = 4
    cit.CYCLE.forEach((x, i) => { c += (i === 0 ? 2 : 0) - (x.co2 ? 1 : 0); expect(x.carbons).toBe(c) })
    expect(cit.kept('carbonyl', 1)).toBe(1)
    expect(cit.kept('carbonyl', 2)).toBe(0)
    expect([2, 3, 4].map((n) => cit.kept('methyl', n))).toEqual([1, 0.5, 0.25])
    expect(cit.GATE.ca.open).toBe(true)
    expect(cit.GATE.atp.open).toBe(false)
  })
})

describe('learn: 1D fat, respiration and whole-body models', () => {
  it('counts the ATP from fatty acids', () => {
    expect(fat.burn(16)).toEqual({ rounds: 7, acetyl: 8, propionyl: 0, atp: 106 })
    expect(fat.burn(16, true).atp).toBe(104.5)
    expect(fat.burn(18).atp).toBe(120)
    expect(fat.burn(17)).toMatchObject({ rounds: 7, acetyl: 7, propionyl: 1 })
    expect(fat.build(16)).toEqual({ acetyl: 8, atp: 7, nadph: 14 })
  })
  it('never builds and burns fat at full speed together', () => {
    for (let i = 0; i <= 100; i += 10) { const f = fat.fatSwitch(i); expect(f.building + f.burning).toBeCloseTo(100) }
    expect(fat.fatSwitch(90).burning).toBeLessThan(10)
    expect(fat.brainKetones(0)).toBe(0)
    expect(fat.brainKetones(40)).toBeCloseTo(2 / 3, 2)
  })
  it('turns falling electrons into protons and ATP', () => {
    expect(res.fall(-0.32, 0.82)).toBeCloseTo(-220, 0)
    expect(res.pumped('NADH')).toBe(10)
    expect(res.pumped('FADH₂')).toBe(6)
    expect(res.atpPer('NADH')).toBe(2.5)
    expect(res.atpPer('FADH₂')).toBe(1.5)
    expect(res.bill('glycerol').total).toBe(30)
    expect(res.bill('malate').total).toBe(32)
  })
  it('knows what poisons do', () => {
    const n = res.mito('none')
    expect(res.mito('uncoupler').o2).toBeGreaterThan(n.o2)
    expect(res.mito('uncoupler').atp).toBeLessThan(n.atp)
    expect(res.mito('oligomycin').gradient).toBeGreaterThan(n.gradient)
    expect(res.mito('oligomycin').o2).toBeLessThan(n.o2)
    expect(res.mito('rotenone', 'succinate')).toEqual(n)
    expect(res.mito('antimycin', 'succinate').atp).toBe(0)
  })
  it('switches fuels through a fast', () => {
    for (const h of [0, 2, 10, 30]) { const s = fus.supply(h); expect(s.food + s.glycogen + s.gluconeogenesis).toBeCloseTo(100) }
    expect(fus.supply(1).food).toBeGreaterThan(80)
    expect(fus.supply(36).gluconeogenesis).toBeGreaterThan(95)
    expect(fus.hormones(0.5).insulin).toBeGreaterThan(fus.hormones(8).insulin)
    expect(fus.rq(6, 12, 6)).toBe(1)
    expect(fus.rq(16, 32, 2)).toBeCloseTo(0.696, 2)
    expect(fus.bmi(81, 1.8)).toBeCloseTo(25)
    expect(fus.mass(0, 2100)).toBe(80)
    expect(fus.mass(5000, 2100)).toBeCloseTo(70, 0)
  })
})

describe('learn: 4D sound, light, spectra and lenses', () => {
  it('works out sound: decibels, Doppler, standing waves, echoes and shock cones', () => {
    expect(snd.decibels(1e-3)).toBeCloseTo(90)
    expect(snd.decibels(snd.fromDecibels(60))).toBeCloseTo(60)
    expect(snd.spread(1, 1) / snd.spread(1, 2)).toBeCloseTo(4)
    expect(snd.doppler(600, 40, 0)).toBeCloseTo(680)
    expect(snd.doppler(600, -40, 0)).toBeLessThan(600)
    expect(snd.echoShift(1000, 0, 340)).toBeCloseTo(0)
    expect(snd.fits('closed', 1, 0.5, 340)).toEqual(expect.objectContaining({ f: 170 }))
    expect(snd.depth(26)).toBeCloseTo(20.02)
    expect(snd.cone(2)).toBeCloseTo(30)
    expect(snd.cone(0.9)).toBeNull()
  })
  it('works out light: photons, fringes, films and polarizers', () => {
    expect(lig.photon(620)).toBeCloseTo(2)
    expect(lig.colorOf(300)).toBeNull()
    expect(lig.spacing(550, 0.14, 0.7)).toBeCloseTo(2.75)
    expect(lig.filters(60)).toBeCloseTo(12.5)
    expect(lig.filters(90)).toBeCloseTo(0)
  })
  it('works out lenses, mirrors and glasses', () => {
    expect(ray.refract(1.33, 1, 60)).toBeNull()
    expect(ray.critical(1.33, 1)).toBeCloseTo(48.75, 1)
    expect(ray.critical(1, 1.33)).toBeNull()
    expect(ray.image(50, 200)!.i).toBeCloseTo(66.67, 1)
    expect(ray.image(5, 6)).toEqual(expect.objectContaining({ real: true }))
    expect(ray.image(5, 6)!.m).toBeCloseTo(-5)
    expect(ray.image(-45, 15)!.i).toBeCloseTo(-11.25)
    expect(ray.image(10, 10)).toBeNull()
    expect(ray.forFar(0.5)).toBeCloseTo(-2)
    expect(ray.forNear(1)).toBeCloseTo(3)
    expect(ray.focus(3, -3)).toBeCloseTo(1)
  })
  it('works out how molecules answer light', () => {
    expect(spe.vibration(1, 'H')).toBeGreaterThan(spe.vibration(3, 'C'))
    expect(spe.vibration(3, 'C')).toBeGreaterThan(spe.vibration(2, 'C'))
    expect(spe.vibration(2, 'O')).toBeCloseTo(1724, -1)
    const acetone = spe.IR.find((m) => m.id === 'acetone')!
    expect(spe.transmit(acetone.peaks, 1715)).toBeLessThan(0.1)
    expect(spe.transmit(acetone.peaks, 3350)).toBeGreaterThan(0.9)
    expect(spe.CHAIN.every((nm, i) => i === 0 || nm > spe.CHAIN[i - 1])).toBe(true)
    expect(spe.seenFor(258)).toBeNull()
    expect(spe.seenFor(450)!.seen).toBe('orange')
    expect(spe.pascal(3)).toEqual([1, 3, 3, 1])
    expect(spe.ppm(2000, 400)).toBe(5)
  })
})

describe('learn: 8A self and identity', () => {
  it('overlaps the real and the ideal self, and reads the mirror study', () => {
    expect(slf.overlap(0)).toBe(100)
    expect(slf.overlap(160)).toBe(0)
    expect(slf.overlap(60)).toBeGreaterThan(slf.overlap(100))
    expect(slf.relativeDrop(slf.MIRROR[0].without, slf.MIRROR[0].with)).toBeCloseTo(56.4, 1)
    expect(slf.PLACES.every((p) => (slf.BADGES as readonly string[]).includes(p.loud))).toBe(true)
  })
  it('sorts Marcia, Kohlberg and Cooley', () => {
    expect(idn.status(true, true)).toBe('achievement')
    expect(idn.status(true, false)).toBe('moratorium')
    expect(idn.status(false, true)).toBe('foreclosure')
    expect(idn.status(false, false)).toBe('diffusion')
    expect([1, 2, 3, 4, 5, 6].map(idn.levelOf)).toEqual([0, 0, 1, 1, 2, 2])
    expect(idn.feeling(5, -3)).toBe(-3)
    expect(idn.ERIKSON).toHaveLength(8)
  })
})

describe('learn: 2B bacteria and viruses', () => {
  it('keeps the swan-neck broth clear and stains cells the way Gram did', () => {
    expect(cth.cloudy(true, 'swan', 30)).toBe(false)
    expect(cth.cloudy(true, 'open', 3)).toBe(true)
    expect(cth.cloudy(false, 'swan', 3)).toBe(true)
    const all = { violet: true, iodine: true, alcohol: true, safranin: true }
    expect(pro.gram('thick', all)).toBe('purple')
    expect(pro.gram('thin', all)).toBe('red')
    expect(pro.gram('thick', { ...all, iodine: false })).toBe('red')
    expect(pro.gram('thin', { ...all, alcohol: false })).toBe('purple')
    expect(pro.gram('thin', { ...all, safranin: false })).toBe('colorless')
  })
  it('grows bacteria: lag, doubling, phases, swimming and resistance', () => {
    expect(gro.cells(5, 180, 40, 20)).toBe(80)
    expect(gro.cells(10, 180, 20)).toBe(5120)
    expect(gro.cells(100, 10, 30, 20)).toBe(100)
    expect([1, 6, 15, 30].map((t) => gro.flask(t, 3, 0.5).phase)).toEqual(['lag', 'log', 'stationary', 'death'])
    expect(gro.swim('stuck', 50)).toHaveLength(1)
    const end = (k: 'normal' | 'blind') => gro.swim(k, 90).at(-1)![0]
    expect(end('normal')).toBeGreaterThan(end('blind'))
    expect(gro.survivors(5).share).toBeGreaterThan(gro.survivors(2).share)
    expect(gro.survivors(8).easy + gro.survivors(8).tough).toBe(0)
  })
  it('moves genes between bacteria and sorts viruses', () => {
    expect(bge.efficiency(150, 0.01, 1000, 100)).toBeCloseTo(1.5e5)
    expect(bge.arrives('transformation', 'DNase')).toBe(false)
    expect(bge.arrives('conjugation', 'filter')).toBe(false)
    expect(bge.arrives('transduction', 'DNase')).toBe(true)
    expect(bge.arrives('transduction', 'antibody')).toBe(false)
    expect(bge.arrived(20)).toEqual(['leu', 'pro', 'lac'])
    expect(vir.tool(0.1)).toBe('electron microscope')
    expect(vir.nearest(2).name).toBe('E. coli')
    expect(vir.survives('enveloped')).toBe(false)
    expect(vcy.lysogen(3, false)).toEqual({ cells: 8, phages: 0 })
    expect(vcy.lysogen(3, true)).toEqual({ cells: 0, phages: 800 })
    expect(vcy.STAGES.filter((_, i) => vcy.runs(3, i))).toEqual(['docks', 'gets in', 'RNA → DNA'])
    expect(vcy.prions(0)).toBe(1)
    expect(vcy.prions(15)).toBe(60)
  })
})

describe('learn: 5C separations', () => {
  it('moves charged molecules to the water and picks the distillation', () => {
    expect(sep.ionized('carboxylic acid', 'NaHCO₃')).toBe(true)
    expect(sep.ionized('phenol', 'NaHCO₃')).toBe(false)
    expect(sep.ionized('phenol', 'NaOH')).toBe(true)
    expect(sep.ionized('amine', 'HCl')).toBe(true)
    expect(sep.ionized('neutral', 'NaOH')).toBe(false)
    expect(sep.left(4, 100, 100, 1)).toBeCloseTo(0.2)
    expect(sep.left(4, 100, 100, 2)).toBeCloseTo(1 / 9)
    expect([sep.distillation(60, 100), sep.distillation(80, 95), sep.distillation(180, 230)]).toEqual(['simple', 'fractional', 'vacuum'])
    expect(sep.rf(0.1, 0.4)).toBeGreaterThan(sep.rf(0.7, 0.4))
    expect(sep.rf(0.7, 0.8)).toBeGreaterThan(sep.rf(0.7, 0.4))
  })
  it('sorts proteins by size, charge and fit, and adds up the purification', () => {
    expect(sep.sizeOrder()).toEqual(['D', 'C', 'B', 'A'])
    expect(sep.PROTEINS.filter((p) => sep.sticks(p, 'cation', 7)).map((p) => p.id)).toEqual(['A', 'D'])
    expect(sep.PROTEINS.filter((p) => sep.sticks(p, 'affinity', 7)).map((p) => p.id)).toEqual(['B'])
    expect(sep.bands(false, false)).toEqual([250])
    expect(sep.bands(true, true)).toEqual([100, 50])
    expect(sep.focused(9, 0)).toBe(7)
    expect(sep.focused(9, 20)).toBeCloseTo(9, 2)
    expect(sep.fold(4)).toBeCloseTo(75)
    expect(sep.yieldOf(4)).toBeCloseTo(16.9, 1)
  })
})

describe('learn: 9A society', () => {
  it('keeps the theories, exchange and tension models consistent', () => {
    expect(thy.LENSES.filter((l) => l.level === 'macro').map((l) => l.id)).toEqual(['functionalism', 'conflict theory'])
    expect(thy.tension(25)).toBe(0)
    expect(thy.tension(90)).toBeGreaterThan(thy.tension(70))
    expect([thy.stays(7, 3, 2), thy.stays(4, 3, 2)]).toEqual([true, false])
  })
  it('moves pupils by belief and schools by property tax', () => {
    expect(ins.path(0)).toEqual([50, 50, 50, 50, 50, 50, 50])
    expect(ins.path(-5)[6]).toBeLessThan(ins.path(5)[6])
    expect(ins.budget(100, 0) / ins.budget(500, 0)).toBeCloseTo(0.2)
    expect(ins.budget(100, 8) / ins.budget(500, 8)).toBeGreaterThan(0.5)
    expect(ins.SCHOOLS[1].gain - ins.SCHOOLS[0].gain).toBe(ins.SCHOOLS[3].gain - ins.SCHOOLS[2].gain)
  })
  it('shows culture lag, the dip abroad, and milk genes rising only with herds', () => {
    expect(cul.lag(6, 0)).toBe(0)
    expect(cul.lag(7, 4)).toBeGreaterThan(cul.lag(15, 4))
    expect(cul.mood(4)).toBeLessThan(cul.mood(0))
    expect(cul.mood(12)).toBeCloseTo(8.5)
    expect(cul.milk(0, 400)).toBeCloseTo(cul.milk(0, 0))
    expect(cul.milk(0.04, 300)).toBeGreaterThan(0.9)
  })
  it('sorts cards with a reason after each answer', () => {
    render(<SortLab label="Being sick" cards={ins.SICK} options={['Right', 'Duty']} />)
    fireEvent.click(screen.getByRole('button', { name: 'Duty' }))
    expect(screen.getByRole('status')).toHaveTextContent('Rather: Right.')
    fireEvent.click(screen.getByRole('button', { name: 'Next' }))
    expect(screen.getByText('You should see a doctor and follow the advice.')).toBeInTheDocument()
  })
  it('gives every sorting card one of the offered answers', () => {
    const sets: [readonly { pick: string }[], string[]][] = [
      [thy.MACHINE, ['Manifest function', 'Latent function', 'Dysfunction']],
      [ins.AUTHORITY, ['Traditional', 'Charismatic', 'Rational-legal', 'Power without authority']],
      [ins.HEALTH, ['Sick role', 'Medicalization', 'Illness experience', 'Social epidemiology']],
      [cul.GROUPS, ['Subculture', 'Counterculture', 'Main culture']],
      [cul.MOVES, ['Transmission', 'Diffusion']],
    ]
    for (const [cards, options] of sets) for (const c of cards) expect(options).toContain(c.pick)
  })
})

describe('learn: 2C division and development', () => {
  it('doubles DNA in S while the chromosome count stays, and stops healthy cells when the dish is full', () => {
    expect([mit.phaseAt(4).id, mit.phaseAt(11).id, mit.phaseAt(20).id, mit.phaseAt(23).id]).toEqual(['G1', 'S', 'G2', 'M'])
    expect([mit.dna(5), mit.dna(15), mit.dna(20)]).toEqual([2, 3, 4])
    expect([mit.chromatids(5), mit.chromatids(20)]).toEqual([46, 92])
    expect(mit.CYCLINS[2].at(23)).toBe(100)
    expect(mit.CYCLINS[2].at(24)).toBe(0)
    expect([mit.dish(8, false), mit.dish(8, true)]).toEqual([64, 256])
    expect(mit.hours(0.3, 24)).toBeCloseTo(7.2)
    for (const f of mit.FLOW) expect(f.g1 + f.s + f.g2m).toBe(100)
  })
  it('needs one hit for the gas and two for the brake', () => {
    expect([onc.runaway(0, 1), onc.runaway(1, 0), onc.runaway(0, 2), onc.runaway(1, 2)]).toEqual([0, 1, 1, 2])
    expect(onc.lost(5, 1)).toBeGreaterThan(50)
    expect(onc.lost(5, 0)).toBeLessThan(1)
  })
  it('counts gametes and the feedback of birth', () => {
    expect(gam.COUNTS.map((c) => c.dna)).toEqual([2, 4, 2, 1, 1])
    expect(gam.labor(8).at(-1)).toBe(100)
    for (const t of gam.TESTIS) expect(t.c1 + t.c2 + t.c4).toBe(100)
  })
  it('keeps the volume in cleavage and orders twins and sensitive weeks', () => {
    expect(emb.cells(4)).toBe(16)
    expect(emb.cells(3) * emb.radius(3) ** 3).toBeCloseTo(1)
    expect([emb.twins(2), emb.twins(5), emb.twins(10), emb.twins(14)]).toEqual(['two placentas, two sacs', 'one placenta, two sacs', 'one placenta, one sac', 'joined twins'])
    expect(emb.atRisk(1)).toEqual([])
    expect(emb.atRisk(5)).toEqual(['brain', 'heart', 'limbs', 'eyes'])
  })
  it('reads fate from the amount, matching the bead table, and stops at short telomeres', () => {
    for (const b of dev.BEADS.slice(0, 3)) {
      expect(Math.abs(dev.reach(0.25, b.src) - b.a)).toBeLessThan(1)
      expect(Math.abs(dev.reach(0.0625, b.src) - b.b)).toBeLessThan(1)
    }
    expect([dev.fate(dev.amount(60, 1)), dev.fate(dev.amount(60, 2)), dev.fate(dev.amount(160, 1))]).toEqual(['B', 'A', 'C'])
    expect([dev.senescent(40, false), dev.senescent(50, false), dev.senescent(80, true)]).toEqual([false, true, false])
  })
})

describe('learn: 6B attention to language', () => {
  it('fits two tasks into attention only when they are easy, different or practiced', () => {
    expect(foc.together(0, 2, false)).toBe(100)
    expect(foc.together(0, 1, false)).toBeLessThan(foc.together(0, 3, false))
    expect(foc.together(1, 4, false)).toBeLessThan(foc.together(0, 3, false))
    expect(foc.together(0, 3, true)).toBeGreaterThan(foc.together(0, 3, false))
    expect(foc.STREAMS.follow).toHaveLength(foc.STREAMS.ignore.length)
    for (const w of foc.QUIZ) expect((foc.STREAMS.ignore as readonly string[]).includes(w.w)).toBe(w.in)
    expect(foc.DRIVE[2].novice - foc.DRIVE[0].novice).toBe(290)
    expect(foc.DRIVE[2].pro - foc.DRIVE[0].pro).toBe(160)
  })
  it('keeps the juice, the conjunction rule and the curve honest', () => {
    expect(thk.height(300, 4)).toBeCloseTo(4 * thk.height(300, 8))
    expect([thk.zone(3, false), thk.zone(6, false), thk.zone(6, true), thk.zone(9, true)]).toEqual(['alone', 'not yet', 'with help', 'too hard'])
    for (const a of [0, 40, 100]) expect(thk.both(20, a)).toBeLessThanOrEqual(20)
    expect(thk.both(5, 40)).toBe(2)
    expect([thk.percentile(100), thk.percentile(115), thk.percentile(130), thk.percentile(85)]).toEqual([50, 84, 98, 16])
    expect([thk.oldIQ(10, 8), thk.oldIQ(12, 10)]).toEqual([125, 120])
    expect(thk.factorial(5)).toBe(120)
    expect(thk.crystal(70)).toBeGreaterThan(thk.fluid(70))
    expect(thk.plants('good')[0]).toBeGreaterThan(thk.plants('poor')[0])
  })
  it('sleeps five 90-minute cycles with N3 early and REM late', () => {
    expect(slp.NIGHT.reduce((s, [, m]) => s + m, 0)).toBe(450)
    expect(slp.total('REM') / 450).toBeCloseTo(0.222, 2)
    expect([slp.nightAt(40).stage, slp.nightAt(85).stage, slp.nightAt(445).stage, slp.nightAt(450).stage]).toEqual(['N3', 'REM', 'REM', 'awake'])
    expect([slp.nightAt(0).cycle, slp.nightAt(90).cycle, slp.nightAt(440).cycle]).toEqual([1, 2, 5])
    expect([slp.melatonin(3, 0), slp.melatonin(9, 6)]).toEqual([100, 100])
    expect(slp.melatonin(15, 0)).toBeLessThan(1)
    expect(slp.effect(5, 8)).toBeLessThan(slp.effect(5, 0))
    expect(slp.net(9, false)).toBeGreaterThan(slp.net(9, true))
  })
  it('drops recency after a pause and rewards spaced reviews', () => {
    expect(mem.recall(12, false)).toBeGreaterThan(85)
    expect(mem.recall(12, true)).toBeLessThan(30)
    expect(mem.recall(1, true)).toBe(mem.recall(1, false))
    expect(mem.keep(30, mem.PLANS.spaced)).toBeGreaterThan(mem.keep(30, mem.PLANS.crammed) + 30)
    expect([mem.savings(20, 12), mem.savings(25, 15)]).toEqual([40, 40])
    expect(mem.hits('Honey, sofa and tiger').filter(Boolean)).toHaveLength(2)
    expect(mem.GROUPS.join('')).toBe(mem.LETTERS)
    expect(mem.glow(0).slice(0, 5)).toEqual([100, 60, 60, 60, 25])
    mem.NET.forEach((n, i) => { for (const j of n[3]) expect((mem.NET[j][3] as readonly number[]).includes(i)).toBe(true) })
  })
  it('gives each aphasia its own pattern', () => {
    const f = (id: string) => { const a = lan.APHASIA.find((x) => x.id === id)!; return [a.fluent > 0.7, a.understands > 0.7, a.repeats > 0.7] }
    expect([f('Broca'), f('Wernicke'), f('arcuate'), f('both')]).toEqual([[false, true, false], [true, false, false], [true, true, false], [false, false, false]])
    expect(lan.grammar(3)).toBeGreaterThan(lan.grammar(18))
  })
  it('runs the memory list and the chunk test', async () => {
    const { ChunkLab } = await import('@/features/learn/content/remember/visuals')
    render(<ChunkLab />)
    fireEvent.change(screen.getByLabelText('What you remember'), { target: { value: 'fbi cia' } })
    fireEvent.click(screen.getByRole('button', { name: 'Compare' }))
    expect(screen.getByText('6 of 12')).toBeInTheDocument()
  })
})

describe('learn: 3B organ systems', () => {
  it('breathes by making room, and sets the pH with CO2', () => {
    expect(brt.chest(0).alveolar).toBe(0)
    expect(brt.chest(4).volume).toBeGreaterThan(brt.chest(0).volume)
    expect(brt.chest(4).pleural).toBeLessThan(brt.chest(4).alveolar)
    expect(brt.collapse(50, false)).toBeCloseTo(2 * brt.collapse(100, false))
    expect(brt.collapse(50, true)).toBe(brt.collapse(100, true))
    expect([brt.spiro(0), brt.spiro(2), brt.spiro(15), brt.spiro(19)].map((x) => +x.toFixed(2))).toEqual([2.4, 2.9, 5.9, 1.2])
    expect(brt.pH(1)).toBeCloseTo(7.4, 1)
    expect(brt.pH(0.5)).toBeLessThan(7.35)
    expect(brt.pH(2)).toBeGreaterThan(7.45)
    expect(brt.airO2(0)).toBe(160)
  })
  it('opens the heart valves in the right order', () => {
    expect([0, 0.08, 0.2, 0.36, 0.6].map((t) => hrt.beat(t).phase)).toEqual(['filling', 'tensing', 'ejecting', 'relaxing', 'filling'])
    for (let t = 0; t < 0.8; t += 0.01) { const b = hrt.beat(t); expect(b.av && b.semilunar).toBe(false) }
    const a = Array.from({ length: 81 }, (_, i) => hrt.aorta(i / 100))
    expect(Math.max(...a)).toBeGreaterThan(115)
    expect(Math.min(...a)).toBeGreaterThan(70)
  })
  it('gives blood, oxygen and pressure numbers that fit', () => {
    expect(hrt.TYPES.every((t) => hrt.fits('O−', t) && hrt.fits(t, 'AB+'))).toBe(true)
    expect(hrt.TYPES.filter((t) => hrt.fits(t, 'B−'))).toEqual(['O−', 'B−'])
    expect(hrt.sat(100)).toBeGreaterThan(97)
    expect(Math.round(hrt.sat(40))).toBeGreaterThan(70)
    expect(hrt.sat(20, 35)).toBeLessThan(hrt.sat(20))
    expect([Math.round(hrt.sat(30)), Math.round(hrt.sat(30, 19.5))]).toEqual([58, 77])
    expect(hrt.map(70, 70, 19)).toBe(93)
    expect([hrt.leak(24, 0), hrt.leak(13, 0) > 7]).toEqual([1, true])
    expect(hrt.EDEMA.slice(1).map((e) => e.cap - e.prot)).toEqual([12, 14, 1])
  })
  it('drains what capillaries leave behind, and answers faster the second time', () => {
    expect([lym.swelling(24, 100), lym.swelling(24, 0), lym.swelling(12, 50)]).toEqual([0, 3, 0.75])
    expect([imm.clones(0), imm.clones(10)]).toEqual([1, 1024])
    expect(imm.answer(5, false)).toBe(0)
    expect(imm.answer(5, true)).toBeGreaterThan(50)
    const top = (s: boolean) => Math.max(...Array.from({ length: 60 }, (_, d) => imm.answer(d, s)))
    expect(top(true)).toBeGreaterThan(5 * top(false))
    for (const c of imm.CASES) if (c.t !== 'none') expect((c.mhc === 'MHC I' ? 1 : 2) * Number(c.t.slice(2))).toBe(8)
    expect(imm.joined(40, 23, 6)).toBe(5520)
  })
  it('digests by pH, surface and water balance', () => {
    expect([dig.surface(8), dig.surface(512)].map(Math.round)).toEqual([2, 8])
    expect(dig.activity(2, 2, 1.1)).toBe(100)
    expect(dig.activity(2, 8, 1.1)).toBeLessThan(1)
    expect(Math.round(dig.area(3) / dig.area(0))).toBe(600)
    expect(Math.round((1 - dig.WATER[1].l / dig.WATER[0].l) * 100)).toBe(83)
    expect((20 - dig.TUBES[3].left) / (20 - dig.TUBES[2].left)).toBe(3.4)
  })
  it('filters, takes back and concentrates', () => {
    expect(kid.net(kid.glom(1, 1))).toBe(10)
    expect(kid.net(kid.glom(1.2, 1))).toBeLessThan(10)
    expect(kid.net(kid.glom(1, 1.2))).toBeGreaterThan(10)
    expect([kid.lost(100), kid.lost(400)]).toEqual([0, 125])
    expect([kid.liters(0), kid.liters(100)]).toEqual([10, 0.5])
    expect(kid.excreted(80, 50, 15)).toBe(45)
    expect(kid.CLEAR.map((c) => Math.round(kid.clearance(c.p, c.u)))).toEqual([120, 0, 60, 600])
  })
  it('runs a cycle, a twitch and a sarcomere', () => {
    const days = Array.from({ length: 28 }, (_, i) => i + 1)
    const peak = (f: (d: number) => number) => days.reduce((a, b) => (f(b) > f(a) ? b : a))
    expect([peak(rpr.lh), peak(rpr.estrogen), peak(rpr.progesterone)]).toEqual([13, 12, 21])
    expect(rpr.progesterone(28)).toBeLessThan(10)
    expect(rpr.progesterone(28, true)).toBeGreaterThan(80)
    const top = (hz: number) => Math.max(...Array.from({ length: 200 }, (_, i) => mus.force(i / 200, hz)))
    expect(top(50)).toBeGreaterThan(4 * top(4))
    expect(top(50)).toBeLessThan(160)
    for (const t of [0, 5, 30, 90, 180]) { const f = mus.fuel(t); expect(Math.round(f.cp + f.g + f.ox)).toBe(100) }
    const b = sar.bands(2.6)
    expect([b.A, +b.I.toFixed(1), +b.H.toFixed(1)]).toEqual([1.6, 1, 0.6])
    expect([sar.tension(2.1), sar.tension(3.6)]).toEqual([100, 0])
    expect(sar.open(0.1)).toBeLessThan(1)
    expect(sar.open(3)).toBeGreaterThan(95)
  })
  it('keeps calcium steady and cools by evaporation', () => {
    expect(bon.pth(8)).toBeGreaterThan(0.9)
    expect(bon.calcitonin(8)).toBeLessThan(0.05)
    expect(bon.pth(12)).toBeLessThan(0.05)
    expect(bon.calcitonin(12)).toBeGreaterThan(0.9)
    expect(bon.mass(75, true)).toBeLessThan(bon.mass(75, false) - 10)
    expect(bon.mass(30, true)).toBe(bon.mass(30, false))
    expect(Math.round((100 * (bon.DISH[1].n - bon.DISH[4].n)) / bon.DISH[1].n)).toBe(95)
    expect(ski.wide(38)).toBeGreaterThan(0.9)
    expect(ski.wide(0)).toBeLessThan(0.05)
    expect(ski.shiver(-5)).toBeGreaterThan(0.9)
    expect(ski.ROOM.map((r) => Math.round(ski.cooled(r.sweat, r.drip)))).toEqual([1080, 600, 960])
  })
})

describe('learn: 8B judging others', () => {
  it('reads the three clues, the order of words, and the loops', () => {
    expect(atr.kelley(true, false, false).who).toBe('Mia')
    expect(atr.kelley(true, true, true).who).toBe('the film')
    expect(atr.kelley(false, true, true).who).toMatch(/circumstances/)
    expect(atr.impression(true, 0)).toBeGreaterThan(60)
    expect(atr.impression(true, 14)).toBeLessThan(40)
    const c = atr.CRASH, lead = (i: number) => c[i].p - c[i].s
    expect(+(lead(3) - lead(2)).toFixed(1)).toBe(4.3)
    expect(prj.iat(0, false)).toBe(prj.iat(0, true))
    expect((100 * (prj.WORK[2].a - prj.WORK[2].b)) / prj.WORK[2].a).toBe(32)
    expect(ste.strength(5, -1)).toBeGreaterThan(ste.strength(1, -1))
    expect(ste.strength(5, 0)).toBe(0)
    expect(ste.score(3, true)).toBeLessThan(ste.score(0, true))
    expect(ste.score(3, false)).toBe(ste.score(0, false))
    expect(Math.round((100 * (ste.TEST[1].x - ste.TEST[0].x)) / ste.TEST[1].x)).toBe(22)
  })
})

describe('learn: 6C emotion and stress', () => {
  it('orders the theories, bends the arousal curve and runs two waves', () => {
    const t = Object.fromEntries(emo.THEORIES.map((x) => [x.id, x]))
    expect(t['James-Lange'].body).toBeLessThan(t['James-Lange'].fear)
    expect(t['Cannon-Bard'].body).toBe(t['Cannon-Bard'].fear)
    expect(t['Schachter-Singer'].mind).toBeLessThan(t['Schachter-Singer'].fear)
    expect(t.Lazarus.mind).toBeLessThan(t.Lazarus.body)
    const best = (hard: boolean) => Array.from({ length: 21 }, (_, i) => i / 2).reduce((a, b) => (emo.perform(b, hard) > emo.perform(a, hard) ? b : a))
    expect(best(true)).toBeLessThan(best(false))
    expect(Math.round(100 * (1 - emo.CORD[2].hr / emo.CORD[0].hr))).toBe(88)
    expect(str.adrenaline(3)).toBeGreaterThan(str.adrenaline(60))
    expect(str.cortisol(20)).toBeGreaterThan(str.cortisol(1))
    expect([str.gas(0.5), str.gas(4), str.gas(10)]).toEqual(['alarm', 'resistance', 'exhaustion'])
    expect(str.appraise(2, true).t).toBe('Challenge')
    for (let m = -10; m <= 120; m += 5) expect(Math.max(str.adrenaline(m), str.cortisol(m))).toBeLessThanOrEqual(100)
  })
})

describe('learn: 7C learning and change', () => {
  it('habituates, conditions, extinguishes and recovers', () => {
    expect(hab.respond(8, 'mild', true)).toBeLessThan(20)
    expect(hab.respond(9, 'mild', true)).toBeGreaterThan(60)
    expect(hab.respond(9, 'mild', false)).toBeLessThan(20)
    expect(hab.respond(6, 'strong', false)).toBeGreaterThan(hab.respond(1, 'strong', false))
    const run = (acts: con.Act[]) => acts.reduce(con.step, con.START)
    const six = Array<con.Act>(6).fill('pair'), out = Array<con.Act>(6).fill('alone')
    const learned = con.answer(run(six)), gone = con.answer(run([...six, ...out])), back = con.answer(run([...six, ...out, 'rest']))
    expect(learned).toBeGreaterThan(80)
    expect(gone).toBeLessThan(10)
    expect(back).toBeGreaterThan(gone + 15)
    expect(back).toBeLessThan(learned)
    expect(con.presses(1, 30)).toBeGreaterThan(con.presses(0, 30))
    expect(con.presses(0, 30)).toBeGreaterThan(con.presses(2, 30))
    expect(con.presses(2, 30)).toBeGreaterThan(con.presses(3, 30))
    expect(con.maze(10, 2)).toBeGreaterThan(6)
    expect(con.maze(13, 2)).toBeLessThan(3.5)
  })
  it('needs all four steps, persuades by two routes, and pays badly for a lie', () => {
    expect(mdl.missing([true, true, false, false])).toBe(2)
    expect(mdl.missing([true, true, true, true])).toBe(-1)
    expect(mdl.fire('see', true)).toBeGreaterThan(mdl.fire('see', false))
    const d = (inv: boolean) => prs.persuade(inv, true, false).now - prs.persuade(inv, false, false).now
    expect(d(true)).toBeGreaterThan(4 * d(false))
    const c = prs.persuade(true, true, true), p = prs.persuade(false, true, true)
    expect(c.later - 5).toBeGreaterThan(p.later - 5)
    expect(prs.dissonance(1)).toBeGreaterThan(3 * prs.dissonance(20))
  })
})

describe('learn: 8C social interaction', () => {
  it('counts ties, spreads responsibility and follows Hamilton', () => {
    expect([2, 3, 4, 10].map(sty.ties)).toEqual([1, 3, 6, 45])
    expect(sty.JOBS.reduce((s, j) => s + j.n, 0)).toBe(200)
    expect(stg.READ[2].short).toBeGreaterThan(stg.READ[1].short)
    expect(beh.one(1)).toBe(80)
    expect(beh.one(8)).toBeLessThan(beh.one(2))
    for (let n = 1; n <= 12; n++) { expect(beh.anyone(n)).toBeGreaterThanOrEqual(beh.one(n) - 1e-9); expect(beh.anyone(n)).toBeLessThanOrEqual(100) }
    expect(beh.helps(0.5, 3, 1)).toBe(true)
    expect(beh.helps(0.125, 3, 1)).toBe(false)
  })
  it('lets the bird choose the better rate and balances hawks and doves', () => {
    const at = (w: number) => { const f = beh.far(w); return beh.rate(f.gain, f.cost, f.min) }, near = beh.rate(beh.NEAR.gain, beh.NEAR.cost, beh.NEAR.min)
    expect(at(0)).toBeGreaterThan(near)
    expect(at(12)).toBeLessThan(near)
    expect(beh.hawk(0.1)).toBeGreaterThan(beh.dove(0.1))
    expect(beh.hawk(0.9)).toBeLessThan(beh.dove(0.9))
    expect(beh.hawk(beh.PRIZE / beh.HURT)).toBeCloseTo(beh.dove(beh.PRIZE / beh.HURT))
  })
  it('keeps feeling and act apart, and lets power decide on the harm', () => {
    expect(new Set([true, false].flatMap((f) => [true, false].map((d) => dsc.merton(f, d).t))).size).toBe(4)
    expect(dsc.closed(50, 60)).toEqual({ red: 6, blue: 6 })
    const c = dsc.closed(90, 50)
    expect(c.red).toBeGreaterThan(5 * c.blue)
    expect(dsc.closed(90, 0)).toEqual({ red: 0, blue: 0 })
  })
})

describe('learn: 9B population and change', () => {
  it('counts dependents and finds more than the sum at the crossing', () => {
    expect(ppl.dependency(20, 65, 15)).toBeCloseTo(53.8, 1)
    expect(ppl.extra).toBe(6)
  })
  it('lets deaths fall before births and moves populations by all four terms', () => {
    const grow = [0.5, 1.9, 3.5, 5].map((t) => shf.births(t) - shf.deaths(t))
    expect(grow[1]).toBeGreaterThan(5 * grow[0])
    expect(grow[2]).toBeLessThan(5)
    expect(grow[3]).toBeLessThan(0)
    const [first, , , , last] = shf.PYRAMID
    expect(first[0]).toBeGreaterThan(first[4])
    expect(last[0]).toBeLessThan(last[4])
    expect(shf.LANDS.map((l) => shf.growth(l.b, l.d, l.i, l.e))).toEqual([22, 6, 0])
    expect((1000 * shf.TOWN.births) / shf.TOWN.people).toBe(12)
    expect((1000 * shf.TOWN.births) / shf.TOWN.women).toBe(50)
    expect(shf.deprived(8, 5)).toBe(0)
    expect(shf.stay(80)).toBeLessThan(shf.stay(20))
  })
})

describe('learn: 10A inequality', () => {
  it('measures separation from 0 (mixed) to 100 (apart)', () => {
    expect(plc.dissim([80, 20], [30, 70])).toBeCloseTo(50)
    const d = (m: number) => { const s = plc.spread(m); return plc.dissim(s.blue, s.red) }
    expect([d(0), d(100)]).toEqual([0, 100])
  })
  it('moves the relative poverty line with the median, but not the absolute one', () => {
    expect(lad.poor(30, 60)).toEqual({ line: 30, relative: false, absolute: false })
    expect(lad.poor(30, 66)).toEqual({ line: 33, relative: true, absolute: false })
    expect(lad.poor(18, 30).absolute).toBe(true)
    for (let r = 1; r < 10; r++) expect(lad.health(r)).toBeGreaterThan(lad.health(r - 1))
    for (const f of lad.FLOW) expect(f.low + f.mid + f.top).toBe(100)
  })
  it('adds burdens up over the years and multiplies hurdles', () => {
    const all = hgp.CARDS.map((c) => c.id)
    const gap = (a: number) => hgp.load(a, all) - hgp.load(a, [])
    expect(gap(20)).toBe(0)
    expect(gap(50)).toBeGreaterThan(gap(30))
    expect(hgp.compare(30, 12)).toEqual({ ratio: 2.5, diff: 18 })
    expect(cgp.reach([])).toBe(100)
    expect(cgp.reach(['no insurance', 'clinic 2 hours away'])).toBeCloseTo(45)
  })
})

describe('learn: progress', () => {
  it('walks the path: lessons in order, then levels', () => {
    let r = EMPTY_LEARN
    expect(nextStep(r, SUBTOPICS)).toMatchObject({ kind: 'lesson', lesson: { id: sub.lessons[0].id }, resume: false })
    for (const l of sub.lessons) r = finishLesson(r, l.id, [2, 2])
    expect(subtopicState(r, sub)).toBe('done')
    expect(nextStep(r, SUBTOPICS)).toMatchObject({ kind: 'level', level: 1 })
    for (const q of sub.questions.filter((x) => x.level === 1)) r = answerQuestion(r, q.id, true)
    expect(levelState(r, sub.questions, 1).cleared).toBe(true)
    expect(nextStep(r, SUBTOPICS)).toMatchObject({ kind: 'level', level: 2 })
  })

  it('gives XP once, for real first answers, and survives bad saved data', () => {
    let r = finishLesson(EMPTY_LEARN, sub.lessons[0].id, [1, 2])
    const once = xpOf(r, SUBTOPICS)
    r = finishLesson(r, sub.lessons[0].id, [1, 2])
    expect(xpOf(r, SUBTOPICS)).toBe(once)
    const q = sub.questions[0].id
    r = answerQuestion(answerQuestion(r, q, false), q, true)
    expect(xpOf(r, SUBTOPICS)).toBe(once)
    expect(r.answers[q]).toMatchObject({ first: false, last: true, tries: 2 })
    expect(cleanLearn({ lessons: { x: { best: [9, 2], done: 5 } }, answers: [1], skipped: { '4E.1': 3 } })).toEqual({ v: 1, lessons: { x: { done: null, slide: 0, best: [2, 2] } }, answers: {}, skipped: {} })
    expect(cleanLearn(JSON.parse(JSON.stringify(r)))).toEqual(r)
  })

  it('logs a question the first time and again only after a week', () => {
    const t0 = new Date('2026-12-01T00:00:00Z')
    const r = answerQuestion(EMPTY_LEARN, 'q', true, t0)
    expect(countsForLog(EMPTY_LEARN, 'q')).toBe(true)
    expect(countsForLog(r, 'q', new Date('2026-12-02T00:00:00Z'))).toBe(false)
    expect(countsForLog(r, 'q', new Date('2026-12-09T00:00:00Z'))).toBe(true)
  })

  it('testing out moves the path on', () => {
    expect(skipTest(sub.questions).map((q) => q.level)).toEqual([1, 1, 2, 2, 3, 3, 4, 4])
    expect(subtopicState(skipSubtopic(EMPTY_LEARN, sub.code), sub)).toBe('skipped')
  })
})

/** Answers the question on screen by its option text, right or wrong. */
function choose(q: Question, right = true) {
  const at = right ? q.answer : (q.answer + 1) % 4
  const group = screen.getByRole('group', { name: 'Answer choices' })
  const why = q.why
  const buttons = [...group.querySelectorAll('button')]
  // Only plain-text options are matched here.
  const b = buttons.find((x) => x.textContent!.slice(1) === q.options[at])
  expect(b, `${q.options[at]} / ${why[at]}`).toBeTruthy()
  fireEvent.click(b!)
}

describe('learn: reset and look-around', () => {
  it('resets one lesson, keeping answers and points another finished lesson covers', () => {
    const [a, b] = sub.lessons
    const r = answerQuestion(finishLesson(finishLesson(EMPTY_LEARN, a.id, [1, 2]), b.id, [2, 2]), '4E.1-q1', true)
    const after = resetRecord(r, { lesson: a.id })
    expect(Object.keys(after.lessons)).toEqual([b.id])
    expect(after.answers).toEqual(r.answers)
    const gone = pointsToUntick(r, sub, { lesson: a.id })
    expect(gone.every((p) => a.covers.includes(p) && !b.covers.includes(p))).toBe(true)
    expect(resetRecord(skipSubtopic(r, '4E.1'), { subs: [sub] })).toEqual(EMPTY_LEARN)
  })
  it('remembers the switch and drops it cleanly', () => {
    const on = setLook(EMPTY_LEARN, true)
    expect(cleanLearn(JSON.parse(JSON.stringify(on))).look).toBe(true)
    expect(setLook(on, false)).toEqual(EMPTY_LEARN)
  })
})

describe('learn: pages', () => {
  it('map → subtopic → lesson: finishing ticks the Content Map and remembers it', async () => {
    open('/learn')
    expect(await screen.findByRole('heading', { name: 'Learn' })).toBeInTheDocument()
    fireEvent.click(await screen.findByRole('link', { name: /Your next lesson/ }))
    const lesson = sub.lessons[0]
    for (const s of lesson.slides) {
      if (s.kind === 'check') {
        await screen.findByRole('group', { name: 'Answer choices' })
        expect(screen.queryByRole('button', { name: /^(Next|Finish)$/ })).toBeNull()
        choose(s.question)
      } else {
        await screen.findByRole('heading', { name: s.title })
        if (s.kind === 'match' || s.kind === 'bubbles') {
          fireEvent.click(screen.getByRole('button', { name: 'Skip the game' }))
          continue
        }
      }
      fireEvent.click(await screen.findByRole('button', { name: /^(Next|Finish)$/ }))
    }
    expect(await screen.findByText('Lesson finished!')).toBeInTheDocument()
    expect(screen.getByText('2 of 2')).toBeInTheDocument()
    const repo = new LocalRepository()
    await waitFor(async () => {
      const topic = (await repo.listTopics()).find((t) => t.outline_code === '4E.1')
      expect(topic).toMatchObject({ covered_items: lesson.covers, study_status: 'learning' })
    })
    fireEvent.click(screen.getByRole('link', { name: /Back to Atomic Nucleus/ }))
    expect(await screen.findByText(/checks 2\/2/)).toBeInTheDocument()
  }, 20000)

  it('level questions ask how sure you are, then feed the Brain Model as recall', async () => {
    open('/learn/4E.1/level/1')
    const qs = sub.questions.filter((q) => q.level === 1)
    for (const [i, q] of qs.entries()) {
      await screen.findByText(q.prompt)
      choose(q, i > 0)
      fireEvent.click(screen.getByRole('button', { name: /Sure/ }))
      fireEvent.click(screen.getByRole('button', { name: /Next question|See how you did/ }))
    }
    expect(await screen.findByText('4 of 5 right')).toBeInTheDocument()
    expect(screen.getByText(/Level cleared/)).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /Relearn/ })).toBeInTheDocument()
    const repo = new LocalRepository()
    await waitFor(async () => expect(await repo.listAttempts()).toHaveLength(5))
    const attempts = await repo.listAttempts()
    expect(attempts.every((a) => a.source === learnSource(1) && a.confidence === 'certain')).toBe(true)
    expect(attempts.filter((a) => a.needs_review)).toHaveLength(1)
    const obs = observations({ answered: [], attempts, topics: await repo.listTopics(), cards: [], reviews: [], explains: [] })
    const recall = obs.filter((o) => o.dim === 'recall')
    expect(recall).toHaveLength(5)
    expect(recall[0].codes).toContain('4E.1')
    expect(obs.some((o) => o.dim === 'application')).toBe(false)
  }, 20000)

  it('looking around records nothing', async () => {
    open('/learn/4E.1')
    fireEvent.click(await screen.findByRole('switch', { name: 'Just looking around' }))
    expect(await screen.findByText(/Nothing counts/)).toBeInTheDocument()
    cleanup()
    open('/learn/lesson/4E.1-1')
    expect(await screen.findByText(/Nothing counts/)).toBeInTheDocument()
    for (let k = 0; k < sub.lessons[0].slides.length; k++) fireEvent.click(screen.getByRole('button', { name: /^(Next|Finish)$/ }))
    expect(screen.getByText('You were just looking around, so nothing was recorded.')).toBeInTheDocument()
    cleanup()
    open('/learn/4E.1/level/1')
    const q = sub.questions.find((x) => x.level === 1)!
    await screen.findByText(q.prompt)
    choose(q)
    expect(screen.queryByRole('button', { name: /Sure/ })).toBeNull()
    cleanup()
    const repo = new LocalRepository()
    expect(await repo.listAttempts()).toHaveLength(0)
    expect((await repo.listTopics()).find((t) => t.outline_code === '4E.1')?.covered_items ?? []).toEqual([])
    expect((await repo.getProfile())?.preferences?.learn).toEqual({ v: 1, lessons: {}, answers: {}, skipped: {}, look: true })
  }, 20000)

  it('start over clears the subtopic, its ticks and its logged answers, and nothing else', async () => {
    const repo = new LocalRepository()
    const l = sub.lessons[0]
    const learn = finishLesson(finishLesson(answerQuestion(EMPTY_LEARN, '4E.1-q1', false), l.id, [2, 2]), '4E.2-1', [1, 1])
    await repo.updateProfile({ preferences: { learn: learn as never } })
    const topic = await repo.createTopic({ name: 'Nucleus', outline_code: '4E.1', study_status: 'learning' })
    await repo.updateTopic(topic.id, { covered_items: l.covers })
    await repo.createAttempt({ is_correct: false, confidence: 'certain', source: learnSource(1), question_ref: '4E.1-q1' })
    await repo.createAttempt({ is_correct: true, confidence: 'certain', source: 'My own', question_ref: '4E.1-q1' })
    open('/learn/4E.1')
    fireEvent.click(await screen.findByRole('button', { name: 'Start over' }))
    expect(await screen.findByLabelText(/delete the logged answer/)).toBeChecked()
    fireEvent.click(screen.getByRole('button', { name: 'Reset everything here' }))
    expect(await screen.findByText(/starts fresh/)).toBeInTheDocument()
    await waitFor(async () => expect((await repo.listAttempts()).map((a) => a.source)).toEqual(['My own']))
    expect((await repo.listTopics()).find((t) => t.outline_code === '4E.1')).toMatchObject({ covered_items: [], study_status: 'not_started' })
    const saved = cleanLearn((await repo.getProfile())?.preferences?.learn)
    expect(Object.keys(saved.lessons)).toEqual(['4E.2-1'])
    expect(saved.answers).toEqual({})
  }, 20000)

  it('has lessons and questions for every AAMC subtopic, and draws every slide', async () => {
    expect(COURSE.filter((e) => !SUBTOPICS.some((x) => x.code === e.code && x.lessons.length > 0 && x.questions.length >= 16)).map((e) => e.code)).toEqual([])
    open('/learn/10A.4')
    expect(await screen.findByText(/Hurdles before the door/)).toBeInTheDocument()
    expect(screen.queryByText(/aren’t built yet/)).not.toBeInTheDocument()
    cleanup()
    open('/learn/concept/4')
    expect(await screen.findByText(/Motion Mountain/)).toBeInTheDocument()
    cleanup()
    for (const l of SUBTOPICS.flatMap((x) => x.lessons)) for (const s of l.slides) {
      const steps = s.kind === 'animate' ? s.steps.map((_, step) => <s.visual key={step} step={step} />) : s.kind === 'teach' || s.kind === 'explore' ? [s.visual?.()] : []
      const { unmount } = render(<>{steps}</>)
      unmount()
    }
  }, 20000)
})
