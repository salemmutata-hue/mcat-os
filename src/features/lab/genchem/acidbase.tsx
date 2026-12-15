import { useState } from 'react'
import { Chart, sample } from '../Chart'
import { Chips, Readout, Slider } from '../Controls'
import { between, fmt, pick, shuffled, type ChallengeItem, type LabModule, type PredictItem, type Rng } from '../types'
import { acidPH, basePH, bufferPH, equivalenceVolume, hh, percentIonized, shortcutPH, titrationPH, type Analyte, type Titration } from './models'

// ---------- Acid-base equilibrium ----------

const ACIDS = [
  { id: 'hcl', name: 'HCl (strong)', pKa: -6, base: false },
  { id: 'acetic', name: 'Acetic acid', pKa: 4.76, base: false },
  { id: 'hf', name: 'HF', pKa: 3.17, base: false },
  { id: 'nh3', name: 'Ammonia (base)', pKa: 4.75, base: true },
] as const

function AcidBaseExplore() {
  const [id, setId] = useState<(typeof ACIDS)[number]['id']>('acetic')
  const [logC, setLogC] = useState(-1)
  const [pK, setPK] = useState(4.76)
  const sp = ACIDS.find((a) => a.id === id)!
  const strong = id === 'hcl'
  const c = 10 ** logC
  const K = 10 ** -(strong ? -6 : pK)
  const pH = sp.base ? basePH(c, K) : acidPH(c, K)
  const ion = sp.base ? null : percentIonized(c, K)
  const curve = sample((lc) => (sp.base ? basePH(10 ** lc, K) : acidPH(10 ** lc, K)), -7, 0, 140)
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_17rem]">
      <div>
        <Chart
          title={`pH of ${sp.name} against concentration`}
          x={[-7, 0]}
          y={[0, 14]}
          xLabel="log₁₀ concentration (M)"
          yLabel="pH"
          series={[{ id: 'ph', label: 'pH', points: curve, tint: sp.base ? 1 : 7 }]}
          hLines={[{ at: 7, label: 'neutral', tint: 2 }]}
          markers={[{ x: logC, y: pH, tint: 5, label: `pH ${fmt(pH, 3)}` }]}
          onDrag={(x) => setLogC(Math.round(x * 10) / 10)}
        />
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Readout label="pH" value={pH} color={5} />
          <Readout label="[H⁺]" value={`${fmt(10 ** -pH)} M`} color={7} />
          <Readout label={sp.base ? 'pOH' : '% ionized'} value={sp.base ? 14 - pH : `${fmt(ion ?? 0, 3)}%`} color={1} />
          <Readout label="√(Ka·C) shortcut" value={sp.base || strong ? '—' : fmt(shortcutPH(c, K), 3)} color={4} />
        </div>
      </div>
      <div className="space-y-4">
        <Chips
          label="Substance"
          value={id}
          onChange={(v) => {
            setId(v)
            const s = ACIDS.find((a) => a.id === v)!
            if (s.pKa > 0) setPK(s.pKa)
          }}
          options={ACIDS.map((a) => ({ id: a.id, label: a.name, color: a.base ? 1 : 7 }))}
        />
        <Slider label="Concentration (log₁₀ M)" value={logC} min={-7} max={0} step={0.1} onChange={setLogC} color={5} hint={`= ${fmt(c)} M. Or drag on the graph.`} />
        {!strong && <Slider label={sp.base ? 'pKb' : 'pKa'} value={pK} min={1} max={12} step={0.05} onChange={setPK} color={4} />}
        <p className="rounded-lg bg-surface-2 p-2 text-xs text-muted">
          Very dilute solutions head to pH 7, not past it: water's own H⁺ and OH⁻ take over. The shortcut breaks down when a weak acid is dilute or fairly strong.
        </p>
      </div>
    </div>
  )
}

