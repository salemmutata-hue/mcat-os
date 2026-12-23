import { useState } from 'react'
import { Chips, Slider } from '@/features/lab/Controls'
import { cn } from '@/lib/cn'
import { Scheme, type Frame } from '../Scheme'
import { BASES, freeBase, isAromatic, RINGS } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const poly = (n: number, x: number, y: number, r: number, turn = 0) => Array.from({ length: n }, (_, i) => { const a = turn + (i * 2 * Math.PI) / n; return [Math.round(x + r * Math.sin(a)), Math.round(y - r * Math.cos(a))] as [number, number] })

// ---------- Lesson 1 ----------

export function CloudSteps({ step }: { step: number }) {
  const p = poly(6, 260, 110, 66)
  const say = ['six flat carbons, each with one electron in a p orbital', 'drawn as three double bonds: this is only half the truth', 'all six electrons share one ring-shaped cloud'][step]
  return (
    <svg viewBox="0 0 520 240" className="mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2" role="img" aria-label={say}>
      {p.map(([x, y], i) => { const [a, b] = p[(i + 1) % 6]; return <line key={i} x1={x} y1={y} x2={a} y2={b} className="stroke-ink" strokeWidth="5" /> })}
      {step === 1 && [0, 2, 4].map((i) => { const [x, y] = p[i]; const [a, b] = p[i + 1]; const k = 0.8; return <line key={i} x1={260 + (x - 260) * k} y1={110 + (y - 110) * k} x2={260 + (a - 260) * k} y2={110 + (b - 110) * k} className="learn-in stroke-tint-5" strokeWidth="5" /> })}
      {step === 2 && <><circle cx="260" cy="110" r="66" fill="none" strokeWidth="26" className="learn-in stroke-tint-2 opacity-40" /><circle cx="260" cy="110" r="38" fill="none" strokeWidth="5" className="learn-in stroke-tint-2" /></>}
      {p.map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r="15" className="fill-tint-12" /><text x={x} y={y + 5} textAnchor="middle" className="fill-surface text-[14px] font-bold">C</text>{step === 0 && <circle cx={260 + (x - 260) * 1.36} cy={110 + (y - 110) * 1.36} r="6" className="fill-tint-2" />}</g>)}
      <text x="260" y="228" textAnchor="middle" className="fill-ink text-[15px] font-semibold">{say}</text>
    </svg>
  )
}

export function AromaticTest() {
  const [id, setId] = useState('benzene')
  const r = RINGS.find((x) => x.id === id)!
  const ok = isAromatic(r)
  const rows: [string, boolean][] = [['A ring', true], ['Flat', r.flat], ['A p orbital on every ring atom', r.conjugated], [`${r.pi} π electrons: 4n + 2`, (r.pi - 2) % 4 === 0]]
  return (
    <div className="space-y-3">
      <Chips label="Ring" value={id} onChange={setId} options={RINGS.map((x, i) => ({ id: x.id, label: x.name, color: [1, 7, 4, 12, 2, 5, 6][i] }))} />
      <ul className="space-y-2 rounded-3xl bg-surface-2 p-4">{rows.map(([t, y]) => <li key={t} className="flex items-center gap-3 text-sm font-semibold text-ink"><span className={cn('grid size-7 shrink-0 place-items-center rounded-full text-white dark:text-bg', y ? 'bg-tint-5' : 'bg-tint-7')}>{y ? '✓' : '✕'}</span>{t}</li>)}</ul>
      <p className={cn('rounded-2xl p-3 text-center text-lg font-bold text-white dark:text-bg', ok ? 'bg-tint-5' : 'bg-tint-12')} aria-live="polite">{ok ? 'Aromatic' : r.flat && r.conjugated ? 'Antiaromatic' : 'Not aromatic'}</p>
      <p className={note}>{r.note}</p>
    </div>
  )
}

// ---------- Lesson 2 ----------

