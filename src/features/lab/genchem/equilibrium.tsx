import { useState } from 'react'
import { cn } from '@/lib/cn'
import { Chart, type Series } from '../Chart'
import { Readout, Slider } from '../Controls'
import { tint } from '../tints'
import { between, fmt, pick, shuffled, type ChallengeItem, type LabModule, type PredictItem, type Rng } from '../types'
import { equilibrate, equilibriumABC, pressures, qp, quotientABC, timeCourseABC, vantHoff, KP_298, DH_N2O4, type GasState } from './models'

// ---------- Chemical equilibrium: A + B ⇌ C ----------

function courseSeries(K: number, a0: number, b0: number, c0: number): Series[] {
  const kf = 1
  const course = timeCourseABC(kf, kf / K, a0, b0, c0, 10)
  return [
    { id: 'a', label: '[A]', points: course.map((p) => [p.t, p.a] as [number, number]), tint: 1 },
    { id: 'b', label: '[B]', points: course.map((p) => [p.t, p.b] as [number, number]), tint: 5, dashed: true },
    { id: 'c', label: '[C]', points: course.map((p) => [p.t, p.c] as [number, number]), tint: 7 },
  ]
}

function EquilibriumExplore() {
  const [logK, setLogK] = useState(1)
  const [a0, setA0] = useState(1)
  const [b0, setB0] = useState(0.6)
  const [c0, setC0] = useState(0)
  const K = 10 ** logK
  const eq = equilibriumABC(K, a0, b0, c0)
  const Q0 = quotientABC(a0, b0, c0)
  const dir = Math.abs(Math.log10(Q0 / K)) < 0.01 ? 'Already at equilibrium' : Q0 < K ? 'Q < K → shifts right (makes C)' : 'Q > K → shifts left (makes A + B)'
  const yMax = Math.max(a0, b0, c0 + Math.min(a0, b0), 0.5) * 1.1
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_17rem]">
      <div>
        <Chart title="Concentrations approaching equilibrium for A + B ⇌ C" x={[0, 10]} y={[0, yMax]} xLabel="Time (arbitrary units)" yLabel="Concentration (M)" series={courseSeries(K, a0, b0, c0)} />
        <div className="mt-3 overflow-x-auto">
          <table className="w-full min-w-[20rem] text-center text-sm">
            <thead>
              <tr className="text-xs text-muted">
                <th className="p-1 text-left">ICE</th>
                <th className={cn('p-1', tint(1).text)}>A</th>
                <th className={cn('p-1', tint(5).text)}>B</th>
                <th className={cn('p-1', tint(7).text)}>C</th>
              </tr>
            </thead>
            <tbody className="font-mono">
              <tr className="border-t border-line">
                <td className="p-1 text-left font-sans text-muted">Initial</td>
                <td>{fmt(a0)}</td>
                <td>{fmt(b0)}</td>
                <td>{fmt(c0)}</td>
              </tr>
              <tr className="border-t border-line">
                <td className="p-1 text-left font-sans text-muted">Change</td>
                <td>{fmt(-eq.x)}</td>
                <td>{fmt(-eq.x)}</td>
                <td>{eq.x >= 0 ? '+' : ''}{fmt(eq.x)}</td>
              </tr>
              <tr className="border-t border-line font-semibold">
                <td className="p-1 text-left font-sans text-muted">Equilibrium</td>
                <td>{fmt(eq.a)}</td>
                <td>{fmt(eq.b)}</td>
                <td>{fmt(eq.c)}</td>
              </tr>
            </tbody>
          </table>
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-3">
          <Readout label="Kc" value={K} color={4} />
          <Readout label="Q at the start" value={Number.isFinite(Q0) ? fmt(Q0) : '∞ (no A or B)'} color={2} />
          <Readout label="Direction" value={dir} color={6} />
        </div>
      </div>
      <div className="space-y-4">
        <Slider label="log₁₀ Kc" value={logK} min={-3} max={3} step={0.1} onChange={setLogK} color={4} hint={`Kc = ${fmt(K)}`} />
        <Slider label="[A] at start" value={a0} min={0} max={2} step={0.05} unit="M" onChange={setA0} color={1} />
        <Slider label="[B] at start" value={b0} min={0} max={2} step={0.05} unit="M" onChange={setB0} color={5} />
        <Slider label="[C] at start" value={c0} min={0} max={2} step={0.05} unit="M" onChange={setC0} color={7} />
      </div>
    </div>
  )
}

