import { useState, type ReactNode } from 'react'
import { Chips, Slider } from '@/features/lab/Controls'
import { CROWDS, ERIKSON, feeling, FREUD, HEINZ, KOHLBERG, LEVELS, levelOf, ROOMS, status } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const mark = 'fill-surface text-[13px] font-bold'
const q = 'text-sm font-semibold text-ink'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Person = ({ x, y, c, s = 1, o = 1 }: { x: number; y: number; c: string; s?: number; o?: number }) => <g className="learn-move" style={{ transform: `translate(${x}px, ${y}px) scale(${s})` }} opacity={o}><circle cy="-34" r="15" className={c} /><path d="M-22 22 Q-22 -14 0 -14 Q22 -14 22 22 Z" className={c} /></g>
const TINT = ['fill-tint-3', 'fill-tint-4', 'fill-tint-7', 'fill-tint-12', 'fill-tint-5']
const Face = ({ x, y, r, mood, c }: { x: number; y: number; r: number; mood: number; c: string }) => <g><circle cx={x} cy={y} r={r} className={c} /><circle cx={x - r * 0.35} cy={y - r * 0.2} r={r * 0.1} className="fill-surface" /><circle cx={x + r * 0.35} cy={y - r * 0.2} r={r * 0.1} className="fill-surface" /><path d={`M${x - r * 0.42} ${y + r * 0.32} Q${x} ${y + r * (0.32 + mood * 0.42)} ${x + r * 0.42} ${y + r * 0.32}`} fill="none" strokeWidth={r * 0.13} strokeLinecap="round" className="learn-move stroke-surface" /></g>

export function FreudSteps({ step }: { step: number }) {
  const s = FREUD[step]
  return <Frame say={`${s.name}: ${s.where}`} h={230}>{FREUD.map((f, i) => <g key={f.name}><path d={`M${30 + i * 94} ${152 - i * 17} h94 V182 h-94 Z`} className={TINT[i]} opacity={i <= step ? 1 : 0.25} /><text x={77 + i * 94} y={172 - i * 17} textAnchor="middle" className={mark}>{f.name}</text></g>)}<Person x={77 + step * 94} y={138 - step * 19.5} c="fill-tint-1" s={0.62 + step * 0.11} /><text x={step > 2 ? 40 : 480} y="36" textAnchor={step > 2 ? 'start' : 'end'} className={small}>age {s.age}</text></Frame>
}

export function EriksonLab() {
  const [n, setN] = useState(5)
  const e = ERIKSON[n - 1]
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-8 gap-1.5">{ERIKSON.map((x, i) => <button key={x.age} type="button" aria-label={`Door ${i + 1}: ${x.good}`} aria-pressed={i === n - 1} onClick={() => setN(i + 1)} className={`flex min-h-16 items-center justify-center rounded-t-2xl border-2 text-xl ${i === n - 1 ? 'border-tint-2 bg-tint-2-soft' : 'border-line bg-surface-2'}`}>{x.icon}</button>)}</div>
      <div className="rounded-3xl bg-tint-2-soft p-5 text-ink"><p className="text-xs font-semibold text-muted">Door {n}, age {e.age}</p><p className="mt-1 text-lg">{e.scene}</p><div className="mt-3 grid grid-cols-2 gap-2 text-sm font-semibold"><span className="rounded-2xl bg-tint-5-soft p-3">😊 {e.good}</span><span className="rounded-2xl bg-tint-7-soft p-3">😟 {e.bad}</span></div></div>
      <p className={note}>Goes well: you take along <b>{e.virtue}</b>.</p>
    </div>
  )
}

export function MarciaLab() {
  const [ex, setEx] = useState('no')
  const [co, setCo] = useState('no')
  const s = status(ex === 'yes', co === 'yes')
  const cells = [['diffusion', 0, 1], ['moratorium', 1, 1], ['foreclosure', 0, 0], ['achievement', 1, 0]] as const
  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2"><div><p className={q}>Have you tried things out?</p><Chips label="Explored" value={ex} onChange={setEx} options={[{ id: 'no', label: 'No', color: 12 }, { id: 'yes', label: 'Yes', color: 1 }]} /></div><div><p className={q}>Have you settled on something?</p><Chips label="Committed" value={co} onChange={setCo} options={[{ id: 'no', label: 'No', color: 12 }, { id: 'yes', label: 'Yes', color: 5 }]} /></div></div>
      <svg viewBox="0 0 520 200" className={SVG} role="img" aria-label={s}>{cells.map(([k, x, y]) => <g key={k}><rect x={30 + x * 234} y={16 + y * 88} width="226" height="80" rx="18" className={`learn-move ${k === s ? 'fill-tint-6' : 'fill-tint-12-soft'}`} /><text x={143 + x * 234} y={62 + y * 88} textAnchor="middle" className={k === s ? mark : small}>{k}</text></g>)}</svg>
      <p className={note}><b>{s[0].toUpperCase() + s.slice(1)}.</b> {ROOMS[s]}</p>
    </div>
  )
}

