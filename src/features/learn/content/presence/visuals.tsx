import { useState, type ReactNode } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { ASCH_ALLY, ASCH_GROUP, CASES, DARLEY_LATANE, LINES, LOAFING, MILGRAM, performance, SMOKE, TARGET_LINE, type Kind } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const q = 'text-sm font-semibold text-ink'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Person = ({ x, y, c, s = 1, o = 1 }: { x: number; y: number; c: string; s?: number; o?: number }) => <g className="learn-move" style={{ transform: `translate(${x}px, ${y}px) scale(${s})` }} opacity={o}><circle cy="-34" r="15" className={c} /><path d="M-22 22 Q-22 -14 0 -14 Q22 -14 22 22 Z" className={c} /></g>

export function StageLab() {
  const [p, setP] = useState('yes')
  const [w, setW] = useState(3)
  const v = performance(p === 'yes', w)
  return (
    <div className="space-y-3">
      <div className="space-y-1.5"><p className={q}>How well do you know the piece?</p><Chips label="How well do you know the piece?" value={p} onChange={setP} options={[{ id: 'yes', label: 'In my sleep', color: 5 }, { id: 'no', label: 'Since yesterday', color: 7 }]} /></div>
      <svg viewBox="0 0 520 230" className={SVG} role="img" aria-label={`performance about ${Math.round(v)} of 100`}><rect x="150" y="100" width="220" height="16" rx="6" className="fill-tint-4" /><Person x={260} y={78} c={p === 'yes' ? 'fill-tint-5' : 'fill-tint-7'} s={0.95} />{Array.from({ length: w }, (_, i) => <Person key={i} x={260 + (i - (w - 1) / 2) * 46} y={170} c="fill-tint-12" s={0.8} o={0.75} />)}<rect x="60" y="204" width="400" height="14" rx="7" className="fill-surface" /><rect x="60" y="204" width={v * 4} height="14" rx="7" className={`learn-move ${p === 'yes' ? 'fill-tint-5' : 'fill-tint-7'}`} /><text x="478" y="216" className={small}>{Math.round(v)}</text></svg>
      <Slider label="People watching" value={w} min={0} max={8} step={1} onChange={setW} color={2} />
      <p className={note}>{p === 'yes' ? 'Well practiced: the right move is your strongest reaction, and excitement makes it even stronger.' : 'New: your strongest reaction is still often the wrong one, and exactly that gets stronger.'} <span className="text-muted">A simple model, not measured data.</span></p>
    </div>
  )
}

export function CrowdSteps({ step }: { step: number }) {
  const say = ['alone: I am me, and everyone sees me', 'in the crowd: loud, exciting', 'masks: nobody knows who I am', 'the group acts, “I” has gone quiet'][step]
  const C = ['fill-tint-1', 'fill-tint-2', 'fill-tint-3', 'fill-tint-5', 'fill-tint-6', 'fill-tint-7', 'fill-tint-1', 'fill-tint-2', 'fill-tint-3']
  return <Frame say={say} h={250}>{step === 0 ? <Person x={260} y={130} c="fill-tint-4" s={1.8} /> : <g key={step} className="learn-in">{C.map((c, i) => { const x = 90 + (i % 5) * 85 + (i > 4 ? 42 : 0), y = i > 4 ? 170 : 90; return <g key={i}><Person x={x} y={y} c={step === 1 ? (i === 2 ? 'fill-tint-4' : c) : 'fill-tint-12'} s={1.1} />{step >= 2 && <path d={`M${x - 13} ${y - 40} h26`} strokeWidth="9" strokeLinecap="round" className="stroke-surface" />}{step === 3 && <path d={`M${x + 20} ${y - 10} l18 -26`} strokeWidth="8" strokeLinecap="round" className="stroke-tint-12" />}</g> })}</g>}</Frame>
}