function equilibriumPredict(rng: Rng): PredictItem {
  const K = pick(rng, [0.5, 2, 10, 50])
  const a = between(rng, 1, 5) / 10
  const b = between(rng, 1, 5) / 10
  const c = between(rng, 0, 8) / 10
  const Q = quotientABC(a, b, c)
  if (Math.abs(Q - K) / K < 0.05) return equilibriumPredict(rng)
  const o = shuffled(rng, ['Toward products (more C)', 'Toward reactants (more A and B)', 'It is already at equilibrium'], Q < K ? 0 : 1)
  const eq = equilibriumABC(K, a, b, c)
  return {
    setup: `For A + B ⇌ C, Kc = ${K}. A flask starts with [A] = ${a}, [B] = ${b}, [C] = ${c} M.`,
    question: 'Which way does the reaction run?',
    ...o,
    why: `Q = [C]/([A][B]) = ${fmt(c)}/(${a} × ${b}) = ${fmt(Q)}. ${Q < K ? 'Q < K, so it makes more C' : 'Q > K, so C breaks down'} until [C] = ${fmt(eq.c)} M.`,
    reveal: () => <Chart title="Approach to equilibrium" x={[0, 10]} y={[0, 1.4]} xLabel="Time" yLabel="Concentration (M)" series={courseSeries(K, a, b, c)} />,
  }
}

function equilibriumChallenge(rng: Rng): ChallengeItem {
  const kind = pick(rng, ['K', 'x'] as const)
  if (kind === 'K') {
    const a = between(rng, 1, 9) / 10
    const b = between(rng, 1, 9) / 10
    const c = between(rng, 1, 9) / 10
    const K = c / (a * b)
    return { kind: 'number', prompt: `At equilibrium for A + B ⇌ C: [A] = ${a} M, [B] = ${b} M, [C] = ${c} M. What is Kc?`, answer: K, unit: '', tolerance: 0.02, steps: ['Kc = [C] / ([A][B])', `= ${c} / (${a} × ${b}) = ${fmt(K)}`] }
  }
  // A ⇌ 2B style shortcut: small K, x ≪ C
  const K = pick(rng, [1e-5, 4e-6, 1e-4, 2.5e-5])
  const c = pick(rng, [0.1, 0.4, 1])
  const x = Math.sqrt(K * c)
  return {
    kind: 'number',
    prompt: `For HA ⇌ H⁺ + A⁻ with Ka = ${fmt(K)}, starting from ${c} M HA, what is [H⁺] at equilibrium? (Assume x ≪ ${c}.)`,
    answer: x,
    unit: 'M',
    tolerance: 0.03,
    steps: ['ICE: [HA] = C − x ≈ C, [H⁺] = [A⁻] = x', 'Ka = x²/C, so x = √(Ka·C)', `x = √(${fmt(K)} × ${c}) = ${fmt(x)} M (${fmt((x / c) * 100, 2)}% of C, so the assumption holds)`],
  }
}

export const equilibrium: LabModule = {
  id: 'chemical-equilibrium',
  subject: 'genchem',
  title: 'Chemical equilibrium',
  emoji: '⚖️',
  tint: 4,
  blurb: 'Set K and the starting amounts; watch Q chase K over time and read the ICE table.',
  codes: ['5E.4'],
  equations: [
    { label: 'Equilibrium constant (A + B ⇌ C)', tex: 'K_c = \\dfrac{[\\mathrm{C}]}{[\\mathrm{A}][\\mathrm{B}]}' },
    { label: 'Direction', tex: 'Q < K \\Rightarrow \\text{forward},\\quad Q > K \\Rightarrow \\text{reverse}' },
    { label: 'Kinetics view', tex: 'K = \\dfrac{k_f}{k_r}' },
  ],
  assumptions: ['Ideal solution: concentrations stand in for activities.', 'Constant temperature (K is fixed).', 'The time course uses elementary rate laws (rate = kf[A][B] − kr[C]) with kf = 1, just to show the approach; the time axis has no real units.'],
  sources: ['Guldberg & Waage law of mass action. Zumdahl, Chemistry, ch. 13.'],
  Explore: EquilibriumExplore,
  predict: equilibriumPredict,
  challenge: equilibriumChallenge,
}

// ---------- Le Chatelier: N2O4 ⇌ 2 NO2 ----------

type Stress = 'addN2O4' | 'addNO2' | 'halfV' | 'doubleV' | 'heat' | 'cool' | 'inert'
const STRESSES: { id: Stress; label: string }[] = [
  { id: 'addN2O4', label: '➕ Add N₂O₄' },
  { id: 'addNO2', label: '➕ Add NO₂' },
  { id: 'halfV', label: '🗜️ Halve volume' },
  { id: 'doubleV', label: '🎈 Double volume' },
  { id: 'heat', label: '🔥 Heat to 350 K' },
  { id: 'cool', label: '🧊 Cool to 273 K' },
  { id: 'inert', label: '🎈 Add argon (fixed V)' },
]

