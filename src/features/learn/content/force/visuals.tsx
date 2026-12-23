import { useState, type ReactNode } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { center, fall, friction, JOINT, ramp } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const mark = 'fill-surface text-[14px] font-bold'
const Frame = ({ say, h = 270, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Arrow = ({ x1, y1, x2, y2, c, w = 6 }: { x1: number; y1: number; x2: number; y2: number; c: string; w?: number }) => {
  const L = Math.hypot(x2 - x1, y2 - y1)
  if (L < 3) return null
  const k = Math.min(12, L)
  return <g className={c}><path d={`M${x1} ${y1} L${x2} ${y2}`} strokeWidth={w} strokeLinecap="round" /><path transform={`translate(${x2} ${y2}) rotate(${(Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI})`} d={`M${-k} ${-k * 0.7} L0 0 L${-k} ${k * 0.7}`} fill="none" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" /></g>
}
const Ground = ({ y, ice }: { y: number; ice?: boolean }) => <rect x="0" y={y} width="520" height="10" className={ice ? 'fill-tint-1-soft' : 'fill-tint-12'} />
/** A standing figure, feet at (x, y). */
const Person = ({ x, y, c, s = 1 }: { x: number; y: number; c: string; s?: number }) => <g transform={`translate(${x} ${y}) scale(${s})`} className={c.replace('fill', 'stroke')} strokeWidth="8" strokeLinecap="round" fill="none"><circle cx="0" cy="-92" r="13" className={c} stroke="none" /><path d="M0 -76 V-36 M0 -36 L-12 0 M0 -36 L12 0" /></g>

// ---------- Lesson 1 ----------

export function PuckSteps({ step }: { step: number }) {
  const say = ['no push, at rest: it stays at rest', 'a push: now it speeds up', 'push over: it glides on, just as fast', 'only a force stops it, here friction'][step]
  const x = [90, 130, 290, 400][step]
  return (
    <Frame say={say}>
      <Ground y={180} ice={step < 3} />{step === 3 && <rect x="330" y="180" width="190" height="10" className="fill-tint-4" />}
      {step === 2 && [110, 170, 230].map((g0) => <rect key={g0} x={g0} y="150" width="60" height="28" rx="8" className="fill-tint-7" opacity=".25" />)}<rect x={x} y="150" width="60" height="28" rx="8" className="learn-move fill-tint-7" />
      {step === 1 && <><Arrow x1={60} y1={164} x2={122} y2={164} c="learn-in stroke-tint-4" /><text x="60" y="140" className={small}>push</text></>}{step > 0 && <Arrow x1={x + 10} y1={124} x2={x + [0, 40, 80, 40][step]} y2={124} c="learn-in stroke-tint-1" />}{step > 0 && <text x={x + 10} y="108" className="fill-tint-1 text-[13px] font-semibold">velocity</text>}
      {step === 3 && <><Arrow x1={394} y1={166} x2={344} y2={166} c="learn-in stroke-tint-5" /><text x="340" y="146" className={small}>friction</text></>}
    </Frame>
  )
}

export function NetLab() {
  const [r, setR] = useState(60)
  const [l, setL] = useState(20)
  const [m, setM] = useState(10)
  const net = r - l
  const a = net / m
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 220" className={SVG} role="img" aria-label={`Net force ${net} newtons, acceleration ${a.toFixed(1)}`}>
        <Ground y={170} ice /><rect x={260 - 24 - m} y={170 - 48 - m * 2} width={48 + m * 2} height={48 + m * 2} rx="8" className="learn-move fill-tint-12" /><text x="260" y="150" textAnchor="middle" className={mark}>{m} kg</text>
        <Arrow x1={290 + m} y1={140} x2={290 + m + r * 1.6} y2={140} c="stroke-tint-4" /><Arrow x1={230 - m} y1={140} x2={230 - m - l * 1.6} y2={140} c="stroke-tint-5" />
        <Arrow x1={260} y1={36} x2={260 + a * 12} y2={36} c="stroke-tint-7" w={8} /><circle cx="260" cy="36" r="5" className="fill-tint-7" /><text x="260" y="66" textAnchor="middle" className="fill-tint-7 text-[15px] font-semibold">a = {a.toFixed(1).replace('-', '−')} m/s²</text><text x="260" y="206" textAnchor="middle" className={small}>smooth ice, no friction</text>
      </svg>
      <Slider label="Force to the right" value={r} min={0} max={100} step={10} unit="N" onChange={setR} color={4} />
      <Slider label="Force to the left" value={l} min={0} max={100} step={10} unit="N" onChange={setL} color={5} />
      <Slider label="Mass" value={m} min={5} max={25} step={5} unit="kg" onChange={setM} color={12} />
      <p className={note}>{net === 0 ? 'The forces cancel: a = 0. It may stand still, or glide on evenly.' : <>Net force {Math.abs(net)} N to the {net > 0 ? 'right' : 'left'}, divided by {m} kg.</>}</p>
    </div>
  )
}

// ---------- Lesson 2 ----------

export function PairSteps({ step }: { step: number }) {
  const say = ['they push off: 50 N each way', 'same force, but the light one speeds up twice as much', 'NOT a pair: both act on the book', 'the real pairs: always two different things'][step]
  return (
    <Frame say={say} h={290}>
      {step < 2 && <><Ground y={220} ice /><Person x={step ? 150 : 220} y={218} c="fill-tint-7" s={0.9} /><Person x={step ? 340 : 300} y={218} c="fill-tint-1" s={1.35} /><text x={step ? 150 : 220} y="112" textAnchor="middle" className={small}>50 kg</text><text x={step ? 340 : 300} y="64" textAnchor="middle" className={small}>100 kg</text>
        {step === 0 && <><path d="M220 158 H300" strokeWidth="8" strokeLinecap="round" className="stroke-ink" /><Arrow x1={196} y1={158} x2={126} y2={158} c="learn-in stroke-tint-4" /><Arrow x1={330} y1={158} x2={400} y2={158} c="learn-in stroke-tint-4" /></>}
        {step === 1 && <><Arrow x1={124} y1={160} x2={34} y2={160} c="learn-in stroke-tint-5" /><text x="34" y="140" className={label}>1.0 m/s²</text><Arrow x1={376} y1={160} x2={421} y2={160} c="learn-in stroke-tint-5" /><text x="386" y="140" className={label}>0.5 m/s²</text></>}</>}
      {step >= 2 && <><rect x="110" y="160" width="300" height="12" className="fill-tint-4" /><path d="M136 172 V236 M384 172 V236" strokeWidth="9" className="stroke-tint-4" /><rect x="210" y="128" width="100" height="32" rx="4" className="fill-tint-2" /><text x="260" y="150" textAnchor="middle" className={mark}>book</text>
        {step === 2 ? <><Arrow x1={240} y1={146} x2={240} y2={222} c="learn-in stroke-tint-7" /><text x="184" y="214" className={small}>weight</text><Arrow x1={286} y1={126} x2={286} y2={50} c="learn-in stroke-tint-1" /><text x="298" y="70" className={small}>table on book</text></> : <><Arrow x1={286} y1={126} x2={286} y2={50} c="learn-in stroke-tint-1" /><text x="298" y="70" className={small}>table on book</text><Arrow x1={286} y1={174} x2={286} y2={250} c="learn-in stroke-tint-1" /><text x="276" y="230" textAnchor="end" className={small}>book on table</text><text x="20" y="60" className={small}>Earth pulls the book.</text><text x="20" y="78" className={small}>The book pulls the Earth.</text></>}</>}
    </Frame>
  )
}

export function FallLab() {
  const [id, setId] = useState('belly')
  const [t, setT] = useState(5)
  const vEnd = { head: 80, belly: 55, chute: 6 }[id]!
  const v = fall(vEnd, t)
  const drag = (v / vEnd) ** 2
  return (
    <div className="space-y-3">
      <Chips label="Posture" value={id} onChange={setId} options={[{ id: 'head', label: 'Head down', color: 7 }, { id: 'belly', label: 'Belly down', color: 1 }, { id: 'chute', label: 'Parachute open', color: 5 }]} />
      <div className="grid gap-3 sm:grid-cols-[1fr_12rem]">
        <Chart title="Speed of the fall" x={[0, 25]} y={[0, 90]} xLabel="time (s)" yLabel="v (m/s)" series={[{ id: 'v', label: 'with air', points: sample((x) => fall(vEnd, x), 0, 25), tint: 1 }, { id: 'g', label: 'without air', points: [[0, 0], [9, 90]], tint: 12, dashed: true }]} markers={[{ x: t, y: v, tint: 7, label: `${v.toFixed(0)} m/s` }]} />
        <svg viewBox="0 0 200 250" className="mx-auto block w-full max-w-48 rounded-3xl bg-surface-2" role="img" aria-label={`Drag is ${Math.round(drag * 100)} percent of the weight`}><circle cx="100" cy="125" r="15" className="fill-tint-7" /><Arrow x1={100} y1={145} x2={100} y2={228} c="stroke-tint-4" /><Arrow x1={100} y1={105} x2={100} y2={105 - 83 * drag} c="stroke-tint-1" /><text x="114" y="200" className={small}>weight</text><text x="114" y="60" className={small}>air</text></svg>
      </div>
      <Slider label="Time" value={t} min={0} max={25} step={1} unit="s" onChange={setT} color={7} />
      <p className={note}>The air holds back with <strong>{Math.round(drag * 100)}%</strong> of the weight. {drag > 0.97 ? 'Equal: a = 0, but the fall goes on. This is terminal velocity.' : `So a is still ${(10 * (1 - drag)).toFixed(1)} m/s².`}</p>
    </div>
  )
}

// ---------- Lesson 3 ----------

export function CrateLab() {
  const [p, setP] = useState(250)
  const N = 1000
  const { f, slides } = friction(p, N, 0.4, 0.3)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 170" className={SVG} role="img" aria-label={`Push ${p} newtons, friction ${f} newtons, ${slides ? 'slides' : 'stays'}`}>
        <Ground y={140} /><rect x={slides ? 262 : 210} y="56" width="104" height="82" rx="6" className="learn-move fill-tint-4" /><text x={slides ? 314 : 262} y="102" textAnchor="middle" className="learn-move fill-surface text-[15px] font-bold">1000 N</text>
        <Arrow x1={(slides ? 256 : 204) - p * 0.3} y1={90} x2={slides ? 256 : 204} y2={90} c="stroke-tint-1" /><Arrow x1={slides ? 256 : 204} y1={130} x2={(slides ? 256 : 204) - f * 0.3} y2={130} c="stroke-tint-7" />
        <text x="506" y="30" textAnchor="end" className={label}>{slides ? 'it slides' : 'it stays'}</text><text x="14" y="30" className="fill-tint-7 text-[15px] font-semibold">friction {f} N</text>
      </svg>
      <Chart title="Friction against push" x={[0, 600]} y={[0, 500]} xLabel="push (N)" yLabel="friction (N)" series={[{ id: 's', label: 'static', points: [[0, 0], [400, 400]], tint: 7 }, { id: 'k', label: 'kinetic', points: [[401, 300], [600, 300]], tint: 5 }]} markers={[{ x: p, y: f, tint: 1, label: `${f} N` }]} />
      <Slider label="Your push" value={p} min={0} max={600} step={10} unit="N" onChange={setP} color={1} />
      <p className={note}>{slides ? 'Now it slides. Kinetic friction is 0.3 × 1000 N, no matter how hard you push.' : 'Static friction gives back exactly your push. 0.4 × 1000 N = 400 N is only the MAXIMUM.'}</p>
    </div>
  )
}

