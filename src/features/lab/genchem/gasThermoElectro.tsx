import { useState } from 'react'
import { Chart, sample, type Series } from '../Chart'
import { Chips, Readout, Slider, Toggle } from '../Controls'
import { between, fmt, pick, shuffled, type ChallengeItem, type LabModule, type PredictItem, type Rng } from '../types'
import { cell, cellG, cellK, cellQ, crossover, gibbs, HALF_CELLS, halfCell, idealP, kFromG, nernst, quadrant, R_ATM, VDW, vdwP, vrms, type Quadrant } from './models'

// ---------- Gas laws ----------

type Held = 'T' | 'P' | 'V'
const GASES = { CO2: 'CO₂', He: 'He', H2O: 'H₂O vapour' } as const
type Gas = keyof typeof GASES

function GasExplore() {
  const [held, setHeld] = useState<Held>('T')
  const [n, setN] = useState(1)
  const [T, setT] = useState(300)
  const [V, setV] = useState(10)
  const [real, setReal] = useState(false)
  const [gas, setGas] = useState<Gas>('CO2')
  const P = idealP(n, T, V)
  const { a, b } = VDW[gas]
  const Preal = vdwP(n, T, V, a, b)
  let series: Series[]
  let x: [number, number]
  let y: [number, number]
  let xLabel: string
  let yLabel: string
  let marker: { x: number; y: number }
  if (held === 'T') {
    x = [0.5, 25]
    y = [0, Math.min(idealP(n, T, 0.5), 80)]
    xLabel = 'Volume (L)'
    yLabel = 'Pressure (atm)'
    series = [{ id: 'i', label: `Ideal (Boyle) at ${T} K`, points: sample((v) => idealP(n, T, v), 0.5, 25), tint: 1 }]
    if (real) series.push({ id: 'r', label: `${GASES[gas]} (van der Waals)`, points: sample((v) => vdwP(n, T, v, a, b), 0.5, 25), tint: 7, dashed: true })
    marker = { x: V, y: P }
  } else if (held === 'P') {
    x = [0, 600]
    y = [0, (n * R_ATM * 600) / P]
    xLabel = 'Temperature (K)'
    yLabel = 'Volume (L)'
    series = [{ id: 'c', label: `Charles's law at ${fmt(P)} atm`, points: sample((t) => (n * R_ATM * t) / P, 0, 600, 2), tint: 6 }]
    marker = { x: T, y: V }
  } else {
    x = [0, 600]
    y = [0, idealP(n, 600, V)]
    xLabel = 'Temperature (K)'
    yLabel = 'Pressure (atm)'
    series = [{ id: 'g', label: `Gay-Lussac's law at ${V} L`, points: sample((t) => idealP(n, t, V), 0, 600, 2), tint: 5 }]
    marker = { x: T, y: P }
  }
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_17rem]">
      <div>
        <Chart title="Gas law graph" x={x} y={y} xLabel={xLabel} yLabel={yLabel} series={series} markers={[{ ...marker, tint: 3, label: `${fmt(P)} atm` }]} />
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Readout label="P (ideal)" value={P} unit="atm" color={1} />
          <Readout label={`P (${GASES[gas]}, vdW)`} value={Preal} unit="atm" color={7} />
          <Readout label="Real ÷ ideal" value={Preal / P} color={4} />
          <Readout label="Molar volume" value={V / n} unit="L/mol" color={6} />
        </div>
      </div>
      <div className="space-y-4">
        <div>
          <div className="mb-1 text-sm font-medium text-ink">Hold constant</div>
          <Chips label="Hold constant" value={held} onChange={setHeld} options={[{ id: 'T', label: 'T (Boyle)', color: 1 }, { id: 'P', label: 'P (Charles)', color: 6 }, { id: 'V', label: 'V (Gay-Lussac)', color: 5 }]} />
        </div>
        <Slider label="Moles n" value={n} min={0.1} max={3} step={0.1} unit="mol" onChange={setN} color={2} />
        <Slider label="Temperature" value={T} min={100} max={600} step={5} unit="K" onChange={setT} color={6} />
        <Slider label="Volume" value={V} min={0.5} max={25} step={0.5} unit="L" onChange={setV} color={1} />
        <div className="flex flex-wrap gap-1.5">
          <Toggle label="Show real gas" on={real} onChange={setReal} color={7} />
          {(Object.keys(GASES) as Gas[]).map((g) => (
            <Toggle key={g} label={GASES[g]} on={gas === g} onChange={() => setGas(g)} color={4} />
          ))}
        </div>
        <p className="rounded-lg bg-surface-2 p-2 text-xs text-muted">Real gases deviate most at high pressure (small V) and low temperature, where molecules are close and slow enough for attractions and their own size to matter.</p>
      </div>
    </div>
  )
}

