import { useState, type ReactNode } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { useClock, wantsMotion } from '../../useClock'
import { a260, BASES, chargaff, complement, MELT, tm, type Base } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const mark = 'fill-surface text-[14px] font-bold'
const FILL: Record<string, string> = { A: 'fill-tint-7', G: 'fill-tint-1', C: 'fill-tint-6', T: 'fill-tint-5', U: 'fill-tint-4' }
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>

export function NucleotideLab() {
  const [b, setB] = useState<Base>('A')
  const [s, setS] = useState('deoxy')
  const [p, setP] = useState('1')
  const base = BASES.find((x) => x.id === b)!
  const n = +p
  const two = base.ring === 'purine'
  const name = n === 0 ? (s === 'deoxy' && b !== 'T' ? 'deoxy' : '') + base.nucleoside : `${s === 'deoxy' ? 'd' : ''}${b}${['', 'M', 'D', 'T'][n]}P`
  return (
    <div className="space-y-3">
      <Chips label="Base" value={b} onChange={(x) => { setB(x as Base); if (x === 'T') setS('deoxy'); if (x === 'U') setS('ribo') }} options={BASES.map((x) => ({ id: x.id, label: x.name, color: x.tint }))} />
      <Chips label="Sugar" value={s} onChange={(x) => { setS(x); if (x === 'ribo' && b === 'T') setB('U'); if (x === 'deoxy' && b === 'U') setB('T') }} options={[{ id: 'deoxy', label: 'deoxyribose (DNA)', color: 2 }, { id: 'ribo', label: 'ribose (RNA)', color: 2 }]} />
      <Chips label="Phosphates" value={p} onChange={setP} options={['0', '1', '2', '3'].map((x) => ({ id: x, label: `${x} phosphates`.replace('1 phosphates', '1 phosphate'), color: 4 }))} />
      <svg viewBox="0 0 520 220" className={SVG} role="img" aria-label={name}>
        <path d="M210 104 H262 M330 104 L362 88" strokeWidth="6" className="stroke-ink" />
        {Array.from({ length: n }, (_, i) => <g key={i} className="learn-in"><circle cx={190 - i * 56} cy="104" r="24" className="fill-tint-4" /><text x={190 - i * 56} y="110" textAnchor="middle" className={mark}>P</text></g>)}
        <path d="M296 62 L336 92 L320 138 H272 L256 92 Z" className="fill-tint-2" /><text x="296" y="108" textAnchor="middle" className={mark}>sugar</text><text x="272" y="162" textAnchor="middle" className={small}>3′-OH</text><text x="330" y="162" textAnchor="middle" className={s === 'ribo' ? 'fill-tint-7 text-[14px] font-bold' : small}>{s === 'ribo' ? '2′-OH' : '2′-H'}</text>
        <path d="M400 56 l30 17 v34 l-30 17 l-30 -17 v-34 Z" className={FILL[b]} />{two && <path d="M430 73 l30 -8 l18 25 l-18 25 l-30 -8 Z" className={`learn-in ${FILL[b]}`} />}<text x="400" y="97" textAnchor="middle" className="fill-surface text-[20px] font-bold">{b}</text>
        <text x="260" y="204" textAnchor="middle" className="fill-ink text-[18px] font-bold">{name}</text>
      </svg>
      <p className={note}>{n === 0 ? 'Base plus sugar, no phosphate: a nucleoSide.' : 'With phosphate: a nucleoTide.'} {base.name} is a {base.ring}: {two ? 'two rings' : 'one ring'}. {s === 'ribo' ? 'The 2′-OH makes RNA easy to cut in base.' : 'Without the 2′-OH the chain is much sturdier.'}</p>
    </div>
  )
}