export function RampLab() {
  const [deg, setDeg] = useState(20)
  const [s, setS] = useState('wood')
  const [muS, muK] = { ice: [0.05, 0.03], wood: [0.5, 0.3], rubber: [0.9, 0.7] }[s]!
  const r = ramp(10, deg, muS, muK)
  const a = (deg * Math.PI) / 180
  const L = 360
  const [x0, y0] = [90, 262]
  const d = r.slides ? 150 : 230
  const [bx, by] = [x0 + d * Math.cos(a) - 24 * Math.sin(a), y0 - d * Math.sin(a) - 24 * Math.cos(a)]
  const along = (n: number): [number, number] => [bx - n * Math.cos(a), by + n * Math.sin(a)]
  const k = 0.95
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 330" className={SVG} role="img" aria-label={`Ramp of ${deg} degrees: ${r.slides ? 'it slides' : 'it stays'}`}>
        <path d={`M${x0} ${y0} H${x0 + L} L${x0 + L * Math.cos(a)} ${y0 - L * Math.sin(a)} Z`} className="fill-tint-12-soft" /><path d={`M${x0} ${y0} L${x0 + L * Math.cos(a)} ${y0 - L * Math.sin(a)}`} strokeWidth="5" className="stroke-tint-12" />
        <rect x="-28" y="-24" width="56" height="48" rx="5" transform={`translate(${bx} ${by}) rotate(${-deg})`} className="learn-move fill-tint-4" />
        <Arrow x1={bx} y1={by} x2={bx} y2={by + 100 * k} c="stroke-tint-2" /><Arrow x1={bx} y1={by} x2={bx - r.normal * k * Math.sin(a)} y2={by - r.normal * k * Math.cos(a)} c="stroke-tint-1" />
        <Arrow x1={bx} y1={by} x2={along(r.along * k)[0]} y2={along(r.along * k)[1]} c="stroke-tint-7" /><Arrow x1={bx} y1={by} x2={along(-r.f * k)[0]} y2={along(-r.f * k)[1]} c="stroke-tint-5" />
        <text x="14" y="28" className={label}>{r.slides ? `slides, a = ${r.a.toFixed(1)} m/s²` : 'stays'}</text>
      </svg>
      <p className="flex flex-wrap gap-x-4 text-sm font-semibold"><span className="text-tint-2">weight 100 N</span><span className="text-tint-1">normal {r.normal.toFixed(0)} N</span><span className="text-tint-7">down the ramp {r.along.toFixed(0)} N</span><span className="text-tint-5">friction {r.f.toFixed(0)} N</span></p>
      <Chips label="Surface" value={s} onChange={setS} options={[{ id: 'ice', label: 'Ice', color: 1 }, { id: 'wood', label: 'Wood', color: 4 }, { id: 'rubber', label: 'Rubber', color: 12 }]} />
      <Slider label="Angle" value={deg} min={0} max={45} step={1} unit="°" onChange={setDeg} color={7} />
      <p className={note}>Largest static coefficient here: {muS}. It starts to slide when tan θ is larger than that, at about <strong>{Math.ceil((Math.atan(muS) * 180) / Math.PI)}°</strong>. The mass cancels out.</p>
    </div>
  )
}

