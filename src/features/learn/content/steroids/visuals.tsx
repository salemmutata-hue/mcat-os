import { useState, type ReactNode } from 'react'
import { Chips } from '@/features/lab/Controls'
import { carbons, FAMILY, MARKED, TERPENES } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const Frame = ({ say, h = 250, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const hex = (cx: number, cy: number) => [[0, -30], [26, -15], [26, 15], [0, 30], [-26, 15], [-26, -15]].map(([x, y]) => `${cx + x},${cy + y}`).join(' ')
/** One isoprene: a chain of four carbons with a fifth as a branch. */
const Unit = ({ x, y, c }: { x: number; y: number; c: string }) => <g><path d={`M${x} ${y} l14 -9 l14 9 l14 -9 M${x + 14} ${y - 9} v-17`} fill="none" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" className={c} /></g>
const Rings = ({ c = 'fill-tint-5-soft stroke-tint-5' }: { c?: string }) => <g strokeWidth="4.5" strokeLinejoin="round">{([['A', 110, 130], ['B', 162, 130], ['C', 188, 85]] as const).map(([t, x, y]) => <g key={t}><polygon points={hex(x, y)} className={c} /><text x={x} y={y + 6} textAnchor="middle" strokeWidth="0" className="fill-ink text-[16px] font-bold">{t}</text></g>)}<polygon points="214,70 242.5,60.7 260.2,85 242.5,109.3 214,100" className={c} /><text x="236" y="91" textAnchor="middle" strokeWidth="0" className="fill-ink text-[16px] font-bold">D</text></g>
const COL = ['stroke-tint-1', 'stroke-tint-7']

export function TerpeneLab() {
  const [i, setI] = useState(0)
  const t = TERPENES[i]
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 200" className={SVG} role="img" aria-label={`${t.name}, ${carbons(t.units)} carbons`}>
        {Array.from({ length: t.units }, (_, k) => <Unit key={k} x={40 + (k % 4) * 112} y={k < 4 ? 66 : 130} c={COL[k % 2]} />)}{Array.from({ length: t.units - 1 }, (_, k) => (k % 4 === 3 ? null : <path key={k} d={`M${82 + (k % 4) * 112} ${(k < 4 ? 66 : 130) - 9} H${152 + (k % 4) * 112}`} strokeWidth="3" strokeDasharray="4 5" className="stroke-muted" />))}
        <text x="260" y="184" textAnchor="middle" className={label}>{t.units} × 5 = {carbons(t.units)} carbons: {t.name}</text>
      </svg>
      <Chips label="Number of isoprenes" value={String(i)} onChange={(x) => setI(Number(x))} options={TERPENES.map((x, k) => ({ id: String(k), label: `${x.units} isoprenes`, color: 1 }))} />
      <p className={note}>For example {t.eg}. One terpene unit is TWO isoprenes, so “mono” already means 10 carbons.</p>
    </div>
  )
}

export function RoadSteps({ step }: { step: number }) {
  const say = ['isoprene units, 5 carbons each', 'six of them: squalene, 30 carbons', 'it folds and closes four rings', 'cholesterol, 27 carbons'][step]
  return (
    <Frame say={say}>
      {step === 0 && <g className="learn-in">{[[60, 70], [190, 120], [320, 70], [90, 180], [260, 190], [400, 170]].map(([x, y], k) => <Unit key={x} x={x} y={y} c={COL[k % 2]} />)}</g>}
      {step === 1 && <g className="learn-in">{[0, 1, 2, 3, 4, 5].map((k) => <Unit key={k} x={36 + k * 76} y={k % 2 ? 128 : 122} c={COL[k % 2]} />)}{[0, 1, 2, 3, 4].map((k) => <path key={k} d={`M${78 + k * 76} ${(k % 2 ? 128 : 122) - 9} L${112 + k * 76} ${k % 2 ? 122 : 128}`} strokeWidth="5" className="stroke-muted" />)}</g>}
      {step >= 2 && <g transform="translate(76 0)"><Rings />{step === 2 && <path className="learn-in stroke-tint-7" d="M60 190 Q30 120 84 70 Q150 16 250 30" fill="none" strokeWidth="4" strokeDasharray="7 7" />}{step === 3 && <g className="learn-in" fill="none" strokeWidth="4.5" strokeLinecap="round" strokeLinejoin="round"><path d="M84 145 L58 160" className="stroke-tint-7" /><text x="38" y="171" textAnchor="middle" className="fill-tint-7 text-[17px] font-bold">OH</text><path d="M242 61 L256 34 L286 34 L300 58 L330 58 L344 34 L374 34 M344 34 L330 10 M256 34 L242 12 M136 115 V88 M214 70 V44" className="stroke-tint-6" /></g>}</g>}
    </Frame>
  )
}

export function FamilyLab() {
  const [id, setId] = useState('cortisol')
  const f = FAMILY.find((x) => x.id === id)!
  const vd = id === 'vitd'
  const soft = { 4: 'fill-tint-4-soft stroke-tint-4', 1: 'fill-tint-1-soft stroke-tint-1', 5: 'fill-tint-5-soft stroke-tint-5', 7: 'fill-tint-7-soft stroke-tint-7', 2: 'fill-tint-2-soft stroke-tint-2', 6: 'fill-tint-6-soft stroke-tint-6' }[f.tint]!
  return (
    <div className="space-y-3">
      <Chips label="Made from cholesterol" value={id} onChange={setId} options={FAMILY.map((x) => ({ id: x.id, label: x.name, color: x.tint }))} />
      <svg viewBox="0 0 520 190" className={SVG} role="img" aria-label={f.name}>
        <g transform="translate(-40 4)"><Rings c={soft} />{vd && <path d="M136 112 V148" strokeWidth="9" className="stroke-surface-2" />}</g>
        <text x="270" y="80" className="fill-ink text-[21px] font-bold">{f.name}</text><text x="270" y="106" className={small}>from: {f.from}</text>{vd && <text x="270" y="130" className={small}>ring B is open</text>}
      </svg>
      <p className={note}>{f.more} {vd ? '' : 'Same four rings, only the small groups at the edge differ. (They aren’t drawn here.)'}</p>
    </div>
  )
}

export function MarkedTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Marked carbon found in two lipids, in percent of untreated cells. Practice data made for this passage.</figcaption>
      <table className="w-full text-xs text-ink sm:text-sm"><thead><tr className="border-b border-line text-left">{['Cells', 'Squalene', 'Cholesterol'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{MARKED.map((s) => <tr key={s.id} className="border-b border-line/60">{[s.id, s.squalene, s.cholesterol].map((v, k) => <td key={k} className="px-1 py-1.5">{v}</td>)}</tr>)}</tbody></table>
    </figure>
  )
}
