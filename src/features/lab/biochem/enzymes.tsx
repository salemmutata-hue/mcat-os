import { useState } from 'react'
import { Chart, sample, type Series } from '../Chart'
import { Chips, Readout, Slider } from '../Controls'
import { between, fmt, pick, shuffled, type ChallengeItem, type LabModule, type PredictItem, type Rng } from '../types'
import { apparent, inhibitedRate, lineweaver, mmRate, substrateFor, type InhibitionKind, type Inhibitor } from './models'

const S_UNIT = 'mM'
const V_UNIT = 'µM/s'

// ---------- shared pieces ----------

const KINDS: { id: Exclude<InhibitionKind, 'none'>; label: string; color: number; site: string }[] = [
  { id: 'competitive', label: 'Competitive', color: 1, site: 'Binds the free enzyme at the active site, so it competes with substrate. Enough substrate outcompetes it.' },
  { id: 'uncompetitive', label: 'Uncompetitive', color: 7, site: 'Binds only the enzyme–substrate complex (an allosteric site that forms after substrate binds) and locks substrate in.' },
  { id: 'noncompetitive', label: 'Noncompetitive', color: 3, site: 'Binds an allosteric site on E and ES equally well (Ki = Ki′). Substrate binding is unchanged; catalysis is lost.' },
  { id: 'mixed', label: 'Mixed', color: 5, site: 'Binds an allosteric site on E and ES with different affinities (Ki ≠ Ki′).' },
]

function curves(vmax: number, km: number, inh: Inhibitor, sMax: number): Series[] {
  const kind = KINDS.find((k) => k.id === inh.kind)
  const out: Series[] = [{ id: 'base', label: 'No inhibitor', points: sample((s) => mmRate(s, vmax, km), 0, sMax), tint: 2, faded: inh.kind !== 'none' && inh.i > 0 }]
  if (inh.kind !== 'none' && inh.i > 0) out.push({ id: 'inh', label: `${kind?.label ?? ''} inhibitor`, points: sample((s) => inhibitedRate(s, vmax, km, inh), 0, sMax), tint: kind?.color ?? 7 })
  return out
}

function arrow(before: number, after: number): '↑' | '↓' | 'same' {
  if (Math.abs(after - before) <= Math.abs(before) * 0.01) return 'same'
  return after > before ? '↑' : '↓'
}

/** "Km ↑, Vmax same" from the model. */
export function effectLabel(vmax: number, km: number, inh: Inhibitor): string {
  const app = apparent(vmax, km, inh)
  return `Km ${arrow(km, app.km)}, Vmax ${arrow(vmax, app.vmax)}`
}

const EFFECTS = ['Km ↑, Vmax same', 'Km same, Vmax ↓', 'Km ↓, Vmax ↓', 'Km ↑, Vmax ↓', 'Km ↓, Vmax same']

// ---------- Michaelis–Menten ----------

