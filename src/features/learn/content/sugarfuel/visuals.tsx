import { useState, type ReactNode } from 'react'
import { Chips } from '@/features/lab/Controls'
import { BREATH, differs, LINKS, relation, SUGARS, type Sugar } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const mark = 'fill-surface text-[13px] font-bold'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>

const Ladder = ({ id, x, hot }: { id: Sugar; x: number; hot: number[] }) => {
  const s = SUGARS.find((i) => i.id === id)!, n = s.oh.length + (s.keto ? 3 : 2)
  return <g><path d={`M${x} 40 V${40 + (n - 1) * 34}`} strokeWidth="4" className="stroke-ink" />{Array.from({ length: n }, (_, i) => { const y = 40 + i * 34, c = i + 1, k = c - (s.keto ? 3 : 2), o = s.oh[k]; const co = s.keto ? 2 : 1
    if (c === co) return <g key={i}><path d={`M${x} ${y - 3} h34 M${x} ${y + 3} h34`} strokeWidth="3" className="stroke-tint-7" /><text x={x + 40} y={y + 5} className={label}>O</text></g>
    if (c === n || (s.keto && c === 1)) return <text key={i} x={x} y={y + (c === 1 ? -6 : 18)} textAnchor="middle" className={small}>CH₂OH</text>
    const d = o === 'R' ? 1 : -1; return <g key={i}>{hot.includes(c) && <circle cx={x + d * 40} cy={y} r="19" className="learn-in fill-tint-6" opacity=".6" />}<path d={`M${x - 26} ${y} H${x + 26}`} strokeWidth="3" className="stroke-ink" /><text x={x + d * 30} y={y + 5} textAnchor={d > 0 ? 'start' : 'end'} className={label}>OH</text><text x={x - d * 30} y={y + 5} textAnchor={d > 0 ? 'end' : 'start'} className={small}>H</text></g> })}<text x={x} y="252" textAnchor="middle" className={label}>{id}</text></g>
}
export function FamilyLab() {
  const [s, setS] = useState<string>('galactose')
  const id = s as Sugar, x = SUGARS.find((i) => i.id === id)!
  return (
    <div className="space-y-3">
      <Chips label="Compare with glucose" value={s} onChange={setS} options={SUGARS.filter((i) => i.id !== 'glucose').map((i, n) => ({ id: i.id, label: i.id, color: [3, 5, 4, 2][n] as 3 }))} />
      <svg viewBox="0 0 520 264" className={SVG} role="img" aria-label={`glucose and ${id}`}><Ladder id="glucose" x={150} hot={differs(id)} /><Ladder id={id} x={370} hot={differs(id)} /></svg>
      <p className={note}><strong>{id}: {relation(id)}.</strong> {x.use} {id === 'fructose' && 'Its C=O sits on C2: a ketose.'}</p>
    </div>
  )
}

export function RingLab() {
  const [a, setA] = useState('beta')
  const up = a === 'beta'
  return (
    <div className="space-y-3">
      <Chips label="Anomer" value={a} onChange={setA} options={[{ id: 'alpha', label: 'alpha', color: 7 }, { id: 'beta', label: 'beta', color: 1 }]} />
      <svg viewBox="0 0 520 220" className={SVG} role="img" aria-label={`${a} glucose ring`}><path d="M140 110 L200 60 H310 L380 110 L320 160 H190 Z" fill="none" strokeWidth="5" strokeLinejoin="round" className="stroke-ink" /><path d="M190 160 H320" strokeWidth="11" className="stroke-ink" /><text x="310" y="54" textAnchor="middle" className="fill-tint-7 text-[17px] font-bold">O</text><path d="M200 60 V26" strokeWidth="4" className="stroke-ink" /><text x="200" y="20" textAnchor="middle" className={label}>CH₂OH</text><path d="M140 110 V146" strokeWidth="4" className="stroke-ink" /><text x="136" y="164" textAnchor="middle" className={label}>OH</text><path d="M190 160 V126" strokeWidth="4" className="stroke-ink" /><text x="190" y="120" textAnchor="middle" className={label}>OH</text><path d="M320 160 V194" strokeWidth="4" className="stroke-ink" /><text x="320" y="212" textAnchor="middle" className={label}>OH</text><g className="learn-move"><path d={up ? 'M380 110 V74' : 'M380 110 V146'} strokeWidth="6" className={up ? 'stroke-tint-1' : 'stroke-tint-7'} /><circle cx="380" cy={up ? 58 : 162} r="19" className={up ? 'fill-tint-1' : 'fill-tint-7'} /><text x="380" y={up ? 63 : 167} textAnchor="middle" className={mark}>OH</text></g><text x="424" y="114" textAnchor="middle" className={small}>C1, anomeric</text></svg>
      <p className={note}>{up ? 'β: the OH on C1 points up, to the same side as CH₂OH. In the chair, ALL large groups lie flat (equatorial). So about 64% are β.' : 'α: the OH on C1 points down. About 36% in water.'} In water both turn into each other through the open chain: mutarotation.</p>
    </div>
  )
}