export function JointTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Cartilage on a glass plate. Practice data made for this passage.</figcaption>
      <table className="w-full text-xs text-ink sm:text-sm"><thead><tr className="border-b border-line text-left">{['Between them', 'Normal force (N)', 'To start (N)', 'To keep sliding (N)'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{JOINT.map((s, i) => <tr key={i} className="border-b border-line/60">{[s.id, s.N, s.start, s.keep].map((v, k) => <td key={k} className="px-1 py-1.5">{v}</td>)}</tr>)}</tbody></table>
    </figure>
  )
}

// ---------- Lesson 4 ----------

export function CenterLab() {
  const [m1, setM1] = useState(2)
  const [m2, setM2] = useState(6)
  const [x2, setX2] = useState(4)
  const c = center([{ m: m1, x: 0 }, { m: m2, x: x2 }])
  const X = (x: number) => 80 + x * 90
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 220" className={SVG} role="img" aria-label={`Center of mass at ${c.toFixed(2)} meters`}>
        <path d={`M${X(0)} 100 H${X(x2)}`} strokeWidth="9" strokeLinecap="round" className="learn-move stroke-tint-12" /><circle cx={X(0)} cy="100" r={14 + m1 * 2.5} className="learn-move fill-tint-1" /><circle cx={X(x2)} cy="100" r={14 + m2 * 2.5} className="learn-move fill-tint-7" /><text x={X(0)} y="105" textAnchor="middle" className={mark}>{m1} kg</text><text x={X(x2)} y="105" textAnchor="middle" className={mark}>{m2} kg</text>
        <path d={`M${X(c)} 110 l-20 50 h40 Z`} className="learn-move fill-tint-6" /><text x={X(c)} y="182" textAnchor="middle" className={label}>{c.toFixed(2)} m</text><text x="260" y="208" textAnchor="middle" className={small}>measured from the blue ball</text>
      </svg>
      <Slider label="Blue ball" value={m1} min={1} max={10} step={1} unit="kg" onChange={setM1} color={1} />
      <Slider label="Red ball" value={m2} min={1} max={10} step={1} unit="kg" onChange={setM2} color={7} />
      <Slider label="Distance" value={x2} min={1} max={4} step={0.5} unit="m" onChange={setX2} color={12} />
      <p className={note}>({m1} × 0 + {m2} × {x2}) ÷ {m1 + m2} = <strong>{c.toFixed(2)} m</strong>. Always closer to the heavier one.</p>
    </div>
  )
}