function MichaelisExplore() {
  const [vmax, setVmax] = useState(100)
  const [km, setKm] = useState(5)
  const [s, setS] = useState(5)
  const v = mmRate(s, vmax, km)
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_17rem]">
      <Chart
        title={`Michaelis–Menten curve, Vmax ${vmax}, Km ${km}`}
        x={[0, 50]}
        y={[0, 210]}
        xLabel={`[S] (${S_UNIT})`}
        yLabel={`v (${V_UNIT})`}
        series={[{ id: 'mm', label: 'Rate', points: sample((x) => mmRate(x, vmax, km), 0, 50), tint: 1 }]}
        hLines={[{ at: vmax, label: 'Vmax', tint: 7 }, { at: vmax / 2, label: '½ Vmax', tint: 4 }]}
        vLines={[{ at: km, label: 'Km', tint: 4 }]}
        markers={[{ x: s, y: v, tint: 5, label: `${fmt(v)} ${V_UNIT}` }]}
        onDrag={(x) => setS(Math.round(x * 2) / 2)}
      />
      <div className="space-y-4">
        <Slider label="Vmax (more enzyme)" value={vmax} min={20} max={200} step={5} unit={V_UNIT} onChange={setVmax} color={7} />
        <Slider label="Km (lower = tighter binding)" value={km} min={0.5} max={20} step={0.5} unit={S_UNIT} onChange={setKm} color={4} />
        <Slider label="[S]" value={s} min={0} max={50} step={0.5} unit={S_UNIT} onChange={setS} color={5} hint="Or drag on the graph." />
        <div className="grid grid-cols-2 gap-2">
          <Readout label="Rate v" value={v} unit={V_UNIT} color={5} />
          <Readout label="v / Vmax" value={`${fmt((v / vmax) * 100, 2)}%`} color={1} />
          <Readout label="[S] / Km" value={s / km} color={4} />
          <Readout label="Order in [S]" value={s < km / 5 ? '≈ 1st' : s > km * 5 ? '≈ 0th' : 'Mixed'} color={2} />
        </div>
      </div>
    </div>
  )
}

function mmPredict(rng: Rng): PredictItem {
  const vmax = between(rng, 40, 160, 10)
  const km = between(rng, 2, 10)
  const kind = pick(rng, ['doubleVmaxKm', 'highS', 'lowS', 'mutantKm'] as const)
  const twin = (a: Series[], label: string) => () => <Chart title={label} x={[0, km * 12]} y={[0, vmax * 2.1]} xLabel={`[S] (${S_UNIT})`} yLabel={`v (${V_UNIT})`} series={a} />
  if (kind === 'doubleVmaxKm') {
    const o = shuffled(rng, ['Km stays the same', 'Km doubles', 'Km halves', 'Km rises a little'], 0)
    return {
      setup: `An enzyme has Vmax = ${vmax} ${V_UNIT} and Km = ${km} ${S_UNIT}. You double the amount of enzyme in the tube.`,
      question: 'What happens to Km?',
      ...o,
      why: `Vmax = kcat·[E]total doubles to ${vmax * 2} ${V_UNIT}, but Km depends only on the rate constants, not on how much enzyme there is. Half-maximal rate is still reached at ${km} ${S_UNIT}.`,
      reveal: twin(
        [
          { id: 'a', label: 'Before', points: sample((x) => mmRate(x, vmax, km), 0, km * 12), tint: 2, faded: true },
          { id: 'b', label: 'Twice the enzyme', points: sample((x) => mmRate(x, vmax * 2, km), 0, km * 12), tint: 1 },
        ],
        'Doubling enzyme doubles Vmax, Km unchanged',
      ),
    }
  }
  if (kind === 'highS' || kind === 'lowS') {
    const s = kind === 'highS' ? km * 10 : km / 10
    const v1 = mmRate(s, vmax, km)
    const v2 = mmRate(2 * s, vmax, km)
    const pct = (v2 / v1 - 1) * 100
    const answer = pct > 60 ? 0 : pct > 0.5 ? 1 : 2
    const o = shuffled(rng, ['Rate nearly doubles', 'Rate rises a little (well under double)', 'Rate does not change', 'Rate falls'], answer)
    return {
      setup: `Km = ${km} ${S_UNIT}, Vmax = ${vmax} ${V_UNIT}. [S] is ${fmt(s)} ${S_UNIT} (${kind === 'highS' ? '10× Km' : '0.1× Km'}). You double [S].`,
      question: 'What happens to the rate?',
      ...o,
      why: `v goes from ${fmt(v1)} to ${fmt(v2)} ${V_UNIT} (+${fmt(pct, 2)}%). ${kind === 'highS' ? 'Far above Km the enzyme is nearly saturated, so the reaction is close to zero order in [S].' : 'Far below Km almost all enzyme is free, so v ≈ (Vmax/Km)[S], first order in [S].'}`,
      reveal: () => (
        <Chart
          title="Rate before and after doubling [S]"
          x={[0, Math.max(km * 12, s * 2.4)]}
          y={[0, vmax * 1.1]}
          xLabel={`[S] (${S_UNIT})`}
          yLabel={`v (${V_UNIT})`}
          series={[{ id: 'mm', label: 'Rate', points: sample((x) => mmRate(x, vmax, km), 0, Math.max(km * 12, s * 2.4)), tint: 1 }]}
          markers={[{ x: s, y: v1, tint: 4, label: 'before' }, { x: 2 * s, y: v2, tint: 5, label: 'after' }]}
        />
      ),
    }
  }
  const v1 = mmRate(km, vmax, km)
  const v2 = mmRate(km, vmax, km * 4)
  const pct = Math.round((v2 / v1) * 100)
  const o = shuffled(rng, [`Falls to ${pct}% of before`, 'Falls to 25% of before', 'Stays the same', 'Rises'], 0)
  return {
    setup: `A mutation raises Km 4-fold (from ${km} to ${km * 4} ${S_UNIT}); Vmax stays ${vmax} ${V_UNIT}. You measure at [S] = ${km} ${S_UNIT}.`,
    question: 'How does the rate compare with the normal enzyme?',
    ...o,
    why: `Normal: v = Vmax·Km/(Km + Km) = ½ Vmax = ${fmt(v1)}. Mutant: v = Vmax·Km/(4Km + Km) = ⅕ Vmax = ${fmt(v2)}. That is ${pct}% of before, not 25%, because the rate is not proportional to 1/Km near Km.`,
    reveal: twin(
      [
        { id: 'a', label: 'Normal', points: sample((x) => mmRate(x, vmax, km), 0, km * 12), tint: 2 },
        { id: 'b', label: 'Mutant (Km × 4)', points: sample((x) => mmRate(x, vmax, km * 4), 0, km * 12), tint: 7 },
      ],
      'Raising Km lowers the rate at any finite [S]',
    ),
  }
}

