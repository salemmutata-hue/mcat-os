import { useState, type ReactNode } from 'react'
import { Slider } from '@/features/lab/Controls'
import { JURY, polarize, SIGNS } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const mark = 'fill-surface text-[13px] font-bold'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Person = ({ x, y, c, s = 1, o = 1 }: { x: number; y: number; c: string; s?: number; o?: number }) => <g className="learn-move" style={{ transform: `translate(${x}px, ${y}px) scale(${s})` }} opacity={o}><circle cy="-34" r="15" className={c} /><path d="M-22 22 Q-22 -14 0 -14 Q22 -14 22 22 Z" className={c} /></g>

export function PolarLab() {
  const [l, setL] = useState(3)
  const [t, setT] = useState(0)
  const m = polarize(l, t), spread = [-2.4, -1.2, 0, 1.2, 2.4]
  const X = (v: number) => 260 + Math.max(-10, Math.min(10, v)) * 21
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 190" className={SVG} role="img" aria-label={`average ${m.toFixed(1)}`}><path d="M50 130 H470" strokeWidth="8" strokeLinecap="round" className="stroke-tint-12" opacity=".5" /><path d="M260 118 V142" strokeWidth="4" className="stroke-ink" />{spread.map((d, i) => <Person key={i} x={X(m + d * (1 - t * 0.17))} y={96} c={['fill-tint-1', 'fill-tint-2', 'fill-tint-3', 'fill-tint-4', 'fill-tint-5'][i]} s={0.95} />)}<text x="50" y="164" className={small}>very careful</text><text x="470" y="164" textAnchor="end" className={small}>very daring</text><text x="260" y="164" textAnchor="middle" className={small}>middle</text></svg>
      <Slider label="Where they lean at the start" value={l} min={-5} max={5} step={1} onChange={setL} color={1} />
      <Slider label="Rounds of talk" value={t} min={0} max={4} step={1} onChange={setT} color={3} />
      <p className={note}>{l === 0 ? 'No common leaning, so nothing to strengthen.' : t === 0 ? 'Now let them talk.' : `They were ${l > 0 ? 'rather daring' : 'rather careful'}, and now they are more so.`} <span className="text-muted">A simple model.</span></p>
    </div>
  )
}

export function BubbleSteps({ step }: { step: number }) {
  const say = ['five friends, each a little in favor', 'each brings a new argument in favor', 'nobody wants to be the lukewarm one', 'the group is far more in favor than anyone was'][step]
  const o = [0.35, 0.55, 0.75, 1][step]
  return <Frame say={say} h={240}>{[0, 1, 2, 3, 4].map((i) => { const x = 100 + i * 80; return <g key={i}><rect x={x - 26} y="34" width="52" height="38" rx="12" className="learn-move fill-tint-3" opacity={o} /><path d={`M${x - 6} 70 l6 14 l6 -14 Z`} className="learn-move fill-tint-3" opacity={o} /><text x={x} y="59" textAnchor="middle" className={mark}>{'+'.repeat([1, 2, 2, 3][step])}</text><Person x={x} y={150} c={['fill-tint-1', 'fill-tint-2', 'fill-tint-4', 'fill-tint-5', 'fill-tint-6'][i]} s={1.1} /></g> })}</Frame>
}

export function ThinkSteps({ step }: { step: number }) {
  const say = ['a close group, a leader with a favorite', 'someone has doubts and swallows them', 'silence is taken for agreement', 'the bad plan is decided'][step]
  return <Frame say={say} h={270}><ellipse cx="260" cy="150" rx="150" ry="46" className="fill-tint-6-soft stroke-tint-6" strokeWidth="4" />{[0, 1, 2, 3, 4].map((i) => { const a = Math.PI + (i * Math.PI) / 4, x = 260 + 180 * Math.cos(a), y = 150 + 70 * Math.sin(a); const doubt = i === 3; return <g key={i}><Person x={x} y={y} c={i === 2 ? 'fill-tint-7' : doubt ? 'fill-tint-1' : 'fill-tint-12'} s={i === 2 ? 1.15 : 0.95} />{doubt && step >= 1 && <g className="learn-in"><circle cx={x + 34} cy={y - 52} r="17" className={step === 1 ? 'fill-tint-1' : 'fill-tint-12'} opacity={step === 1 ? 1 : 0.35} /><text x={x + 34} y={y - 46} textAnchor="middle" className={mark}>?</text></g>}{step >= 2 && !doubt && <text x={x} y={y - 60} textAnchor="middle" className="learn-in fill-tint-5 text-[20px] font-bold">✓</text>}</g> })}{step >= 3 && <g className="learn-in"><rect x="205" y="132" width="110" height="36" rx="8" className="fill-tint-7" /><text x="260" y="155" textAnchor="middle" className={mark}>decided!</text></g>}</Frame>
}

export function SignLab() {
  const [i, setI] = useState(0)
  const [pick, setPick] = useState<boolean | null>(null)
  const s = SIGNS[i]
  return (
    <div className="space-y-3">
      <div className="rounded-3xl bg-tint-6-soft p-5"><p className="text-xs font-semibold text-muted">Heard in the meeting, {i + 1} of {SIGNS.length}</p><p className="mt-1 text-lg text-ink">{s.say}</p></div>
      <div className="grid grid-cols-2 gap-2">{[true, false].map((k) => <button key={String(k)} type="button" aria-pressed={pick === k} onClick={() => setPick(k)} className={`rounded-2xl border-2 px-3 py-3 font-semibold text-ink ${pick !== null && k === s.bad ? 'border-tint-5 bg-tint-5-soft' : pick === k ? 'border-tint-7 bg-tint-7-soft' : 'border-line bg-surface'}`}>{k ? 'Warning sign' : 'Protection'}</button>)}</div>
      {pick !== null && <p className={`learn-in ${note}`}>{s.why}</p>}
      <button type="button" onClick={() => { setI((i + 1) % SIGNS.length); setPick(null) }} className="rounded-full bg-tint-3 px-5 py-2 font-semibold text-white dark:text-bg">Next sentence</button>
    </div>
  )
}

export function JuryTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Willingness to take a risk, 0 to 10, group averages. Practice data made for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line text-left">{['', 'Before', 'After'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{JURY.map((s) => <tr key={s.id} className="border-b border-line/60"><td className="px-1 py-1.5">{s.id}</td><td className="px-1 py-1.5">{s.before.toFixed(1)}</td><td className="px-1 py-1.5">{s.after.toFixed(1)}</td></tr>)}</tbody></table>
    </figure>
  )
}