function gasPredict(rng: Rng): PredictItem {
  const kind = pick(rng, ['boyle', 'charles', 'celsius', 'real', 'speed'] as const)
  if (kind === 'boyle') {
    const o = shuffled(rng, ['Triples', 'Drops to one third', 'Stays the same', 'Rises 9-fold'], 0)
    return { setup: 'A gas at constant temperature is compressed to one third of its volume.', question: 'What happens to its pressure?', ...o, why: 'Boyle’s law: P₁V₁ = P₂V₂, so P goes up 3× when V goes down 3×.' }
  }
  if (kind === 'charles' || kind === 'celsius') {
    const t1 = 27
    const t2 = 54
    const ratio = (t2 + 273) / (t1 + 273)
    const o = shuffled(rng, [`Grows by about ${fmt((ratio - 1) * 100, 2)}%`, 'Doubles', 'Stays the same', 'Halves'], 0)
    return {
      setup: `A balloon at constant pressure is warmed from ${t1} °C to ${t2} °C.`,
      question: 'What happens to its volume?',
      ...o,
      why: `Charles’s law needs kelvin: V₂/V₁ = ${t2 + 273}/${t1 + 273} = ${fmt(ratio)}. Doubling the Celsius temperature is not doubling the absolute temperature.`,
    }
  }
  if (kind === 'speed') {
    const o = shuffled(rng, ['He atoms move faster on average', 'CO₂ molecules move faster', 'Same average speed'], 0)
    return {
      setup: 'Helium and CO₂ are in the same flask at 300 K.',
      question: 'Which moves faster on average?',
      ...o,
      why: `Same temperature means the same average kinetic energy, so the lighter gas is faster: v_rms(He) = ${fmt(vrms(300, 0.004))} m/s vs CO₂ ${fmt(vrms(300, 0.044))} m/s.`,
    }
  }
  const o = shuffled(rng, ['Lower than ideal: attractions pull molecules back from the wall', 'Higher than ideal at every condition', 'Exactly ideal'], 0)
  return {
    setup: '1 mol of CO₂ is held in 1 L at 300 K (moderately high pressure).',
    question: 'How does its real pressure compare with the ideal-gas prediction?',
    ...o,
    why: `Here attractions win: van der Waals gives ${fmt(vdwP(1, 300, 1, VDW.CO2.a, VDW.CO2.b))} atm vs ${fmt(idealP(1, 300, 1))} atm ideal. At much smaller volumes molecular size takes over and the real pressure goes above ideal.`,
  }
}