export function HelpLab() {
  const [n, setN] = useState('2')
  const listeners = Number(n) - 1
  const pct = DARLEY_LATANE.find(([k]) => k === Number(n))![1]
  return (
    <div className="space-y-3">
      <div className="space-y-1.5"><p className={q}>How many people believe they are listening?</p><Chips label="Listeners" value={n} onChange={setN} options={DARLEY_LATANE.map(([k]) => ({ id: String(k), label: k === 2 ? 'only me' : `me and ${k - 2} more`, color: 1 }))} /></div>
      <svg viewBox="0 0 520 200" className={SVG} role="img" aria-label={`${pct} percent helped`}>{Array.from({ length: listeners }, (_, i) => <Person key={i} x={260 + (i - (listeners - 1) / 2) * 74} y={86} c={i === 0 ? 'fill-tint-4' : 'fill-tint-12'} s={1.1} />)}<rect x="60" y="136" width="400" height="22" rx="11" className="fill-surface" /><rect x="60" y="136" width={pct * 4} height="22" rx="11" className="learn-move fill-tint-5" /><text x="260" y="184" textAnchor="middle" className={label}>{pct}% helped during the seizure</text></svg>
      <p className={note}>Darley and Latané, 1968: students heard over an intercom how someone seemed to have a seizure (it was acted). The more others they believed were listening, the fewer helped in time.</p>
    </div>
  )
}

export function LadderSteps({ step }: { step: number }) {
  const say = ['1. notice it', '2. see it as an emergency', '3. feel responsible', '4. know what to do', '5. do it'][step]
  const stop = ['on the phone, saw nothing', '“the others look calm”', '“someone else will”', '“I’ve never learned it”', '“what if I look silly?”'][step]
  return <Frame say={say} h={260}>{[0, 1, 2, 3, 4].map((i) => <rect key={i} x={70 + i * 78} y={200 - i * 26} width="78" height={20 + i * 26} className={`learn-move ${i <= step ? 'fill-tint-5' : 'fill-tint-12'}`} opacity={i <= step ? 1 : 0.4} />)}<Person x={109 + step * 78} y={178 - step * 26} c="fill-tint-4" s={0.95} /><text x={20} y="36" className={small}>it can fail here:</text><text x={20} y="58" className={label}>{stop}</text></Frame>
}

export function LoafLab() {
  const [n, setN] = useState('1')
  const pct = LOAFING.find(([k]) => k === Number(n))![1]
  return (
    <div className="space-y-3">
      <div className="space-y-1.5"><p className={q}>How many shout together?</p><Chips label="Group size" value={n} onChange={setN} options={LOAFING.map(([k]) => ({ id: String(k), label: k === 1 ? 'alone' : String(k), color: 4 }))} /></div>
      <svg viewBox="0 0 520 190" className={SVG} role="img" aria-label={`${pct} percent per person`}>{Array.from({ length: Number(n) }, (_, i) => { const x = 260 + (i - (Number(n) - 1) / 2) * 78; return <g key={i}><Person x={x} y={150 - 24} c="fill-tint-4" s={1.05} /><path d={`M${x} 72 v${-pct * 0.55}`} strokeWidth="16" strokeLinecap="round" className="learn-move stroke-tint-6" /></g> })}<text x="260" y="178" textAnchor="middle" className={label}>each at about {pct}% of what they do alone</text></svg>
      <p className={note}>Latané and colleagues, 1979. Part of the drop is poor timing, but people also shouted less when they only BELIEVED others were shouting along.</p>
    </div>
  )
}

export function CardLab() {
  const [i, setI] = useState(0)
  const [pick, setPick] = useState<Kind | ''>('')
  const c = CASES[i]
  return (
    <div className="space-y-3">
      <div className="rounded-3xl bg-tint-3-soft p-5"><p className="text-xs font-semibold text-muted">Card {i + 1} of {CASES.length}</p><p className="mt-1 text-lg text-ink">{c.say}</p></div>
      <div className="grid gap-2 sm:grid-cols-3">{(['Conformity', 'Compliance', 'Obedience'] as const).map((k) => <button key={k} type="button" aria-pressed={pick === k} onClick={() => setPick(k)} className={`rounded-2xl border-2 px-3 py-3 font-semibold text-ink ${pick && k === c.kind ? 'border-tint-5 bg-tint-5-soft' : pick === k ? 'border-tint-7 bg-tint-7-soft' : 'border-line bg-surface'}`}>{k}</button>)}</div>
      {pick && <p className={`learn-in ${note}`}><strong>{c.kind}.</strong> {c.why}</p>}
      <button type="button" onClick={() => { setI((i + 1) % CASES.length); setPick('') }} className="rounded-full bg-tint-3 px-5 py-2 font-semibold text-white dark:text-bg">Next card</button>
    </div>
  )
}