const six = poly(6, 0, 0, 48)
const five = poly(5, 0, 0, 44, Math.PI)
const at = (pts: [number, number][], x: number, y: number, names: Record<number, [string, number]>): Frame['atoms'] => pts.map(([a, b], i) => [a + x, b + y, names[i]?.[0] ?? '', names[i]?.[1] ?? 0])
const b6 = (o = 0): Frame['bonds'] => [[o, o + 1, 2], [o + 1, o + 2], [o + 2, o + 3, 2], [o + 3, o + 4], [o + 4, o + 5, 2], [o + 5, o]]
const NIT: Frame[] = [
  { say: 'pyridine: the lone pair points outward and is free', atoms: [...at(six, 260, 104, { 3: ['N', 1] }), [260, 180, '••', 4]], bonds: b6() },
  { say: 'pyrrole: the lone pair is part of the ring of six electrons', atoms: [...at(five, 260, 94, { 0: ['N', 7] }), [260, 182, 'H']], bonds: [[0, 1], [1, 2, 2], [2, 3], [3, 4, 2], [4, 0], [0, 5]], notes: [[370, 150, 'both electrons go into the ring']] },
  { say: 'imidazole: one of each', atoms: [...at(five, 260, 94, { 0: ['N', 7], 2: ['N', 1] }), [260, 182, 'H'], [190, 52, '••', 4]], bonds: [[0, 1], [1, 2, 2], [2, 3], [3, 4, 2], [4, 0], [0, 5]], notes: [[362, 150, 'gives its pair to the ring'], [130, 56, 'free pair']] },
]
export const NitrogenSteps = ({ step }: { step: number }) => <Scheme id="h1" frame={NIT[step]} />

export function BaseLab() {
  const [id, setId] = useState('imidazole')
  const [pH, setPH] = useState(7)
  const b = BASES.find((x) => x.id === id)!
  const free = freeBase(pH, b.pKa)
  return (
    <div className="space-y-3">
      <Chips label="Molecule" value={id} onChange={setId} options={BASES.map((x, i) => ({ id: x.id, label: x.name, color: [6, 2, 1, 7][i] }))} />
      <div className="rounded-3xl bg-surface-2 p-4"><p className="text-center text-sm font-semibold text-ink">pKa of the form with H⁺: {String(b.pKa).replace('-', '−')}</p><div className="mt-3 flex h-9 overflow-hidden rounded-full text-sm font-bold text-white dark:text-bg"><span className="grid place-items-center bg-tint-1 transition-all" style={{ width: `${(1 - free) * 100}%` }}>{free < 0.8 ? 'with H⁺' : ''}</span><span className="grid flex-1 place-items-center bg-tint-4">{free > 0.2 ? 'free' : ''}</span></div></div>
      <Slider label="pH" value={pH} min={1} max={13} step={0.5} onChange={setPH} color={1} />
      <p className={note}>{b.note}</p>
    </div>
  )
}

// ---------- Lesson 3 ----------

const fused = (x: number): Frame['atoms'] => [[x, 74, ''], [x + 44, 98, ''], [x + 44, 150, ''], [x, 174, ''], [x - 44, 150, ''], [x - 44, 98, '']]
const BODY: Frame[] = [
  { say: 'pyrimidine: one ring, two N (C, T and U)', atoms: at(six, 260, 100, { 1: ['N', 1], 3: ['N', 1] }), bonds: b6() },
  { say: 'purine: two rings, four N (A and G)', atoms: [...fused(220), [330, 78, 'N', 1], [362, 124, ''], [330, 170, 'NH', 7]].map((a, i) => (i === 3 ? [220, 174, 'N', 1] : i === 5 ? [176, 98, 'N', 1] : a)) as Frame['atoms'], bonds: [[0, 1], [1, 2, 2], [2, 3], [3, 4, 2], [4, 5], [5, 0, 2], [1, 6], [6, 7, 2], [7, 8], [8, 2]] },
  { say: 'indole: benzene and pyrrole joined (tryptophan)', atoms: [...fused(220), [330, 78, ''], [362, 124, ''], [330, 170, 'NH', 7]], bonds: [[0, 1], [1, 2, 2], [2, 3], [3, 4, 2], [4, 5], [5, 0, 2], [1, 6], [6, 7, 2], [7, 8], [8, 2]] },
]
export const BodySteps = ({ step }: { step: number }) => <Scheme id="h2" frame={BODY[step]} />

const ROWS = [['Imidazole', '1', '50', '99'], ['Pyridine', '0.4', '1.0', '1.0'], ['Pyrrole', '0', '0', '0']]
export function CatalystTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Relative speed of ester splitting. Practice data made for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line text-left">{['Helper', 'pH 5', 'pH 7', 'pH 9'].map((x) => <th key={x} className="px-1.5 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{ROWS.map((r) => <tr key={r[0]} className="border-b border-line/60">{r.map((c, i) => <td key={i} className={cn('px-1.5 py-1.5', i === 0 && 'font-semibold')}>{c}</td>)}</tr>)}</tbody></table>
    </figure>
  )
}