export function BackboneSteps({ step }: { step: number }) {
  const say = ['the chain ends in a free 3′-OH', 'the next nucleotide brings three phosphates', 'the 3′-OH attacks the first one', 'bond made, two phosphates leave'][step]
  const unit = (x: number, y: number, b: string, key: string) => <g key={key}><path d={`M${x} ${y - 24} l28 20 l-10 32 h-36 l-10 -32 Z`} className="fill-tint-2" /><path d={`M${x + 24} ${y} H${x + 60}`} strokeWidth="5" className="stroke-ink" /><rect x={x + 58} y={y - 16} width="66" height="32" rx="10" className={FILL[b]} /><text x={x + 91} y={y + 6} textAnchor="middle" className={mark}>{b}</text></g>
  const ny = step === 0 ? 0 : 214
  return (
    <Frame say={say} h={310}>
      <text x="70" y="30" textAnchor="middle" className={label}>5′</text><circle cx="150" cy="34" r="17" className="fill-tint-4" /><text x="150" y="39" textAnchor="middle" className={mark}>P</text><path d="M150 50 V70" strokeWidth="5" className="stroke-ink" />{unit(150, 92, 'A', 'a')}<path d="M136 120 V136" strokeWidth="5" className="stroke-ink" /><text x="104" y="150" textAnchor="middle" className="fill-tint-7 text-[15px] font-bold">{step < 3 ? '3′-OH' : '3′'}</text>
      {step >= 1 && <g className="learn-in">{unit(150, ny + 14, 'C', 'c')}<circle cx="150" cy="178" r="17" className="fill-tint-4" /><text x="150" y="183" textAnchor="middle" className={mark}>P</text>
        <g className="learn-move" style={{ transform: step >= 3 ? 'translate(190px, -20px)' : undefined }}>{[190, 228].map((x) => <g key={x}><circle cx={x} cy="178" r="17" className="fill-tint-4" /><text x={x} y="183" textAnchor="middle" className={mark}>P</text></g>)}</g><text x="84" y="262" textAnchor="middle" className={small}>new 3′-OH</text></g>}
      {step === 2 && <path d="M128 142 Q134 156 140 166 m-13 -5 l14 7 l2 -15" fill="none" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" className="learn-in stroke-tint-7" />}{step >= 3 && <path d="M137 134 V164" strokeWidth="6" className="learn-in stroke-tint-5" />}
      {step >= 3 && <text x="400" y="198" textAnchor="middle" className={small}>pyrophosphate</text>}
    </Frame>
  )
}

export function HelixLab() {
  const [on, setOn] = useState(wantsMotion)
  const t = useClock(on)
  const n = 21
  const row = Array.from({ length: n }, (_, i) => { const a = i * ((36 * Math.PI) / 180) + t * 0.8; return { x: 30 + i * 23, y: 58 * Math.sin(a), z: -Math.cos(a), b: 'ATGCCGTAAGCTTCGGATCCA'[i] } })
  return (
    <div className="space-y-3">
      <button type="button" onClick={() => setOn(!on)} className="block w-full"><svg viewBox="0 0 520 210" className={SVG} role="img" aria-label="Turning double helix: ten base pairs per turn">
        {row.map((r) => <g key={r.x} opacity={0.45 + 0.55 * Math.abs(r.z)}><path d={`M${r.x} ${90 - r.y} V90`} strokeWidth="7" className={{ A: 'stroke-tint-7', T: 'stroke-tint-5', G: 'stroke-tint-1', C: 'stroke-tint-6' }[r.b]} /><path d={`M${r.x} ${90 + r.y} V90`} strokeWidth="7" className={{ A: 'stroke-tint-5', T: 'stroke-tint-7', G: 'stroke-tint-6', C: 'stroke-tint-1' }[r.b]} /></g>)}
        {row.flatMap((r, i) => [{ k: `a${i}`, x: r.x, y: 90 - r.y, z: r.z, c: 'fill-tint-2' }, { k: `b${i}`, x: r.x, y: 90 + r.y, z: -r.z, c: 'fill-tint-3' }]).sort((a, b) => a.z - b.z).map((d) => <circle key={d.k} cx={d.x} cy={d.y} r={9 + 3 * d.z} className={d.c} opacity={0.6 + 0.4 * ((d.z + 1) / 2)} />)}
        <path d="M145 174 H375 M145 167 v14 M375 167 v14" strokeWidth="3" className="stroke-muted" /><text x="260" y="198" textAnchor="middle" className={small}>one turn: 10 pairs, 34 Å</text>
      </svg></button>
      <p className={note}>Outside: two backbones of sugar and phosphate, negative, liking water. Inside: the flat bases, stacked like coins, hating water. (Tap to stop or turn. Drawn without the two unequal grooves.)</p>
    </div>
  )
}

export function PairLab() {
  const goal = 'ATCGTACC'
  const [got, setGot] = useState('')
  const need = complement(goal).split('').reverse().join('')
  const [bad, setBad] = useState(false)
  const put = (b: string) => { if (got.length >= goal.length) return; if (need[got.length] === b) { setGot(got + b); setBad(false) } else setBad(true) }
  const done = got.length === goal.length
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 170" className={SVG} role="img" aria-label="Build the other strand">
        <text x="24" y="54" className={label}>5′</text><text x="486" y="54" className={label}>3′</text><text x="24" y="128" className={label}>3′</text><text x="486" y="128" className={label}>5′</text>
        {[...goal].map((b, i) => { const x = 76 + i * 52, g = got[i]; return <g key={i}><rect x={x - 20} y="26" width="40" height="42" rx="10" className={FILL[b]} /><text x={x} y="54" textAnchor="middle" className="fill-surface text-[18px] font-bold">{b}</text>{g ? <g className="learn-in">{(b === 'G' || b === 'C' ? [-9, 0, 9] : [-6, 6]).map((d) => <path key={d} d={`M${x + d} 72 V96`} strokeWidth="3" strokeDasharray="4 3" className="stroke-ink" />)}<rect x={x - 20} y="100" width="40" height="42" rx="10" className={FILL[g]} /><text x={x} y="128" textAnchor="middle" className="fill-surface text-[18px] font-bold">{g}</text></g> : <rect x={x - 20} y="100" width="40" height="42" rx="10" fill="none" strokeWidth="3" strokeDasharray="6 5" className="stroke-line" />}</g> })}
      </svg>
      <div className="flex gap-2">{['A', 'T', 'G', 'C'].map((b) => <button key={b} type="button" onClick={() => put(b)} aria-label={`Add ${b}`} className={`h-12 flex-1 rounded-2xl text-lg font-bold text-white dark:text-bg ${{ A: 'bg-tint-7', T: 'bg-tint-5', G: 'bg-tint-1', C: 'bg-tint-6' }[b]}`}>{b}</button>)}</div>
      <p className={note}>{done ? <>Done. Now READ it the right way, from 5′ to 3′: <strong>5′-{complement(goal)}-3′</strong>. That is the trap in exam questions.</> : bad ? 'That one doesn’t fit. A with T (2 hydrogen bonds), G with C (3).' : `Place the partner of ${goal[got.length]}.`}</p>
    </div>
  )
}

