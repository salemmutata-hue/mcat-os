import { useState } from 'react'
import { Chips } from '@/features/lab/Controls'
import { cn } from '@/lib/cn'
import { Scheme, type Frame } from '../Scheme'
import { flows, PHENOLS, REDOX } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'

/** Six ring corners, starting at the top and going clockwise. */
const ring = (x: number, y: number, r = 46): Frame['atoms'] => [0, 1, 2, 3, 4, 5].map((i) => [Math.round(x + r * Math.sin((i * Math.PI) / 3)), Math.round(y - r * Math.cos((i * Math.PI) / 3)), ''])
/** A ring with a negative carbon at one corner. */
const charged = (i: number): Frame['atoms'] => ring(260, 112).map((a, k) => (k === i ? [a[0], a[1], 'C⁻', 7] : a))
const kekule = (o = 0): Frame['bonds'] => [0, 1, 2, 3, 4, 5].map((i) => [i + o, ((i + 1) % 6) + o, i % 2 ? 1 : 2])

// ---------- Lesson 1 ----------

const CHARGE: Frame[] = [
  { say: 'phenoxide: the minus on oxygen', atoms: [...ring(260, 112), [260, 24, 'O⁻', 7]], bonds: [...kekule(), [0, 6, 1, 7]], notes: [[352, 92, 'ortho'], [352, 142, 'meta'], [260, 184, 'para']] },
  { say: 'the charge moves into the ring: ortho', atoms: [...charged(1), [260, 24, 'O', 7]], bonds: [[0, 1], [1, 2], [2, 3, 2], [3, 4], [4, 5, 2], [5, 0], [0, 6, 2, 7]] },
  { say: 'and on to para', atoms: [...charged(3), [260, 24, 'O', 7]], bonds: [[0, 1], [1, 2, 2], [2, 3], [3, 4], [4, 5, 2], [5, 0], [0, 6, 2, 7]] },
  { say: 'then the other ortho. Never meta', atoms: [...charged(5), [260, 24, 'O', 7]], bonds: [[0, 1], [1, 2, 2], [2, 3], [3, 4, 2], [4, 5], [5, 0], [0, 6, 2, 7]] },
]
export const ChargeSteps = ({ step }: { step: number }) => <Scheme id="p1" frame={CHARGE[step]} />

export function NitroLab() {
  const [id, setId] = useState('none')
  const p = PHENOLS.find((x) => x.id === id)!
  const atoms: Frame['atoms'] = [...ring(260, 112), [260, 24, 'OH', 7]]
  const bonds: Frame['bonds'] = [...kekule(), [0, 6, 1, 7]]
  p.at.forEach((n) => {
    const a = ((n - 1) * Math.PI) / 3
    bonds.push([n - 1, atoms.length, 1, 2])
    atoms.push([Math.round(260 + 88 * Math.sin(a)), Math.round(112 - 80 * Math.cos(a)), p.group, 2])
  })
  return (
    <div className="space-y-3">
      <Chips label="Group on the ring" value={id} onChange={setId} options={PHENOLS.map((x, i) => ({ id: x.id, label: x.name, color: [7, 1, 2, 2, 4, 6][i] }))} />
      <Scheme id="p2" frame={{ say: `pKa ${p.pKa}`, atoms, bonds }} />
      <div className="h-4 rounded-full bg-tint-7 transition-all" style={{ width: `${100 - (p.pKa / 12) * 100 + 5}%` }} role="img" aria-label="Acid strength, longer is stronger" />
      <p className={note}>{p.note}</p>
    </div>
  )
}

// ---------- Lesson 2 ----------

const QUINONE: Frame[] = [
  { say: 'hydroquinone: two OH, an aromatic ring', atoms: [...ring(260, 108, 42), [260, 22, 'O–H', 7], [260, 194, 'H–O', 7]], bonds: [...kekule(), [0, 6, 1, 7], [3, 7, 1, 7]] },
  { say: 'one electron and one H⁺ gone: a semiquinone radical', atoms: [...ring(260, 108, 42), [260, 22, 'O•', 5], [260, 194, 'H–O', 7], [420, 108, 'e⁻ + H⁺', 1]], bonds: [...kekule(), [0, 6, 1, 7], [3, 7, 1, 7]] },
  { say: 'quinone: two C=O, no longer aromatic', atoms: [...ring(260, 108, 42), [260, 22, 'O', 7], [260, 194, 'O', 7], [420, 108, '2 e⁻ + 2 H⁺', 1]], bonds: [[0, 1], [1, 2, 2], [2, 3], [3, 4], [4, 5, 2], [5, 0], [0, 6, 2, 7], [3, 7, 2, 7]] },
]
export const QuinoneSteps = ({ step }: { step: number }) => <Scheme id="p3" height={240} frame={QUINONE[step]} />