function mmChallenge(rng: Rng): ChallengeItem {
  const vmax = between(rng, 40, 200, 10)
  const km = between(rng, 1, 12)
  const kind = pick(rng, ['rate', 'substrate', 'km'] as const)
  if (kind === 'rate') {
    const s = between(rng, 1, 30)
    const v = mmRate(s, vmax, km)
    return { kind: 'number', prompt: `Vmax = ${vmax} ${V_UNIT}, Km = ${km} ${S_UNIT}. What is v at [S] = ${s} ${S_UNIT}?`, answer: v, unit: V_UNIT, tolerance: 0.03, steps: [`v = Vmax·[S] / (Km + [S])`, `= ${vmax} × ${s} / (${km} + ${s})`, `= ${fmt(v)} ${V_UNIT}`] }
  }
  if (kind === 'substrate') {
    const frac = pick(rng, [0.25, 0.75, 0.8, 0.9] as const)
    const v = vmax * frac
    const s = substrateFor(v, vmax, km)
    return {
      kind: 'number',
      prompt: `Vmax = ${vmax} ${V_UNIT}, Km = ${km} ${S_UNIT}. What [S] gives v = ${fmt(v)} ${V_UNIT} (${frac * 100}% of Vmax)?`,
      answer: s,
      unit: S_UNIT,
      tolerance: 0.03,
      steps: ['Rearrange: [S] = Km·v / (Vmax − v)', `= ${km} × ${fmt(v)} / (${vmax} − ${fmt(v)})`, `= ${fmt(s)} ${S_UNIT}`, `Shortcut: at fraction f of Vmax, [S] = Km·f/(1 − f).`],
    }
  }
  const s = between(rng, 2, 20)
  const v = mmRate(s, vmax, km)
  return {
    kind: 'number',
    prompt: `An enzyme with Vmax = ${vmax} ${V_UNIT} runs at ${fmt(v)} ${V_UNIT} when [S] = ${s} ${S_UNIT}. What is Km?`,
    answer: km,
    unit: S_UNIT,
    tolerance: 0.04,
    steps: ['Rearrange: Km = [S]·(Vmax − v) / v', `= ${s} × (${vmax} − ${fmt(v)}) / ${fmt(v)}`, `= ${fmt(km)} ${S_UNIT}`],
  }
}