export function ChargaffLab() {
  const [a, setA] = useState(30)
  const c = chargaff(a)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 190" className={SVG} role="img" aria-label={`A ${c.A}, T ${c.T}, G ${c.G}, C ${c.C} percent`}>{(['A', 'T', 'G', 'C'] as const).map((b, i) => <g key={b}><rect x={60 + i * 108} y={140 - c[b] * 2.3} width="72" height={c[b] * 2.3} rx="8" className={`learn-move ${FILL[b]}`} /><text x={96 + i * 108} y={130 - c[b] * 2.3} textAnchor="middle" className={label}>{c[b]}%</text><text x={96 + i * 108} y="168" textAnchor="middle" className={label}>{b}</text></g>)}</svg>
      <Slider label="Share of A" value={a} min={10} max={40} step={1} unit="%" onChange={setA} color={7} />
      <p className={note}>One number gives all four: A = T, G = C, together 100%. But only for DOUBLE strands.</p>
    </div>
  )
}

export function PhageSteps({ step }: { step: number }) {
  const say = ['two batches of phages: ³⁵S in protein, ³²P in DNA', 'both infect bacteria', 'a blender shakes off the coats', 'only ³²P is inside, and in the new phages'][step]
  const phage = (x: number, y: number, hot: 'S' | 'P', inject: boolean) => <g key={`${hot}${y}`}><path d={`M${x} ${y - 40} l20 14 v24 l-20 14 l-20 -14 v-24 Z`} className={hot === 'S' ? 'fill-tint-6' : 'fill-tint-12'} />{!inject && <path d={`M${x - 8} ${y - 22} q8 -10 16 0 q-8 10 -16 14`} fill="none" strokeWidth="4" className={hot === 'P' ? 'stroke-tint-7' : 'stroke-surface'} />}<path d={`M${x} ${y + 10} V${y + 34} M${x} ${y + 34} l-14 10 M${x} ${y + 34} l14 10`} strokeWidth="5" strokeLinecap="round" className={hot === 'S' ? 'stroke-tint-6' : 'stroke-tint-12'} /></g>
  return (
    <Frame say={say} h={300}>
      {(['S', 'P'] as const).map((hot, i) => { const x = 135 + i * 250, up = -10; return <g key={hot}><rect x={x - 90} y="168" width="180" height="80" rx="38" className="fill-tint-5-soft stroke-tint-5" strokeWidth="4" /><g className="learn-move" style={{ transform: step >= 2 ? `translate(${hot === 'S' ? -72 : 72}px, ${up}px) rotate(0deg)` : step === 0 ? 'translate(0,-14px)' : undefined }}>{phage(x, 120, hot, step >= 1)}</g>{step >= 1 && <path d={`M${x - 26} 200 q14 -16 28 0 t28 0`} fill="none" strokeWidth="5" className={`learn-in ${hot === 'P' ? 'stroke-tint-7' : 'stroke-tint-12'}`} />}{step >= 3 && [-52, 54].map((d) => <path key={d} d={`M${x + d} 196 l9 7 v11 l-9 7 l-9 -7 v-11 Z`} className={`learn-in ${hot === 'P' ? 'fill-tint-7' : 'fill-tint-12'}`} />)}<text x={x} y="28" textAnchor="middle" className={small}>{hot === 'S' ? '³⁵S: protein glows' : '³²P: DNA glows'}</text></g> })}
    </Frame>
  )
}

