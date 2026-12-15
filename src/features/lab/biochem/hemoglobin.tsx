import { useState } from 'react'
import { Chart, sample, type Series } from '../Chart'
import { Chips, Readout, Slider, Toggle } from '../Controls'
import { between, fmt, pick, shuffled, type ChallengeItem, type LabModule, type PredictItem, type Rng } from '../types'
import { adjustedP50, HILL_HB, hill, P50_FETAL, P50_MYOGLOBIN, P50_NORMAL, pHFromPco2, po2For, type Bpg } from './models'

const ARTERIAL = 100
const TISSUE = 40

const curve = (p50: number, n: number) => sample((x) => hill(x, p50, n) * 100, 0, 120, 160)

function HemoglobinExplore() {
  const [pco2, setPco2] = useState(40)
  const [temp, setTemp] = useState(37)
  const [bpg, setBpg] = useState<Bpg>('normal')
  const [po2, setPo2] = useState(40)
  const [myo, setMyo] = useState(false)
  const [fetal, setFetal] = useState(false)
  const pH = pHFromPco2(pco2)
  const p50 = adjustedP50(pH, temp, bpg)
  const sat = hill(po2, p50, HILL_HB)
  const unload = (hill(ARTERIAL, p50, HILL_HB) - hill(TISSUE, p50, HILL_HB)) * 100
  const series: Series[] = [{ id: 'normal', label: 'Adult Hb, normal conditions', points: curve(P50_NORMAL, HILL_HB), tint: 12, faded: true }]
  series.push({ id: 'now', label: 'Adult Hb, your conditions', points: curve(p50, HILL_HB), tint: 7 })
  if (fetal) series.push({ id: 'fetal', label: 'Fetal Hb (HbF)', points: curve(P50_FETAL, HILL_HB), tint: 3 })
  if (myo) series.push({ id: 'myo', label: 'Myoglobin (n = 1)', points: curve(P50_MYOGLOBIN, 1), tint: 5 })
  const shift = p50 > P50_NORMAL * 1.02 ? 'Right shift → unloads more O₂' : p50 < P50_NORMAL * 0.98 ? 'Left shift → holds O₂ tighter' : 'Normal position'
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_17rem]">
      <div>
        <Chart
          title="Oxygen–hemoglobin dissociation curve"
          x={[0, 120]}
          y={[0, 100]}
          xLabel="pO₂ (mmHg)"
          yLabel="Saturation (%)"
          series={series}
          hLines={[{ at: 50, label: '50%', tint: 4 }]}
          vLines={[{ at: p50, label: `P50 ${fmt(p50)}`, tint: 7 }]}
          markers={[{ x: po2, y: sat * 100, tint: 1, label: `${fmt(sat * 100, 3)}%` }]}
          onDrag={(x) => setPo2(Math.round(x))}
        />
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Readout label="Blood pH" value={pH} color={4} />
          <Readout label="P50" value={p50} unit="mmHg" color={7} />
          <Readout label="O₂ unloaded 100→40 mmHg" value={`${fmt(unload, 3)}%`} color={2} />
          <Readout label="Curve" value={shift} color={1} />
        </div>
      </div>
      <div className="space-y-4">
        <Slider label="PCO₂" value={pco2} min={20} max={80} step={1} unit="mmHg" onChange={setPco2} color={4} hint="Sets pH through bicarbonate (Bohr effect)." />
        <Slider label="Temperature" value={temp} min={33} max={42} step={0.5} unit="°C" onChange={setTemp} color={6} />
        <div>
          <div className="mb-1 text-sm font-medium text-ink">2,3-BPG</div>
          <Chips label="2,3-BPG level" value={bpg} onChange={setBpg} options={[{ id: 'low', label: 'Low (stored blood)', color: 3 }, { id: 'normal', label: 'Normal', color: 12 }, { id: 'high', label: 'High (altitude)', color: 7 }]} />
        </div>
        <Slider label="pO₂ marker" value={po2} min={0} max={120} step={1} unit="mmHg" onChange={setPo2} color={1} hint="Or drag on the graph. Lungs ≈ 100, resting tissue ≈ 40." />
        <div className="flex flex-wrap gap-1.5">
          <Toggle label="Fetal Hb" on={fetal} onChange={setFetal} color={3} />
          <Toggle label="Myoglobin" on={myo} onChange={setMyo} color={5} />
        </div>
      </div>
    </div>
  )
}

