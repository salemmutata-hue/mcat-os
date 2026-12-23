import { useState, type ReactNode } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Chips } from '@/features/lab/Controls'
import { BLOCK, CLASSES, SPRING, velocity, type Block } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const q = 'text-sm font-semibold text-ink'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>

export function PassSteps({ step }: { step: number }) {
  const say = ['without enzyme: over the high mountain', 'the enzyme digs a pass', 'for the way back it’s lower too', 'both valleys lie where they always lay'][step]
  const low = step >= 1, x = [150, 262, 262, 410][step], y = [150, 102, 102, 190][step]
  return <Frame say={say} h={260}><path d="M20 162 H120 C190 162 200 26 262 26 S330 200 390 200 H500 V230 H20 Z" className="fill-tint-12" opacity={low ? 0.3 : 0.8} />{low && <path d="M20 162 H120 C190 162 200 112 262 112 S330 200 390 200 H500 V230 H20 Z" className="learn-in fill-tint-5" opacity=".85" />}<circle cx={x} cy={y} r="12" className="learn-move fill-tint-4" />{step === 2 && <path d="M372 178 C340 150 316 104 286 94 m18 -4 l-18 4 l8 17" fill="none" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" className="learn-in stroke-tint-2" />}{step === 3 && <g className="learn-in"><path d="M60 162 H470 M440 162 V200" fill="none" strokeWidth="3" strokeDasharray="6 6" className="stroke-ink" /><text x="452" y="186" className={label}>ΔG</text></g>}<text x="66" y="152" textAnchor="middle" className={small}>reactants</text><text x="462" y="224" textAnchor="middle" className="fill-surface text-[13px] font-semibold">products</text></Frame>
}

export function ClassLab() {
  const [i, setI] = useState(1)
  const [pick, setPick] = useState('')
  const c = CLASSES[i]
  return (
    <div className="space-y-3">
      <div className="rounded-3xl bg-tint-4-soft p-5"><p className="text-xs font-semibold text-muted">Which class does this?</p><p className="mt-1 text-lg text-ink">{c.eg}</p></div>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">{CLASSES.map((k) => <button key={k.name} type="button" aria-pressed={pick === k.name} onClick={() => setPick(k.name)} className={`rounded-2xl border-2 px-2 py-2.5 text-sm font-semibold text-ink ${pick && k === c ? 'border-tint-5 bg-tint-5-soft' : pick === k.name ? 'border-tint-7 bg-tint-7-soft' : 'border-line bg-surface'}`}>{k.name}</button>)}</div>
      {pick && <p className={`learn-in ${note}`}><strong>{c.name}</strong> {c.does}.</p>}
      <button type="button" onClick={() => { setI((i + 1) % CLASSES.length); setPick('') }} className="rounded-full bg-tint-3 px-5 py-2 font-semibold text-white dark:text-bg">Next reaction</button>
    </div>
  )
}

export function BlockLab() {
  const [b, setB] = useState('none')
  const k = b as Block, T = { none: 5, competitive: 4, noncompetitive: 7, uncompetitive: 2 } as const
  return (
    <div className="space-y-3">
      <div className="space-y-1.5"><p className={q}>What gets in the way?</p><Chips label="Inhibitor" value={b} onChange={setB} options={Object.entries(BLOCK).map(([id, v]) => ({ id, label: v.label, color: T[id as Block] }))} /></div>
      <Chart title="Speed against substrate" x={[0, 40]} y={[0, 100]} xLabel="substrate (mM)" yLabel="speed (%)" series={[{ id: 'o', label: 'enzyme alone', points: sample((s) => velocity(s, 'none'), 0, 40), tint: 12, dashed: true }, { id: 'i', label: BLOCK[k].label === 'nothing' ? 'now' : `with ${BLOCK[k].label}`, points: sample((s) => velocity(s, k), 0, 40), tint: T[k] }]} vLines={[{ at: 4 * BLOCK[k].k, label: 'Km', tint: T[k] }]} />
      <p className={note}>{BLOCK[k].line}</p>
    </div>
  )
}

export function SpringTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Activity (%). Practice data made for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><tbody>{SPRING.map((s) => <tr key={s.id} className="border-b border-line/60"><td className="px-1 py-1.5">{s.id}</td><td className="px-1 py-1.5 text-right font-semibold">{s.act}</td></tr>)}</tbody></table>
    </figure>
  )
}