function gasChallenge(rng: Rng): ChallengeItem {
  const kind = pick(rng, ['combined', 'moles', 'dalton'] as const)
  if (kind === 'combined') {
    const P1 = between(rng, 1, 4)
    const V1 = between(rng, 2, 10)
    const T1 = pick(rng, [250, 300, 350])
    const P2 = between(rng, 1, 6)
    const T2 = pick(rng, [300, 400, 450])
    const V2 = (P1 * V1 * T2) / (T1 * P2)
    return { kind: 'number', prompt: `A gas at ${P1} atm, ${V1} L and ${T1} K is changed to ${P2} atm and ${T2} K. What is its new volume?`, answer: V2, unit: 'L', tolerance: 0.02, steps: ['Combined gas law: P₁V₁/T₁ = P₂V₂/T₂', `V₂ = ${P1} × ${V1} × ${T2} / (${T1} × ${P2}) = ${fmt(V2)} L`] }
  }
  if (kind === 'moles') {
    const P = between(rng, 1, 5)
    const V = pick(rng, [11.2, 22.4, 5, 10])
    const T = 273
    const n = (P * V) / (R_ATM * T)
    return { kind: 'number', prompt: `How many moles of gas occupy ${V} L at ${P} atm and 273 K? (R = 0.0821 L·atm/(mol·K))`, answer: n, unit: 'mol', tolerance: 0.02, steps: ['n = PV/RT', `= ${P} × ${V} / (0.0821 × 273) = ${fmt(n)} mol`, 'Shortcut: at STP 1 mol ≈ 22.4 L.'] }
  }
  const x = pick(rng, [0.21, 0.25, 0.4, 0.78])
  const P = pick(rng, [1, 2, 760])
  return {
    kind: 'number',
    prompt: `A gas mixture is ${x * 100}% oxygen by moles at a total pressure of ${P} ${P === 760 ? 'mmHg' : 'atm'}. What is the partial pressure of O₂?`,
    answer: x * P,
    unit: P === 760 ? 'mmHg' : 'atm',
    tolerance: 0.01,
    steps: ["Dalton's law: P_i = χ_i × P_total", `= ${x} × ${P} = ${fmt(x * P)}`],
  }
}

export const gasLaws: LabModule = {
  id: 'gas-laws',
  subject: 'genchem',
  title: 'Gas laws',
  emoji: '🎈',
  tint: 1,
  blurb: 'Hold T, P or V constant and drag the others; switch on a real gas to see where “ideal” breaks.',
  codes: ['4B.3'],
  equations: [
    { label: 'Ideal gas', tex: 'PV = nRT' },
    { label: 'van der Waals', tex: '\\left(P + \\dfrac{an^2}{V^2}\\right)(V - nb) = nRT' },
    { label: 'Kinetic theory', tex: 'v_{rms} = \\sqrt{\\dfrac{3RT}{M}}' },
  ],
  assumptions: ['R = 0.08206 L·atm/(mol·K); temperatures in kelvin.', 'van der Waals constants for CO₂ (a = 3.59, b = 0.0427), He and H₂O from standard tables; vdW is itself an approximation.', 'Closed container, no reaction or phase change.'],
  sources: ['van der Waals constants: CRC Handbook of Chemistry and Physics. Zumdahl, Chemistry, ch. 5.'],
  Explore: GasExplore,
  predict: gasPredict,
  challenge: gasChallenge,
}

// ---------- Thermodynamics ----------

const QUAD: Record<Quadrant, string> = {
  always: 'Spontaneous at every temperature (ΔH < 0, ΔS > 0)',
  never: 'Never spontaneous (ΔH > 0, ΔS < 0)',
  lowT: 'Spontaneous only at low temperature (ΔH < 0, ΔS < 0)',
  highT: 'Spontaneous only at high temperature (ΔH > 0, ΔS > 0)',
}

