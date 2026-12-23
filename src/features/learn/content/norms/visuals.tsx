import { useState, type ReactNode } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Chips } from '@/features/lab/Controls'
import { BREAKS, fad, FOLLOW, RUNGS, SANCTIONS, trend, type Rung } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const mark = 'fill-surface text-[13px] font-bold'
const q = 'text-sm font-semibold text-ink'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Person = ({ x, y, c, s = 1, o = 1 }: { x: number; y: number; c: string; s?: number; o?: number }) => <g className="learn-move" style={{ transform: `translate(${x}px, ${y}px) scale(${s})` }} opacity={o}><circle cy="-34" r="15" className={c} /><path d="M-22 22 Q-22 -14 0 -14 Q22 -14 22 22 Z" className={c} /></g>

const BG: Record<Rung, string> = { Folkway: 'bg-tint-5', More: 'bg-tint-6', Law: 'bg-tint-4', Taboo: 'bg-tint-7' }

export function LadderLab() {
  const [i, setI] = useState(0)
  const [pick, setPick] = useState<Rung | ''>('')
  const c = BREAKS[i]
  return (
    <div className="space-y-3">
      <div className="rounded-3xl bg-tint-1-soft p-5"><p className="text-xs font-semibold text-muted">Broken rule {i + 1} of {BREAKS.length}</p><p className="mt-1 text-lg text-ink">{c.say}</p></div>
      <div className="flex flex-col-reverse gap-2">{RUNGS.map((r, k) => <button key={r.id} type="button" aria-pressed={pick === r.id} onClick={() => setPick(r.id)} style={{ width: `${70 + k * 10}%` }} className={`rounded-2xl px-4 py-2.5 text-left text-white dark:text-bg ${BG[r.id]} ${pick && r.id !== c.rung ? 'opacity-40' : ''}`}><span className="font-bold">{r.id}</span> <span className="text-sm">{r.reaction}</span></button>)}</div>
      {pick && <p className={`learn-in ${note}`}><strong>{c.rung}.</strong> {c.why}</p>}
      <button type="button" onClick={() => { setI((i + 1) % BREAKS.length); setPick('') }} className="rounded-full bg-tint-3 px-5 py-2 font-semibold text-white dark:text-bg">Next one</button>
    </div>
  )
}

export function SanctionLab() {
  const [f, setF] = useState('no')
  const [p, setP] = useState('yes')
  const s = SANCTIONS.find((x) => x.formal === (f === 'yes') && x.positive === (p === 'yes'))!
  return (
    <div className="space-y-3">
      <div className="space-y-1.5"><p className={q}>Who reacts?</p><Chips label="Who reacts?" value={f} onChange={setF} options={[{ id: 'yes', label: 'An institution (formal)', color: 2 }, { id: 'no', label: 'People around you (informal)', color: 1 }]} /></div>
      <div className="space-y-1.5"><p className={q}>What do they do?</p><Chips label="What do they do?" value={p} onChange={setP} options={[{ id: 'yes', label: 'Reward (positive)', color: 5 }, { id: 'no', label: 'Punish (negative)', color: 7 }]} /></div>
      <div className="grid grid-cols-2 gap-2">{SANCTIONS.map((x) => <div key={x.id} className={`learn-move rounded-2xl border-2 p-3 text-sm text-ink ${x.id === s.id ? (x.positive ? 'border-tint-5 bg-tint-5-soft' : 'border-tint-7 bg-tint-7-soft') : 'border-line bg-surface opacity-50'}`}><p className="font-semibold">{x.positive ? 'positive' : 'negative'}, {x.formal ? 'formal' : 'informal'}</p><p>{x.example}</p></div>)}</div>
    </div>
  )
}

export function AnomieSteps({ step }: { step: number }) {
  const say = ['the village: everyone knows the rules', 'factories: thousands move to the city', 'old rules no longer fit, new ones are missing', 'anomie: no hold, no direction'][step]
  const ok = step < 2, dx = [-16, 10, -4, 18, 6], dy = [0, -12, 6, -8, 4], top = [50, 22, 60, 14, 44]
  return (
    <Frame say={say} h={250}>
      {step === 0
        ? <g className="learn-in">{[110, 260, 410].map((x) => <g key={x}><rect x={x - 34} y="60" width="68" height="50" className="fill-tint-6" /><path d={`M${x - 42} 62 L${x} 26 L${x + 42} 62 Z`} className="fill-tint-7" /></g>)}</g>
        : <g>{top.map((y, i) => <g key={i}><rect x={65 + i * 82} y={y} width="62" height={116 - y} className="fill-tint-12" /><path d={`M${79 + i * 82} ${y + 14} h12 M${101 + i * 82} ${y + 14} h12`} strokeWidth="9" className="stroke-surface" /></g>)}</g>}
      {dx.map((d, i) => { const x = 100 + i * 80 + (ok ? 0 : d), y = 186 + (ok ? 0 : dy[i]); return <g key={i}>{i < 4 && ok && <path d={`M${120 + i * 80} 190 h40`} strokeWidth="5" strokeDasharray={step === 1 ? '6 8' : undefined} className="stroke-tint-5" />}<Person x={x} y={y} c={ok ? ['fill-tint-1', 'fill-tint-2', 'fill-tint-3', 'fill-tint-4', 'fill-tint-5'][i] : 'fill-tint-12'} s={0.95} />{step === 3 && <text x={x + 24} y={y - 32} textAnchor="middle" className="learn-in fill-tint-7 text-[20px] font-bold">?</text>}</g> })}
    </Frame>
  )
}