export const michaelis: LabModule = {
  id: 'michaelis-menten',
  subject: 'biochem',
  title: 'Michaelis–Menten kinetics',
  emoji: '⚙️',
  tint: 1,
  blurb: 'Slide Vmax, Km and [S] and watch the hyperbola bend, saturate and hit ½ Vmax at Km.',
  codes: ['1A.4', '5E.1'],
  equations: [
    { label: 'Rate', tex: 'v = \\dfrac{V_{max}[S]}{K_m + [S]}' },
    { label: 'Vmax', tex: 'V_{max} = k_{cat}[E]_{total}' },
    { label: 'At [S] = Km', tex: 'v = \\tfrac{1}{2}V_{max}' },
  ],
  assumptions: [
    'Steady state: [ES] is constant while the rate is measured.',
    'Initial rates: product is negligible, so there is no back reaction.',
    '[S] ≫ [E], so binding barely lowers free [S].',
    'One substrate, one active site per enzyme (no cooperativity).',
  ],
  sources: ['Michaelis & Menten (1913); Briggs & Haldane (1925) steady-state form. Lehninger Principles of Biochemistry, ch. 6.'],
  Explore: MichaelisExplore,
  predict: mmPredict,
  challenge: mmChallenge,
}

// ---------- Inhibition ----------

function useInhibitor() {
  const [kind, setKind] = useState<Exclude<InhibitionKind, 'none'>>('competitive')
  const [i, setI] = useState(2)
  const [ki, setKi] = useState(1)
  const [kiP, setKiP] = useState(4)
  const inh: Inhibitor = { kind, i, ki, kiPrime: kind === 'mixed' ? kiP : ki }
  const controls = (
    <div className="space-y-4">
      <Chips label="Inhibitor type" value={kind} onChange={setKind} options={KINDS.map((k) => ({ id: k.id, label: k.label, color: k.color }))} />
      <p className="rounded-lg bg-surface-2 p-2 text-xs text-muted">{KINDS.find((k) => k.id === kind)?.site}</p>
      <Slider label="[I] inhibitor" value={i} min={0} max={10} step={0.5} unit="µM" onChange={setI} color={7} />
      <Slider label={kind === 'mixed' ? 'Ki (binds E)' : kind === 'uncompetitive' ? 'Ki′ (binds ES)' : 'Ki'} value={ki} min={0.5} max={10} step={0.5} unit="µM" onChange={setKi} color={3} />
      {kind === 'mixed' && <Slider label="Ki′ (binds ES)" value={kiP} min={0.5} max={10} step={0.5} unit="µM" onChange={setKiP} color={5} />}
    </div>
  )
  const inhibitor: Inhibitor = kind === 'uncompetitive' ? { kind, i, ki, kiPrime: ki } : inh
  return { inh: inhibitor, controls }
}