export function MeltLab() {
  const [gc, setGc] = useState(50)
  const [na, setNa] = useState('0.1')
  const [len, setLen] = useState('1000')
  const m = tm(gc, +na, +len)
  return (
    <div className="space-y-3">
      <Chart title="Melting curve at 260 nm (model)" x={[30, 110]} y={[0.95, 1.42]} xLabel="temperature (°C)" yLabel="absorbance (duplex = 1)" series={[{ id: 'ref', label: '50% GC, 0.1 mol/L salt, 1000 pairs', points: sample((t) => a260(t, tm(50)), 30, 110, 240), tint: 12, dashed: true }, { id: 'm', label: 'your DNA', points: sample((t) => a260(t, m), 30, 110, 240), tint: 7 }]} vLines={[{ at: m, label: `Tm ${m.toFixed(0)}`, tint: 1 }]} />
      <Slider label="Share of G and C" value={gc} min={20} max={70} step={1} unit="%" onChange={setGc} color={1} />
      <Chips label="Salt" value={na} onChange={setNa} options={[{ id: '0.01', label: 'little salt', color: 5 }, { id: '0.1', label: 'medium', color: 5 }, { id: '0.5', label: 'much salt', color: 5 }]} />
      <Chips label="Length" value={len} onChange={setLen} options={[{ id: '50', label: '50 pairs', color: 4 }, { id: '1000', label: '1000 pairs', color: 4 }]} />
      <p className={note}>{+na < 0.1 ? 'Little salt: nothing shields the negative backbones, they push apart, and it melts early.' : +na > 0.1 ? 'Much salt: Na⁺ sits between the backbones, and the helix holds longer.' : +len < 1000 ? 'Short pieces hold less tightly.' : gc > 55 ? 'Much GC: tighter stacking and three bonds each.' : gc < 45 ? 'Much AT: it opens easily.' : 'Change one thing at a time.'} (Common approximation, not exact.)</p>
    </div>
  )
}

export function HybridSteps({ step }: { step: number }) {
  const say = ['a helix and a glowing probe', 'heat: the strands part', 'cool: the probe finds its partner', 'wash: only the right match glows on'][step]
  const strand = (y: number, s: string, c: string, key: string, x0 = 60) => <g key={key}><rect x={x0 - 16} y={y - 6} width={s.length * 36} height="12" rx="6" className={c} />{[...s].map((b, i) => <g key={i}><rect x={x0 + i * 36 - 10} y={y < 130 ? y + 4 : y - 26} width="26" height="24" rx="6" className={FILL[b]} /><text x={x0 + i * 36 + 3} y={y < 130 ? y + 22 : y - 9} textAnchor="middle" className="fill-surface text-[13px] font-bold">{b}</text></g>)}</g>
  const open = step >= 1
  return (
    <Frame say={say} h={290}>
      <g className="learn-move" style={{ transform: open ? 'translateY(-46px)' : undefined }}>{strand(112, 'ATGGCATCCTAG', 'fill-tint-2', 'top')}</g><g className="learn-move" style={{ transform: open ? 'translateY(46px)' : undefined }}>{strand(166, 'TACCGTAGGATC', 'fill-tint-3', 'bot')}</g>
      <g className="learn-move" style={{ transform: step === 0 ? 'translate(0, 74px)' : step === 1 ? 'translate(90px, 0)' : 'translate(0, -46px)' }}>{strand(166, 'GTAGG', 'fill-tint-6', 'probe', 204)}<path d="M388 152 l5 10 l11 1 l-8 8 l2 11 l-10 -6 l-10 6 l2 -11 l-8 -8 l11 -1 Z" className="fill-tint-6" /></g>
    </Frame>
  )
}

export function MeltTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Melting temperatures. Practice data made for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line text-left">{['DNA', 'Tm (°C)', 'G + C'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{MELT.map((s) => <tr key={s.id} className="border-b border-line/60"><td className="px-1 py-1.5">{s.id}</td><td className="px-1 py-1.5">{s.tm}</td><td className="px-1 py-1.5">{s.gc}</td></tr>)}</tbody></table>
    </figure>
  )
}
