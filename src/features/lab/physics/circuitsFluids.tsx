import { useState } from 'react'
import { cn } from '@/lib/cn'
import { Chart, sample } from '../Chart'
import { Chips, Readout, Slider } from '../Controls'
import { tint } from '../tints'
import { between, fmt, pick, shuffled, type ChallengeItem, type LabModule, type PredictItem, type Rng } from '../types'
import { apparentWeight, bernoulliP2, buoyant, continuity, G, P_ATM, parallel, poiseuille, pressureAt, rcCharge, solveCircuit, submergedFraction, type Network } from './models'

// ---------- Circuits ----------

const NETS: { id: Network; label: string; color: number }[] = [
  { id: 'series', label: 'All in series', color: 1 },
  { id: 'parallel', label: 'All in parallel', color: 5 },
  { id: 'combo', label: 'R₁ + (R₂ ∥ R₃)', color: 6 },
]

function CircuitDiagram({ net, parts }: { net: Network; parts: { v: number; i: number; p: number }[] }) {
  const maxP = Math.max(...parts.map((p) => p.p), 1e-9)
  const box = (k: number) => (
    <div key={k} className={cn('rounded-lg border-2 px-2 py-1.5 text-center text-xs', 'border-transparent', tint([1, 5, 6][k]).soft)}>
      <div className={cn('font-bold', tint([1, 5, 6][k]).text)}>R{k + 1}</div>
      <div className="font-mono text-ink">{fmt(parts[k].v)} V</div>
      <div className="font-mono text-ink">{fmt(parts[k].i)} A</div>
      <div className="mx-auto mt-1 h-1.5 w-full overflow-hidden rounded-full bg-surface" aria-hidden>
        <div className="h-full bg-tint-7" style={{ width: `${(parts[k].p / maxP) * 100}%` }} />
      </div>
      <div className="text-[10px] text-muted">{fmt(parts[k].p)} W</div>
    </div>
  )
  return (
    <div className="rounded-xl border border-line p-3">
      <div className="mb-2 text-xs text-muted">🔋 Battery → {net === 'series' ? 'R₁ → R₂ → R₃ → back' : net === 'parallel' ? 'three branches side by side' : 'R₁, then the R₂ ∥ R₃ pair'}</div>
      {net === 'series' && <div className="grid grid-cols-3 gap-2">{[0, 1, 2].map(box)}</div>}
      {net === 'parallel' && <div className="grid gap-2">{[0, 1, 2].map(box)}</div>}
      {net === 'combo' && (
        <div className="grid grid-cols-2 items-center gap-2">
          {box(0)}
          <div className="grid gap-2">{[1, 2].map(box)}</div>
        </div>
      )}
      <div className="mt-2 text-[10px] text-muted">Bar = power used (heat) in that resistor.</div>
    </div>
  )
}

function CircuitExplore() {
  const [net, setNet] = useState<Network>('combo')
  const [V, setV] = useState(12)
  const [r1, setR1] = useState(4)
  const [r2, setR2] = useState(6)
  const [r3, setR3] = useState(3)
  const [C, setC] = useState(100)
  const res = solveCircuit(net, V, [r1, r2, r3])
  const tau = (res.req * C) / 1e6
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_17rem]">
      <div className="space-y-3">
        <CircuitDiagram net={net} parts={res.parts} />
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Readout label="R equivalent" value={res.req} unit="Ω" color={4} />
          <Readout label="Battery current" value={res.i} unit="A" color={1} />
          <Readout label="Total power" value={V * res.i} unit="W" color={7} />
          <Readout label="τ = R_eq·C" value={tau * 1000} unit="ms" color={2} />
        </div>
        <Chart
          title="Capacitor charging through the equivalent resistance"
          x={[0, tau * 5 * 1000]}
          y={[0, V * 1.05]}
          xLabel="Time (ms)"
          yLabel="Capacitor voltage (V)"
          series={[{ id: 'rc', label: 'V_C', points: sample((t) => rcCharge(V, res.req, C / 1e6, t / 1000), 0, tau * 5 * 1000), tint: 2 }]}
          hLines={[{ at: V * 0.632, label: '63% at t = τ', tint: 4 }]}
          vLines={[{ at: tau * 1000, label: 'τ', tint: 4 }]}
        />
      </div>
      <div className="space-y-4">
        <Chips label="Network" value={net} onChange={setNet} options={NETS} />
        <Slider label="Battery" value={V} min={1} max={24} step={0.5} unit="V" onChange={setV} color={7} />
        <Slider label="R₁" value={r1} min={1} max={20} step={0.5} unit="Ω" onChange={setR1} color={1} />
        <Slider label="R₂" value={r2} min={1} max={20} step={0.5} unit="Ω" onChange={setR2} color={5} />
        <Slider label="R₃" value={r3} min={1} max={20} step={0.5} unit="Ω" onChange={setR3} color={6} />
        <Slider label="Capacitor (in series with R_eq)" value={C} min={10} max={1000} step={10} unit="µF" onChange={setC} color={2} />
      </div>
    </div>
  )
}

