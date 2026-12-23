import { useState, type ReactNode } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { detect, firing, jnd, notice, RULES, WEBER } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const mark = 'fill-surface text-[13px] font-bold'
const q = 'text-sm font-semibold text-ink'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Line = ({ d, c, w = 9 }: { d: string; c: string; w?: number }) => <path d={d} fill="none" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" className={c} />

const SENSORS = [
  { id: 'light', e: '💡', name: 'Photoreceptor', where: 'rods and cones in the eye', color: 6 }, { id: 'sound', e: '🔔', name: 'Mechanoreceptor', where: 'hair cells in the ear; touch sensors in the skin', color: 2 },
  { id: 'smell', e: '🌹', name: 'Chemoreceptor', where: 'nose and taste buds', color: 3 }, { id: 'warmth', e: '🔥', name: 'Thermoreceptor', where: 'skin', color: 4 }, { id: 'damage', e: '📌', name: 'Nociceptor', where: 'free nerve endings: pain', color: 7 },
] as const
export function SensorLab() {
  const [s, setS] = useState('light')
  const x = SENSORS.find((i) => i.id === s)!
  return (
    <div className="space-y-3">
      <Chips label="Stimulus" value={s} onChange={setS} options={SENSORS.map((i) => ({ id: i.id, label: i.id, color: i.color }))} />
      <svg viewBox="0 0 520 170" className={SVG} role="img" aria-label={`${s} becomes a nerve signal`}><text x="70" y="98" textAnchor="middle" className="text-[48px]">{x.e}</text><path d="M112 82 H168 m-12 -10 l12 10 l-12 10" fill="none" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" className="stroke-tint-12" /><rect x="180" y="52" width="140" height="60" rx="16" className="fill-tint-5" /><text x="250" y="87" textAnchor="middle" className={mark}>{x.name}</text><path key={s} d="M332 82 h22 l6 -34 l8 48 l6 -14 h18 l6 -34 l8 48 l6 -14 h24 l6 -34 l8 48 l6 -14 h16" fill="none" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" className="learn-in stroke-tint-7" /><text x="410" y="132" textAnchor="middle" className={small}>always the same language</text></svg>
      <p className={note}><strong>{x.name}:</strong> {x.where}. Light, sound or smell: in the nerve it all becomes the same electrical signals. Which nerve it is tells the brain what it was.</p>
    </div>
  )
}

export function SockLab() {
  const [k, setK] = useState('fast')
  return (
    <div className="space-y-3">
      <Chips label="Sensor" value={k} onChange={setK} options={[{ id: 'fast', label: 'adapts fast', color: 3 }, { id: 'slow', label: 'adapts slowly', color: 1 }]} />
      <Chart title="You put on a sock at 2 s and take it off at 10 s" x={[0, 14]} y={[0, 90]} xLabel="time (s)" yLabel="signals per second" series={[{ id: 'f', label: 'firing', points: sample((t) => firing(t, 2, 10, k === 'slow'), 0, 14, 280), tint: k === 'slow' ? 1 : 3 }]} vLines={[{ at: 2, label: 'on', tint: 12 }, { at: 10, label: 'off', tint: 12 }]} />
      <p className={note}>{k === 'fast' ? 'Reports mainly the CHANGE. After a second or so, the sock is “gone”.' : 'Keeps reporting while the pressure lasts. Good for holding a cup.'} <span className="text-muted">Example curve.</span></p>
    </div>
  )
}

export function RouteSteps({ step }: { step: number }) {
  const say = ['a sensor turns it into a signal', 'spinal cord or brainstem', 'the thalamus: the switchboard', 'to its own spot on the cortex', 'smell takes a shortcut'][step]
  const spots = [[190, 60, 'touch'], [330, 96, 'sight'], [204, 146, 'hearing']] as const
  return <Frame say={say} h={280}><path d="M150 140 C120 70 190 22 262 26 C350 30 392 84 366 142 C346 176 300 170 276 178 L270 236 H238 L236 180 C190 186 160 170 150 140 Z" className="fill-tint-3-soft" />{step >= 1 && <circle cx="254" cy="206" r="13" className={`learn-in ${step === 1 ? 'fill-tint-7' : 'fill-tint-12'}`} />}{step >= 1 && step < 4 && <Line d="M60 236 Q160 244 246 212" c="stroke-tint-7" w={5} />}<circle cx="60" cy="236" r="12" className="fill-tint-4" /><text x="62" y="214" textAnchor="middle" className={small}>sensor</text>{step >= 2 && <g className="learn-in"><Line d="M254 194 V124" c="stroke-tint-7" w={5} /><ellipse cx="256" cy="112" rx="22" ry="15" className={step === 2 ? 'fill-tint-7' : 'fill-tint-2'} /><text x="300" y="118" className={small}>thalamus</text></g>}{step >= 3 && step < 4 && spots.map(([x, y, n]) => <g key={n} className="learn-in"><Line d={`M256 112 L${x} ${y}`} c="stroke-tint-7" w={4} /><circle cx={x} cy={y} r="10" className="fill-tint-6" /><text x={x} y={n === 'hearing' ? y + 24 : y - 15} textAnchor="middle" className={small}>{n}</text></g>)}{step === 4 && <g className="learn-in"><Line d="M96 170 Q140 168 186 146" c="stroke-tint-5" w={6} /><circle cx="196" cy="142" r="13" className="fill-tint-5" /><text x="90" y="156" textAnchor="middle" className={label}>smell</text><path d="M236 98 l40 30 M276 98 l-40 30" strokeWidth="5" strokeLinecap="round" className="stroke-tint-7" /></g>}</Frame>
}

