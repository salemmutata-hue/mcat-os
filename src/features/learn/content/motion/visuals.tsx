import { useState, type ReactNode } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Slider } from '@/features/lab/Controls'
import { add, brake, flight, g, parts, place, PLANET, rad } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const Frame = ({ say, h = 270, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
/** Arrow from (x1,y1) to (x2,y2) with its own head. */
const Arrow = ({ x1, y1, x2, y2, c, w = 5, dash }: { x1: number; y1: number; x2: number; y2: number; c: string; w?: number; dash?: boolean }) => {
  const L = Math.hypot(x2 - x1, y2 - y1)
  if (L < 3) return null
  const a = (Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI
  const k = Math.min(11, L)
  return <g className={c}><path d={`M${x1} ${y1} L${x2} ${y2}`} strokeWidth={w} strokeLinecap="round" strokeDasharray={dash ? '3 9' : undefined} /><path transform={`translate(${x2} ${y2}) rotate(${a})`} d={`M${-k} ${-k * 0.7} L0 0 L${-k} ${k * 0.7}`} fill="none" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" /></g>
}

// ---------- Lesson 1 ----------

export function WalkSteps({ step }: { step: number }) {
  const say = ['300 m north', '400 m east', 'walked: 700 m', 'as the crow flies: 500 m'][step]
  const H = [90, 214]
  return (
    <Frame say={say} h={280}>
      <g className="stroke-line" strokeWidth="2">{[90, 142, 194, 246, 298, 350, 402].map((x) => <path key={x} d={`M${x - 26} 30 V236`} />)}{[58, 110, 162, 214].map((y) => <path key={y} d={`M50 ${y} H450`} />)}</g>
      <path d={`M${H[0] - 14} ${H[1] + 12} v-16 l14 -12 l14 12 v16 Z`} className="fill-tint-7" /><text x="112" y="236" className={small}>home</text>
      <Arrow x1={H[0]} y1={196} x2={H[0]} y2={64} c="stroke-tint-1" />{step > 0 && <Arrow x1={H[0] + 6} y1={58} x2={292} y2={58} c="stroke-tint-1" />}
      <text x="60" y="140" textAnchor="middle" className={label}>300</text>{step > 0 && <text x="190" y="46" textAnchor="middle" className={label}>400</text>}
      {step === 3 && <><Arrow x1={H[0] + 10} y1={200} x2={294} y2={66} c="learn-in stroke-tint-7" /><text x="214" y="156" className={label}>500</text></>}
      {step >= 2 && <g className="learn-in"><text x="330" y="140" className={small}>in 100 s</text><text x="330" y="166" className={label}>speed 7 m/s</text>{step === 3 && <text x="330" y="190" className="fill-tint-7 text-[15px] font-semibold">velocity 5 m/s</text>}</g>}
    </Frame>
  )
}

export function VectorLab() {
  const [s, setS] = useState(8)
  const [a, setA] = useState(0)
  const [s2, setS2] = useState(6)
  const [b, setB] = useState(90)
  const [R, A] = add([s, a], [s2, b])
  const [ax, ay] = parts(s, a)
  const [bx, by] = parts(s2, b)
  const [ox, oy, k] = [260, 160, 7.4]
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 320" className={SVG} role="img" aria-label={`Sum of the two arrows: ${R.toFixed(1)} at ${A.toFixed(0)} degrees`}>
        <path d={`M20 ${oy} H500 M${ox} 6 V314`} strokeWidth="2" className="stroke-line" />
        <Arrow x1={ox} y1={oy} x2={ox + ax * k} y2={oy - ay * k} c="stroke-tint-1" />
        <Arrow x1={ox + ax * k} y1={oy - ay * k} x2={ox + (ax + bx) * k} y2={oy - (ay + by) * k} c="stroke-tint-5" />
        <Arrow x1={ox} y1={oy} x2={ox + (ax + bx) * k} y2={oy - (ay + by) * k} c="stroke-tint-7" w={7} />
        <text x="20" y="30" className="fill-tint-7 text-[19px] font-bold">{R.toFixed(1)}</text><text x="20" y="48" className={small}>at {R < 0.05 ? 0 : A.toFixed(0).replace('-', '−')}°</text>
      </svg>
      <div className="grid gap-3 sm:grid-cols-2"><Slider label="Blue: size" value={s} min={0} max={10} step={1} onChange={setS} color={1} /><Slider label="Blue: angle" value={a} min={-180} max={180} step={15} unit="°" onChange={setA} color={1} /><Slider label="Teal: size" value={s2} min={0} max={10} step={1} onChange={setS2} color={5} /><Slider label="Teal: angle" value={b} min={-180} max={180} step={15} unit="°" onChange={setB} color={5} /></div>
      <p className={note}>Blue is {ax.toFixed(1).replace('-', '−')} sideways and {ay.toFixed(1).replace('-', '−')} up. Teal is {bx.toFixed(1).replace('-', '−')} and {by.toFixed(1).replace('-', '−')}. Sideways parts add up on their own, and so do the up parts.</p>
    </div>
  )
}

// ---------- Lesson 2 ----------

export function GraphLab() {
  const [v0, setV0] = useState(4)
  const [a, setA] = useState(-1)
  const [t, setT] = useState(3)
  const v = v0 + a * t
  const n = (x: number) => x.toFixed(1).replace('-', '−')
  const area: [number, number][] = [[0, 0], [0, v0], [t, v], [t, 0]]
  return (
    <div className="space-y-3">
      <Slider label="Time" value={t} min={0} max={6} step={0.5} unit="s" onChange={setT} color={7} />
      <div className="grid gap-3 sm:grid-cols-2">
        <Chart title="Position" x={[0, 6]} y={[-50, 50]} xLabel="time (s)" yLabel="x (m)" series={[{ id: 'x', label: 'position', points: sample((s) => place(v0, a, s), 0, 6), tint: 1 }, { id: 't', label: 'slope here', points: [[t - 1, place(v0, a, t) - v], [t + 1, place(v0, a, t) + v]], tint: 7 }]} markers={[{ x: t, y: place(v0, a, t), tint: 7, label: `${n(place(v0, a, t))} m` }]} />
        <Chart title="Velocity" x={[0, 6]} y={[-15, 12]} xLabel="time (s)" yLabel="v (m/s)" series={[{ id: 'v', label: 'velocity', points: [[0, v0], [6, v0 + a * 6]], tint: 5 }, { id: 'a', label: 'area so far', points: area, tint: 1, dashed: true }]} markers={[{ x: t, y: v, tint: 7, label: `${n(v)} m/s` }]} />
      </div>
      <div className="grid gap-3 sm:grid-cols-2"><Slider label="Velocity at the start" value={v0} min={-2} max={5} step={1} unit="m/s" onChange={setV0} color={5} /><Slider label="Acceleration" value={a} min={-2} max={1} step={0.5} unit="m/s²" onChange={setA} color={4} /></div>
      <p className={note}>The slope on the left is the height on the right: <strong>{n(v)} m/s</strong>. The area on the right is the place on the left: <strong>{n(place(v0, a, t))} m</strong>.{v * a < 0 ? ' It is getting slower.' : v * a > 0 ? ' It is getting faster.' : ''}</p>
    </div>
  )
}

// ---------- Lesson 3 ----------

export function BrakeLab() {
  const [km, setKm] = useState(50)
  const a = 8
  const row = (k: number, y: number, c: string) => { const v = k / 3.6; const d = brake(v, a); return <g><text x="14" y={y - 14} className={label}>{k} km/h</text><rect x="14" y={y} width={Math.max(2, d * 4)} height="18" rx="6" className={`learn-move ${c}`} /><g className="learn-move" transform={`translate(${14 + d * 4} ${y - 8})`}><path d="M2 22 v-12 l10 -10 h22 l10 10 h12 v12 Z" className="fill-ink" /><circle cx="14" cy="24" r="6" className="fill-muted" /><circle cx="44" cy="24" r="6" className="fill-muted" /></g><text x="506" y={y - 14} textAnchor="end" className={label}>{d.toFixed(0)} m</text></g> }
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 170" className={SVG} role="img" aria-label={`Braking distance ${brake(km / 3.6, a).toFixed(0)} meters, at twice the speed ${brake(km / 1.8, a).toFixed(0)} meters`}>{row(km, 46, 'fill-tint-1')}{row(km * 2, 122, 'fill-tint-7')}</svg>
      <Slider label="Speed of the first car" value={km} min={10} max={60} step={5} unit="km/h" onChange={setKm} color={1} />
      <p className={note}>The second car is twice as fast. It needs <strong>twice</strong> the time but <strong>four times</strong> the distance to stop. (Dry road, braking with 8 m/s², without the time to react.)</p>
    </div>
  )
}

// ---------- Lesson 4 ----------

export function TossSteps({ step }: { step: number }) {
  const say = ['on the way up: v up, a down', 'at the top: v is zero, a is NOT', 'on the way down: v down, a down', 'back in the hand: as fast as at the start'][step]
  const y = [129, 56, 98, 208][step]
  const v = [-58, 0, 44, 0][step]
  return (
    <Frame say={say} h={290}>
      <path d="M200 236 q30 18 60 0" fill="none" strokeWidth="8" strokeLinecap="round" className="stroke-tint-4" /><path d="M230 220 V56" strokeWidth="2" strokeDasharray="4 6" className="stroke-muted" />
      <circle cx="230" cy={y} r="17" className="learn-move fill-tint-7" />
      {v !== 0 && <Arrow x1={270} y1={y} x2={270} y2={y + v} c="learn-in stroke-tint-1" />}{step === 3 && <Arrow x1={270} y1={136} x2={270} y2={223} c="learn-in stroke-tint-1" />}
      <Arrow x1={196} y1={y - (step === 3 ? 60 : 0)} x2={196} y2={y + 42 - (step === 3 ? 60 : 0)} c="stroke-tint-4" />
      <text x="330" y="90" className="fill-tint-1 text-[15px] font-semibold">velocity: {['20 m/s up', '0', '15 m/s down', '30 m/s down'][step]}</text><text x="330" y="116" className="fill-tint-4 text-[15px] font-semibold">a: 10 m/s² down</text><text x="330" y="146" className={small}>{['after 1 s', 'after 3 s, 45 m high', 'after 4.5 s', 'after 6 s'][step]}</text>
    </Frame>
  )
}

export function ThrowLab() {
  const [v, setV] = useState(20)
  const [deg, setDeg] = useState(45)
  const f = flight(v, deg)
  const [vx, vy] = parts(v, deg)
  const y = (x: number) => x * Math.tan(rad(deg)) - (g * x * x) / (2 * vx * vx)
  const steps = Array.from({ length: Math.floor(f.t / 0.5) + 1 }, (_, i) => i * 0.5)
  return (
    <div className="space-y-3">
      <Chart title="Path, one dot every half second" x={[0, 95]} y={[0, 45]} xLabel="distance (m)" yLabel="height (m)" series={[{ id: 'p', label: 'path', points: sample(y, 0, f.x), tint: 1 }]} markers={steps.map((t) => ({ x: vx * t, y: Math.max(0, vy * t - (g * t * t) / 2), tint: 7, label: '' }))} />
      <Slider label="Speed" value={v} min={10} max={30} step={1} unit="m/s" onChange={setV} color={1} />
      <Slider label="Angle" value={deg} min={15} max={80} step={5} unit="°" onChange={setDeg} color={4} />
      <p className={note}>Sideways always {vx.toFixed(1)} m/s: sideways the dots are equally far apart. Height {f.h.toFixed(1)} m, time {f.t.toFixed(1)} s, range <strong>{f.x.toFixed(0)} m</strong>. No air, g = 10.</p>
    </div>
  )
}

export function PlanetTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. How far the steel ball has fallen on planet X. Practice data made for this passage.</figcaption>
      <table className="w-full text-xs text-ink sm:text-sm"><thead><tr className="border-b border-line text-left">{['Time (s)', 'Distance (m)'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{PLANET.map((s) => <tr key={s.t} className="border-b border-line/60"><td className="px-1 py-1.5">{s.t}</td><td className="px-1 py-1.5">{s.d}</td></tr>)}</tbody></table>
    </figure>
  )
}