function circuitPredict(rng: Rng): PredictItem {
  const kind = pick(rng, ['addParallel', 'addSeries', 'bulb', 'reqParallel'] as const)
  if (kind === 'addParallel') {
    const o = shuffled(rng, ['Increases', 'Decreases', 'Stays the same'], 0)
    return { setup: 'Two resistors are in parallel across a battery. You add a third resistor in parallel.', question: 'What happens to the current from the battery?', ...o, why: `Each new parallel path lowers R_eq (e.g. 6 Ω ∥ 6 Ω = 3 Ω; add another 6 Ω → ${fmt(parallel(6, 6, 6))} Ω), so I = V/R_eq goes up.` }
  }
  if (kind === 'addSeries') {
    const o = shuffled(rng, ['Decreases', 'Increases', 'Stays the same'], 0)
    return { setup: 'Two resistors are in series with a battery. You add a third in series.', question: 'What happens to the voltage across the first resistor?', ...o, why: 'R_eq rises, so current falls; V₁ = I·R₁ falls. The battery voltage is now shared three ways.' }
  }
  if (kind === 'bulb') {
    const o = shuffled(rng, ['The 2 Ω one', 'The 8 Ω one', 'Same power'], 1)
    const s = solveCircuit('series', 10, [2, 8, 1e-9])
    return { setup: 'A 2 Ω and an 8 Ω resistor are in series with a 10 V battery.', question: 'Which one turns more power into heat?', ...o, why: `Same current through both (${fmt(s.i)} A), so P = I²R is larger for the larger R: ${fmt(s.parts[0].p)} W vs ${fmt(s.parts[1].p)} W. In parallel it is the opposite (P = V²/R).` }
  }
  const r = between(rng, 2, 12)
  const o = shuffled(rng, [`Smaller than ${r} Ω`, `Between ${r} and ${r * 2} Ω`, `Larger than ${r * 2} Ω`], 0)
  return { setup: `A ${r} Ω resistor is placed in parallel with a ${r * 2} Ω resistor.`, question: 'What is the equivalent resistance?', ...o, why: `Parallel R_eq is always less than the smallest branch: ${fmt(parallel(r, r * 2))} Ω.` }
}

