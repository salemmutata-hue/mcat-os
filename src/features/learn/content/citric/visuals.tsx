import { useState, type ReactNode } from 'react'
import { Chips, Slider } from '@/features/lab/Controls'
import { BLOCKS, CYCLE, GATE, kept, MINCE, START, tally, worth } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const mark = 'fill-surface text-[13px] font-bold'
const q = 'text-sm font-semibold text-ink'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Line = ({ d, c, w = 9 }: { d: string; c: string; w?: number }) => <path d={d} fill="none" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" className={c} />

const Ball = ({ x, y, c }: { x: number; y: number; c: string }) => <circle cx={x} cy={y} r="14" className={c} />
export function GateSteps({ step }: { step: number }) {
  const say = ['pyruvate comes into the matrix', 'one carbon leaves as CO₂', 'CoA picks up the last two carbons', 'E3 hands the electrons to NAD⁺'][step]
  return <Frame say={say} h={250}><path d="M150 20 V206" strokeWidth="14" strokeLinecap="round" className="stroke-tint-4" opacity=".6" /><text x="70" y="206" textAnchor="middle" className={small}>cytosol</text><text x="450" y="206" textAnchor="middle" className={small}>matrix</text>{['E1', 'E2', 'E3'].map((e, i) => <g key={e}><rect x={186 + i * 74} y="130" width="70" height="44" rx="14" className={step > i ? 'fill-tint-2' : 'fill-tint-2-soft'} /><text x={221 + i * 74} y="157" textAnchor="middle" className={step > i ? mark : label}>{e}</text></g>)}{step === 0 && <Line d="M102 96 H196 m-13 -10 l13 10 l-13 10" c="stroke-tint-12" w={6} />}{(step === 0 ? [30, 54, 78] : step === 1 ? [204, 228, 268] : [228, 252]).map((x, i) => <Ball key={i} x={x} y={step === 1 && i === 2 ? 60 : 96} c={step === 1 && i === 2 ? 'fill-tint-12' : 'fill-tint-1'} />)}{step === 1 && <text x="290" y="65" className={label}>CO₂</text>}{step === 3 && <g className="learn-in"><rect x="380" y="40" width="96" height="34" rx="12" className="fill-tint-4" /><text x="428" y="62" textAnchor="middle" className={mark}>NADH</text></g>}{step >= 2 && <g className="learn-in"><Line d="M266 96 H290" c="stroke-tint-12" w={5} /><rect x="290" y="80" width="62" height="32" rx="12" className="fill-tint-6" /><text x="321" y="101" textAnchor="middle" className={mark}>CoA</text></g>}</Frame>
}

export function GateLab() {
  const [s, setS] = useState('atp')
  const g = GATE[s]
  return (
    <div className="space-y-3">
      <p className={q}>What is the message?</p>
      <Chips label="Message" value={s} onChange={setS} options={[{ id: 'atp', label: 'much ATP and NADH', color: 6 }, { id: 'fat', label: 'burning fat', color: 6 }, { id: 'ca', label: 'Ca²⁺ in muscle', color: 7 }, { id: 'insulin', label: 'insulin', color: 5 }, { id: 'adp', label: 'much ADP', color: 1 }]} />
      <svg viewBox="0 0 520 160" className={SVG} role="img" aria-label={g.open ? 'gate open' : 'gate closed'}><text x="80" y="86" textAnchor="middle" className={label}>pyruvate</text><text x="440" y="86" textAnchor="middle" className={label}>acetyl-CoA</text><rect x="180" y="20" width="18" height="120" rx="6" className="fill-tint-12" /><rect x="322" y="20" width="18" height="120" rx="6" className="fill-tint-12" /><rect x="198" y="26" width="124" height="108" rx="6" className={`learn-move ${g.open ? 'fill-tint-5' : 'fill-tint-7'}`} opacity={g.open ? 0.18 : 0.95} />{g.open ? <Line d="M206 80 H312 m-14 -11 l14 11 l-14 11" c="stroke-tint-5" w={7} /> : <g><circle cx="260" cy="62" r="17" className="fill-tint-6" /><text x="260" y="67" textAnchor="middle" className={mark}>P</text><text x="260" y="112" textAnchor="middle" className={mark}>OFF</text></g>}</svg>
      <p className={note}>{g.why}</p>
    </div>
  )
}

const at = (i: number, r = 104) => { const a = (-90 + (i + 1) * 45) * Math.PI / 180; return { x: 260 + 1.42 * r * Math.cos(a), y: 172 + r * Math.sin(a) } }
const START_AT = at(-1)
export function RingSteps({ step }: { step: number }) {
  const s = CYCLE[step], t = tally(step + 1)
  return <Frame say={s.say} h={400}><ellipse cx="260" cy="172" rx={148} ry="104" fill="none" strokeWidth="5" className="stroke-tint-12" opacity=".3" />{CYCLE.map((c, i) => { const p = at(i), on = i <= step; return <g key={c.to} opacity={on ? 1 : 0.25}><circle cx={p.x} cy={p.y} r={i === step ? 24 : 18} className={`learn-move ${i === step ? 'fill-tint-4' : 'fill-tint-1'}`} /><text x={p.x} y={p.y + 5} textAnchor="middle" className={mark}>{c.carbons}C</text></g> })}{step < 7 && <text x={START_AT.x} y={START_AT.y + 34} textAnchor="middle" className={small}>start: oxaloacetate</text>}<text x="260" y="162" textAnchor="middle" className={small}>{s.enzyme}</text><text x="260" y="186" textAnchor="middle" className={label}>{s.to}</text>{[['NADH', t.nadh, 'fill-tint-4'], ['FADH₂', t.fadh2, 'fill-tint-3'], ['GTP', t.gtp, 'fill-tint-6'], ['CO₂', t.co2, 'fill-tint-12']].map(([n, v, c], i) => <g key={n}><rect x={36 + i * 114} y="322" width="106" height="34" rx="12" className={c as string} opacity={v ? 1 : 0.35} /><text x={89 + i * 114} y="344" textAnchor="middle" className={mark}>{n}: {v}</text></g>)}</Frame>
}

