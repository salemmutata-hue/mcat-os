import { useState } from 'react'
import { Chips, Slider } from '@/features/lab/Controls'
import { tint } from '@/features/lab/tints'
import { cn } from '@/lib/cn'
import { bands, COMPLEXES, gibbs, relativeSurface, type Gel } from './models'

const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'

// ---------- Lesson 1 ----------

const Water = ({ x, y, tidy }: { x: number; y: number; tidy?: boolean }) => <circle cx={x} cy={y} r="7" className={cn('learn-move', tidy ? 'fill-tint-1' : 'fill-tint-5')} opacity={tidy ? 1 : 0.6} />
const ring = (cx: number, cy: number, r: number, n: number) => Array.from({ length: n }, (_, i) => [cx + r * Math.cos((i / n) * 2 * Math.PI), cy + r * Math.sin((i / n) * 2 * Math.PI)] as const)
const FREE = [[40, 40], [92, 176], [250, 26], [264, 178], [470, 48], [484, 150], [430, 186], [30, 120], [330, 186], [170, 22]] as const

export function WaterCage({ step }: { step: number }) {
  const together = step === 2
  const drops = together ? [[234, 100], [290, 100]] : [[150, 100], [370, 100]]
  const caged = step === 0 ? [] : together ? [...ring(234, 100, 44, 12).filter((p) => p[0] < 258), ...ring(290, 100, 44, 12).filter((p) => p[0] > 266)] : [...ring(150, 100, 44, 12), ...ring(370, 100, 44, 12)]
  const freed = 24 - caged.length
  return (
    <svg viewBox="0 0 520 232" className={SVG} role="img" aria-label={['Water moving freely', 'Water forms cages around two nonpolar groups', 'The two groups touch and some water is set free'][step]}>
      {FREE.map(([x, y]) => <Water key={`${x}`} x={x} y={y} />)}
      {step === 0 && ring(260, 104, 62, 9).map(([x, y], i) => <Water key={i} x={x + (i % 3) * 22 - 22} y={y + (i % 2) * 14} />)}
      {step > 0 && drops.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="29" className="fill-tint-6 learn-move" />)}
      {caged.map(([x, y]) => <Water key={`${x.toFixed(0)}${y.toFixed(0)}`} x={x} y={y} tidy />)}
      {together && [[180, 52], [344, 50], [168, 150], [356, 152], [214, 176], [262, 40]].slice(0, freed).map(([x, y]) => <Water key={`f${x}${y}`} x={x} y={y} />)}
      <text x="260" y="222" textAnchor="middle" className={label}>{['free water: many arrangements', '24 waters stand in line (blue)', `they touch: ${freed} waters are free again`][step]}</text>
    </svg>
  )
}

export function OilMerge() {
  const [k, setK] = useState('8')
  const n = Number(k)
  const s = relativeSurface(n)
  const r = 17 * Math.cbrt(8 / n)
  return (
    <div className="space-y-3">
      <Chips label="Number of drops" value={k} onChange={setK} options={['8', '4', '2', '1'].map((id, i) => ({ id, label: id === '1' ? '1 drop' : `${id} drops`, color: [7, 4, 6, 2][i] }))} />
      <svg viewBox="0 0 520 150" className={SVG} role="img" aria-label={`${n} oil drops with ${Math.round(s * 100)} percent of the first surface`}>
        {Array.from({ length: n }, (_, i) => <g key={`${n}-${i}`} className="learn-in"><circle cx={260 + (i - (n - 1) / 2) * 60} cy="75" r={r + 7} className="fill-tint-1" opacity="0.4" /><circle cx={260 + (i - (n - 1) / 2) * 60} cy="75" r={r} className="fill-tint-6" /></g>)}
      </svg>
      <div className="rounded-2xl bg-surface-2 p-3"><div className="mb-1 flex justify-between text-sm font-semibold text-ink"><span>Surface that touches water</span><span>{Math.round(s * 100)}%</span></div><div className="h-4 overflow-hidden rounded-full bg-line"><div className="h-full rounded-full bg-tint-1 transition-all" style={{ width: `${s * 100}%` }} /></div></div>
      <p className={note}>The amount of oil never changes. Only the surface shrinks, and with it the number of waters standing in line.</p>
    </div>
  )
}

// ---------- Lesson 2 ----------