function circuitChallenge(rng: Rng): ChallengeItem {
  const V = pick(rng, [6, 9, 12, 24])
  const r1 = between(rng, 2, 10)
  const r2 = pick(rng, [3, 4, 6, 12])
  const r3 = pick(rng, [3, 4, 6, 12])
  const kind = pick(rng, ['req', 'current', 'v1'] as const)
  const res = solveCircuit('combo', V, [r1, r2, r3])
  if (kind === 'req') return { kind: 'number', prompt: `R₁ = ${r1} Ω is in series with R₂ = ${r2} Ω and R₃ = ${r3} Ω in parallel. What is R_eq?`, answer: res.req, unit: 'Ω', tolerance: 0.02, steps: [`R₂ ∥ R₃ = (${r2} × ${r3})/(${r2} + ${r3}) = ${fmt(parallel(r2, r3))} Ω`, `R_eq = ${r1} + ${fmt(parallel(r2, r3))} = ${fmt(res.req)} Ω`] }
  if (kind === 'current') return { kind: 'number', prompt: `A ${V} V battery drives R₁ = ${r1} Ω in series with (R₂ = ${r2} Ω ∥ R₃ = ${r3} Ω). What current leaves the battery?`, answer: res.i, unit: 'A', tolerance: 0.02, steps: [`R_eq = ${r1} + ${fmt(parallel(r2, r3))} = ${fmt(res.req)} Ω`, `I = V/R_eq = ${V}/${fmt(res.req)} = ${fmt(res.i)} A`] }
  return { kind: 'number', prompt: `Same circuit: ${V} V, R₁ = ${r1} Ω, R₂ = ${r2} Ω ∥ R₃ = ${r3} Ω. What current flows through R₂?`, answer: res.parts[1].i, unit: 'A', tolerance: 0.02, steps: [`I_total = ${fmt(res.i)} A`, `V across the pair = I × ${fmt(parallel(r2, r3))} = ${fmt(res.parts[1].v)} V`, `I₂ = ${fmt(res.parts[1].v)}/${r2} = ${fmt(res.parts[1].i)} A`] }
}

export const circuits: LabModule = {
  id: 'circuits',
  subject: 'physics',
  title: 'Electrical circuits',
  emoji: '💡',
  tint: 1,
  blurb: 'Wire three resistors in series, parallel or a mix; read every voltage, current and power, then charge a capacitor.',
  codes: ['4C.2', '4C.1'],
  equations: [
    { label: "Ohm's law and power", tex: 'V = IR,\\quad P = IV = I^2R = \\dfrac{V^2}{R}' },
    { label: 'Combining', tex: 'R_s = R_1 + R_2 + \\dots,\\quad \\dfrac{1}{R_p} = \\dfrac{1}{R_1} + \\dfrac{1}{R_2} + \\dots' },
    { label: 'RC charging', tex: 'V_C = V\\left(1 - e^{-t/RC}\\right)' },
  ],
  assumptions: ['Ideal battery (no internal resistance) and ideal wires.', 'Ohmic resistors (R does not change with current or temperature).', 'The capacitor charges through R_eq as one resistor.'],
  sources: ["Ohm's law and Kirchhoff's rules. Giancoli, Physics, ch. 18–19."],
  Explore: CircuitExplore,
  predict: circuitPredict,
  challenge: circuitChallenge,
}

// ---------- Fluid dynamics ----------

const RHO_W = 1000
const ETA_BLOOD = 0.0035