const SHIFTS = ['Shifts right (P50 rises)', 'Shifts left (P50 falls)', 'Does not move']

const SCENARIOS: { setup: string; pco2: number; temp: number; bpg: Bpg; why: string }[] = [
  { setup: 'Exercising muscle: temperature rises to 39 °C and local PCO₂ to 60 mmHg.', pco2: 60, temp: 39, bpg: 'normal', why: 'More CO₂ → more H⁺ (lower pH) and more heat both lower Hb’s O₂ affinity (Bohr effect), so O₂ is released where it is needed.' },
  { setup: 'A patient hyperventilates, dropping PCO₂ to 25 mmHg.', pco2: 25, temp: 37, bpg: 'normal', why: 'Blowing off CO₂ raises pH (respiratory alkalosis); higher pH raises Hb’s affinity for O₂.' },
  { setup: 'A climber has spent two weeks at high altitude and made extra 2,3-BPG.', pco2: 40, temp: 37, bpg: 'high', why: '2,3-BPG binds deoxy-Hb (T state) and stabilizes it, lowering O₂ affinity so tissues can unload more.' },
  { setup: 'A patient receives old stored blood that has lost most of its 2,3-BPG.', pco2: 40, temp: 37, bpg: 'low', why: 'Without 2,3-BPG, Hb stays in the high-affinity state and holds on to O₂.' },
  { setup: 'A patient with hypothermia has a core temperature of 34 °C.', pco2: 40, temp: 34, bpg: 'normal', why: 'Lower temperature raises Hb’s O₂ affinity.' },
]

function hbPredict(rng: Rng): PredictItem {
  if (rng() < 0.25) {
    const o = shuffled(rng, ['Fetal Hb has the higher affinity (lower P50)', 'Maternal Hb has the higher affinity', 'They have the same affinity'], 0)
    return {
      setup: 'At the placenta, maternal blood and fetal blood meet at the same pO₂.',
      question: 'Which hemoglobin binds O₂ more tightly?',
      ...o,
      why: `HbF binds 2,3-BPG weakly (its γ chains lack key positive residues), so its P50 is about ${P50_FETAL} mmHg versus ${P50_NORMAL} for adult Hb. O₂ moves from mother to fetus.`,
      reveal: () => (
        <Chart title="Fetal vs adult curve" x={[0, 120]} y={[0, 100]} xLabel="pO₂ (mmHg)" yLabel="Saturation (%)" series={[{ id: 'a', label: 'Adult Hb', points: curve(P50_NORMAL, HILL_HB), tint: 7 }, { id: 'f', label: 'Fetal Hb', points: curve(P50_FETAL, HILL_HB), tint: 3 }]} />
      ),
    }
  }
  const s = pick(rng, SCENARIOS)
  const p50 = adjustedP50(pHFromPco2(s.pco2), s.temp, s.bpg)
  const answer = p50 > P50_NORMAL * 1.01 ? 0 : p50 < P50_NORMAL * 0.99 ? 1 : 2
  const o = shuffled(rng, SHIFTS, answer)
  return {
    setup: s.setup,
    question: 'What happens to the O₂–Hb dissociation curve?',
    ...o,
    why: `${s.why} Model: P50 goes from ${P50_NORMAL} to ${fmt(p50)} mmHg.`,
    reveal: () => (
      <Chart
        title="Curve before and after"
        x={[0, 120]}
        y={[0, 100]}
        xLabel="pO₂ (mmHg)"
        yLabel="Saturation (%)"
        series={[{ id: 'a', label: 'Normal', points: curve(P50_NORMAL, HILL_HB), tint: 12 }, { id: 'b', label: 'This patient', points: curve(p50, HILL_HB), tint: 7 }]}
      />
    ),
  }
}

