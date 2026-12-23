import { useState, type ReactNode } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { SortLab } from '../../SortLab'
import { adrenaline, appraise, COPE, cortisol, gas, NOISE, resist, SPOTS, STRESSORS } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>

export const StressorLab = () => <SortLab label="Stressor" cards={STRESSORS} options={['Catastrophe', 'Life change', 'Daily hassle', 'Ambient', 'Conflict']} />
export const CopeLab = () => <SortLab label="Way of coping" cards={COPE} options={['Problem-focused', 'Emotion-focused', 'Avoidance']} />

export function AppraiseLab() {
  const [p, setP] = useState('2'), [c, setC] = useState('no')
  const r = appraise(+p, c === 'yes')
  return (
    <div className="space-y-3">
      <p className="text-sm font-semibold text-ink">1. What does it mean for me?</p>
      <Chips label="What does it mean for me?" value={p} onChange={setP} options={[{ id: '0', label: 'nothing', color: 12 }, { id: '1', label: 'something good', color: 5 }, { id: '2', label: 'a risk', color: 7 }]} />
      {p === '2' && <><p className="text-sm font-semibold text-ink">2. Do I have what it takes?</p><Chips label="Do I have what it takes?" value={c} onChange={setC} options={[{ id: 'yes', label: 'yes: time, skill, help', color: 5 }, { id: 'no', label: 'no', color: 7 }]} /></>}
      <div key={r.t} className={`learn-in rounded-3xl p-5 text-center ${r.t.startsWith('Threat') ? 'bg-tint-7-soft' : 'bg-tint-5-soft'}`}><p style={{ fontSize: 64, lineHeight: 1.1 }}>{r.e}</p><p className="mt-1 text-lg font-bold text-ink">{r.t}</p><p className="mt-1 text-ink">{r.say}</p></div>
    </div>
  )
}

export function AxisSteps({ step }: { step: number }) {
  const N = [[96, 52, 'hypothalamus', 'fill-tint-2', 0], [96, 132, 'pituitary', 'fill-tint-1', 1], [96, 212, 'adrenal cortex', 'fill-tint-4', 2]] as const
  return (
    <Frame say={['fast: nerves reach the adrenal medulla in seconds', 'slow: CRH reaches the pituitary', 'ACTH goes through the blood', 'cortisol: fuel for hours', 'cortisol brakes its own production'][step]} h={300}>
      {N.map(([x, y, t, c, s]) => <g key={t} opacity={step >= s ? 1 : 0.3}><rect x={x - 76} y={y - 22} width="152" height="44" rx="18" className={c} /><text x={x} y={y + 5} textAnchor="middle" className="fill-surface text-[15px] font-bold">{t}</text></g>)}
      {step >= 1 && <g className="learn-in"><path d="M96 76 V106" strokeWidth="7" className="stroke-tint-2" /><text x="112" y="97" className={small}>CRH</text></g>}{step >= 2 && <g className="learn-in"><path d="M96 156 V186" strokeWidth="7" className="stroke-tint-1" /><text x="112" y="177" className={small}>ACTH</text></g>}
      <g opacity={step === 0 ? 1 : 0.35}><path d="M176 52 H424 V186" fill="none" strokeWidth="7" className="stroke-tint-7" /><text x="300" y="40" textAnchor="middle" className={small}>sympathetic nerve</text><rect x="346" y="190" width="156" height="44" rx="18" className="fill-tint-7" /><text x="424" y="217" textAnchor="middle" className="fill-surface text-[15px] font-bold">adrenal medulla</text><text x="424" y="256" textAnchor="middle" className={label}>epinephrine ⚡</text></g>
      {step >= 3 && <g className="learn-in"><path d="M176 212 H236" strokeWidth="7" className="stroke-tint-4" /><text x="244" y="217" className={label}>cortisol 🍬</text></g>}
      {step === 4 && <g className="learn-in"><path d="M276 196 V132 H180 M276 132 V68 H180" fill="none" strokeWidth="5" strokeDasharray="4 9" className="stroke-ink" /><path d="M180 118 V146 M180 54 V82" strokeWidth="6" className="stroke-ink" /><text x="290" y="136" className={small}>“enough”</text></g>}
    </Frame>
  )
}

export function WaveLab() {
  const [t, setT] = useState(5)
  return (
    <div className="space-y-3">
      <Chart title="A scare at minute 0" xLabel="minutes" yLabel="level (relative)" x={[-10, 120]} y={[0, 100]} vLines={[{ at: t }]} series={[{ id: 'a', label: 'epinephrine', tint: 7, points: sample(adrenaline, -10, 120, 260) }, { id: 'c', label: 'cortisol', tint: 4, points: sample(cortisol, -10, 120, 260) }]} />
      <Slider label="Time" value={t} min={-10} max={120} step={5} unit=" min" onChange={setT} color={7} />
      <p className={note}>{t < 0 ? 'Before it. All quiet.' : t < 15 ? 'First wave: epinephrine. Heart, breath, sugar from glycogen.' : t < 60 ? 'Second wave: cortisol. It makes new sugar from protein, frees fat, and dampens inflammation.' : 'Both fall. That’s how it’s meant: a scare, then rest.'} <span className="text-muted">Typical shapes.</span></p>
    </div>
  )
}

export function GasLab() {
  const [w, setW] = useState(0.5)
  const g = gas(w)
  return (
    <div className="space-y-3">
      <Chart title="Stress that won’t stop" xLabel="weeks" yLabel="resistance to stress" x={[0, 12]} y={[0, 100]} vLines={[{ at: w }, { at: 1 }, { at: 8 }]} series={[{ id: 'r', label: 'resistance', tint: 1, points: sample(resist, 0, 11.9, 200) }]} />
      <Slider label="Week" value={w} min={0} max={11.5} step={0.5} onChange={setW} color={1} />
      <p className={note}><b>{g}:</b> {g === 'alarm' ? 'Shock first, then the sympathetic system kicks in.' : g === 'resistance' ? 'You’re coping. From outside all looks well, but cortisol stays high and stores are being used up.' : 'The stores are empty. Now illness comes.'} <span className="text-muted">The model has no fixed lengths; the weeks are an example.</span></p>
    </div>
  )
}

export function SpotLab() {
  const [k, setK] = useState('a')
  return (
    <div className="space-y-3">
      <Chips label="How long" value={k} onChange={setK} options={[{ id: 'a', label: 'ten minutes', color: 5 }, { id: 'c', label: 'ten months', color: 7 }]} />
      <div className="grid gap-2 sm:grid-cols-2">{SPOTS.map((s) => <div key={s.t} className={`flex items-center gap-3 rounded-2xl p-3 ${k === 'a' ? 'bg-tint-5-soft' : 'bg-tint-7-soft'}`}><span className="text-3xl">{s.icon}</span><p key={k} className="learn-in text-sm text-ink"><b>{s.t}:</b> {k === 'a' ? s.a : s.c}</p></div>)}</div>
    </div>
  )
}

export function NoiseTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Means per group. Made up for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line">{['Group', 'Mistakes missed (%)', 'Cortisol rise (nmol/L)', 'Tries at the puzzle'].map((t) => <th key={t} scope="col" className="px-1 py-1.5 text-left">{t}</th>)}</tr></thead><tbody>{NOISE.map((t) => <tr key={t.id} className="border-b border-line/60"><th scope="row" className="px-1 py-1.5 text-left">{t.id}</th><td className="px-1 py-1.5">{t.miss}</td><td className="px-1 py-1.5">{t.cort}</td><td className="px-1 py-1.5">{t.tries}</td></tr>)}</tbody></table>
    </figure>
  )
}