function FluidExplore() {
  const [v1, setV1] = useState(1)
  const [r1, setR1] = useState(2)
  const [r2, setR2] = useState(1)
  const [rv, setRv] = useState(1)
  const v2 = continuity(v1, r1, r2)
  const p2 = bernoulliP2(200000, RHO_W, v1, v2)
  const q = poiseuille(rv / 1000, 2000, ETA_BLOOD, 0.1) * 1e6 * 60
  return (
    <div className="space-y-5">
      <div className="grid gap-5 lg:grid-cols-[1fr_17rem]">
        <div>
          <div className="rounded-xl border border-line p-3">
            <div className="mb-2 text-xs text-muted">Horizontal pipe (water): wide section → narrow section</div>
            <svg viewBox="0 0 400 110" className="w-full" role="img" aria-label="Pipe narrowing">
              <path d={`M10,${55 - r1 * 10} L180,${55 - r1 * 10} L220,${55 - r2 * 10} L390,${55 - r2 * 10} L390,${55 + r2 * 10} L220,${55 + r2 * 10} L180,${55 + r1 * 10} L10,${55 + r1 * 10} Z`} className="fill-tint-1-soft stroke-tint-1" strokeWidth={2} />
              {[0, 1, 2].map((k) => (
                <line key={k} x1={30 + k * 50} x2={30 + k * 50 + 20 * Math.min(v1, 4)} y1={55} y2={55} className="stroke-tint-1" strokeWidth={3} markerEnd="url(#arr)" />
              ))}
              {[0, 1, 2].map((k) => (
                <line key={k} x1={240 + k * 50} x2={240 + k * 50 + Math.min(20 * v2, 45)} y1={55} y2={55} className="stroke-tint-7" strokeWidth={3} />
              ))}
            </svg>
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            <Readout label="v in narrow part" value={v2} unit="m/s" color={7} />
            <Readout label="Flow rate Q = Av" value={Math.PI * (r1 / 100) ** 2 * v1 * 1000} unit="L/s" color={1} />
            <Readout label="P wide (set)" value="200 kPa" color={4} />
            <Readout label="P narrow (Bernoulli)" value={p2 / 1000} unit="kPa" color={p2 < 200000 ? 2 : 6} />
          </div>
        </div>
        <div className="space-y-4">
          <Slider label="Speed in wide part" value={v1} min={0.2} max={4} step={0.1} unit="m/s" onChange={setV1} color={1} />
          <Slider label="Wide radius" value={r1} min={1} max={4} step={0.1} unit="cm" onChange={setR1} color={4} />
          <Slider label="Narrow radius" value={r2} min={0.5} max={4} step={0.1} unit="cm" onChange={setR2} color={7} />
          <p className="rounded-lg bg-surface-2 p-2 text-xs text-muted">Faster flow, lower pressure: the narrow part trades pressure for speed (Venturi effect).</p>
        </div>
      </div>
      <div className="grid gap-5 lg:grid-cols-[1fr_17rem]">
        <Chart
          title="Poiseuille flow against vessel radius"
          x={[0.2, 2]}
          y={[0, poiseuille(0.002, 2000, ETA_BLOOD, 0.1) * 6e7 * 1.05]}
          xLabel="Vessel radius (mm)"
          yLabel="Flow (mL/min)"
          series={[{ id: 'q', label: 'Q ∝ r⁴', points: sample((r) => poiseuille(r / 1000, 2000, ETA_BLOOD, 0.1) * 6e7, 0.2, 2), tint: 6 }]}
          markers={[{ x: rv, y: q, tint: 7, label: `${fmt(q)} mL/min` }]}
          onDrag={(x) => setRv(Math.round(x * 20) / 20)}
        />
        <div className="space-y-3">
          <Slider label="Vessel radius" value={rv} min={0.2} max={2} step={0.05} unit="mm" onChange={setRv} color={6} hint="10 cm vessel, ΔP 2 kPa, blood η 3.5 mPa·s." />
          <Readout label="Halve the radius → flow ×" value={1 / 16} color={7} />
        </div>
      </div>
    </div>
  )
}

function fluidPredict(rng: Rng): PredictItem {
  const kind = pick(rng, ['speed', 'pressure', 'radius'] as const)
  if (kind === 'speed') {
    const o = shuffled(rng, ['4× faster', '2× faster', 'Same speed', '2× slower'], 0)
    return { setup: 'Water flows from a pipe into a section with half the radius.', question: 'How fast does it move in the narrow section?', ...o, why: 'A1v1 = A2v2 and A ∝ r², so halving r cuts the area 4× and the speed rises 4×.' }
  }
  if (kind === 'pressure') {
    const o = shuffled(rng, ['Lower pressure', 'Higher pressure', 'Same pressure'], 0)
    return { setup: 'In a horizontal pipe, water speeds up through a constriction.', question: 'How does the pressure in the constriction compare?', ...o, why: `Bernoulli: P + ½ρv² is constant along a streamline, so faster means lower pressure. E.g. 1 → 4 m/s drops P by ${fmt((0.5 * RHO_W * 15) / 1000)} kPa.` }
  }
  const o = shuffled(rng, ['Drops to 1/16', 'Halves', 'Drops to 1/4', 'Stays the same'], 0)
  return { setup: 'An artery narrows to half its radius (same pressure difference, laminar flow).', question: 'What happens to the blood flow through it?', ...o, why: 'Poiseuille: Q ∝ r⁴, so (½)⁴ = 1/16. This is why small changes in arteriole radius control blood flow so strongly.' }
}