export function BreakLab() {
  const [s, setS] = useState('lactose')
  const x = LINKS.find((i) => i.id === s)!, beta = x.bond.startsWith('β')
  return (
    <div className="space-y-3">
      <Chips label="Sugar" value={s} onChange={setS} options={LINKS.map((i) => ({ id: i.id, label: i.id, color: i.human ? 5 : 7 }))} />
      <svg viewBox="0 0 520 140" className={SVG} role="img" aria-label={`${x.id}, ${x.bond}`}>{(x.parts.includes('+') ? [0, 1] : [0, 1, 2, 3]).map((i, _, all) => { const X = all.length === 2 ? 190 + i * 140 : 80 + i * 120, second = x.parts.split(' + ')[i] ?? 'glucose', f = second === 'galactose' ? 'fill-tint-3' : second === 'fructose' ? 'fill-tint-4' : 'fill-tint-1'; const flip = beta && i % 2 === 1; return <g key={i}>{i < all.length - 1 && <path d={beta ? `M${X + 34} 66 L${X + (all.length === 2 ? 106 : 86)} 66` : `M${X + 32} 74 Q${X + (all.length === 2 ? 70 : 60)} 112 ${X + (all.length === 2 ? 108 : 88)} 74`} fill="none" strokeWidth="6" strokeLinecap="round" className={beta ? 'stroke-tint-7' : 'stroke-tint-5'} />}<path d={`M${X - 36} 66 l18 -28 h36 l18 28 l-18 28 h-36 Z`} className={f} /><circle cx={X + 10} cy={flip ? 86 : 46} r="6" className="fill-surface" /></g> })}<text x="260" y="130" textAnchor="middle" className={label}>{x.parts.includes('+') ? x.parts : 'glucose, very many'}</text></svg>
      <p className={note}><strong>{x.bond}.</strong> {x.human ? `Cut by: ${x.enzyme}.` : 'Humans have no enzyme for it. A cow’s microbes do. For you it’s fiber: useful, but no fuel.'} {s === 'lactose' && 'If lactase is lacking, bacteria in the colon feast: gas and cramps.'} {s === 'sucrose' && 'Both anomeric carbons are tied up: a nonreducing sugar.'}</p>
    </div>
  )
}

export function BreathTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Hydrogen in the breath after two hours (ppm). Practice data made for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line text-left">{['Person', 'After glucose', 'After lactose'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{BREATH.map((s) => <tr key={s.id} className="border-b border-line/60">{[s.id, s.glucose, s.lactose].map((v, i) => <td key={i} className="px-1 py-1.5">{v}</td>)}</tr>)}</tbody></table>
    </figure>
  )
}

export function BranchSteps({ step }: { step: number }) {
  const say = ['one long chain: only one free end to work on', 'with branches: many free ends', 'all ends at once: sugar in seconds'][step]
  const dot = (x: number, y: number, k: string, on: boolean) => <circle key={k} cx={x} cy={y} r="8" className={on ? 'fill-tint-7' : 'fill-tint-1'} />
  const ends = [[110, 60], [196, 40], [290, 44], [392, 66], [410, 150], [330, 196]]
  return <Frame say={say} h={260}>{step === 0 ? Array.from({ length: 18 }, (_, i) => dot(74 + i * 22, 120, `${i}`, i === 0)) : <>{ends.map(([x, y], i) => Array.from({ length: 7 }, (_, j) => dot(x + ((260 - x) * j) / 7, y + ((130 - y) * j) / 7, `${i}-${j}`, j === 0 || (step === 2 && j < 3))))}<circle cx="260" cy="130" r="17" className="fill-tint-6" /></>}</Frame>
}