export function LabelLab() {
  const [c, setC] = useState<'carbonyl' | 'methyl'>('carbonyl')
  const [n, setN] = useState(1)
  const k = kept(c, n)
  return (
    <div className="space-y-3">
      <p className={q}>Paint one carbon of acetyl-CoA</p>
      <Chips label="Painted carbon" value={c} onChange={(v) => setC(v as 'carbonyl' | 'methyl')} options={[{ id: 'carbonyl', label: 'C=O carbon', color: 7 }, { id: 'methyl', label: 'CH₃ carbon', color: 7 }]} />
      <svg viewBox="0 0 520 120" className={SVG} role="img" aria-label={`${100 * k}% still in the cycle`}><rect x="40" y="36" width="440" height="34" rx="12" className="fill-tint-12" /><rect x="40" y="36" width={440 * k} height="34" rx="12" className="learn-move fill-tint-7" /><text x="40" y="26" className={small}>paint still in the cycle</text><text x="260" y="100" textAnchor="middle" className={label}>{100 * k}% in the cycle, {100 - 100 * k}% gone as CO₂</text></svg>
      <Slider label="Full turns" value={n} min={0} max={5} step={1} onChange={setN} color={1} />
      <p className={note}>{n < 2 ? 'In the FIRST turn nothing of the new acetyl leaves. The 2 CO₂ come from the old oxaloacetate.' : c === 'carbonyl' ? 'In the second turn this carbon sits at the ends of oxaloacetate. Both ends leave as CO₂.' : n === 2 ? 'Still all there. After turn 1 it sat in the middle of oxaloacetate. Now half of it is at the ends, and those leave next.' : 'From the third turn on, half of it leaves with every turn.'}</p>
    </div>
  )
}

export function BillLab() {
  const [f, setF] = useState<keyof typeof START>('acetyl')
  const t = START[f]
  return (
    <div className="space-y-3">
      <p className={q}>Start with</p>
      <Chips label="Start with" value={f} onChange={(v) => setF(v as keyof typeof START)} options={[{ id: 'acetyl', label: '1 acetyl-CoA', color: 5 }, { id: 'pyruvate', label: '1 pyruvate', color: 5 }, { id: 'glucose', label: '1 glucose (2 pyruvate)', color: 5 }]} />
      <svg viewBox="0 0 520 170" className={SVG} role="img" aria-label={`${worth(t)} ATP`}>{([['NADH', t.nadh, 2.5, 'fill-tint-4'], ['FADH₂', t.fadh2, 1.5, 'fill-tint-3'], ['GTP', t.gtp, 1, 'fill-tint-6']] as const).map(([n, v, w, c], i) => <g key={n}><text x="20" y={34 + i * 36} className={label}>{v} {n}</text><rect x="120" y={16 + i * 36} width={v * w * 13} height="26" rx="8" className={`learn-move ${c}`} /><text x={130 + v * w * 13} y={34 + i * 36} className={small}>× {w} = {v * w}</text></g>)}<text x="260" y="150" textAnchor="middle" className={label}>{worth(t)} ATP and {t.co2} CO₂</text></svg>
      <p className={note}>Nearly everything comes as NADH and FADH₂: vouchers that only the respiratory chain cashes in. {f === 'glucose' ? 'Glycolysis comes on top (1D.7).' : ''}</p>
    </div>
  )
}

export function JamLab() {
  const [b, setB] = useState('malonate')
  const s = BLOCKS[b]
  return (
    <div className="space-y-3">
      <Chips label="Block" value={b} onChange={setB} options={[{ id: 'malonate', label: 'malonate', color: 7 }, { id: 'thiamine', label: 'no thiamine', color: 7 }, { id: 'oxygen', label: 'no oxygen', color: 7 }]} />
      <svg viewBox="0 0 520 150" className={SVG} role="img" aria-label={`${s.up} piles up`}><Line d="M20 96 H500" c="stroke-tint-12" w={4} /><rect x="252" y="30" width="16" height="84" rx="6" className="fill-tint-7" /><g className="fill-tint-4">{Array.from({ length: 12 }, (_, i) => <circle key={i} cx={236 - (i % 4) * 26} cy={84 - Math.floor(i / 4) * 24} r="11" />)}</g><circle cx="330" cy="84" r="11" className="fill-tint-1" opacity=".5" /><text x="140" y="136" textAnchor="middle" className={label}>{s.up} ↑</text><text x="380" y="136" textAnchor="middle" className={label}>{s.down} ↓</text></svg>
      <p className={note}>{s.why}</p>
    </div>
  )
}

export function MinceTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Minced muscle after 30 min. Practice data made for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line text-left">{['Added', 'O₂ used (µmol)', 'Succinate left (µmol)'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{MINCE.map((s) => <tr key={s.id} className="border-b border-line/60">{[s.id, s.o2, s.suc].map((v, i) => <td key={i} className="px-1 py-1.5">{v}</td>)}</tr>)}</tbody></table>
    </figure>
  )
}