export function ZoneSteps({ step }: { step: number }) {
  const say = ['green: I can do it alone', 'yellow: with a bit of help I can', 'help is taken away piece by piece', 'yesterday’s yellow is green today'][step]
  const r = step === 3 ? 72 : 40
  return <Frame say={say} h={270}><circle cx="190" cy="124" r="116" className="fill-tint-7" opacity=".3" /><circle cx="190" cy="124" r={step === 0 ? 40 : step === 3 ? 96 : 72} className="learn-move fill-tint-6" opacity=".75" /><circle cx="190" cy="124" r={r} className="learn-move fill-tint-5" /><Person x={190} y={132} c="fill-surface" s={0.72} /><text x="190" y="27" textAnchor="middle" className={small}>too hard</text>{step >= 1 && <g className="learn-in"><Person x={400} y={140} c="fill-tint-1" s={1.6} />{step < 3 && <path d="M362 120 L286 124" strokeWidth={step === 1 ? 14 : 5} strokeLinecap="round" strokeDasharray={step === 1 ? undefined : '10 12'} className="stroke-tint-1" />}<text x="400" y="196" textAnchor="middle" className={small}>someone who knows more</text></g>}</Frame>
}

export function HeinzLab() {
  const [n, setN] = useState(1)
  const [act, setAct] = useState('steal')
  const k = KOHLBERG[n - 1], l = levelOf(n)
  return (
    <div className="space-y-3">
      <Chips label="What should Heinz do?" value={act} onChange={setAct} options={[{ id: 'steal', label: 'He should steal it', color: 4 }, { id: 'not', label: 'He should not', color: 1 }]} />
      <svg viewBox="0 0 520 180" className={SVG} role="img" aria-label={`stage ${n}, ${LEVELS[l]}`}>{KOHLBERG.map((_, i) => <g key={i}><rect x={24 + i * 79} y={146 - i * 18} width="77" height={18 + i * 18} rx="6" className={['fill-tint-7', 'fill-tint-6', 'fill-tint-5'][levelOf(i + 1)]} opacity={i === n - 1 ? 1 : 0.35} /><text x={62 + i * 79} y={160 - i * 18} textAnchor="middle" className={mark}>{i + 1}</text></g>)}<Person x={62 + (n - 1) * 79} y={124 - (n - 1) * 18} c="fill-tint-1" s={0.8} /><text x="24" y="28" className={label}>{LEVELS[l]}</text></svg>
      <Slider label="Stage of the reason" value={n} min={1} max={6} step={1} onChange={setN} color={5} />
      <p className={note}><b>Stage {n}, {k.name}:</b> “{act === 'steal' ? k.steal : k.not}”</p>
    </div>
  )
}

export function CooleySteps({ step }: { step: number }) {
  const say = ['1. how do I look to them?', '2. what do they think of it?', '3. so that’s what I’m like', 'and what did they really think?'][step]
  return <Frame say={say} h={270}><Person x={110} y={170} c="fill-tint-1" s={1.7} /><Person x={410} y={170} c="fill-tint-12" s={1.7} />{step < 3 && <g className="learn-in"><rect x="190" y="36" width="130" height="150" rx="65" className="fill-tint-6-soft stroke-tint-6" strokeWidth="6" /><Face x={255} y={106} r={36} mood={step === 0 ? 0 : -1} c="fill-tint-1" />{step === 1 && <text x="255" y="172" textAnchor="middle" className={small}>“boring”</text>}{step === 2 && <text x="255" y="172" textAnchor="middle" className={small}>“I’m boring”</text>}</g>}{step === 3 && <g className="learn-in"><rect x="290" y="28" width="190" height="60" rx="22" className="fill-tint-5" /><text x="385" y="64" textAnchor="middle" className={mark}>“I hope the bus comes”</text></g>}</Frame>
}