function acidBasePredict(rng: Rng): PredictItem {
  const kind = pick(rng, ['dilute', 'stronger', 'dilutePercent', 'superDilute'] as const)
  if (kind === 'superDilute') {
    const o = shuffled(rng, ['About 6.98 (just below 7)', 'Exactly 8', 'About 7.5', 'Exactly 7'], 0)
    return {
      setup: 'You dilute HCl to 1 × 10⁻⁸ M.',
      question: 'What is the pH?',
      ...o,
      why: `An acid can never make water basic. Water's own ionization adds about 1 × 10⁻⁷ M H⁺, so the exact charge-balance pH is ${fmt(acidPH(1e-8, 1e8), 3)}.`,
    }
  }
  if (kind === 'dilute' || kind === 'dilutePercent') {
    const pKa = pick(rng, [3.17, 4.76, 6.35])
    const c1 = 0.1
    const c2 = 0.001
    const p1 = acidPH(c1, 10 ** -pKa)
    const p2 = acidPH(c2, 10 ** -pKa)
    if (kind === 'dilute') {
      const d = p2 - p1
      const o = shuffled(rng, ['Rises by about 1 unit', 'Rises by 2 units', 'Falls by about 1 unit', 'Stays the same'], d < 1.5 ? 0 : 1)
      return {
        setup: `A weak acid (pKa ${pKa}) at 0.1 M is diluted 100-fold to 0.001 M.`,
        question: 'What happens to its pH?',
        ...o,
        why: `[H⁺] ≈ √(Ka·C), so a 100× dilution cuts [H⁺] about 10× and raises pH about 1 unit (exactly: ${fmt(p1, 3)} → ${fmt(p2, 3)}). A strong acid would rise a full 2 units.`,
      }
    }
    const a = percentIonized(c1, 10 ** -pKa)
    const b = percentIonized(c2, 10 ** -pKa)
    const o = shuffled(rng, ['The percent ionized increases', 'The percent ionized decreases', 'The percent ionized stays the same'], 0)
    return {
      setup: `A weak acid (pKa ${pKa}) is diluted from 0.1 M to 0.001 M.`,
      question: 'What happens to the fraction of molecules that ionize?',
      ...o,
      why: `Dilution favours the side with more dissolved particles (Le Chatelier), so more of it ionizes: ${fmt(a, 2)}% → ${fmt(b, 2)}%. The pH still rises because the total acid is much lower.`,
    }
  }
  const o = shuffled(rng, ['Lower pH', 'Higher pH', 'Same pH'], 0)
  return {
    setup: 'Two 0.1 M acid solutions: acid X has pKa 3.2, acid Y has pKa 4.8.',
    question: 'Which pH does X have compared with Y?',
    ...o,
    why: `Lower pKa = larger Ka = stronger acid = more H⁺. X: pH ${fmt(acidPH(0.1, 10 ** -3.2), 3)}; Y: pH ${fmt(acidPH(0.1, 10 ** -4.8), 3)}.`,
  }
}

function acidBaseChallenge(rng: Rng): ChallengeItem {
  const kind = pick(rng, ['weak', 'strong', 'base'] as const)
  if (kind === 'strong') {
    const m = pick(rng, [1, 2, 5])
    const e = between(rng, 1, 4)
    const c = m * 10 ** -e
    const pH = -Math.log10(c)
    return { kind: 'number', prompt: `What is the pH of ${fmt(c)} M HNO₃?`, answer: pH, unit: '', tolerance: 0.01, steps: ['A strong acid ionizes completely, so [H⁺] = C.', `pH = −log(${fmt(c)}) = ${fmt(pH, 3)}`, 'Log trick: −log(m × 10⁻ⁿ) = n − log m.'] }
  }
  const pKa = pick(rng, [3.8, 4.2, 4.76, 5.0])
  const c = pick(rng, [0.01, 0.1, 1])
  if (kind === 'weak') {
    const pH = shortcutPH(c, 10 ** -pKa)
    return {
      kind: 'number',
      prompt: `What is the pH of ${c} M of a weak acid with pKa ${pKa}? (Use the √(Ka·C) approximation.)`,
      answer: pH,
      unit: '',
      tolerance: 0.015,
      steps: ['[H⁺] ≈ √(Ka·C), so pH ≈ ½(pKa − log C)', `= ½(${pKa} − (${fmt(Math.log10(c))}))`, `= ${fmt(pH, 3)}`, `Exact (charge balance): ${fmt(acidPH(c, 10 ** -pKa), 3)}.`],
    }
  }
  const pOH = shortcutPH(c, 10 ** -pKa)
  return {
    kind: 'number',
    prompt: `What is the pH of ${c} M of a weak base with pKb ${pKa}? (Use the √(Kb·C) approximation.)`,
    answer: 14 - pOH,
    unit: '',
    tolerance: 0.015,
    steps: [`pOH ≈ ½(pKb − log C) = ½(${pKa} − (${fmt(Math.log10(c))})) = ${fmt(pOH, 3)}`, `pH = 14 − pOH = ${fmt(14 - pOH, 3)}`],
  }
}