function InhibitionExplore() {
  const { inh, controls } = useInhibitor()
  const vmax = 100
  const km = 4
  const app = apparent(vmax, km, inh)
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_17rem]">
      <div>
        <Chart
          title={`Rate curves with and without a ${inh.kind} inhibitor`}
          x={[0, 40]}
          y={[0, 110]}
          xLabel={`[S] (${S_UNIT})`}
          yLabel={`v (${V_UNIT})`}
          series={curves(vmax, km, inh, 40)}
          hLines={[{ at: vmax, label: Math.abs(app.vmax - vmax) < 0.5 ? 'Vmax (same with inhibitor)' : 'Vmax', tint: 2 }, ...(Math.abs(app.vmax - vmax) >= 0.5 ? [{ at: app.vmax, label: 'Vmax,app', tint: 7 }] : [])]}
          vLines={[{ at: km, label: Math.abs(app.km - km) < 0.05 ? 'Km (same)' : 'Km', tint: 2 }, ...(Math.abs(app.km - km) >= 0.05 ? [{ at: app.km, label: 'Km,app', tint: 7 }] : [])]}
        />
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Readout label="Km,app" value={app.km} unit={S_UNIT} color={4} />
          <Readout label="Vmax,app" value={app.vmax} unit={V_UNIT} color={7} />
          <Readout label="Effect" value={effectLabel(vmax, km, inh)} color={1} />
          <Readout label="Beaten by lots of S?" value={inh.kind === 'competitive' ? 'Yes' : 'No'} color={5} />
        </div>
      </div>
      {controls}
    </div>
  )
}

function inhibitionPredict(rng: Rng): PredictItem {
  const kind = pick(rng, ['competitive', 'uncompetitive', 'noncompetitive', 'mixedE', 'mixedES', 'reverse'] as const)
  const vmax = 100
  const km = between(rng, 2, 8)
  if (kind === 'reverse') {
    const target = pick(rng, KINDS.slice(0, 3))
    const inh: Inhibitor = { kind: target.id, i: 2, ki: 1, kiPrime: 1 }
    const o = shuffled(rng, KINDS.slice(0, 3).map((k) => k.label).concat('Irreversible (covalent) inhibitor'), KINDS.slice(0, 3).indexOf(target))
    return {
      setup: `You add a reversible inhibitor and measure: ${effectLabel(vmax, km, inh)}.`,
      question: 'Which kind of inhibitor gives that result?',
      ...o,
      why: `${target.label}: ${target.site}`,
      reveal: () => <Chart title="Rate curves" x={[0, km * 10]} y={[0, 110]} xLabel={`[S] (${S_UNIT})`} yLabel={`v (${V_UNIT})`} series={curves(vmax, km, inh, km * 10)} />,
    }
  }
  const inh: Inhibitor =
    kind === 'mixedE' ? { kind: 'mixed', i: 2, ki: 1, kiPrime: 6 } : kind === 'mixedES' ? { kind: 'mixed', i: 2, ki: 6, kiPrime: 1 } : { kind, i: 2, ki: 1, kiPrime: 1 }
  const label = effectLabel(vmax, km, inh)
  const answer = EFFECTS.indexOf(label)
  const o = shuffled(rng, EFFECTS.slice(0, 4).includes(label) ? EFFECTS.slice(0, 4) : [...EFFECTS.slice(0, 3), label], answer >= 0 && answer < 4 ? answer : 3)
  const desc =
    kind === 'mixedE' ? 'a mixed inhibitor that binds free enzyme more tightly than the ES complex (Ki < Ki′)' : kind === 'mixedES' ? 'a mixed inhibitor that binds the ES complex more tightly than free enzyme (Ki′ < Ki)' : `a ${kind} inhibitor`
  const app = apparent(vmax, km, inh)
  return {
    setup: `Km = ${km} ${S_UNIT}, Vmax = ${vmax} ${V_UNIT}. You add ${desc}.`,
    question: 'What happens to the apparent Km and Vmax?',
    ...o,
    why: `With this inhibitor: Km,app = ${fmt(app.km)} ${S_UNIT}, Vmax,app = ${fmt(app.vmax)} ${V_UNIT}. ${KINDS.find((k) => k.id === inh.kind)?.site ?? ''}`,
    reveal: () => <Chart title="Rate curves" x={[0, km * 10]} y={[0, 110]} xLabel={`[S] (${S_UNIT})`} yLabel={`v (${V_UNIT})`} series={curves(vmax, km, inh, km * 10)} />,
  }
}