export function MirrorLab() {
  const [real, setReal] = useState(4)
  const [im, setIm] = useState(-3)
  const me = feeling(real, im)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 190" className={SVG} role="img" aria-label={`I feel ${me}`}>{([[90, real, 'fill-tint-12', 'they really think'], [260, im, 'fill-tint-6', 'I imagine'], [430, me, 'fill-tint-1', 'how I see myself']] as const).map(([x, m, c, t]) => <g key={x}><Face x={x} y={84} r={52} mood={m / 5} c={c} /><text x={x} y="168" textAnchor="middle" className={small}>{t}</text></g>)}<path d="M322 84 h44 m-14 -12 l14 12 l-14 12" fill="none" strokeWidth="6" strokeLinecap="round" className="stroke-tint-1" /></svg>
      <Slider label="What they really think (−5 bad, 5 good)" value={real} min={-5} max={5} step={1} onChange={setReal} color={12} />
      <Slider label="What I imagine they think" value={im} min={-5} max={5} step={1} onChange={setIm} color={6} />
      <p className={note}>{Math.abs(real - im) > 1 ? 'My guess is off, but it shapes me all the same.' : 'Here my guess is about right.'} Only the middle mirror moves my picture of myself. <span className="text-muted">A picture of Cooley’s idea.</span></p>
    </div>
  )
}

export function MeadSteps({ step }: { step: number }) {
  const say = ['copying, without knowing why', 'playing one role at a time', 'keeping the whole team in mind', 'me: society’s voice. I: my answer'][step]
  return <Frame say={say} h={250}>{step === 0 && <><Person x={190} y={140} c="fill-tint-12" s={1.8} /><Person x={330} y={156} c="fill-tint-1" s={1} /><path d="M226 104 l28 -22 M352 138 l18 -14" strokeWidth="9" strokeLinecap="round" className="stroke-tint-4" /></>}{step === 1 && <><Person x={260} y={150} c="fill-tint-1" s={1.5} /><rect x="232" y="52" width="56" height="26" rx="8" className="fill-surface stroke-tint-7" strokeWidth="4" /><path d="M260 57 v16 m-8 -8 h16" strokeWidth="5" className="stroke-tint-7" /><text x="390" y="110" textAnchor="middle" className={small}>today: doctor</text></>}{step === 2 && <>{[[260, 80], [120, 110], [400, 110], [180, 180], [340, 180]].map(([x, y], i) => <g key={i}>{i > 0 && <path d={`M260 80 L${x} ${y}`} strokeWidth="3" strokeDasharray="6 7" className="stroke-tint-6" />}<Person x={x} y={y} c={i ? 'fill-tint-12' : 'fill-tint-1'} s={0.95} /></g>)}<circle cx="260" cy="150" r="13" className="fill-tint-4" /></>}{step === 3 && <><path d="M260 44 a72 72 0 0 0 0 144 Z" className="fill-tint-12" /><path d="M260 44 a72 72 0 0 1 0 144 Z" className="fill-tint-3" /><text x="226" y="122" textAnchor="middle" className={mark}>me</text><text x="294" y="122" textAnchor="middle" className={mark}>I</text><text x="90" y="112" textAnchor="middle" className={small}>“One</text><text x="90" y="130" textAnchor="middle" className={small}>doesn’t do that.”</text><text x="430" y="122" textAnchor="middle" className={small}>“I will anyway.”</text></>}</Frame>
}

export function CompareLab() {
  const [id, setId] = useState<string>(CROWDS[0].id)
  const c = CROWDS.find((x) => x.id === id)!
  const i = CROWDS.indexOf(c), them = [70, 150, 60][i]
  return (
    <div className="space-y-3">
      <Chips label="I compare myself with" value={id} onChange={setId} options={CROWDS.map((x, k) => ({ id: x.id, label: x.id, color: [4, 5, 2][k] }))} />
      <svg viewBox="0 0 520 220" className={SVG} role="img" aria-label={c.feel}>{[330, 390, 450].map((x) => <g key={x}><rect x={x - 24} y={them + 24} width="48" height={196 - them} className="learn-move fill-tint-12" opacity=".35" /><Person x={x} y={them} c={['fill-tint-4', 'fill-tint-5', 'fill-tint-2'][i]} s={0.95} /></g>)}<rect x="96" y="134" width="48" height="86" className="fill-tint-12" opacity=".35" /><Person x={120} y={110} c="fill-tint-1" s={0.95} /><text x="120" y="50" textAnchor="middle" className={label}>me</text></svg>
      <p className={note}><b>{c.feel}</b> {c.effect}</p>
    </div>
  )
}

export function HeinzTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. What should Heinz do, and why? Practice data made for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line text-left">{['', 'Act', 'Reason'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{HEINZ.map((s) => <tr key={s.id} className="border-b border-line/60">{[s.id, s.does, s.why].map((v, i) => <td key={i} className="px-1 py-1.5">{v}</td>)}</tr>)}</tbody></table>
    </figure>
  )
}