export function FunnelSteps({ step }: { step: number }) {
  const p = [[96, 38], [196, 96], [214, 122], [260, 176]][step]
  return (
    <svg viewBox="0 0 520 226" className={SVG} role="img" aria-label={['Unfolded at the rim of the funnel', 'Collapsed on the slope', 'Caught in a side pocket', 'Folded at the bottom'][step]}>
      <path d="M60 34 C120 60 150 70 182 112 Q198 134 214 134 Q228 130 236 152 Q246 188 260 188 Q276 188 288 150 C330 84 390 60 460 34 Z" className="fill-tint-5-soft stroke-tint-5" strokeWidth="4" />
      <circle cx={p[0]} cy={p[1]} r="13" className="fill-tint-4 learn-move" />
      <path d="M484 40 V186 m-7 -10 l7 10 l7 -10" fill="none" className="stroke-muted" strokeWidth="3" strokeLinecap="round" /><text x="474" y="116" textAnchor="end" className={small}>free energy</text>
      <text x="260" y="24" textAnchor="middle" className={small}>wide = many shapes</text>
      <text x="260" y="216" textAnchor="middle" className={label}>{['unfolded: countless shapes', 'collapse: greasy parts gather', 'a trap: a wrong fold that must open again', 'native: one shape, lowest free energy'][step]}</text>
    </svg>
  )
}

export function Balance() {
  const [t, setT] = useState(37)
  const [h, setH] = useState(400)
  const S = 1.2
  const g = gibbs(-h, -S, t + 273)
  const cost = (t + 273) * S
  const bar = (v: number) => `${(v / 700) * 100}%`
  return (
    <div className="space-y-3">
      <div className="space-y-2 rounded-3xl bg-surface-2 p-4 text-sm font-semibold text-ink">
        <div><div className="mb-1 flex justify-between"><span>For folding: contacts (−ΔH)</span><span>{h} kJ/mol</span></div><div className="h-5 rounded-full bg-tint-2 transition-all" style={{ width: bar(h) }} /></div>
        <div><div className="mb-1 flex justify-between"><span>Against folding: lost disorder (−TΔS)</span><span>{Math.round(cost)} kJ/mol</span></div><div className="h-5 rounded-full bg-tint-7 transition-all" style={{ width: bar(cost) }} /></div>
        <p className="pt-1 text-center text-lg">ΔG of folding = {g < 0 ? '−' : '+'}{Math.abs(Math.round(g))} kJ/mol</p>
      </div>
      <Slider label="Temperature" value={t} min={0} max={100} step={1} unit="°C" onChange={setT} color={7} />
      <Slider label="Strength of all contacts" value={h} min={340} max={460} step={10} unit="kJ/mol" onChange={setH} color={2} />
      <p className={note}>{g < 0 ? 'ΔG is negative, so the folded shape wins. Look how small the difference between the two big bars is.' : 'ΔG is positive, so the chain unfolds.'} Example numbers for a made-up small protein. ΔS (−1.2 kJ/mol·K) is the total for chain and water, so the gain of the freed water is already inside it.</p>
    </div>
  )
}

// ---------- Lesson 3 ----------

export function SubunitSteps({ step }: { step: number }) {
  const g = [54, 26, 3][step]
  const parts = [[-1, -1, 1], [1, -1, 2], [-1, 1, 2], [1, 1, 1]] as const
  return (
    <svg viewBox="0 0 520 236" className={SVG} role="img" aria-label={['Four separate folded chains', 'Their greasy patches face each other', 'One working complex of four subunits'][step]}>
      {parts.map(([dx, dy, c], i) => <g key={i} className="learn-move" style={{ transform: `translate(${260 + dx * (36 + g)}px, ${100 + dy * (36 + g * 0.42)}px)` }}><circle r="37" className={tint(c).fill} /><ellipse cx={-dx * 27} cy="0" rx="8" ry="19" className="fill-tint-6" /><rect x="-7" y="-7" width="14" height="14" rx="3" className="fill-tint-7" /><text x={dx * 18} y={dy * 18 + 6} textAnchor="middle" className="fill-surface text-[16px] font-bold">{c === 1 ? 'α' : 'β'}</text></g>)}
      <text x="26" y="106" className={small}>red: heme</text><text x="400" y="106" className={small}>yellow: nonpolar</text>
      <text x="260" y="224" textAnchor="middle" className={label}>{['four chains, each with its own 3° fold', 'nonpolar patches look for each other', '4°: one hemoglobin, α₂β₂'][step]}</text>
    </svg>
  )
}

const GELS: { id: Gel; label: string; color: number }[] = [{ id: 'native', label: 'Untouched', color: 5 }, { id: 'sds', label: 'SDS', color: 1 }, { id: 'reduced', label: 'SDS + reducer', color: 4 }]
const MARKS = [200, 100, 50, 25, 15]
const yFor = (m: number) => 40 + (Math.log(250 / m) / Math.log(250 / 12)) * 190