function ThermoExplore() {
  const [dH, setDH] = useState(40)
  const [dS, setDS] = useState(120)
  const [T, setT] = useState(298)
  const g = gibbs(dH, dS, T)
  const tc = crossover(dH, dS)
  const K = kFromG(g, T)
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_17rem]">
      <div>
        <Chart
          title="ΔG against temperature"
          x={[0, 1000]}
          y={[-150, 150]}
          xLabel="Temperature (K)"
          yLabel="ΔG (kJ/mol)"
          series={[{ id: 'g', label: 'ΔG = ΔH − TΔS', points: sample((t) => gibbs(dH, dS, t), 0, 1000, 2), tint: 4 }]}
          hLines={[{ at: 0, label: 'ΔG = 0', tint: 12 }]}
          vLines={tc > 0 && tc < 1000 ? [{ at: tc, label: `crossover ${fmt(tc)} K`, tint: 7 }] : []}
          markers={[{ x: T, y: g, tint: g < 0 ? 2 : 7, label: `${fmt(g)} kJ/mol` }]}
          onDrag={(x) => setT(Math.round(x))}
        />
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Readout label="ΔG" value={g} unit="kJ/mol" color={g < 0 ? 2 : 7} />
          <Readout label="K = e^(−ΔG/RT)" value={K} color={1} />
          <Readout label="Crossover T" value={tc > 0 && Number.isFinite(tc) ? fmt(tc) : 'none'} unit={tc > 0 && Number.isFinite(tc) ? 'K' : undefined} color={6} />
          <Readout label="Type" value={QUAD[quadrant(dH, dS)]} color={4} />
        </div>
      </div>
      <div className="space-y-4">
        <Slider label="ΔH" value={dH} min={-120} max={120} step={1} unit="kJ/mol" onChange={setDH} color={7} />
        <Slider label="ΔS" value={dS} min={-300} max={300} step={5} unit="J/(mol·K)" onChange={setDS} color={1} />
        <Slider label="Temperature" value={T} min={1} max={1000} step={1} unit="K" onChange={setT} color={4} hint="Or drag on the graph." />
        <p className="rounded-lg bg-surface-2 p-2 text-xs text-muted">Watch the units: ΔS is in J, ΔH in kJ. Spontaneous says nothing about speed; that is kinetics.</p>
      </div>
    </div>
  )
}

function thermoPredict(rng: Rng): PredictItem {
  const signs = pick(rng, [[-1, 1], [1, -1], [-1, -1], [1, 1]] as const)
  const dH = signs[0] * between(rng, 20, 90)
  const dS = signs[1] * between(rng, 50, 250, 10)
  const q = quadrant(dH, dS)
  const keys: Quadrant[] = ['always', 'never', 'lowT', 'highT']
  const o = shuffled(rng, keys.map((k) => QUAD[k].replace(/ \(.+\)$/, '')), keys.indexOf(q))
  return {
    setup: `A reaction has ΔH = ${dH} kJ/mol and ΔS = ${dS} J/(mol·K).`,
    question: 'When is it spontaneous?',
    ...o,
    why: `ΔG = ΔH − TΔS. ${q === 'lowT' || q === 'highT' ? `The sign flips at T = ΔH/ΔS = ${fmt(crossover(dH, dS))} K.` : 'Both terms push the same way at every temperature.'}`,
    reveal: () => <Chart title="ΔG vs T" x={[0, 1000]} y={[-150, 150]} xLabel="T (K)" yLabel="ΔG (kJ/mol)" series={[{ id: 'g', label: 'ΔG', points: sample((t) => gibbs(dH, dS, t), 0, 1000, 2), tint: 4 }]} hLines={[{ at: 0, tint: 12 }]} />,
  }
}

function thermoChallenge(rng: Rng): ChallengeItem {
  const kind = pick(rng, ['g', 'tc', 'k'] as const)
  const dH = pick(rng, [-90, -45, 30, 60, 92])
  const dS = pick(rng, [-200, -120, 80, 150, 198])
  if (kind === 'g') {
    const T = pick(rng, [298, 310, 400, 500])
    const g = gibbs(dH, dS, T)
    return { kind: 'number', prompt: `ΔH = ${dH} kJ/mol, ΔS = ${dS} J/(mol·K). What is ΔG at ${T} K?`, answer: g, unit: 'kJ/mol', tolerance: 0.02, steps: ['ΔG = ΔH − TΔS (convert ΔS to kJ)', `= ${dH} − ${T} × ${fmt(dS / 1000)} = ${fmt(g)} kJ/mol`] }
  }
  if (kind === 'tc' && Math.sign(dH) === Math.sign(dS)) {
    const tc = crossover(dH, dS)
    return { kind: 'number', prompt: `ΔH = ${dH} kJ/mol, ΔS = ${dS} J/(mol·K). At what temperature does ΔG = 0?`, answer: tc, unit: 'K', tolerance: 0.02, steps: ['ΔG = 0 when T = ΔH/ΔS', `= ${dH * 1000} J/mol ÷ ${dS} J/(mol·K) = ${fmt(tc)} K`] }
  }
  const g = pick(rng, [-11.4, -5.7, 5.7, 17.1])
  const K = kFromG(g, 298)
  return { kind: 'number', prompt: `ΔG° = ${g} kJ/mol at 298 K. What is K?`, answer: K, unit: '', tolerance: 0.05, steps: ['ΔG° = −RT ln K, so K = e^(−ΔG°/RT)', `= e^(${fmt((-g * 1000) / (8.314 * 298))}) = ${fmt(K)}`, 'Handy: at 298 K, every −5.7 kJ/mol multiplies K by 10.'] }
}

