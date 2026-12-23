import { useState, type ReactNode } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Slider } from '@/features/lab/Controls'
import { SortLab } from '../../SortLab'
import { CARDS, compare, load, PRESSURE, SPLIT } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Person = ({ x, y, c, s = 1, o = 1 }: { x: number; y: number; c: string; s?: number; o?: number }) => <g className="learn-move" style={{ transform: `translate(${x}px, ${y}px) scale(${s})` }} opacity={o}><circle cy="-34" r="15" className={c} /><path d="M-22 22 Q-22 -14 0 -14 Q22 -14 22 22 Z" className={c} /></g>

export const SplitLab = () => <SortLab label="Headline" cards={SPLIT} options={['Health disparity', 'Health CARE disparity']} />

export function RiverSteps({ step }: { step: number }) {
  return (
    <Frame say={['people are drifting in the river. Pull them out!', 'more and more. The doctor is exhausted', 'someone walks UPSTREAM', 'there’s a hole in the bridge', 'medicine downstream, society upstream. We need both'][step]} h={280}>
      <path d="M0 150 Q130 120 260 150 T520 150 V236 H0 Z" className="fill-tint-1-soft" />
      {(step === 0 ? [360] : step === 1 ? [240, 320, 400] : step < 4 ? [330, 410] : [400]).map((x) => <text key={x} x={x} y="196" textAnchor="middle" className="learn-in" style={{ fontSize: 34 }}>🆘</text>)}
      <path d="M40 130 Q110 60 180 130" fill="none" strokeWidth="12" strokeDasharray={step === 4 ? undefined : '80 26 200'} className="stroke-tint-4" />
      <Person x={470} y={120} c="fill-tint-5" s={1.2} /><g className="learn-move" style={{ transform: `translate(${step < 2 ? 420 : step === 2 ? 270 : 210}px, 0)` }}><Person x={0} y={120} c="fill-tint-2" s={1.2} /></g>
      {step >= 3 && <text x="110" y="60" textAnchor="middle" className="learn-in" style={{ fontSize: 34 }}>{step === 3 ? '🕳️' : '🔨'}</text>}
    </Frame>
  )
}

export function LoadLab() {
  const [on, setOn] = useState<string[]>([]), [age, setAge] = useState(50)
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">{CARDS.map((c) => <button key={c.id} type="button" aria-pressed={on.includes(c.id)} onClick={() => setOn(on.includes(c.id) ? on.filter((i) => i !== c.id) : [...on, c.id])} className={`min-h-11 rounded-full border px-3 text-sm font-semibold ${on.includes(c.id) ? 'border-tint-7 bg-tint-7-soft text-ink' : 'border-line text-muted'}`}>{on.includes(c.id) ? '✓' : '+'} {c.id}</button>)}</div>
      <Chart title="Wear over a lifetime" xLabel="age" yLabel="wear (0 to 100)" x={[0, 80]} y={[0, 100]} vLines={[{ at: age }]} series={[{ id: 'n', label: 'without extra burdens', tint: 5, points: sample((a) => load(a, []), 0, 80, 40) }, { id: 'y', label: 'with the chosen burdens from 20 on', tint: 7, points: sample((a) => load(a, on), 0, 80, 40) }]} />
      <Slider label="Age" value={age} min={0} max={80} step={5} onChange={setAge} color={7} />
      <p className={note}>At {age}: {Math.round(load(age, on))} against {Math.round(load(age, []))}. A small daily extra adds up over the <b>life course</b>. That’s why the gap between groups often grows with age. <span className="text-muted">Invented scale.</span></p>
    </div>
  )
}

export function RatioLab() {
  const [a, setA] = useState(30), [b, setB] = useState(12)
  const c = compare(a, b)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 140" className={SVG} role="img" aria-label={`ratio ${c.ratio.toFixed(1)}, difference ${c.diff}`}><rect x="150" y="20" width={a * 8} height="40" rx="6" className="learn-move fill-tint-7" /><rect x="150" y="80" width={b * 8} height="40" rx="6" className="learn-move fill-tint-5" /><text x="14" y="46" className={label}>low income</text><text x="14" y="106" className={label}>high income</text><text x={158 + a * 8} y="46" className={small}>{a}</text><text x={158 + b * 8} y="106" className={small}>{b}</text></svg>
      <Slider label="Ill per 1,000, low income" value={a} min={2} max={40} step={2} onChange={setA} color={7} /><Slider label="Ill per 1,000, high income" value={b} min={2} max={40} step={2} onChange={setB} color={5} />
      <p className={note}>Ratio: {a} ÷ {b} = <b>{c.ratio.toFixed(1)} times</b>. Difference: {a} − {b} = <b>{c.diff} per 1,000</b>. Try 4 and 2: twice as much, but only two people. <span className="text-muted">Invented numbers.</span></p>
    </div>
  )
}

export function PressureTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. High blood pressure per 100 adults. Made up for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line">{['Income', 'Blues', 'Reds'].map((t) => <th key={t} scope="col" className="px-1 py-1.5 text-left">{t}</th>)}</tr></thead><tbody>{PRESSURE.map((t) => <tr key={t.inc} className="border-b border-line/60"><th scope="row" className="px-1 py-1.5 text-left">{t.inc}</th><td className="px-1 py-1.5">{t.blue}</td><td className="px-1 py-1.5">{t.red}</td></tr>)}</tbody></table>
    </figure>
  )
}