export const acidBase: LabModule = {
  id: 'acid-base',
  subject: 'genchem',
  title: 'Acid–base equilibrium',
  emoji: '🍋',
  tint: 7,
  blurb: 'Change concentration and pKa and watch pH, % ionized and the √(Ka·C) shortcut agree or break down.',
  codes: ['5A.1'],
  equations: [
    { label: 'Weak acid', tex: 'K_a = \\dfrac{[\\mathrm{H^+}][\\mathrm{A^-}]}{[\\mathrm{HA}]}' },
    { label: 'Shortcut', tex: '[\\mathrm{H^+}] \\approx \\sqrt{K_a C}' },
    { label: 'Water', tex: 'K_w = [\\mathrm{H^+}][\\mathrm{OH^-}] = 1.0\\times10^{-14}' },
  ],
  assumptions: ['25 °C, activities equal to concentrations (ideal dilute solution).', 'pH is found from the full charge balance, including water’s own ionization, so very dilute solutions come out right.', 'Monoprotic acids; HCl is treated as fully dissociated.'],
  sources: ['pKa values: CRC Handbook of Chemistry and Physics. Method: Harris, Quantitative Chemical Analysis (systematic treatment of equilibrium).'],
  Explore: AcidBaseExplore,
  predict: acidBasePredict,
  challenge: acidBaseChallenge,
}

// ---------- Titration ----------

const ANALYTES: { id: Analyte; label: string; color: number }[] = [
  { id: 'strongAcid', label: 'Strong acid + NaOH', color: 7 },
  { id: 'weakAcid', label: 'Weak acid + NaOH', color: 5 },
  { id: 'weakBase', label: 'Weak base + HCl', color: 1 },
]

const titrCurve = (t: Titration, vMax: number) => sample((v) => titrationPH(t, v), 0, vMax, 240)

function TitrationExplore() {
  const [analyte, setAnalyte] = useState<Analyte>('weakAcid')
  const [pK, setPK] = useState(4.76)
  const [ca, setCa] = useState(0.1)
  const [v, setV] = useState(12.5)
  const t: Titration = { analyte, ca, va: 25, ct: 0.1, pK }
  const veq = equivalenceVolume(t)
  const vMax = Math.max(veq * 2, 10)
  const pH = titrationPH(t, Math.min(v, vMax))
  const half = analyte === 'strongAcid' ? null : titrationPH(t, veq / 2)
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_17rem]">
      <div>
        <Chart
          title="Titration curve"
          x={[0, vMax]}
          y={[0, 14]}
          xLabel={`${analyte === 'weakBase' ? 'HCl' : 'NaOH'} added (mL)`}
          yLabel="pH"
          series={[{ id: 't', label: 'pH', points: titrCurve(t, vMax), tint: ANALYTES.find((a) => a.id === analyte)!.color }]}
          vLines={[{ at: veq, label: `equivalence ${fmt(veq)} mL`, tint: 3 }, ...(half !== null ? [{ at: veq / 2, label: 'half-eq.', tint: 4 }] : [])]}
          markers={[{ x: Math.min(v, vMax), y: pH, tint: 2, label: `pH ${fmt(pH, 3)}` }]}
          onDrag={(x) => setV(Math.round(x * 10) / 10)}
        />
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Readout label="pH now" value={pH} color={2} />
          <Readout label="Equivalence volume" value={veq} unit="mL" color={3} />
          <Readout label="pH at equivalence" value={titrationPH(t, veq)} color={7} />
          <Readout label={analyte === 'weakBase' ? 'pOH at half-eq. = pKb' : 'pH at half-eq. = pKa'} value={half === null ? '—' : fmt(analyte === 'weakBase' ? 14 - half : half, 3)} color={4} />
        </div>
      </div>
      <div className="space-y-4">
        <Chips label="Titration" value={analyte} onChange={setAnalyte} options={ANALYTES} />
        {analyte !== 'strongAcid' && <Slider label={analyte === 'weakBase' ? 'pKb' : 'pKa'} value={pK} min={2} max={10} step={0.05} onChange={setPK} color={4} />}
        <Slider label="Analyte concentration (25 mL)" value={ca} min={0.02} max={0.2} step={0.01} unit="M" onChange={setCa} color={5} />
        <Slider label="Titrant added (0.100 M)" value={Math.min(v, vMax)} min={0} max={vMax} step={0.1} unit="mL" onChange={setV} color={2} hint="Or drag on the graph." />
      </div>
    </div>
  )
}