export function GelLab() {
  const [id, setId] = useState('hb')
  const c = COMPLEXES.find((x) => x.id === id)!
  return (
    <div className="space-y-3">
      <Chips label="Protein" value={id} onChange={setId} options={COMPLEXES.map((x, i) => ({ id: x.id, label: x.name, color: [7, 2, 5][i] }))} />
      <svg viewBox="0 0 520 262" className={SVG} role="img" aria-label={GELS.map((g) => `${g.label}: ${bands(c, g.id).join(' and ')} kilodaltons`).join('; ')}>
        {MARKS.map((m) => <g key={m}><line x1="62" x2="500" y1={yFor(m)} y2={yFor(m)} className="stroke-line" strokeWidth="2" /><text x="54" y={yFor(m) + 5} textAnchor="end" className={small}>{m}</text></g>)}
        <text x="54" y="22" textAnchor="end" className={small}>kDa</text>
        {GELS.map((g, i) => <g key={g.id}><text x={150 + i * 136} y="22" textAnchor="middle" className={label}>{g.label}</text>{bands(c, g.id).map((m, k) => <g key={`${id}${m}`} className="learn-in"><rect x={108 + i * 136} y={yFor(m) - 6} width="58" height="12" rx="5" className={tint(g.color).fill} /><text x={172 + i * 136 + (id === 'hb' && k ? 26 : 0)} y={yFor(m) + 5} className={small}>{m}</text></g>)}</g>)}
      </svg>
      <p className={note}>{c.fact} The left lane shows the mass of the whole complex. A real gel without SDS also sorts by charge and shape, so labs weigh whole complexes in other ways, such as size-exclusion chromatography.</p>
    </div>
  )
}

// ---------- Lesson 4 ----------

export function ChaperoneSteps({ step }: { step: number }) {
  return (
    <svg viewBox="0 0 520 226" className={SVG} role="img" aria-label={['Unfolded chains stick together', 'A chaperone takes in one chain', 'The chain leaves folded'][step]}>
      {step === 0 && <g className="learn-in">{[[120, 70, 5], [210, 110, 2], [300, 74, 1], [390, 112, 7]].map(([x, y, c]) => <g key={x}><path d={`M${x - 60} ${y} q20 -44 40 0 t40 0 t40 0`} fill="none" className={tint(c).stroke} strokeWidth="8" strokeLinecap="round" />{[-40, 0, 40].map((d) => <circle key={d} cx={x + d} cy={y + (d === 0 ? 20 : -20)} r="10" className="fill-tint-6" />)}</g>)}</g>}
      {step > 0 && <g><rect x="196" y="44" width="128" height="132" rx="26" className="fill-tint-12" opacity="0.35" /><rect x="190" y={step === 1 ? 26 : 4} width="140" height="24" rx="12" className="fill-tint-12 learn-move" /></g>}
      {step === 1 && <g className="learn-in"><path d="M224 110 q18 -50 36 0 t36 0" fill="none" className="stroke-tint-2" strokeWidth="8" strokeLinecap="round" />{[242, 278].map((x, i) => <circle key={x} cx={x} cy={i ? 134 : 86} r="10" className="fill-tint-6" />)}<text x="346" y="112" className={small}>ATP pays</text></g>}
      {step === 2 && <g className="learn-in"><circle cx="410" cy="106" r="36" className="fill-tint-2" /><circle cx="402" cy="102" r="9" className="fill-tint-6" /><circle cx="418" cy="112" r="9" className="fill-tint-6" /><path d="M334 106 H362 m-9 -8 l9 8 l-9 8" fill="none" className="stroke-ink" strokeWidth="4" strokeLinecap="round" /></g>}
      <text x="260" y="212" textAnchor="middle" className={label}>{['bare greasy parts (yellow) make chains clump', 'a private room: nobody to stick to', 'out it comes, greasy parts inside'][step]}</text>
    </svg>
  )
}

const T = [['Buffer, pH 7.4', '62'], ['Buffer, pH 5.0', '48'], ['pH 7.4 + 2 M urea', '54'], ['pH 7.4 + substrate analog', '69']]
const G = [['Size exclusion, no SDS', '200'], ['SDS', '120 and 40'], ['SDS + DTT', '60 and 40']]
export function EnzymeTables() {
  const table = (title: string, head: string[], rows: string[][]) => (
    <div>
      <p className="mb-2 text-xs font-semibold text-muted">{title}</p>
      <table className="w-full text-sm text-ink">
        <thead><tr className="border-b border-line text-left">{head.map((x) => <th key={x} className="px-2 py-1.5 font-semibold">{x}</th>)}</tr></thead>
        <tbody>{rows.map((r) => <tr key={r[0]} className="border-b border-line/60">{r.map((c, i) => <td key={i} className={cn('px-2 py-1.5', i === 0 && 'font-semibold')}>{c}</td>)}</tr>)}</tbody>
      </table>
    </div>
  )
  return <figure className="space-y-4">{table('Table 1. Masses found. Practice data made for this passage.', ['Method', 'Mass (kDa)'], G)}{table('Table 2. Melting temperature. Practice data made for this passage.', ['Condition', 'Tm (°C)'], T)}</figure>
}