function inhibitionChallenge(rng: Rng): ChallengeItem {
  const km = between(rng, 1, 6)
  const ki = between(rng, 1, 5)
  const i = between(rng, 1, 10)
  const vmax = between(rng, 50, 200, 10)
  const kind = pick(rng, ['compKm', 'nonVmax', 'doubleKm'] as const)
  const a = 1 + i / ki
  if (kind === 'compKm')
    return {
      kind: 'number',
      prompt: `A competitive inhibitor (Ki = ${ki} µM) is present at ${i} µM. The enzyme's Km is ${km} ${S_UNIT}. What is the apparent Km?`,
      answer: km * a,
      unit: S_UNIT,
      tolerance: 0.03,
      steps: [`α = 1 + [I]/Ki = 1 + ${i}/${ki} = ${fmt(a)}`, `Km,app = α·Km = ${fmt(a)} × ${km} = ${fmt(km * a)} ${S_UNIT}`, 'Vmax is unchanged.'],
    }
  if (kind === 'nonVmax')
    return {
      kind: 'number',
      prompt: `A noncompetitive inhibitor (Ki = ${ki} µM) is present at ${i} µM. Vmax without it is ${vmax} ${V_UNIT}. What is the apparent Vmax?`,
      answer: vmax / a,
      unit: V_UNIT,
      tolerance: 0.03,
      steps: [`α = 1 + [I]/Ki = ${fmt(a)}`, `Vmax,app = Vmax/α = ${vmax}/${fmt(a)} = ${fmt(vmax / a)} ${V_UNIT}`, 'Km is unchanged (pure noncompetitive).'],
    }
  return {
    kind: 'number',
    prompt: `A competitive inhibitor has Ki = ${ki} µM. What inhibitor concentration doubles the apparent Km?`,
    answer: ki,
    unit: 'µM',
    tolerance: 0.03,
    steps: ['Km,app = (1 + [I]/Ki)·Km. Doubling means 1 + [I]/Ki = 2.', `So [I] = Ki = ${ki} µM. That is a handy definition of Ki.`],
  }
}

export const inhibition: LabModule = {
  id: 'enzyme-inhibition',
  subject: 'biochem',
  title: 'Enzyme inhibition',
  emoji: '🛑',
  tint: 7,
  blurb: 'Switch between competitive, uncompetitive, noncompetitive and mixed inhibitors and see Km and Vmax move.',
  codes: ['1A.5', '5E.1'],
  equations: [
    { label: 'General reversible inhibition', tex: 'v = \\dfrac{V_{max}[S]}{\\alpha K_m + \\alpha\' [S]}' },
    { label: 'Factors', tex: '\\alpha = 1 + \\dfrac{[I]}{K_i},\\quad \\alpha\' = 1 + \\dfrac{[I]}{K_i\'}' },
    { label: 'Apparent constants', tex: 'V_{max,app} = \\dfrac{V_{max}}{\\alpha\'},\\quad K_{m,app} = \\dfrac{\\alpha K_m}{\\alpha\'}' },
  ],
  assumptions: [
    'Reversible inhibitor in rapid equilibrium with E and/or ES.',
    'Michaelis–Menten assumptions hold for the uninhibited enzyme.',
    'Competitive: α′ = 1. Uncompetitive: α = 1. Noncompetitive: α = α′. Mixed: α ≠ α′.',
    'Irreversible (covalent) inhibitors are not modelled: they lower the amount of working enzyme, so they act like lowering Vmax.',
  ],
  sources: ['Segel, Enzyme Kinetics (1975); Lehninger Principles of Biochemistry, ch. 6 (Box 6-2).'],
  Explore: InhibitionExplore,
  predict: inhibitionPredict,
  challenge: inhibitionChallenge,
}

// ---------- Lineweaver–Burk ----------

