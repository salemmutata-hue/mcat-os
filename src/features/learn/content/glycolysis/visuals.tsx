import { useState, type ReactNode } from 'react'
import { Chips, Slider } from '@/features/lab/Controls'
import { CORI, FUELS, ledger, lostAtPdh, pyruvateCarbon, TEN } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const mark = 'fill-surface text-[13px] font-bold'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Line = ({ d, c, w = 9 }: { d: string; c: string; w?: number }) => <path d={d} fill="none" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" className={c} />

/** Six carbons of a glucose at a given step: joined until step 4, then two halves. */
function Path({ n }: { n: number }) {
  const s = TEN[n - 1], cut = n >= 4, l = ledger(n)
  const P = ({ x, y }: { x: number; y: number }) => <g className="learn-in"><circle cx={x} cy={y} r="13" className="fill-tint-6" /><text x={x} y={y + 5} textAnchor="middle" className={mark}>P</text></g>
  const first = n < 10, second = n === 6, mid = n === 8 || n === 9
  return <><text x="260" y="32" textAnchor="middle" className={label}>{n}. {s.enzyme}</text>{[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} r="17" className={`learn-move ${i < 3 ? 'fill-tint-1' : 'fill-tint-5'}`} style={{ transform: `translate(${135 + i * 42 + (cut ? (i < 3 ? -28 : 28) : 0) + 20}px, 104px)` }} />)}{n >= 3 && first && <P x={mid ? 169 : cut ? 98 : 126} y={mid ? 75 : 104} />}{(n >= 1 && first) && <P x={mid ? 351 : cut ? 420 : 394} y={mid ? 75 : 104} />}{second && <><P x={262 - 14} y={104} /><P x={262 + 14} y={104} /></>}<text x="260" y="164" textAnchor="middle" className="fill-ink text-[18px] font-bold">{s.out}</text><g>{[0, 1, 2, 3, 4, 5].map((i) => <rect key={i} x={64 + i * 24} y="196" width="18" height="24" rx="5" className={i < 2 + l.atp ? 'fill-tint-6' : 'fill-tint-12'} opacity={i < 2 + l.atp ? 1 : 0.25} />)}<text x="136" y="240" textAnchor="middle" className={small}>ATP (you start with 2)</text>{[0, 1].map((i) => <rect key={i} x={380 + i * 40} y="196" width="32" height="24" rx="8" className={i < l.nadh ? 'fill-tint-4' : 'fill-tint-12'} opacity={i < l.nadh ? 1 : 0.25} />)}<text x="416" y="240" textAnchor="middle" className={small}>NADH</text></g></>
}
export function InvestSteps({ step }: { step: number }) { return <Frame say={TEN[step].note} h={280}><Path n={step + 1} /></Frame> }
export function EarnSteps({ step }: { step: number }) { return <Frame say={TEN[step + 5].note} h={280}><Path n={step + 6} /></Frame> }

export function SlopeLab() {
  const [w, setW] = useState('real')
  return (
    <div className="space-y-3">
      <Chips label="Values" value={w} onChange={setW} options={[{ id: 'std', label: 'standard ΔG°′', color: 12 }, { id: 'real', label: 'real ΔG in the cell', color: 5 }]} />
      <svg viewBox="0 0 520 240" className={SVG} role="img" aria-label="free energy of the ten steps"><path d="M34 92 H500" strokeWidth="3" className="stroke-ink" />{TEN.map((s, i) => { const v = w === 'real' ? s.real : s.std, hh = Math.abs(v) * 2.9; return <g key={s.n}><rect x={42 + i * 46} y={v < 0 ? 92 : 92 - hh} width="34" height={Math.max(hh, 2)} rx="4" className={`learn-move ${v < -10 ? 'fill-tint-7' : v > 3 ? 'fill-tint-4' : 'fill-tint-1'}`} /><text x={59 + i * 46} y={v < 0 ? 108 + hh : 110} textAnchor="middle" className={label}>{s.n}</text></g> })}<text x="40" y="228" className={small}>up: uphill, down: downhill (kJ/mol)</text></svg>
      <p className={note}>{w === 'real' ? 'In the cell only THREE stand out: 1, 3 and 10. The one-way valves. All others are close to zero and could run back.' : 'On paper step 4 looks impossible (+23.8), and step 7 one-way. Now switch to the real amounts in the cell.'} <span className="text-muted">Textbook values for red blood cells.</span></p>
    </div>
  )
}