function fluidChallenge(rng: Rng): ChallengeItem {
  const kind = pick(rng, ['cont', 'bern'] as const)
  const v1 = between(rng, 1, 4)
  const d1 = pick(rng, [4, 6, 8, 10])
  const d2 = pick(rng, [2, 3, 4, 5])
  const v2 = continuity(v1, d1, d2)
  if (kind === 'cont') return { kind: 'number', prompt: `Water moves at ${v1} m/s in a pipe of diameter ${d1} cm, which narrows to ${d2} cm. What is the speed in the narrow part?`, answer: v2, unit: 'm/s', tolerance: 0.02, steps: ['A1v1 = A2v2, and A ∝ d²', `v2 = ${v1} × (${d1}/${d2})² = ${fmt(v2)} m/s`] }
  const dP = 0.5 * RHO_W * (v2 * v2 - v1 * v1)
  return { kind: 'number', prompt: `Horizontal pipe, water (ρ = 1000 kg/m³): speed goes from ${v1} m/s to ${fmt(v2)} m/s. By how many kPa does the pressure drop?`, answer: dP / 1000, unit: 'kPa', tolerance: 0.02, steps: ['ΔP = ½ρ(v2² − v1²)', `= 0.5 × 1000 × (${fmt(v2 * v2)} − ${v1 * v1}) = ${fmt(dP)} Pa = ${fmt(dP / 1000)} kPa`] }
}

export const fluids: LabModule = {
  id: 'fluid-dynamics',
  subject: 'physics',
  title: 'Fluid dynamics',
  emoji: '🌊',
  tint: 4,
  blurb: 'Squeeze a pipe to see continuity and Bernoulli, then shrink a blood vessel and watch Poiseuille’s r⁴ law bite.',
  codes: ['4B.1', '4B.2', '3B.2'],
  equations: [
    { label: 'Continuity', tex: 'A_1v_1 = A_2v_2' },
    { label: 'Bernoulli', tex: 'P + \\tfrac{1}{2}\\rho v^2 + \\rho g h = \\text{const}' },
    { label: 'Poiseuille', tex: 'Q = \\dfrac{\\pi r^4 \\Delta P}{8\\eta L}' },
  ],
  assumptions: ['Continuity and Bernoulli: incompressible, non-viscous, steady flow along a streamline.', 'Poiseuille: viscous laminar flow of a Newtonian fluid in a long rigid tube (blood is only roughly Newtonian).', 'Pipe is horizontal (no height change).'],
  sources: ['Giancoli, Physics, ch. 10. Blood viscosity ≈ 3–4 mPa·s (Guyton & Hall, Medical Physiology).'],
  Explore: FluidExplore,
  predict: fluidPredict,
  challenge: fluidChallenge,
}

// ---------- Pressure and buoyancy ----------

const FLUIDS = [
  { id: 'fresh', label: 'Fresh water', rho: 1000 },
  { id: 'sea', label: 'Seawater', rho: 1025 },
  { id: 'oil', label: 'Oil', rho: 900 },
  { id: 'mercury', label: 'Mercury', rho: 13600 },
] as const

