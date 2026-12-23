import { useState } from 'react'
import { Chips, Slider } from '@/features/lab/Controls'
import { cn } from '@/lib/cn'
import { sarcomere, shared, THIN } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'

export function RivalLab() {
  const [c, setC] = useState(0)
  const [k, setK] = useState('equal')
  const own = k === 'equal' ? 1 : 0.05
  const f = shared(10, 1, c, own)
  const n = Math.round(f * 20)
  const rivals = Math.round(shared(c, own, 10, 1) * 20)
  return (
    <div className="space-y-3">
      <Chips label="How tightly the rival binds" value={k} onChange={setK} options={[{ id: 'equal', label: 'Same Kd as the ligand', color: 7 }, { id: 'tight', label: 'Kd 20 times lower', color: 4 }]} />
      <Slider label="Rival" value={c} min={0} max={100} step={5} unit="nM" onChange={setC} color={7} />
      <div className="grid grid-cols-10 gap-1.5 rounded-3xl bg-surface-2 p-4" role="img" aria-label={`${Math.round(f * 100)} percent of the sites hold the ligand`}>{Array.from({ length: 20 }, (_, i) => <span key={i} className={cn('aspect-square rounded-full transition-colors', i < n ? 'bg-tint-1' : i >= 20 - rivals ? 'bg-tint-7' : 'bg-line')} />)}</div>
      <p className={note}><strong>{Math.round(f * 100)}%</strong> of the sites hold the ligand (blue). Ligand: 10 nM, Kd 1 nM. {c === 0 ? 'No rival yet.' : 'The rival (red) takes the same seats. More ligand would win them back.'}</p>
    </div>
  )
}

const CLONE = ['many B cells, each with its own antibody', 'the antigen fits only one of them', 'this one divides: a clone', 'plasma cells pour out antibody, memory cells stay']
const Cell = ({ x, y, c, r = 24, name }: { x: number; y: number; c: string; r?: number; name?: string }) => <g><circle cx={x} cy={y} r={r} className={c} /><path d={`M${x} ${y - r} v-9 M${x} ${y - r - 9} l-8 -9 M${x} ${y - r - 9} l8 -9`} strokeWidth="4" strokeLinecap="round" className="stroke-ink" fill="none" />{name && <text x={x} y={y + 5} textAnchor="middle" className="fill-surface text-[13px] font-bold">{name}</text>}</g>
export function CloneSteps({ step }: { step: number }) {
  const tints = ['fill-tint-1', 'fill-tint-5', 'fill-tint-2', 'fill-tint-6', 'fill-tint-3']
  return (
    <svg viewBox="0 0 520 230" className={SVG} role="img" aria-label={CLONE[step]}>
      {step < 2 ? tints.map((c, i) => <g key={c} className={step === 1 && i !== 2 ? 'opacity-30' : ''}><Cell x={76 + i * 92} y={120} c={c} /></g>) : null}
      {step === 1 && <path d="M260 38 l-14 24 h28 z" className="learn-in fill-tint-7" />}
      {step === 2 && [0, 1, 2, 3, 4, 5].map((i) => <g key={i} className="learn-in"><Cell x={110 + i * 60} y={i % 2 ? 140 : 96} c="fill-tint-2" /></g>)}
      {step === 3 && <>{[110, 190, 270].map((x) => <g key={x} className="learn-in"><circle cx={x} cy="110" r="30" className="fill-tint-2" /><text x={x} y="115" textAnchor="middle" className="fill-surface text-[13px] font-bold">plasma</text>{[-22, 0, 22].map((d) => <path key={d} d={`M${x + d} 176 v-10 M${x + d} 166 l-7 -8 M${x + d} 166 l7 -8`} strokeWidth="4" strokeLinecap="round" className="stroke-tint-2" fill="none" />)}</g>)}<g className="learn-in"><Cell x={410} y={112} r={30} c="fill-tint-2" name="memory" /></g></>}
      <text x="260" y="216" textAnchor="middle" className={label}>{CLONE[step]}</text>
    </svg>
  )
}

export function SarcomereLab() {
  const [len, setLen] = useState(2.6)
  const s = sarcomere(len)
  const u = 116
  const L = 260 - (len / 2) * u
  const R = 260 + (len / 2) * u
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 230" className={SVG} role="img" aria-label={`Sarcomere of ${len.toFixed(1)} micrometers. A band ${s.a}, I band ${s.i.toFixed(1)}, H zone ${s.h.toFixed(1)}.`}>
        {[L, R].map((x) => <path key={x === L ? 'l' : 'r'} d={`M${x} 30 l-6 14 l12 14 l-12 14 l12 14 l-12 14 l6 10`} fill="none" strokeWidth="6" className="stroke-ink" />)}
        {[46, 73, 100].map((y) => <g key={y}><rect x={L} y={y - 3} width={THIN * u} height="6" rx="3" className="fill-tint-5" /><rect x={R - THIN * u} y={y - 3} width={THIN * u} height="6" rx="3" className="fill-tint-5" /></g>)}
        {[59, 87].map((y) => <rect key={y} x={260 - (s.a / 2) * u} y={y - 6} width={s.a * u} height="12" rx="6" className="fill-tint-7" />)}
        <g className="fill-tint-7"><rect x={260 - (s.a / 2) * u} y="138" width={s.a * u} height="8" rx="4" /></g><text x="260" y="164" textAnchor="middle" className={label}>A band</text>
        {s.h > 0 && <><rect x={260 - (s.h / 2) * u} y="122" width={s.h * u} height="8" rx="4" className="fill-tint-6" /><text x={260 + (s.h / 2) * u + 8} y="131" className={small}>H zone</text></>}
        {[L, R - (s.i / 2) * u].map((x) => <rect key={x} x={x} y="138" width={(s.i / 2) * u} height="8" rx="4" className="fill-tint-5" />)}
        <text x={L + 4} y="164" className={small}>half I band</text><text x={R - 4} y="164" textAnchor="end" className={small}>half I band</text>
        <text x={L} y="22" textAnchor="middle" className={small}>Z line</text><text x={R} y="22" textAnchor="middle" className={small}>Z line</text>
        <text x="260" y="210" textAnchor="middle" className={label}>red: myosin (thick), green: actin (thin)</text>
      </svg>
      <Slider label="Length of the sarcomere" value={len} min={2} max={3.8} step={0.1} unit="µm" onChange={setLen} color={7} />
      <p className={note}>A band <strong>{s.a.toFixed(1)}</strong>, I band <strong>{s.i.toFixed(1)}</strong>, H zone <strong>{s.h.toFixed(1)}</strong> µm. {len <= 2 ? 'The thin filaments meet and the H zone is gone. The muscle can shorten a little further.' : len >= 3.6 ? 'No overlap left: the heads can’t reach actin, so there is no pull.' : 'Make it shorter. Which band never changes?'}</p>
    </div>
  )
}

const ROWS = [['Antibody 1', '2', '2', 'yes'], ['Antibody 2', '1', '800', 'yes'], ['Antibody 3', '5', '5', 'no']]
export function VirusTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Three antibodies against a virus protein. Practice data made for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line text-left">{['', 'Kd, old virus (nM)', 'Kd, new variant (nM)', 'Stops the old virus from entering cells?'].map((x, i) => <th key={i} className="px-1.5 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{ROWS.map((r) => <tr key={r[0]} className="border-b border-line/60">{r.map((c, i) => <td key={i} className={cn('px-1.5 py-1.5', i === 0 && 'font-semibold')}>{c}</td>)}</tr>)}</tbody></table>
    </figure>
  )
}