export function TumbleSteps({ step }: { step: number }) {
  const say = ['it can lie outside the body, as in a ring', 'a thrown hammer tumbles wildly', 'but its center of mass flies a smooth curve'][step]
  const pts = [0, 1, 2, 3, 4, 5].map((i) => ({ x: 60 + i * 80, y: 60 + 24 * (i - 2.5) ** 2 - 8, a: i * 75 }))
  return (
    <Frame say={say}>
      {step === 0 ? <g className="learn-in"><circle cx="160" cy="125" r="68" fill="none" strokeWidth="24" className="stroke-tint-1" /><path d="M150 125 h20 M160 115 v20" strokeWidth="5" className="stroke-tint-7" /><path d="M300 190 Q330 70 400 74 Q470 78 484 190" fill="none" strokeWidth="24" strokeLinecap="round" className="stroke-tint-4" /><circle cx="294" cy="196" r="17" className="fill-tint-4" /><path d="M385 140 h20 M395 130 v20" strokeWidth="5" className="stroke-tint-7" /><text x="395" y="38" textAnchor="middle" className={small}>high jumper over the bar</text></g>
        : <g className="learn-in">{step === 2 && <path d="M60 202 Q260 -98 460 202" fill="none" strokeWidth="4" strokeDasharray="6 8" className="stroke-tint-7" />}{pts.map((p) => <g key={p.x} transform={`translate(${p.x} ${p.y}) rotate(${p.a})`}><path d="M-6 0 H44" strokeWidth="8" strokeLinecap="round" className="stroke-tint-4" /><rect x="-20" y="-18" width="17" height="36" rx="4" className="fill-tint-12" />{step === 2 && <circle r="6" className="fill-tint-7" />}</g>)}</g>}
    </Frame>
  )
}
