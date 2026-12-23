import { useState, type ReactNode } from 'react'
import { Chips } from '@/features/lab/Controls'
import { AGENTS, STAGES, WARD } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const mark = 'fill-surface text-[13px] font-bold'
const q = 'text-sm font-semibold text-ink'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Person = ({ x, y, c, s = 1, o = 1 }: { x: number; y: number; c: string; s?: number; o?: number }) => <g className="learn-move" style={{ transform: `translate(${x}px, ${y}px) scale(${s})` }} opacity={o}><circle cy="-34" r="15" className={c} /><path d="M-22 22 Q-22 -14 0 -14 Q22 -14 22 22 Z" className={c} /></g>

export function LifeLab() {
  const [id, setId] = useState('baby')
  const s = STAGES.find((x) => x.id === id)!
  return (
    <div className="space-y-3">
      <div className="space-y-1.5"><p className={q}>How old is Mia now?</p><Chips label="Stage of life" value={id} onChange={setId} options={STAGES.map((x) => ({ id: x.id, label: x.label, color: 5 }))} /></div>
      <div className="grid gap-2 sm:grid-cols-2">{s.agents.map((a, i) => <div key={id + a} className={`learn-in flex items-center gap-3 rounded-2xl border-2 p-3 text-ink ${i === 0 ? 'border-tint-6 bg-tint-6-soft' : 'border-line bg-surface'}`}><span className="text-3xl" aria-hidden>{AGENTS[a].emoji}</span><span><strong>{AGENTS[a].name}</strong>{i === 0 && <span className="text-sm text-muted"> stands out now</span>}<br /><span className="text-sm">{AGENTS[a].teaches}</span></span></div>)}</div>
      <p className={note}>{s.line} <span className="text-muted">A typical picture, not measured, and different in every life.</span></p>
    </div>
  )
}

export function InsideSteps({ step }: { step: number }) {
  const say = ['“Say thank you!”', 'praise when you do, a look when you don’t', 'you do it without being told', 'you would feel bad if you forgot'][step]
  return (
    <Frame say={say} h={240}>
      <Person x={150} y={150} c="fill-tint-2" s={1.8} o={step >= 2 ? 0.25 : 1} />
      <Person x={350} y={168} c="fill-tint-4" s={1.3} />
      {step === 0 && <g className="learn-in"><rect x="196" y="42" width="112" height="38" rx="14" className="fill-tint-2" /><path d="M206 74 l-18 14 l34 -10 Z" className="fill-tint-2" /><text x="252" y="66" textAnchor="middle" className={mark}>thank you!</text></g>}
      {step === 1 && <g className="learn-in"><text x="252" y="100" textAnchor="middle" className="fill-tint-5 text-[34px] font-bold">+</text><text x="252" y="150" textAnchor="middle" className="fill-tint-7 text-[34px] font-bold">−</text></g>}
      {step >= 2 && <g className="learn-in"><rect x="386" y="52" width="112" height="38" rx="14" className="fill-tint-4" /><path d="M396 84 l-20 14 l36 -10 Z" className="fill-tint-4" /><text x="442" y="76" textAnchor="middle" className={mark}>thank you!</text></g>}
      {step === 3 && <path d="M350 192 C326 176 334 158 350 170 C366 158 374 176 350 192 Z" className="learn-in fill-surface" />}
    </Frame>
  )
}

const HIDDEN = [
  { say: 'Fractions', open: true }, { say: 'Raise your hand before speaking', open: false }, { say: 'Be there when the bell rings', open: false },
  { say: 'The parts of a cell', open: true }, { say: 'Wait your turn', open: false }, { say: 'Irregular verbs', open: true },
]
export function HiddenLab() {
  const [seen, setSeen] = useState<number[]>([])
  return (
    <div className="space-y-3">
      <p className={q}>Tap what school teaches WITHOUT it being on the timetable.</p>
      <div className="grid grid-cols-2 gap-2">{HIDDEN.map((x, i) => { const on = seen.includes(i); return <button key={x.say} type="button" aria-pressed={on} onClick={() => setSeen(on ? seen : [...seen, i])} className={`min-h-16 rounded-2xl border-2 px-3 py-2 text-sm font-semibold text-ink ${!on ? 'border-line bg-surface' : x.open ? 'border-tint-12 bg-tint-12-soft' : 'border-tint-5 bg-tint-5-soft'}`}>{x.say}{on && <span className="block text-xs font-normal">{x.open ? 'on the timetable' : 'hidden curriculum!'}</span>}</button> })}</div>
      <p className={note}>{HIDDEN.filter((x, i) => !x.open && seen.includes(i)).length} of 3 found.</p>
    </div>
  )
}

export function WardTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Share who agree. Practice data made for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line text-left">{['', '“I’d question a senior doctor aloud”', '“One doesn’t show uncertainty here”'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{WARD.map((s) => <tr key={s.id} className="border-b border-line/60"><td className="px-1 py-1.5">{s.id}</td><td className="px-1 py-1.5">{s.askSenior}%</td><td className="px-1 py-1.5">{s.hide}%</td></tr>)}</tbody></table>
    </figure>
  )
}