function BuoyancyExplore() {
  const [fid, setFid] = useState<(typeof FLUIDS)[number]['id']>('fresh')
  const [rhoObj, setRhoObj] = useState(700)
  const [depth, setDepth] = useState(10)
  const fl = FLUIDS.find((f) => f.id === fid)!
  const frac = submergedFraction(rhoObj, fl.rho)
  const V = 0.001
  const P = pressureAt(depth, fl.rho)
  const sinks = rhoObj > fl.rho
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_17rem]">
      <div className="space-y-3">
        <div className="grid gap-3 sm:grid-cols-[10rem_1fr]">
          <div className="relative h-48 overflow-hidden rounded-xl border border-line bg-surface" role="img" aria-label={`Block ${sinks ? 'sinks' : `floats ${Math.round(frac * 100)}% under`}`}>
            <div className="absolute inset-x-0 bottom-0 top-1/3 bg-tint-1-soft" />
            <div className="absolute inset-x-0 top-1/3 border-t-2 border-tint-1" />
            <div
              className="absolute left-1/2 h-16 w-16 -translate-x-1/2 rounded-md border-2 border-tint-6 bg-tint-6/60 transition-all"
              style={{ top: sinks ? 'calc(100% - 4.25rem)' : `calc(33.33% - ${(1 - frac) * 4}rem)` }}
            />
          </div>
          <Chart
            title="Absolute pressure against depth"
            x={[0, 50]}
            y={[0, pressureAt(50, Math.min(fl.rho, 2000)) / 1000]}
            xLabel="Depth (m)"
            yLabel="Pressure (kPa)"
            series={[{ id: 'p', label: 'P = P₀ + ρgh', points: sample((h) => pressureAt(h, fl.rho) / 1000, 0, 50, 2), tint: 1 }]}
            hLines={[{ at: P_ATM / 1000, label: '1 atm at surface', tint: 4 }]}
            markers={[{ x: depth, y: P / 1000, tint: 7, label: `${fmt(P / 1000)} kPa` }]}
            onDrag={(x) => setDepth(Math.round(x))}
          />
        </div>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Readout label="Floats?" value={sinks ? 'Sinks' : `Floats, ${fmt(frac * 100, 3)}% under`} color={sinks ? 7 : 2} />
          <Readout label="Buoyant force (1 L, fully under)" value={buoyant(fl.rho, V)} unit="N" color={1} />
          <Readout label="Apparent weight (1 L)" value={Math.max(apparentWeight(rhoObj, fl.rho, V), 0)} unit="N" color={6} />
          <Readout label="Gauge pressure" value={(P - P_ATM) / 1000} unit="kPa" color={4} />
        </div>
      </div>
      <div className="space-y-4">
        <Chips label="Fluid" value={fid} onChange={setFid} options={FLUIDS.map((f) => ({ id: f.id, label: f.label, color: 1 }))} />
        <Slider label="Object density" value={rhoObj} min={100} max={15000} step={50} unit="kg/m³" onChange={setRhoObj} color={6} hint="Wood ≈ 700, ice ≈ 917, aluminium ≈ 2700, steel ≈ 7800." />
        <Slider label="Depth" value={depth} min={0} max={50} step={1} unit="m" onChange={setDepth} color={7} />
      </div>
    </div>
  )
}

function buoyPredict(rng: Rng): PredictItem {
  const kind = pick(rng, ['ice', 'salt', 'deeper', 'shape'] as const)
  if (kind === 'ice') {
    const o = shuffled(rng, [`About ${Math.round(submergedFraction(917, 1025) * 100)}%`, 'About 50%', 'About 10%', '100%'], 0)
    return { setup: 'An iceberg (ρ ≈ 917 kg/m³) floats in seawater (ρ ≈ 1025 kg/m³).', question: 'What fraction of it is under water?', ...o, why: 'Floating: weight = buoyant force, so the submerged fraction = ρ_object / ρ_fluid = 917/1025 ≈ 0.89.' }
  }
  if (kind === 'salt') {
    const o = shuffled(rng, ['Rises (less of it is under water)', 'Sinks lower', 'No change'], 0)
    return { setup: 'A boat sails from a freshwater river into the sea.', question: 'What happens to how low it sits?', ...o, why: 'Denser water means less volume must be displaced to match the same weight, so the boat rides higher.' }
  }
  if (kind === 'deeper') {
    const o = shuffled(rng, ['Stays the same', 'Increases', 'Decreases'], 0)
    return { setup: 'A fully submerged steel ball is lowered from 2 m to 20 m deep in a lake.', question: 'What happens to the buoyant force on it?', ...o, why: 'Buoyant force = ρ_fluid·V·g depends on the displaced volume, not on depth (for an incompressible fluid and a rigid object). The pressure rises, but equally on top and bottom differences.' }
  }
  const o = shuffled(rng, ['Same pressure at the bottom', 'The wide one has more', 'The narrow one has more'], 0)
  return { setup: 'A wide tank and a narrow tube are both filled with water to 1 m.', question: 'How does the pressure at the bottom compare?', ...o, why: 'P = P₀ + ρgh depends only on depth and density, not on the container’s shape (the hydrostatic paradox).' }
}