export const thermodynamics: LabModule = {
  id: 'thermodynamics',
  subject: 'genchem',
  title: 'Thermodynamics',
  emoji: '🔥',
  tint: 7,
  blurb: 'Pick the signs of ΔH and ΔS, slide the temperature, and see when ΔG turns negative and what that does to K.',
  codes: ['5E.3', '5E.2', '1D.1'],
  equations: [
    { label: 'Gibbs free energy', tex: '\\Delta G = \\Delta H - T\\Delta S' },
    { label: 'Link to K', tex: '\\Delta G^\\circ = -RT\\ln K' },
    { label: 'Crossover', tex: 'T = \\dfrac{\\Delta H}{\\Delta S}' },
  ],
  assumptions: ['ΔH and ΔS taken as constant with temperature.', 'Values treated as standard-state (ΔG°) when finding K.', 'Spontaneity says nothing about rate.'],
  sources: ['Atkins, Physical Chemistry; Zumdahl, Chemistry, ch. 16.'],
  Explore: ThermoExplore,
  predict: thermoPredict,
  challenge: thermoChallenge,
}

// ---------- Electrochemistry ----------

function ElectroExplore() {
  const [anode, setAnode] = useState('Zn')
  const [cathode, setCathode] = useState('Cu')
  const [logA, setLogA] = useState(0)
  const [logC, setLogC] = useState(0)
  const c = cell(anode, cathode)
  const Q = cellQ(c, 10 ** logA, 10 ** logC)
  const E = nernst(c.e0, c.n, Q)
  const options = HALF_CELLS.map((h) => ({ id: h.id, label: `${h.metal} (${h.e0 > 0 ? '+' : ''}${h.e0} V)`, color: h.e0 < 0 ? 7 : 1 }))
  return (
    <div className="space-y-4">
      <div className="grid gap-5 lg:grid-cols-[1fr_17rem]">
        <div>
          <Chart
            title="Cell potential against log Q (Nernst)"
            x={[-6, 6]}
            y={[Math.min(c.e0 - 0.4, -0.2), Math.max(c.e0 + 0.4, 0.2)]}
            xLabel="log₁₀ Q"
            yLabel="E cell (V)"
            series={[{ id: 'e', label: 'E', points: sample((lq) => nernst(c.e0, c.n, 10 ** lq), -6, 6, 2), tint: 5 }]}
            hLines={[{ at: 0, label: 'E = 0 (equilibrium, dead battery)', tint: 12 }, { at: c.e0, label: `E° ${fmt(c.e0)} V`, tint: 4 }]}
            markers={[{ x: Math.max(-6, Math.min(6, Math.log10(Q))), y: E, tint: E > 0 ? 2 : 7, label: `${fmt(E)} V` }]}
          />
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Readout label="E°cell" value={c.e0} unit="V" color={4} />
            <Readout label="E now" value={E} unit="V" color={E > 0 ? 2 : 7} />
            <Readout label="ΔG = −nFE" value={cellG(c.n, E)} unit="kJ/mol" color={1} />
            <Readout label="Cell type" value={E > 0 ? 'Galvanic (spontaneous)' : E < 0 ? 'Electrolytic (needs power)' : 'At equilibrium'} color={6} />
          </div>
        </div>
        <div className="space-y-4">
          <Slider label={`log [${c.anode.ion}] (anode side)`} value={logA} min={-4} max={1} step={0.1} onChange={setLogA} color={7} hint={`= ${fmt(10 ** logA)} M`} />
          <Slider label={`log [${c.cathode.ion}] (cathode side)`} value={logC} min={-4} max={1} step={0.1} onChange={setLogC} color={1} hint={`= ${fmt(10 ** logC)} M`} />
          <div className="rounded-xl bg-surface-2 p-3 text-sm">
            <div className="text-xs text-muted">Overall ({c.n} e⁻)</div>
            <div className="font-medium text-ink">
              {c.n / c.cathode.n > 1 ? `${c.n / c.cathode.n} ` : ''}
              {c.cathode.ion} + {c.n / c.anode.n > 1 ? `${c.n / c.anode.n} ` : ''}
              {c.anode.metal} → {c.n / c.cathode.n > 1 ? `${c.n / c.cathode.n} ` : ''}
              {c.cathode.metal} + {c.n / c.anode.n > 1 ? `${c.n / c.anode.n} ` : ''}
              {c.anode.ion}
            </div>
            <div className="mt-1 text-xs text-muted">K = {fmt(cellK(c.n, c.e0))}</div>
          </div>
          <p className="text-xs text-muted">An Ox, Red Cat: oxidation at the anode, reduction at the cathode. In a galvanic cell electrons flow anode → cathode through the wire.</p>
        </div>
      </div>
      <div className="grid gap-3 sm:grid-cols-2">
        <div>
          <div className="mb-1 text-sm font-medium text-ink">Anode (oxidized)</div>
          <Chips label="Anode" value={anode} onChange={setAnode} options={options} />
        </div>
        <div>
          <div className="mb-1 text-sm font-medium text-ink">Cathode (reduced)</div>
          <Chips label="Cathode" value={cathode} onChange={setCathode} options={options} />
        </div>
      </div>
    </div>
  )
}