function lbSeries(vmax: number, km: number, inh: Inhibitor, x: [number, number]): Series[] {
  const kind = KINDS.find((k) => k.id === inh.kind)
  const base = lineweaver(vmax, km)
  const out: Series[] = [{ id: 'base', label: 'No inhibitor', points: sample((u) => base.slope * u + base.yInt, x[0], x[1], 2), tint: 2 }]
  if (inh.kind !== 'none' && inh.i > 0) {
    const app = apparent(vmax, km, inh)
    const l = lineweaver(app.vmax, app.km)
    out.push({ id: 'inh', label: `${kind?.label ?? ''} inhibitor`, points: sample((u) => l.slope * u + l.yInt, x[0], x[1], 2), tint: kind?.color ?? 7 })
  }
  return out
}

function LineweaverExplore() {
  const { inh, controls } = useInhibitor()
  const vmax = 100
  const [km, setKm] = useState(4)
  const app = apparent(vmax, km, inh)
  const base = lineweaver(vmax, km)
  const l = lineweaver(app.vmax, app.km)
  const x: [number, number] = [-1.2, 2]
  const yMax = Math.max(base.slope * x[1] + base.yInt, l.slope * x[1] + l.yInt) * 1.1
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_17rem]">
      <div>
        <Chart
          title="Lineweaver–Burk double-reciprocal plot"
          x={x}
          y={[-yMax * 0.15, yMax]}
          xLabel={`1/[S] (1/${S_UNIT})`}
          yLabel={`1/v (s/µM)`}
          series={lbSeries(vmax, km, inh, x)}
          markers={[
            { x: 0, y: base.yInt, tint: 2, label: '1/Vmax' },
            { x: base.xInt, y: 0, tint: 2, label: '−1/Km' },
            ...(inh.i > 0 ? [{ x: 0, y: l.yInt, tint: 7 }, { x: Math.max(l.xInt, x[0]), y: 0, tint: 7 }] : []),
          ]}
        />
        <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
          <Readout label="Slope = Km/Vmax" value={l.slope} color={1} />
          <Readout label="y-intercept = 1/Vmax" value={l.yInt} color={7} />
          <Readout label="x-intercept = −1/Km" value={l.xInt} color={4} />
          <Readout
            label="Lines meet"
            value={inh.i === 0 ? '—' : inh.kind === 'competitive' ? 'On the y-axis' : inh.kind === 'uncompetitive' ? 'Never (parallel)' : inh.kind === 'noncompetitive' ? 'On the x-axis' : 'Off both axes'}
            color={5}
          />
        </div>
      </div>
      <div className="space-y-4">
        <Slider label="Km (no inhibitor)" value={km} min={1} max={10} step={0.5} unit={S_UNIT} onChange={setKm} color={4} />
        {controls}
      </div>
    </div>
  )
}

const LB_PATTERNS = ['Lines cross on the y-axis', 'Parallel lines', 'Lines cross on the x-axis', 'Lines cross left of the y-axis, off the x-axis']

/** Where the two Lineweaver–Burk lines meet, worked out from the intercepts and slopes. */
export function lbPattern(vmax: number, km: number, inh: Inhibitor): number {
  const a = lineweaver(vmax, km)
  const app = apparent(vmax, km, inh)
  const b = lineweaver(app.vmax, app.km)
  const same = (p: number, q: number) => Math.abs(p - q) <= Math.abs(p) * 1e-6
  if (same(a.yInt, b.yInt)) return 0
  if (same(a.slope, b.slope)) return 1
  if (same(a.xInt, b.xInt)) return 2
  return 3
}