function buoyChallenge(rng: Rng): ChallengeItem {
  const kind = pick(rng, ['gauge', 'frac', 'apparent'] as const)
  if (kind === 'gauge') {
    const h = between(rng, 2, 40)
    return { kind: 'number', prompt: `What is the gauge pressure ${h} m below the surface of fresh water? (g = 9.8 m/s²)`, answer: (RHO_W * G * h) / 1000, unit: 'kPa', tolerance: 0.02, steps: ['P_gauge = ρgh', `= 1000 × 9.8 × ${h} = ${fmt(RHO_W * G * h)} Pa`, 'Every ~10 m of water adds about 1 atm.'] }
  }
  if (kind === 'frac') {
    const rho = pick(rng, [500, 600, 800, 900])
    const fl = pick(rng, [1000, 1200, 1025])
    return { kind: 'number', prompt: `A block of density ${rho} kg/m³ floats in a liquid of density ${fl} kg/m³. What percent of its volume is submerged?`, answer: (rho / fl) * 100, unit: '%', tolerance: 0.02, steps: ['Floating: ρ_obj·V·g = ρ_fluid·V_sub·g', `V_sub/V = ${rho}/${fl} = ${fmt((rho / fl) * 100)}%`] }
  }
  const rho = pick(rng, [2700, 7800, 8900, 11300])
  const Vl = pick(rng, [0.5, 1, 2])
  const w = apparentWeight(rho, 1000, Vl / 1000)
  return { kind: 'number', prompt: `A ${Vl} L object of density ${rho} kg/m³ hangs fully under water from a spring scale. What does the scale read (N)?`, answer: w, unit: 'N', tolerance: 0.02, steps: [`Weight = ρVg = ${rho} × ${Vl / 1000} × 9.8 = ${fmt(rho * (Vl / 1000) * G)} N`, `Buoyant force = 1000 × ${Vl / 1000} × 9.8 = ${fmt(1000 * (Vl / 1000) * G)} N`, `Scale = ${fmt(w)} N`] }
}

export const buoyancy: LabModule = {
  id: 'pressure-buoyancy',
  subject: 'physics',
  title: 'Pressure and buoyancy',
  emoji: '🧊',
  tint: 6,
  blurb: 'Drop blocks of any density into water, seawater, oil or mercury and dive to see pressure build with depth.',
  codes: ['4B.1'],
  equations: [
    { label: 'Hydrostatic pressure', tex: 'P = P_0 + \\rho g h' },
    { label: 'Archimedes', tex: 'F_B = \\rho_{fluid} V_{sub} g' },
    { label: 'Floating fraction', tex: '\\dfrac{V_{sub}}{V} = \\dfrac{\\rho_{obj}}{\\rho_{fluid}}' },
  ],
  assumptions: ['Incompressible fluid at rest; g = 9.8 m/s²; surface at 1 atm (101.3 kPa).', 'Rigid object of uniform density.'],
  sources: ['Giancoli, Physics, ch. 10. Densities: CRC Handbook.'],
  Explore: BuoyancyExplore,
  predict: buoyPredict,
  challenge: buoyChallenge,
}