function electroPredict(rng: Rng): PredictItem {
  const kind = pick(rng, ['which', 'conc', 'flip'] as const)
  const pair = () => {
    const a = pick(rng, HALF_CELLS)
    let b = pick(rng, HALF_CELLS)
    while (b.id === a.id) b = pick(rng, HALF_CELLS)
    return [a, b]
  }
  if (kind === 'which') {
    const [x, y] = pair()
    const cath = x.e0 > y.e0 ? x : y
    const o = shuffled(rng, [`${cath.metal} electrode (${cath.ion} is reduced)`, `${(cath === x ? y : x).metal} electrode`], 0)
    return {
      setup: `A galvanic cell joins a ${x.metal}/${x.ion} half-cell (E° = ${x.e0} V) and a ${y.metal}/${y.ion} half-cell (E° = ${y.e0} V).`,
      question: 'Which electrode is the cathode?',
      ...o,
      why: `The half-cell with the higher (more positive) reduction potential is reduced: ${cath.ion}/${cath.metal}. E°cell = ${fmt(Math.abs(x.e0 - y.e0))} V.`,
    }
  }
  if (kind === 'conc') {
    const up = rng() < 0.5
    const c = cell('Zn', 'Cu')
    const E1 = c.e0
    const E2 = nernst(c.e0, c.n, up ? 0.01 : 100)
    const o = shuffled(rng, ['E rises above E°', 'E falls below E°', 'E stays at E°'], up ? 0 : 1)
    return {
      setup: `In a Zn | Zn²⁺ || Cu²⁺ | Cu cell, you ${up ? 'raise [Cu²⁺] to 1 M and lower [Zn²⁺] to 0.01 M' : 'lower [Cu²⁺] to 0.01 M and raise [Zn²⁺] to 1 M'}.`,
      question: 'What happens to the cell voltage?',
      ...o,
      why: `Q = [Zn²⁺]/[Cu²⁺] = ${up ? '0.01' : '100'}. Nernst: E = E° − (0.0592/2) log Q → ${fmt(E1)} → ${fmt(E2)} V. More reactant (Cu²⁺) pushes the reaction harder.`,
    }
  }
  const o = shuffled(rng, ['E°cell becomes negative and ΔG positive: not spontaneous', 'Nothing changes', 'It doubles'], 0)
  return {
    setup: 'You wire a Cu/Ag cell backwards, so silver would be oxidized and Cu²⁺ reduced.',
    question: 'What does that mean for the reaction?',
    ...o,
    why: `E°cell = E°(Cu²⁺/Cu) − E°(Ag⁺/Ag) = 0.34 − 0.80 = −0.46 V, so ΔG° = −nFE° = +${fmt(-cellG(2, -0.46))} kJ/mol. It only runs as an electrolytic cell with an outside voltage.`,
  }
}