function hbChallenge(rng: Rng): ChallengeItem {
  const kind = pick(rng, ['sat', 'pH', 'po2'] as const)
  if (kind === 'sat') {
    const p50 = between(rng, 20, 34)
    const po2 = pick(rng, [20, 30, 40, 60, 80])
    const s = hill(po2, p50, HILL_HB) * 100
    return {
      kind: 'number',
      prompt: `Using the Hill equation with n = ${HILL_HB} and P50 = ${p50} mmHg, what is the % saturation at pO₂ = ${po2} mmHg?`,
      answer: s,
      unit: '%',
      tolerance: 0.03,
      steps: [`S = pO₂ⁿ / (P50ⁿ + pO₂ⁿ)`, `(pO₂/P50)ⁿ = (${po2}/${p50})^${HILL_HB} = ${fmt((po2 / p50) ** HILL_HB)}`, `S = ${fmt((po2 / p50) ** HILL_HB)} / (1 + ${fmt((po2 / p50) ** HILL_HB)}) = ${fmt(s, 3)}%`],
    }
  }
  if (kind === 'pH') {
    const pco2 = pick(rng, [20, 30, 50, 60, 70, 80])
    const pH = pHFromPco2(pco2)
    return {
      kind: 'number',
      prompt: `Plasma [HCO₃⁻] is 24 mM and PCO₂ is ${pco2} mmHg (CO₂ solubility 0.03 mM/mmHg, pKa 6.1). What is the pH?`,
      answer: pH,
      unit: '',
      tolerance: 0.004,
      steps: ['pH = 6.1 + log([HCO₃⁻] / (0.03 × PCO₂))', `= 6.1 + log(24 / ${fmt(0.03 * pco2)})`, `= ${fmt(pH, 3)}`],
    }
  }
  const p50 = between(rng, 22, 32)
  const sat = pick(rng, [0.25, 0.75, 0.9])
  const po2 = po2For(sat, p50, HILL_HB)
  return {
    kind: 'number',
    prompt: `Hb has P50 = ${p50} mmHg and n = ${HILL_HB}. At what pO₂ is it ${sat * 100}% saturated?`,
    answer: po2,
    unit: 'mmHg',
    tolerance: 0.03,
    steps: ['Invert the Hill equation: pO₂ = P50 × (S / (1 − S))^(1/n)', `= ${p50} × (${sat}/${fmt(1 - sat)})^(1/${HILL_HB})`, `= ${fmt(po2)} mmHg`],
  }
}

export const hemoglobin: LabModule = {
  id: 'hemoglobin',
  subject: 'biochem',
  title: 'Hemoglobin O₂ dissociation',
  emoji: '🩸',
  tint: 7,
  blurb: 'Push PCO₂, temperature and 2,3-BPG and watch the sigmoid curve slide; compare with myoglobin and fetal Hb.',
  codes: ['1A.3', '3B.1', '3B.2', '5D.4'],
  equations: [
    { label: 'Hill equation', tex: 'S = \\dfrac{p\\mathrm{O_2}^{\\,n}}{P_{50}^{\\,n} + p\\mathrm{O_2}^{\\,n}}' },
    { label: 'Bohr + temperature shifts', tex: '\\log P_{50} = \\log 26.8 - 0.48(\\mathrm{pH} - 7.4) + 0.024(T - 37)' },
    { label: 'pH from PCO₂', tex: '\\mathrm{pH} = 6.1 + \\log\\dfrac{[\\mathrm{HCO_3^-}]}{0.03\\,P_{\\mathrm{CO_2}}}' },
  ],
  assumptions: [
    `Adult Hb: P50 = ${P50_NORMAL} mmHg at pH 7.4, 37 °C, PCO₂ 40; Hill coefficient n = ${HILL_HB} (fits well between ~20 and 98% saturation).`,
    'CO₂ acts here only through pH, with [HCO₃⁻] held at 24 mM (no renal compensation, no carbamino effect).',
    'The 2,3-BPG shift is a rough teaching multiplier on P50 (×0.8 low, ×1.15 high), not a fitted value.',
    `Myoglobin: n = 1, P50 ≈ ${P50_MYOGLOBIN} mmHg. Fetal Hb: P50 ≈ ${P50_FETAL} mmHg.`,
    'Carbon monoxide is not modelled.',
  ],
  sources: ['Severinghaus, J Appl Physiol 46:599 (1979) for P50 and the Bohr/temperature coefficients; Hill (1910); Henderson–Hasselbalch for the CO₂–bicarbonate buffer.'],
  Explore: HemoglobinExplore,
  predict: hbPredict,
  challenge: hbChallenge,
}