export function LinesLab() {
  const [k, setK] = useState('3')
  const [ally, setAlly] = useState('no')
  const n = Number(k)
  const pct = ally === 'yes' ? ASCH_ALLY : ASCH_GROUP.find(([g]) => g === n)![1]
  return (
    <div className="space-y-3">
      <div className="flex justify-center gap-6 rounded-3xl bg-surface-2 p-4"><svg viewBox="0 0 80 110" className="h-28"><rect width="80" height="110" rx="8" className="fill-surface" /><path d={`M40 88 v${-TARGET_LINE}`} strokeWidth="7" className="stroke-ink" /></svg><svg viewBox="0 0 150 110" className="h-28"><rect width="150" height="110" rx="8" className="fill-surface" />{[28, 75, 122].map((x, i) => <g key={x}><path d={`M${x} 88 v${-LINES[i]}`} strokeWidth="7" className="stroke-ink" /><text x={x} y="105" textAnchor="middle" className={small}>{'ABC'[i]}</text></g>)}</svg></div>
      <div className="space-y-1.5"><p className={q}>How many actors say “C”, though B is right?</p><Chips label="Actors" value={k} onChange={setK} options={ASCH_GROUP.map(([g]) => ({ id: String(g), label: String(g), color: 3 }))} /></div>
      <div className="space-y-1.5"><p className={q}>Does one of them say the right answer?</p><Chips label="Ally" value={ally} onChange={setAlly} options={[{ id: 'no', label: 'No, all agree', color: 7 }, { id: 'yes', label: 'Yes, one ally', color: 5 }]} /></div>
      <svg viewBox="0 0 520 80" className={SVG} role="img" aria-label={`${pct} percent wrong answers`}><rect x="40" y="18" width="440" height="22" rx="11" className="fill-surface" /><rect x="40" y="18" width={pct * 4.4} height="22" rx="11" className="learn-move fill-tint-7" /><text x="260" y="66" textAnchor="middle" className={label}>about {Math.round(pct)}% of the ANSWERS are wrong</text></svg>
      <p className={note}>{ally === 'yes' ? 'A single person who dares to say it takes most of the pressure away (measured with a larger group).' : n >= 3 ? 'From three or four on, it hardly rises any more.' : 'With one or two, most people trust their own eyes.'} Asch, 1955. Alone, almost nobody gets it wrong.</p>
    </div>
  )
}

export function ShockLab() {
  const [id, setId] = useState(MILGRAM[0].id)
  const m = MILGRAM.find((x) => x.id === id)!
  return (
    <div className="space-y-3">
      <Chips label="Version" value={id} onChange={setId} options={MILGRAM.map((x) => ({ id: x.id, label: x.label, color: 7 }))} />
      <svg viewBox="0 0 520 170" className={SVG} role="img" aria-label={`${m.pct} percent went to the end`}>{Array.from({ length: 40 }, (_, i) => <circle key={i} cx={80 + (i % 20) * 19} cy={44 + Math.floor(i / 20) * 34} r="8.5" className={`learn-move ${i < Math.round(m.pct * 0.4) ? 'fill-tint-7' : 'fill-tint-12'}`} opacity={i < Math.round(m.pct * 0.4) ? 1 : 0.4} />)}<text x="260" y="130" textAnchor="middle" className={label}>{m.pct}% went to the last switch (450 volts)</text><text x="260" y="152" textAnchor="middle" className={small}>red: shares of 40 people</text></svg>
      <p className={note}>Nobody really got shocks, but the participants believed it. The closer the victim and the weaker the authority, the fewer obey. When others refuse, it falls the most.</p>
    </div>
  )
}

export function FacilChart() {
  return <Chart title="Watched or not (simple model)" x={[0, 8]} y={[0, 100]} xLabel="watchers" yLabel="performance" series={[{ id: 'e', label: 'practiced task', points: sample((n) => performance(true, n), 0, 8), tint: 5 }, { id: 'h', label: 'new task', points: sample((n) => performance(false, n), 0, 8), tint: 7 }]} />
}

export function SmokeTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Practice data made for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line text-left">{['People in the room', 'Participants who reported within 4 min', 'Average time'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{SMOKE.map((s) => <tr key={s.n} className="border-b border-line/60"><td className="px-1 py-1.5">{s.n}</td><td className="px-1 py-1.5">{s.pct}%</td><td className="px-1 py-1.5">{s.sec} s</td></tr>)}</tbody></table>
    </figure>
  )
}