function titrationPredict(rng: Rng): PredictItem {
  const kind = pick(rng, ['eqWeakAcid', 'eqWeakBase', 'eqStrong', 'halfEq'] as const)
  const pK = pick(rng, [4.2, 4.76, 5.5])
  if (kind === 'halfEq') {
    const o = shuffled(rng, ['pH = pKa', 'pH = 7', 'pH = ½ pKa', 'pH = pKa + 1'], 0)
    return {
      setup: `A weak acid (pKa ${pK}) is titrated with NaOH. You stop at exactly half the equivalence volume.`,
      question: 'What is the pH?',
      ...o,
      why: `Half the acid has become A⁻, so [A⁻] = [HA] and Henderson–Hasselbalch gives pH = pKa. Model: ${fmt(titrationPH({ analyte: 'weakAcid', ca: 0.1, va: 25, ct: 0.1, pK }, 12.5), 3)}.`,
    }
  }
  const t: Titration = { analyte: kind === 'eqWeakBase' ? 'weakBase' : kind === 'eqStrong' ? 'strongAcid' : 'weakAcid', ca: 0.1, va: 25, ct: 0.1, pK }
  const pH = titrationPH(t, equivalenceVolume(t))
  const answer = pH > 7.3 ? 0 : pH < 6.7 ? 1 : 2
  const o = shuffled(rng, ['Above 7', 'Below 7', 'About 7'], answer)
  const what = t.analyte === 'weakBase' ? `a weak base (pKb ${pK}) titrated with HCl` : t.analyte === 'strongAcid' ? 'HCl titrated with NaOH' : `a weak acid (pKa ${pK}) titrated with NaOH`
  return {
    setup: `You titrate ${what}.`,
    question: 'Where is the pH at the equivalence point?',
    ...o,
    why: `${t.analyte === 'weakAcid' ? 'At equivalence the flask holds the conjugate base A⁻, which makes the solution basic.' : t.analyte === 'weakBase' ? 'At equivalence the flask holds the conjugate acid BH⁺, which makes the solution acidic.' : 'Strong + strong leaves only water and a neutral salt.'} Model: pH ${fmt(pH, 3)}.`,
    reveal: () => <Chart title="Titration curve" x={[0, 50]} y={[0, 14]} xLabel="Titrant (mL)" yLabel="pH" series={[{ id: 't', label: 'pH', points: titrCurve(t, 50), tint: 5 }]} vLines={[{ at: 25, label: 'equivalence', tint: 3 }]} />,
  }
}

function titrationChallenge(rng: Rng): ChallengeItem {
  const ca = pick(rng, [0.05, 0.1, 0.15, 0.2])
  const va = pick(rng, [10, 20, 25, 40])
  const ct = pick(rng, [0.1, 0.2, 0.25])
  if (rng() < 0.5) {
    const veq = (ca * va) / ct
    return { kind: 'number', prompt: `${va} mL of ${ca} M acetic acid is titrated with ${ct} M NaOH. What volume of NaOH reaches the equivalence point?`, answer: veq, unit: 'mL', tolerance: 0.02, steps: ['At equivalence, moles base = moles acid: Ca·Va = Cb·Vb', `Vb = ${ca} × ${va} / ${ct} = ${fmt(veq)} mL`] }
  }
  const pKa = pick(rng, [3.75, 4.76, 6.35])
  const frac = pick(rng, [0.25, 0.75, 0.9])
  const pH = hh(pKa, frac, 1 - frac)
  return {
    kind: 'number',
    prompt: `A weak acid (pKa ${pKa}) is titrated with NaOH. What is the pH when ${frac * 100}% of the way to equivalence?`,
    answer: pH,
    unit: '',
    tolerance: 0.01,
    steps: [`${frac * 100}% of HA has become A⁻, so [A⁻]/[HA] = ${frac}/${fmt(1 - frac)}`, `pH = pKa + log(${frac}/${fmt(1 - frac)}) = ${pKa} + ${fmt(Math.log10(frac / (1 - frac)))} = ${fmt(pH, 3)}`],
  }
}