const START: GasState = equilibrate({ n2o4: 0.1, no2: 0, inert: 0, V: 2, T: 298 })

/** The mixture right after the stress (before it re-equilibrates). */
export function applyStress(s: GasState, stress: Stress): GasState {
  switch (stress) {
    case 'addN2O4':
      return { ...s, n2o4: s.n2o4 + 0.05 }
    case 'addNO2':
      return { ...s, no2: s.no2 + 0.05 }
    case 'halfV':
      return { ...s, V: s.V / 2 }
    case 'doubleV':
      return { ...s, V: s.V * 2 }
    case 'heat':
      return { ...s, T: 350 }
    case 'cool':
      return { ...s, T: 273 }
    case 'inert':
      return { ...s, inert: s.inert + 0.1 }
  }
}

/** Net direction after a stress: +1 makes NO2, −1 makes N2O4, 0 no shift. */
export function shiftOf(s: GasState, stress: Stress): -1 | 0 | 1 {
  const after = applyStress(s, stress)
  const eq = equilibrate(after)
  const d = eq.no2 - after.no2
  return Math.abs(d) < 1e-6 ? 0 : d > 0 ? 1 : -1
}

function stressSeries(stress: Stress): { series: Series[]; yMax: number } {
  const after = applyStress(START, stress)
  const eq = equilibrate(after)
  const p0 = pressures(START)
  const p1 = pressures(after)
  const p2 = pressures(eq)
  const ease = (t: number) => 1 - Math.exp(-t)
  const pts = (k: 'n2o4' | 'no2'): [number, number][] => [
    [0, p0[k]],
    [2, p0[k]],
    [2.001, p1[k]],
    ...Array.from({ length: 40 }, (_, i) => {
      const t = (i + 1) / 40
      return [2 + t * 6, p1[k] + (p2[k] - p1[k]) * ease(t * 5) / ease(5)] as [number, number]
    }),
  ]
  const yMax = Math.max(p0.n2o4, p0.no2, p1.n2o4, p1.no2, p2.n2o4, p2.no2) * 1.2
  return { series: [{ id: 'n2o4', label: 'N₂O₄ (colourless)', points: pts('n2o4'), tint: 1 }, { id: 'no2', label: 'NO₂ (brown)', points: pts('no2'), tint: 6 }], yMax }
}

function LeChatelierExplore() {
  const [stress, setStress] = useState<Stress>('halfV')
  const after = applyStress(START, stress)
  const eq = equilibrate(after)
  const { series, yMax } = stressSeries(stress)
  const shift = shiftOf(START, stress)
  const brown = Math.min(1, pressures(eq).no2 / 2)
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_17rem]">
      <div>
        <Chart title="Partial pressures before and after the stress" x={[0, 8]} y={[0, yMax]} xLabel="Time (stress applied at 2)" yLabel="Partial pressure (atm)" series={series} vLines={[{ at: 2, label: 'stress', tint: 3 }]} />
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Readout label="Shift" value={shift === 1 ? '→ toward NO₂' : shift === -1 ? '← toward N₂O₄' : 'No shift'} color={6} />
          <Readout label="Q right after" value={qp(after)} color={2} />
          <Readout label="K (atm) now" value={vantHoff(KP_298, DH_N2O4, 298, after.T)} color={4} />
          <Readout label="Total pressure" value={pressures(eq).total} unit="atm" color={1} />
        </div>
      </div>
      <div className="space-y-3">
        <div className="text-sm font-medium text-ink">N₂O₄(g) ⇌ 2 NO₂(g), ΔH° = +57.2 kJ/mol</div>
        <div className="flex flex-wrap gap-1.5">
          {STRESSES.map((s) => (
            <button
              key={s.id}
              type="button"
              aria-pressed={s.id === stress}
              onClick={() => setStress(s.id)}
              className={cn('min-h-9 rounded-full border px-3 text-sm font-medium', s.id === stress ? 'border-transparent bg-tint-6 text-white dark:text-bg' : 'border-line bg-surface text-ink hover:bg-surface-2')}
            >
              {s.label}
            </button>
          ))}
        </div>
        <div className="rounded-xl border border-line p-3 text-center text-xs text-muted">
          <div className="mx-auto mb-1 h-16 w-16 rounded-full border-2 border-line" style={{ backgroundColor: `rgba(160, 82, 45, ${0.1 + brown * 0.8})` }} aria-hidden />
          Flask colour at the new equilibrium (browner = more NO₂)
        </div>
      </div>
    </div>
  )
}

const SHIFT_TEXT = ['Shifts toward N₂O₄ (left)', 'No shift', 'Shifts toward NO₂ (right)']