export function WhisperLab() {
  const [s, setS] = useState(5)
  const [e, setE] = useState('normal')
  const th = e === 'normal' ? 5 : e === 'waiting' ? 3.5 : 6.5, p = notice(s, th)
  return (
    <div className="space-y-3">
      <div className="space-y-1.5"><p className={q}>You are</p><Chips label="State" value={e} onChange={setE} options={[{ id: 'normal', label: 'as usual', color: 12 }, { id: 'waiting', label: 'waiting for this call', color: 5 }, { id: 'tired', label: 'tired', color: 4 }]} /></div>
      <Chart title="Do you hear the soft ringing?" x={[0, 10]} y={[0, 100]} xLabel="how loud (example units)" yLabel="noticed (%)" series={[{ id: 'p', label: 'noticed', points: sample((x) => notice(x, th), 0, 10), tint: 2 }]} hLines={[{ at: 50, label: '50%', tint: 12 }]} vLines={[{ at: th, label: 'threshold', tint: 7 }]} markers={[{ x: s, y: p, tint: 5, label: `${p.toFixed(0)}%` }]} />
      <Slider label="Loudness" value={s} min={0} max={10} step={0.5} onChange={setS} color={5} />
      <p className={note}>There’s no sharp line, but a slope. So one agreed: the threshold is where you notice it HALF the time. {s < th ? 'You are below it: subliminal.' : ''} And it moves with expectation, motivation and alertness.</p>
    </div>
  )
}

export function WeberLab() {
  const [w, setW] = useState('weight')
  const [m, setM] = useState(1)
  const [d, setD] = useState(4)
  const x = WEBER.find((i) => i.id === w)!, base = x.base * m, add = (base * d) / 100 / (w === 'tone' ? 10 : 1), need = jnd(x.k, base), ok = add >= need
  return (
    <div className="space-y-3">
      <Chips label="Sense" value={w} onChange={(v) => { setW(v); setM(1) }} options={WEBER.map((i, n) => ({ id: i.id, label: i.id, color: [4, 6, 2][n] as 4 }))} />
      <svg viewBox="0 0 520 150" className={SVG} role="img" aria-label={ok ? 'you notice the difference' : 'they seem equal'}><rect x="60" y="34" width="170" height="62" rx="12" className="fill-tint-1" /><rect x="290" y="34" width="170" height="62" rx="12" className={ok ? 'fill-tint-5' : 'fill-tint-1'} /><text x="145" y="70" textAnchor="middle" className={mark}>{base} {x.unit}</text><text x="375" y="70" textAnchor="middle" className={mark}>{+(base + add).toFixed(1)} {x.unit}</text><text x="260" y="130" textAnchor="middle" className={label}>{ok ? 'different!' : 'seems the same'}</text></svg>
      <Slider label="Starting size" value={m} min={1} max={5} step={1} unit="×" onChange={setM} color={1} />
      <Slider label={w === 'tone' ? 'Added (tenths of a percent)' : 'Added (%)'} value={d} min={1} max={12} step={1} onChange={setD} color={5} />
      <p className={note}>You need at least {+need.toFixed(1)} {x.unit}. Start with more, and you need more. The PERCENTAGE stays: {+(x.k * 100).toFixed(1)}%. <span className="text-muted">Round textbook-style values.</span></p>
    </div>
  )
}

export function BabyLab() {
  const [s, setS] = useState(1.5)
  const [c, setC] = useState(0.75)
  const d = detect(s, c)
  const g = (m: number) => sample((x) => Math.exp(-((x - m) ** 2) / 2), -3, 6)
  const Cell = ({ n, v, c: col }: { n: string; v: number; c: string }) => <div className={`rounded-xl p-2 text-center ${col}`}><p className="text-xs font-semibold">{n}</p><p className="text-lg font-bold">{v.toFixed(0)}%</p></div>
  return (
    <div className="space-y-3">
      <Chart title="Is the baby crying?" x={[-3, 6]} y={[0, 1.1]} xLabel="how much it sounds like crying" yLabel="how often" series={[{ id: 'n', label: 'only the wind', points: g(0), tint: 12 }, { id: 's', label: 'wind and baby', points: g(s), tint: 3 }]} vLines={[{ at: c, label: 'you get up', tint: 7 }]} />
      <Slider label="How loud the baby is" value={s} min={0} max={4} step={0.25} onChange={setS} color={3} />
      <Slider label="How sure you want to be" value={c} min={-1.5} max={4} step={0.25} onChange={setC} color={7} />
      <div className="grid grid-cols-2 gap-2 text-ink"><Cell n="Crying, you get up: HIT" v={d.hit} c="bg-tint-5-soft" /><Cell n="Crying, you stay: MISS" v={d.miss} c="bg-tint-7-soft" /><Cell n="Wind, you get up: FALSE ALARM" v={d.falseAlarm} c="bg-tint-4-soft" /><Cell n="Wind, you stay: CORRECT REJECTION" v={d.correct} c="bg-tint-1-soft" /></div>
      <p className={note}>{s < 0.5 ? 'The baby is hardly louder than the wind. No strategy helps now.' : c < 0.5 ? 'LIBERAL: you get up for anything. Few misses, many false alarms.' : c > s - 0.25 ? 'CONSERVATIVE: only when quite sure. Few false alarms, many misses.' : 'In between. Move the line: you always trade one mistake for the other.'}</p>
    </div>
  )
}

export function RuleTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Said “yes, a tone”. Practice data made for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line text-left">{['Block', 'Payment', 'Tone', 'With tone', 'Without tone'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{RULES.map((s) => <tr key={s.id} className="border-b border-line/60">{[s.id, s.rule, s.tone, `${s.hit}%`, `${s.fa}%`].map((v, i) => <td key={i} className="px-1 py-1.5">{v}</td>)}</tr>)}</tbody></table>
    </figure>
  )
}