export const titration: LabModule = {
  id: 'titration',
  subject: 'genchem',
  title: 'Titration curves',
  emoji: '🧪',
  tint: 5,
  blurb: 'Drip in titrant and trace the S-curve: buffer region, half-equivalence = pKa, and where the equivalence point lands.',
  codes: ['5A.4', '5A.1'],
  equations: [
    { label: 'Equivalence', tex: 'C_aV_a = C_bV_b' },
    { label: 'Buffer region', tex: '\\mathrm{pH} = \\mathrm{p}K_a + \\log\\dfrac{[\\mathrm{A^-}]}{[\\mathrm{HA}]}' },
    { label: 'Charge balance (weak acid + NaOH)', tex: '[\\mathrm{H^+}] + [\\mathrm{Na^+}] = [\\mathrm{OH^-}] + [\\mathrm{A^-}]' },
  ],
  assumptions: ['Monoprotic analyte, 25 mL, titrant 0.100 M, 25 °C.', 'Volumes add; activities equal concentrations.', 'Every point is an exact charge-balance solution, so the start, buffer region, equivalence and excess regions all come from one equation.'],
  sources: ['Harris, Quantitative Chemical Analysis, ch. 11 (acid–base titrations).'],
  Explore: TitrationExplore,
  predict: titrationPredict,
  challenge: titrationChallenge,
}

// ---------- Buffers ----------

function BufferExplore() {
  const [pKa, setPKa] = useState(4.76)
  const [acid, setAcid] = useState(0.1)
  const [base, setBase] = useState(0.1)
  const [added, setAdded] = useState(0)
  const pH = bufferPH(pKa, acid, base, added)
  const water = (x: number) => (x >= 0 ? 14 + Math.log10(Math.max(x, 1e-7)) : -Math.log10(-x))
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_17rem]">
      <div>
        <Chart
          title="pH as strong acid or base is added to the buffer and to plain water"
          x={[-0.2, 0.2]}
          y={[0, 14]}
          xLabel="Strong base added (mol/L)   ← acid | base →"
          yLabel="pH"
          series={[
            { id: 'water', label: 'Plain water', points: sample((x) => (Math.abs(x) < 1e-7 ? 7 : water(x)), -0.2, 0.2, 200), tint: 12, faded: true },
            { id: 'buf', label: 'Your buffer', points: sample((x) => bufferPH(pKa, acid, base, x), -0.2, 0.2, 200), tint: 6 },
          ]}
          hLines={[{ at: pKa, label: 'pKa', tint: 4 }]}
          markers={[{ x: added, y: pH, tint: 7, label: `pH ${fmt(pH, 3)}` }]}
          onDrag={(x) => setAdded(Math.round(x * 200) / 200)}
        />
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Readout label="pH" value={pH} color={7} />
          <Readout label="Henderson–Hasselbalch" value={fmt(hh(pKa, base + added, acid - added), 3)} color={4} />
          <Readout label="Started at" value={bufferPH(pKa, acid, base, 0)} color={2} />
          <Readout label="Capacity left (base / acid)" value={`${fmt(Math.max(acid - added, 0), 2)} / ${fmt(Math.max(base + added, 0), 2)} M`} color={6} />
        </div>
      </div>
      <div className="space-y-4">
        <Slider label="pKa" value={pKa} min={3} max={10} step={0.05} onChange={setPKa} color={4} />
        <Slider label="[HA] weak acid" value={acid} min={0.01} max={0.3} step={0.01} unit="M" onChange={setAcid} color={7} />
        <Slider label="[A⁻] conjugate base" value={base} min={0.01} max={0.3} step={0.01} unit="M" onChange={setBase} color={1} />
        <Slider label="Strong acid (−) or base (+) added" value={added} min={-0.2} max={0.2} step={0.005} unit="M" onChange={setAdded} color={6} hint="Or drag on the graph." />
      </div>
    </div>
  )
}