function lcPredict(rng: Rng): PredictItem {
  const s = pick(rng, STRESSES)
  const shift = shiftOf(START, s.id)
  const o = shuffled(rng, SHIFT_TEXT, shift + 1)
  const reason: Record<Stress, string> = {
    addN2O4: 'Adding a reactant raises the denominator of Q, so Q < K and the reaction makes products.',
    addNO2: 'Adding product makes Q > K, so some NO₂ combines back to N₂O₄.',
    halfV: 'Squeezing raises pressure; the side with fewer gas moles (1 N₂O₄ vs 2 NO₂) is favoured.',
    doubleV: 'Lower pressure favours the side with more gas moles (2 NO₂).',
    heat: 'The forward reaction is endothermic, so heat acts like a reactant and K rises.',
    cool: 'Removing heat favours the exothermic direction (N₂O₄ formation) and K falls.',
    inert: 'Argon at constant volume raises total pressure but not the partial pressures, so Q is unchanged: no shift.',
  }
  const { series, yMax } = stressSeries(s.id)
  return {
    setup: `N₂O₄(g) ⇌ 2 NO₂(g) (ΔH° = +57.2 kJ/mol) is at equilibrium in a sealed flask. You ${s.label.replace(/^\S+\s/, '').toLowerCase()}.`,
    question: 'Which way does the equilibrium shift?',
    ...o,
    why: reason[s.id],
    reveal: () => <Chart title="Partial pressures" x={[0, 8]} y={[0, yMax]} xLabel="Time" yLabel="atm" series={series} vLines={[{ at: 2, label: 'stress', tint: 3 }]} />,
  }
}

function lcChallenge(rng: Rng): ChallengeItem {
  const T2 = pick(rng, [310, 323, 340, 273])
  const K2 = vantHoff(KP_298, DH_N2O4, 298, T2)
  if (rng() < 0.6)
    return {
      kind: 'number',
      prompt: `Kp for N₂O₄ ⇌ 2 NO₂ is ${KP_298} at 298 K and ΔH° = +57.2 kJ/mol. Using the van 't Hoff equation, what is Kp at ${T2} K?`,
      answer: K2,
      unit: '',
      tolerance: 0.04,
      steps: ["ln(K₂/K₁) = −(ΔH°/R)(1/T₂ − 1/T₁)", `= −(57200/8.314)(1/${T2} − 1/298) = ${fmt(Math.log(K2 / KP_298))}`, `K₂ = ${KP_298} × e^${fmt(Math.log(K2 / KP_298))} = ${fmt(K2)}`],
    }
  const opts = ['Increase the temperature', 'Decrease the volume', 'Add argon at constant volume', 'Add NO₂']
  const o = shuffled(rng, opts, 0)
  return {
    kind: 'choice',
    prompt: 'Which change makes MORE NO₂ at the new equilibrium in N₂O₄ ⇌ 2 NO₂ (ΔH° > 0) because K itself changes?',
    ...o,
    steps: ['Only temperature changes K. Heating an endothermic reaction raises K, so more NO₂ forms.', 'Squeezing shifts left; argon at constant V does nothing; adding NO₂ makes more NO₂ overall but only by shifting with K unchanged.'],
  }
}

export const leChatelier: LabModule = {
  id: 'le-chatelier',
  subject: 'genchem',
  title: "Le Chatelier's principle",
  emoji: '🗜️',
  tint: 6,
  blurb: 'Stress an N₂O₄ ⇌ 2 NO₂ flask (add, squeeze, heat, add argon) and watch it push back.',
  codes: ['5E.4', '4B.3'],
  equations: [
    { label: 'Pressure constant', tex: 'K_p = \\dfrac{P_{\\mathrm{NO_2}}^2}{P_{\\mathrm{N_2O_4}}}' },
    { label: "van 't Hoff", tex: '\\ln\\dfrac{K_2}{K_1} = -\\dfrac{\\Delta H^\\circ}{R}\\left(\\dfrac{1}{T_2} - \\dfrac{1}{T_1}\\right)' },
  ],
  assumptions: [`Ideal gases; Kp = ${KP_298} at 298 K, ΔH° = +${DH_N2O4} kJ/mol (taken as constant with temperature).`, 'Start: 0.10 mol N₂O₄ in 2.0 L at 298 K, then equilibrated. New equilibria are solved exactly; the curve between is drawn as a smooth approach (not a rate law).'],
  sources: ['Kp and ΔH°: NIST-JANAF / standard thermochemical tables. Atkins, Physical Chemistry (van ’t Hoff equation).'],
  Explore: LeChatelierExplore,
  predict: lcPredict,
  challenge: lcChallenge,
}