function electroChallenge(rng: Rng): ChallengeItem {
  const kind = pick(rng, ['e0', 'g', 'nernst'] as const)
  const ids = HALF_CELLS.map((h) => h.id).filter((i) => i !== 'H')
  let a = pick(rng, ids)
  let b = pick(rng, ids)
  while (b === a) b = pick(rng, ids)
  if (halfCell(a).e0 > halfCell(b).e0) [a, b] = [b, a]
  const c = cell(a, b)
  if (kind === 'e0') return { kind: 'number', prompt: `What is E°cell for a galvanic cell made of ${c.anode.metal}/${c.anode.ion} (E° = ${c.anode.e0} V) and ${c.cathode.metal}/${c.cathode.ion} (E° = ${c.cathode.e0} V)?`, answer: c.e0, unit: 'V', tolerance: 0.01, steps: ['E°cell = E°cathode − E°anode (the higher one is the cathode)', `= ${c.cathode.e0} − (${c.anode.e0}) = ${fmt(c.e0)} V`, 'Do not multiply potentials by the coefficients.'] }
  if (kind === 'g') return { kind: 'number', prompt: `A cell transfers ${c.n} mol e⁻ per mole of reaction and E°cell = ${fmt(c.e0)} V. What is ΔG° in kJ/mol? (F = 96,485 C/mol)`, answer: cellG(c.n, c.e0), unit: 'kJ/mol', tolerance: 0.02, steps: ['ΔG° = −nFE°', `= −${c.n} × 96485 × ${fmt(c.e0)} J/mol = ${fmt(cellG(c.n, c.e0))} kJ/mol`] }
  const z = cell('Zn', 'Cu')
  const logQ = pick(rng, [-2, -1, 1, 2, 3])
  const E = z.e0 - (0.0592 / 2) * logQ
  return { kind: 'number', prompt: `For Zn | Zn²⁺ || Cu²⁺ | Cu (E° = 1.10 V, n = 2), what is E when Q = 10^${logQ}? (Use 0.0592/n log Q.)`, answer: E, unit: 'V', tolerance: 0.01, steps: ['E = E° − (0.0592/n) log Q', `= 1.10 − (0.0592/2)(${logQ}) = ${fmt(E)} V`] }
}

export const electrochemistry: LabModule = {
  id: 'electrochemistry',
  subject: 'genchem',
  title: 'Electrochemistry',
  emoji: '🔋',
  tint: 5,
  blurb: 'Build a galvanic cell from 10 half-cells, change concentrations and follow the Nernst line to a dead battery.',
  codes: ['4C.4', '3A.3'],
  equations: [
    { label: 'Cell potential', tex: 'E^\\circ_{cell} = E^\\circ_{cathode} - E^\\circ_{anode}' },
    { label: 'Nernst (25 °C)', tex: 'E = E^\\circ - \\dfrac{RT}{nF}\\ln Q \\approx E^\\circ - \\dfrac{0.0592}{n}\\log Q' },
    { label: 'Energy', tex: '\\Delta G = -nFE,\\quad K = e^{nFE^\\circ/RT}' },
  ],
  assumptions: ['25 °C, activities equal to concentrations; pure metals and H₂ at 1 bar have activity 1.', 'Standard reduction potentials from the CRC Handbook (rounded to 0.01 V).', 'No junction potential or internal resistance.'],
  sources: ['CRC Handbook of Chemistry and Physics (electrochemical series). Bard & Faulkner, Electrochemical Methods.'],
  Explore: ElectroExplore,
  predict: electroPredict,
  challenge: electroChallenge,
}