const SHUTTLE = [
  { x: 110, y: 128, e: 2, say: 'complex I or II loads two electrons and two H⁺' },
  { x: 260, y: 110, e: 2, say: 'ubiquinol swims through the greasy membrane' },
  { x: 410, y: 94, e: 0, say: 'complex III takes the electrons, H⁺ goes outside' },
  { x: 260, y: 110, e: 0, say: 'the empty ubiquinone swims back' },
]
export function ShuttleSteps({ step }: { step: number }) {
  const s = SHUTTLE[step]
  return (
    <svg viewBox="0 0 520 240" className="mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2" role="img" aria-label={s.say}>
      <rect x="0" y="56" width="520" height="108" className="fill-tint-6-soft" />
      {[56, 164].map((y) => Array.from({ length: 26 }, (_, i) => <circle key={`${y}-${i}`} cx={10 + i * 20} cy={y} r="8" className="fill-tint-6" />))}
      <rect x="18" y="38" width="62" height="144" rx="18" className="fill-tint-1" /><text x="49" y="108" textAnchor="middle" className="fill-surface text-[14px] font-bold"><tspan x="49">I</tspan><tspan x="49" dy="18">or II</tspan></text>
      <rect x="440" y="38" width="62" height="144" rx="18" className="fill-tint-5" /><text x="471" y="116" textAnchor="middle" className="fill-surface text-[16px] font-bold">III</text>
      <text x="260" y="30" textAnchor="middle" className="fill-muted text-[13px]">intermembrane space</text><text x="260" y="196" textAnchor="middle" className="fill-muted text-[13px]">matrix</text>
      <g style={{ transform: `translate(${s.x}px, ${s.y}px)`, transition: 'transform .9s' }}>
        <path d="M16 0 q9 -14 18 0 t18 0 t18 0" transform={step === 2 ? 'scale(-1 1)' : undefined} fill="none" strokeWidth="4" className="stroke-tint-12" />
        <circle r="20" className={s.e ? 'fill-tint-4' : 'fill-tint-12'} /><text y="6" textAnchor="middle" className="fill-surface text-[14px] font-bold">{s.e ? 'QH₂' : 'Q'}</text>
        {s.e > 0 && [-9, 9].map((x) => <circle key={x} cx={x} cy="-26" r="5" className="fill-tint-7" />)}
      </g>
      <text x="260" y="226" textAnchor="middle" className="fill-ink text-[15px] font-semibold">{s.say}</text>
    </svg>
  )
}

export function RedoxLadder() {
  const [from, setFrom] = useState('nad')
  const [to, setTo] = useState('q')
  const a = REDOX.find((r) => r.id === from)!
  const b = REDOX.find((r) => r.id === to)!
  const ok = flows(a.e, b.e)
  const opts = REDOX.map((r, i) => ({ id: r.id, label: r.name.split(' /')[0].split(',')[0], color: [1, 4, 7, 5][i] }))
  const volt = (e: number) => `${e < 0 ? '−' : '+'}${Math.abs(e)} V`
  return (
    <div className="space-y-3">
      <Chips label="Gives electrons" value={from} onChange={setFrom} options={opts} />
      <Chips label="Takes electrons" value={to} onChange={setTo} options={opts} />
      <div className="space-y-1.5 rounded-3xl bg-surface-2 p-4">{REDOX.map((r, i) => <div key={r.id} style={{ marginLeft: `${i * 6}%` }} className={cn('flex min-h-10 items-center justify-between gap-2 rounded-2xl px-3 text-sm font-bold', r.id === from ? 'bg-tint-1 text-white dark:text-bg' : r.id === to ? 'bg-tint-5 text-white dark:text-bg' : 'bg-surface text-ink')}><span>{r.name}</span><span>{volt(r.e)}</span></div>)}</div>
      <p className={note} aria-live="polite"><strong>{from === to ? 'Choose two different ones.' : ok ? 'Yes, by itself.' : 'No, that is uphill.'}</strong> {from !== to && (ok ? `The step is ${(b.e - a.e).toFixed(3)} V. A larger step sets more energy free.` : 'Electrons go to the higher reduction potential.')}</p>
    </div>
  )
}

const T1 = [['5', '+0.40'], ['7', '+0.28'], ['9', '+0.16']]
const T2 = [['Quinone with a 50-carbon tail', '100%', '2%'], ['Same head, no tail', '8%', '95%'], ['Tail, but OCH₃ in place of each C=O', '0%', '2%']]
export function QuinoneTables() {
  const table = (cap: string, head: string[], rows: string[][]) => (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">{cap}</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line text-left">{head.map((x) => <th key={x} className="px-1.5 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{rows.map((r) => <tr key={r[0]} className="border-b border-line/60">{r.map((c, i) => <td key={i} className={cn('px-1.5 py-1.5', i === 0 && 'font-semibold')}>{c}</td>)}</tr>)}</tbody></table>
    </figure>
  )
  return <div className="space-y-4">{table('Table 1. Reduction potential of a quinone. Practice data made for this passage.', ['pH', 'E (V)'], T1)}{table('Table 2. Vesicles with complexes I and III. Practice data made for this passage.', ['Compound added', 'Electron flow from I to III', 'Found in the water'], T2)}</div>
}