function bufferPredict(rng: Rng): PredictItem {
  const kind = pick(rng, ['dilute', 'ratio', 'capacity'] as const)
  if (kind === 'dilute') {
    const o = shuffled(rng, ['Stays about the same', 'Rises by about 1 unit', 'Falls by about 1 unit'], 0)
    return {
      setup: 'A 0.1 M acetic acid / 0.1 M acetate buffer is diluted 10-fold with water.',
      question: 'What happens to its pH?',
      ...o,
      why: `The ratio [A⁻]/[HA] does not change, so Henderson–Hasselbalch gives the same pH (${fmt(bufferPH(4.76, 0.1, 0.1, 0), 3)} → ${fmt(bufferPH(4.76, 0.01, 0.01, 0), 3)}). Its capacity to resist added acid drops 10-fold, though.`,
    }
  }
  if (kind === 'capacity') {
    const o = shuffled(rng, ['The 1.0 M / 1.0 M buffer', 'The 0.1 M / 0.1 M buffer', 'Both change the same'], 0)
    return {
      setup: 'You add 0.05 mol/L of HCl to two acetate buffers: 1.0 M/1.0 M and 0.1 M/0.1 M.',
      question: 'Which one keeps its pH better?',
      ...o,
      why: `Capacity grows with total concentration. 1.0 M: pH ${fmt(bufferPH(4.76, 1, 1, 0), 3)} → ${fmt(bufferPH(4.76, 1, 1, -0.05), 3)}; 0.1 M: → ${fmt(bufferPH(4.76, 0.1, 0.1, -0.05), 3)}.`,
    }
  }
  const pKa = pick(rng, [4.76, 6.1, 7.2, 9.25])
  const ratio = pick(rng, [10, 0.1] as const)
  const o = shuffled(rng, [`pKa + 1 = ${fmt(pKa + 1)}`, `pKa − 1 = ${fmt(pKa - 1)}`, `pKa = ${pKa}`, `pKa + 10 = ${fmt(pKa + 10)}`], ratio === 10 ? 0 : 1)
  return {
    setup: `A buffer has pKa ${pKa} and [A⁻]/[HA] = ${ratio}.`,
    question: 'What is its pH?',
    ...o,
    why: `pH = pKa + log(${ratio}) = ${pKa} ${ratio === 10 ? '+' : '−'} 1. Every 10× change in the ratio moves pH by 1.`,
  }
}

function bufferChallenge(rng: Rng): ChallengeItem {
  const pKa = pick(rng, [4.76, 6.86, 7.2, 9.25])
  const ha = pick(rng, [0.1, 0.2, 0.25])
  const a = pick(rng, [0.1, 0.15, 0.2, 0.3])
  const add = pick(rng, [0.02, 0.05])
  const sign = rng() < 0.5 ? 1 : -1
  const pH = hh(pKa, a + sign * add, ha - sign * add)
  return {
    kind: 'number',
    prompt: `1 L of buffer holds ${ha} mol HA and ${a} mol A⁻ (pKa ${pKa}). You add ${add} mol of ${sign > 0 ? 'NaOH' : 'HCl'}. What is the new pH?`,
    answer: pH,
    unit: '',
    tolerance: 0.01,
    steps: [
      sign > 0 ? `OH⁻ turns HA into A⁻: HA = ${ha} − ${add} = ${fmt(ha - add)}, A⁻ = ${a} + ${add} = ${fmt(a + add)}` : `H⁺ turns A⁻ into HA: A⁻ = ${a} − ${add} = ${fmt(a - add)}, HA = ${ha} + ${add} = ${fmt(ha + add)}`,
      `pH = ${pKa} + log(${fmt(a + sign * add)}/${fmt(ha - sign * add)}) = ${fmt(pH, 3)}`,
    ],
  }
}

export const buffers: LabModule = {
  id: 'buffers',
  subject: 'genchem',
  title: 'Buffers',
  emoji: '🛡️',
  tint: 6,
  blurb: 'Build a buffer, then throw strong acid or base at it and compare with plain water.',
  codes: ['5A.1', '5A.2'],
  equations: [
    { label: 'Henderson–Hasselbalch', tex: '\\mathrm{pH} = \\mathrm{p}K_a + \\log\\dfrac{[\\mathrm{A^-}]}{[\\mathrm{HA}]}' },
    { label: 'Added OH⁻', tex: '\\mathrm{HA} + \\mathrm{OH^-} \\rightarrow \\mathrm{A^-} + \\mathrm{H_2O}' },
  ],
  assumptions: ['Graph and pH use the exact charge balance; the Henderson–Hasselbalch read-out is the textbook approximation, shown side by side.', '25 °C; added acid or base is given per litre of buffer and does not change the volume.', 'Best buffering is within about 1 pH unit of the pKa.'],
  sources: ['Harris, Quantitative Chemical Analysis, ch. 9 (buffers).'],
  Explore: BufferExplore,
  predict: bufferPredict,
  challenge: bufferChallenge,
}