export function AirLab() {
  const [f, setF] = useState('off')
  const [t, setT] = useState(3)
  const on = f !== 'off', nad = on ? 6 : Math.max(0, 6 - t)
  const run = nad > 0
  return (
    <div className="space-y-3">
      <Chips label="No oxygen, and" value={f} onChange={setF} options={[{ id: 'off', label: 'no fermentation', color: 12 }, { id: 'lactate', label: 'muscle', color: 7 }, { id: 'ethanol', label: 'yeast', color: 6 }]} />
      <svg viewBox="0 0 520 200" className={SVG} role="img" aria-label={run ? 'glycolysis runs' : 'glycolysis stands still'}><rect x="150" y="26" width="220" height="44" rx="12" className={run ? 'fill-tint-5' : 'fill-tint-12'} /><text x="260" y="54" textAnchor="middle" className={mark}>{run ? 'glycolysis runs: 2 ATP' : 'step 6 is stuck'}</text>{[0, 1, 2, 3, 4, 5].map((i) => <g key={i} className="learn-move"><rect x={92 + i * 58} y="96" width="50" height="28" rx="9" className={i < nad ? 'fill-tint-1' : 'fill-tint-4'} /><text x={117 + i * 58} y="115" textAnchor="middle" className={mark}>{i < nad ? 'NAD⁺' : 'NADH'}</text></g>)}{on && <g className="learn-in"><path d="M430 140 C430 176 90 176 90 140 m-10 13 l10 -13 l10 13" fill="none" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" className="stroke-tint-5" /><text x="260" y="190" textAnchor="middle" className={label}>{f === 'lactate' ? 'pyruvate → lactate' : 'pyruvate → CO₂ + ethanol'}</text></g>}</svg>
      <Slider label="Glucoses used (a small cell)" value={t} min={0} max={8} step={1} onChange={setT} color={1} />
      <p className={note}>{on ? 'NADH gives its electrons back to pyruvate. NAD⁺ is free again, and glycolysis can go on. That is the ONLY purpose. Fermentation itself makes no ATP.' : run ? 'Each glucose uses up NAD⁺ in step 6.' : 'All NAD⁺ is loaded. Without empty taxis, no step 6, no ATP.'} <span className="text-muted">Simplified numbers.</span></p>
    </div>
  )
}

export function CoriSteps({ step }: { step: number }) {
  const say = ['muscle: glucose → 2 lactate, gains 2 ATP', 'the blood carries lactate to the liver', 'liver: 2 lactate → glucose, pays 6', `one round costs ${-(CORI.muscle + CORI.liver)} in all`][step]
  const at = (i: number) => (step === i || step === 3 ? 1 : 0.3)
  return <Frame say={say} h={260}><g opacity={at(0)}><path d="M50 74 C70 40 170 40 190 74 C208 110 196 176 170 190 H70 C44 176 32 110 50 74 Z" className="fill-tint-7" /><text x="120" y="112" textAnchor="middle" className={mark}>MUSCLE</text><text x="120" y="138" textAnchor="middle" className={mark}>+2 ATP</text></g><g opacity={at(2)}><path d="M324 80 C370 40 470 50 484 90 C490 140 440 188 380 184 C338 180 312 120 324 80 Z" className="fill-tint-4" /><text x="404" y="112" textAnchor="middle" className={mark}>LIVER</text><text x="404" y="138" textAnchor="middle" className={mark}>−6 (4 ATP + 2 GTP)</text></g><g opacity={at(1)}><Line d="M204 176 Q260 214 320 180 m-17 -1 l17 1 l-6 16" c="stroke-tint-2" w={6} /><text x="260" y="222" textAnchor="middle" className={label}>lactate</text></g><g opacity={step >= 2 ? 1 : 0.3}><Line d="M320 72 Q260 30 200 66 m17 1 l-17 -1 l7 -16" c="stroke-tint-1" w={6} /><text x="260" y="34" textAnchor="middle" className={label}>glucose</text></g></Frame>
}

export function DetourSteps({ step }: { step: number }) {
  const say = ['down is easy: three steep drops', 'detour 1: through the mitochondrion', 'detour 2: one phosphatase', 'detour 3: only liver and kidney', 'bill: 4 ATP, 2 GTP, 2 NADH'][step]
  const y = [44, 92, 140, 206]
  return <Frame say={say} h={290}>{['glucose', 'glucose / fructose 6-P', 'fructose 1,6-bisP', 'pyruvate'].map((t, i) => <g key={t}><rect x="180" y={y[i] - 16} width="160" height="32" rx="10" className={['fill-tint-1', 'fill-tint-1', 'fill-tint-2', 'fill-tint-5'][i]} /><text x="260" y={y[i] + 5} textAnchor="middle" className={mark}>{t}</text></g>)}<text x="352" y="186" className={small}>PEP</text>{[[44, 92, 'hexokinase'], [92, 140, 'PFK-1'], [140, 206, 'pyruvate kinase']].map(([a, b, n]) => <g key={n as string} opacity={step === 0 ? 1 : 0.3}><Line d={`M174 ${a} H140 V${b} h28 m-10 -8 l10 8 l-10 8`} c="stroke-tint-7" w={5} /><text x="130" y={((a as number) + (b as number)) / 2 + 5} textAnchor="end" className={small}>{n}</text></g>)}{step >= 1 && <g className="learn-in"><Line d="M346 214 H410 V182 h-22 m10 -8 l-10 8 l10 8" c="stroke-tint-4" w={5} /><text x="418" y="204" className={small}>oxaloacetate</text><Line d="M360 172 V140 h-14 m9 -8 l-9 8 l9 8" c="stroke-tint-12" w={4} /></g>}{step >= 2 && <g className="learn-in"><Line d="M346 134 H386 V96 h-40 m10 -8 l-10 8 l10 8" c="stroke-tint-5" w={5} /><text x="394" y="118" className={small}>bisphosphatase</text></g>}{step >= 3 && <g className="learn-in"><Line d="M346 86 H386 V48 h-40 m10 -8 l-10 8 l10 8" c="stroke-tint-5" w={5} /><text x="394" y="62" className={small}>glucose 6-<tspan x="394" dy="16">phosphatase</tspan></text></g>}</Frame>
}

const NEED = {
  both: { t: 'dividing cell', a: 'ribose for DNA and also NADPH', s: 'The oxidative part runs, and ribose 5-phosphate is taken as it comes.', ox: true, back: false, r: true }, nadph: { t: 'fat-making liver cell', a: 'much NADPH, no ribose', s: 'The oxidative part runs, and the leftover five-carbon sugars are shuffled back into glycolysis sugars.', ox: true, back: true, r: false }, ribose: { t: 'muscle that needs nucleotides', a: 'ribose, hardly any NADPH', s: 'The oxidative part rests. Fructose 6-P and GAP are shuffled the other way into ribose.', ox: false, back: true, r: true },
}
export function ShuntLab() {
  const [k, setK] = useState('nadph')
  const x = NEED[k as keyof typeof NEED]
  return (
    <div className="space-y-3">
      <Chips label="Cell" value={k} onChange={setK} options={Object.entries(NEED).map(([id, v], i) => ({ id, label: v.t, color: [2, 4, 7][i] as 2 }))} />
      <svg viewBox="0 0 520 220" className={SVG} role="img" aria-label={x.s}><rect x="30" y="30" width="130" height="34" rx="10" className="fill-tint-1" /><text x="95" y="52" textAnchor="middle" className={mark}>glucose 6-P</text><rect x="350" y="30" width="140" height="34" rx="10" className="fill-tint-3" /><text x="420" y="52" textAnchor="middle" className={mark}>5-carbon sugars</text><rect x="30" y="140" width="150" height="34" rx="10" className="fill-tint-1" /><text x="105" y="162" textAnchor="middle" className={mark}>F6P and GAP</text><path d="M95 66 V136 m-9 -11 l9 11 l9 -11" fill="none" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" className="stroke-tint-12" /><g opacity={x.ox ? 1 : 0.15} className="learn-move"><Line d="M168 47 H338 m-13 -10 l13 10 l-13 10" c="stroke-tint-5" w={7} /><text x="252" y="30" textAnchor="middle" className={label}>2 NADPH + CO₂</text><text x="252" y="76" textAnchor="middle" className={small}>one-way</text></g><g opacity={x.back ? 1 : 0.15} className="learn-move"><Line d={x.ox ? 'M400 70 L192 152 m9 -14 l-9 14 l16 3' : 'M192 152 L396 72 m-16 -4 l16 4 l-9 13'} c="stroke-tint-2" w={7} /><text x="320" y="132" className={small}>shuffling, both ways</text></g><g opacity={x.r ? 1 : 0.15} className="learn-move"><Line d="M440 70 V160 m-10 -12 l10 12 l10 -12" c="stroke-tint-3" w={7} /><text x="440" y="186" textAnchor="middle" className={label}>ribose 5-P</text></g></svg>
      <p className={note}>Needs {x.a}. {x.s}</p>
    </div>
  )
}

export function TagLab() {
  const [c, setC] = useState('1')
  const n = +c, p = pyruvateCarbon(n), lost = lostAtPdh(n)
  return (
    <div className="space-y-3">
      <div className="space-y-1.5"><p className="text-sm font-semibold text-ink">Paint one carbon of glucose</p><Chips label="Carbon" value={c} onChange={setC} options={['1', '2', '3', '4', '5', '6'].map((id) => ({ id, label: `C${id}`, color: 7 }))} /></div>
      <svg viewBox="0 0 520 200" className={SVG} role="img" aria-label={`glucose carbon ${n} becomes pyruvate carbon ${p}`}>{[1, 2, 3, 4, 5, 6].map((i) => <g key={i}><circle cx={110 + i * 44} cy="44" r="17" className={i === n ? 'fill-tint-7' : 'fill-tint-12'} /><text x={110 + i * 44} y="49" textAnchor="middle" className={mark}>{i}</text></g>)}<text x="60" y="49" textAnchor="middle" className={small}>glucose</text><text x="60" y="129" textAnchor="middle" className={small}>pyruvate</text>{[0, 1].map((hh) => [3, 2, 1].map((k, j) => { const x = (hh ? 374 - j * 44 : 154 + j * 44), hot = p === k && (hh ? n > 3 : n <= 3); return <g key={`${hh}${k}`}><circle cx={x} cy="124" r="17" className={hot ? 'fill-tint-7' : k === 1 ? 'fill-tint-4' : 'fill-tint-1'} opacity={hot ? 1 : 0.45} /><text x={x} y="129" textAnchor="middle" className={mark}>{k === 3 ? 'CH₃' : k === 2 ? 'CO' : 'COO'}</text></g> }))}<text x="260" y="180" textAnchor="middle" className={label}>{lost ? 'leaves as CO₂ at the next enzyme' : 'moves on into acetyl-CoA'}</text></svg>
      <p className={note}>Glucose is cut in the middle. The middle carbons (3 and 4) become COO⁻ and leave first as CO₂. The ends (1 and 6) become CH₃.</p>
    </div>
  )
}

export function FuelTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. New glucose from liver slices. Practice data made for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line text-left">{['Given', 'Glucose (µmol per hour)'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{FUELS.map((s) => <tr key={s.id} className="border-b border-line/60"><td className="px-1 py-1.5">{s.id}</td><td className="px-1 py-1.5">{s.g}</td></tr>)}</tbody></table>
    </figure>
  )
}