function lbPredict(rng: Rng): PredictItem {
  const kind = pick(rng, KINDS)
  const km = between(rng, 2, 6)
  const inh: Inhibitor = kind.id === 'mixed' ? { kind: 'mixed', i: 3, ki: 1, kiPrime: 5 } : { kind: kind.id, i: 3, ki: 1, kiPrime: 1 }
  const answer = lbPattern(100, km, inh)
  const o = shuffled(rng, LB_PATTERNS, answer)
  return {
    setup: `You plot 1/v against 1/[S] with and without a ${kind.label.toLowerCase()} inhibitor${kind.id === 'mixed' ? ' that prefers free enzyme' : ''}.`,
    question: 'How do the two lines relate?',
    ...o,
    why: `${LB_PATTERNS[answer]}. ${kind.id === 'competitive' ? 'Same 1/Vmax (y-intercept), steeper slope.' : kind.id === 'uncompetitive' ? 'Both Km and Vmax drop by the same factor, so Km/Vmax (the slope) is unchanged.' : kind.id === 'noncompetitive' ? 'Same −1/Km (x-intercept), higher 1/Vmax.' : 'Both intercepts change by different amounts.'}`,
    reveal: () => <Chart title="Lineweaver–Burk lines" x={[-1, 2]} y={[-0.02, 0.2]} xLabel={`1/[S] (1/${S_UNIT})`} yLabel="1/v" series={lbSeries(100, km, inh, [-1, 2])} />,
  }
}

function lbChallenge(rng: Rng): ChallengeItem {
  const vmax = pick(rng, [20, 25, 40, 50, 80, 100, 125, 200])
  const km = pick(rng, [0.5, 1, 2, 2.5, 4, 5, 8, 10])
  const l = lineweaver(vmax, km)
  const kind = pick(rng, ['vmax', 'km', 'slope'] as const)
  if (kind === 'vmax')
    return { kind: 'number', prompt: `A Lineweaver–Burk line crosses the y-axis at 1/v = ${fmt(l.yInt)} s/µM. What is Vmax?`, answer: vmax, unit: V_UNIT, tolerance: 0.02, steps: ['y-intercept = 1/Vmax', `Vmax = 1/${fmt(l.yInt)} = ${vmax} ${V_UNIT}`] }
  if (kind === 'km')
    return { kind: 'number', prompt: `A Lineweaver–Burk line crosses the x-axis at 1/[S] = ${fmt(l.xInt)} 1/${S_UNIT}. What is Km?`, answer: km, unit: S_UNIT, tolerance: 0.02, steps: ['x-intercept = −1/Km', `Km = −1/(${fmt(l.xInt)}) = ${km} ${S_UNIT}`] }
  return {
    kind: 'number',
    prompt: `A Lineweaver–Burk line has slope ${fmt(l.slope)} and y-intercept ${fmt(l.yInt)}. What is Km (${S_UNIT})?`,
    answer: km,
    unit: S_UNIT,
    tolerance: 0.02,
    steps: ['slope = Km/Vmax and y-intercept = 1/Vmax', `Vmax = 1/${fmt(l.yInt)} = ${vmax}`, `Km = slope × Vmax = ${fmt(l.slope)} × ${vmax} = ${km} ${S_UNIT}`],
  }
}

export const lineweaverModule: LabModule = {
  id: 'lineweaver-burk',
  subject: 'biochem',
  title: 'Lineweaver–Burk plots',
  emoji: '📈',
  tint: 4,
  blurb: 'Read Km and Vmax off the intercepts and see the line patterns that give away each inhibitor.',
  codes: ['1A.5', '5E.1'],
  equations: [
    { label: 'Double reciprocal', tex: '\\dfrac{1}{v} = \\dfrac{K_m}{V_{max}}\\cdot\\dfrac{1}{[S]} + \\dfrac{1}{V_{max}}' },
    { label: 'Intercepts', tex: 'y\\text{-int} = \\dfrac{1}{V_{max}},\\quad x\\text{-int} = -\\dfrac{1}{K_m}' },
  ],
  assumptions: ['Same assumptions as Michaelis–Menten (steady state, initial rates).', 'The plot is exact for ideal data; with real noisy data, low-[S] points (far right) get too much weight.'],
  sources: ['Lineweaver & Burk (1934). Lehninger Principles of Biochemistry, ch. 6 (Box 6-1).'],
  Explore: LineweaverExplore,
  predict: lbPredict,
  challenge: lbChallenge,
}