const LENS = {
  who: { name: 'Differential association', text: 'Sam’s closest friends all shoplift. They show how it’s done and why it’s “not so bad”. Deviance is learned, like a language, from the people you’re close to.', c: 'bg-tint-1-soft' },
  label: { name: 'Labeling theory', text: 'Sam is caught once. From then on everyone says “the thief”, and no one hires Sam. At some point Sam thinks “then that’s what I am”, and goes on. The reaction makes the deviant.', c: 'bg-tint-3-soft' },
  strain: { name: 'Strain theory', text: 'Sam wants what everyone wants: good shoes, respect. But there’s no money and no job. The goal is accepted, the honest way is closed, so Sam takes another.', c: 'bg-tint-4-soft' },
}
export function LensLab() {
  const [l, setL] = useState('who')
  const L = LENS[l as keyof typeof LENS]
  return (
    <div className="space-y-3">
      <p className="rounded-3xl bg-surface-2 p-4 text-ink">👟 Sam, 16, has stolen sneakers. <strong>Why?</strong></p>
      <Chips label="Which question?" value={l} onChange={setL} options={[{ id: 'who', label: 'Who taught it?', color: 1 }, { id: 'label', label: 'Who named it?', color: 3 }, { id: 'strain', label: 'What was blocked?', color: 4 }]} />
      <div key={l} className={`learn-in rounded-3xl p-5 text-ink ${L.c}`}><p className="text-lg font-bold">{L.name}</p><p className="mt-1">{L.text}</p></div>
    </div>
  )
}

export function LabelSteps({ step }: { step: number }) {
  const say = ['primary deviance: a first small slip', 'the reaction: a label is stuck on', 'stigma: doors close', 'secondary deviance: living up to the label'][step]
  return (
    <Frame say={say} h={250}>
      <Person x={150} y={150} c={step === 3 ? 'fill-tint-12' : 'fill-tint-1'} s={1.8} />
      {step >= 1 && <g className="learn-in"><rect x="112" y="142" width="76" height="28" rx="6" className="fill-tint-7" /><text x="150" y="161" textAnchor="middle" className={mark}>THIEF</text></g>}
      {step < 2 && [300, 380, 460].map((x) => <g key={x}><Person x={x} y={150} c="fill-tint-4" s={1.1} />{step === 1 && <path d={`M${x - 24} 140 l-22 -14`} strokeWidth="9" strokeLinecap="round" className="learn-in stroke-tint-4" />}</g>)}
      {step === 2 && <g className="learn-in">{['job', 'friends', 'school'].map((t, i) => { const x = 262 + i * 84; return <g key={t}><rect x={x} y="70" width="70" height="120" rx="4" className="fill-tint-4" /><circle cx={x + 58} cy="134" r="5" className="fill-surface" /><text x={x + 35} y="100" textAnchor="middle" className={mark}>{t}</text></g> })}</g>}
      {step === 3 && <g className="learn-in"><text x="365" y="112" textAnchor="middle" className={label}>“Then that’s what I am.”</text><text x="365" y="138" textAnchor="middle" className={small}>the label is now part of the self</text></g>}
    </Frame>
  )
}

export function FadChart() {
  return <Chart title="Schematic, not measured" x={[0, 26]} y={[0, 100]} xLabel="weeks" yLabel="how many join in" series={[{ id: 'f', label: 'fad', points: sample(fad, 0, 26), tint: 3 }, { id: 't', label: 'something that stays', points: sample(trend, 0, 26), tint: 1 }]} />
}

export function FollowTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Two years after the same first offense. Practice data made for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line text-left">{['Reaction', 'New offense', 'Has a job'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{FOLLOW.map((s) => <tr key={s.id} className="border-b border-line/60"><td className="px-1 py-1.5">{s.id}</td><td className="px-1 py-1.5">{s.again}%</td><td className="px-1 py-1.5">{s.job}%</td></tr>)}</tbody></table>
    </figure>
  )
}
