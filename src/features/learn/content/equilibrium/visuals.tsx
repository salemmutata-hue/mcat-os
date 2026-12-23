import { useState, type ReactNode } from 'react'
import { Slider } from '@/features/lab/Controls'
import { biceps, LEGS, rope, torque } from './models'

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

// ---------- Lesson 1 ----------

export function RopeLab() {
  const [deg, setDeg] = useState(45)
  const T = rope(100, deg)
  const a = (deg * Math.PI) / 180
  const half = 190
  const y = 30 + half * Math.tan(Math.min(a, 0.85))
  const L = Math.min(150, T * 0.75)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 340" className={SVG} role="img" aria-label={`Each rope pulls with ${T.toFixed(0)} newtons`}>
        <path d="M30 26 H490" strokeWidth="9" className="stroke-tint-12" /><path d={`M70 30 L260 ${y} L450 30`} fill="none" strokeWidth="4" className="stroke-muted" />
        <rect x="222" y={y} width="76" height="44" rx="7" className="fill-tint-4" /><text x="260" y={y + 28} textAnchor="middle" className={mark}>100 N</text>
        <Arrow x1={260} y1={y} x2={260 - L * Math.cos(Math.min(a, 0.85))} y2={y - L * Math.sin(Math.min(a, 0.85))} c="stroke-tint-1" /><Arrow x1={260} y1={y} x2={260 + L * Math.cos(Math.min(a, 0.85))} y2={y - L * Math.sin(Math.min(a, 0.85))} c="stroke-tint-1" /><Arrow x1={260} y1={y + 46} x2={260} y2={y + 86} c="stroke-tint-7" />
      </svg>
      <Slider label="Angle of the ropes above the horizontal" value={deg} min={5} max={48} step={1} unit="°" onChange={setDeg} color={1} />
      <p className={note}>Each rope pulls with <strong>{T.toFixed(0)} N</strong>. Upward, each gives {(T * Math.sin(a)).toFixed(0)} N, always half of the weight. Sideways {(T * Math.cos(a)).toFixed(0)} N, and these two cancel. The flatter the rope, the harder it must pull.</p>
    </div>
  )
}

export function SpinSteps({ step }: { step: number }) {
  const say = ['two equal forces through the middle: nothing happens', 'same forces, shifted: they still add up to zero', 'but the plate starts to spin'][step]
  return (
    <Frame say={say}>
      <g transform={`rotate(${step === 2 ? 28 : 0} 260 122)`} className="learn-move"><rect x="150" y="78" width="220" height="88" rx="12" className="fill-tint-2-soft stroke-tint-2" strokeWidth="5" /><circle cx="260" cy="122" r="6" className="fill-tint-2" /></g>
      {step === 0 && <><Arrow x1={60} y1={122} x2={144} y2={122} c="stroke-tint-4" /><Arrow x1={460} y1={122} x2={376} y2={122} c="stroke-tint-5" /></>}
      {step === 1 && <><Arrow x1={60} y1={92} x2={144} y2={92} c="learn-in stroke-tint-4" /><Arrow x1={460} y1={152} x2={376} y2={152} c="learn-in stroke-tint-5" /></>}
      {step === 2 && <><path d="M210 34 A98 98 0 0 1 340 60 m-15 -1 l16 3 l0 -16" fill="none" strokeWidth="6" strokeLinecap="round" className="learn-in stroke-tint-7" /></>}
    </Frame>
  )
}

// ---------- Lesson 2 ----------

export function WrenchLab() {
  const [r, setR] = useState(20)
  const [F, setF] = useState(20)
  const [deg, setDeg] = useState(90)
  const t = torque(r / 100, F, deg)
  const a = (deg * Math.PI) / 180
  const X = 90 + r * 10
  const len = 34 + F * 1.7
  // foot of the perpendicular from the bolt to the line of the force
  const [ux, uy] = [Math.cos(a), Math.sin(a)]
  const s = -(X - 90) * ux
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 290" className={SVG} role="img" aria-label={`Torque ${t.toFixed(1)} newton meters`}>
        <path d={`M90 120 H${X}`} strokeWidth="20" strokeLinecap="round" className="learn-move stroke-tint-12" /><circle cx="90" cy="120" r="30" className="fill-tint-12" /><path d="M90 102 l16 9 v18 l-16 9 l-16 -9 v-18 Z" className="fill-tint-6" />
        <path d={`M${X + ux * (s - 26)} ${120 + uy * (s - 26)} L${X + ux * 130} ${120 + uy * 130}`} strokeWidth="2" strokeDasharray="5 6" className="stroke-muted" />
        {Math.abs(Math.sin(a)) > 0.05 && <path d={`M90 120 L${X + ux * s} ${120 + uy * s}`} strokeWidth="5" className="stroke-tint-5" />}
        <Arrow x1={X} y1={120} x2={X + ux * len} y2={120 + uy * len} c="stroke-tint-7" />
        <text x="14" y="28" className="fill-ink text-[19px] font-bold">{t.toFixed(1)} N·m</text><text x="14" y="276" className="fill-tint-5 text-[14px] font-semibold">lever arm {(r * Math.sin(a)).toFixed(0)} cm</text>
      </svg>
      <Slider label="Where you hold it" value={r} min={5} max={30} step={1} unit="cm" onChange={setR} color={12} />
      <Slider label="Force" value={F} min={0} max={50} step={5} unit="N" onChange={setF} color={7} />
      <Slider label="Angle to the handle" value={deg} min={0} max={180} step={10} unit="°" onChange={setDeg} color={5} />
      <p className={note}>The teal line is the <strong>lever arm</strong>: the shortest way from the bolt to the line of the force. At 0° and 180° it is zero, and so is the torque, however hard you pull.</p>
    </div>
  )
}

export function SeesawLab() {
  const [m1, setM1] = useState(30)
  const [x1, setX1] = useState(1)
  const [m2, setM2] = useState(20)
  const [x2, setX2] = useState(2)
  const l = m1 * 10 * x1
  const r = m2 * 10 * x2
  const tilt = Math.max(-11, Math.min(11, (r - l) / 25))
  const kid = (x: number, m: number, c: string) => <g transform={`translate(${x} -10)`} className="learn-move"><circle cy={-20 - m * 0.75} r={9 + m * 0.12} className={c} /><rect x={-8 - m * 0.18} y={-12 - m * 0.55} width={16 + m * 0.36} height={12 + m * 0.55} rx="7" className={c} /></g>
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 220" className={SVG} role="img" aria-label={l === r ? 'balanced' : l > r ? 'tips to the left' : 'tips to the right'}>
        <path d="M260 134 l-26 56 h52 Z" className="fill-tint-6" /><g transform={`translate(260 130) rotate(${tilt})`} className="learn-move"><rect x="-232" y="-8" width="464" height="14" rx="6" className="fill-tint-12" />{kid(-x1 * 74, m1, 'fill-tint-1')}{kid(x2 * 74, m2, 'fill-tint-7')}</g>
        <text x="14" y="212" className="fill-tint-1 text-[15px] font-semibold">{l.toFixed(0)} N·m</text><text x="506" y="212" textAnchor="end" className="fill-tint-7 text-[15px] font-semibold">{r.toFixed(0)} N·m</text><text x="260" y="212" textAnchor="middle" className={label}>{l === r ? 'balanced' : 'it tips'}</text>
      </svg>
      <div className="grid gap-3 sm:grid-cols-2"><Slider label="Left child" value={m1} min={10} max={50} step={5} unit="kg" onChange={setM1} color={1} /><Slider label="Left distance" value={x1} min={0.5} max={3} step={0.5} unit="m" onChange={setX1} color={1} /><Slider label="Right child" value={m2} min={10} max={50} step={5} unit="kg" onChange={setM2} color={7} /><Slider label="Right distance" value={x2} min={0.5} max={3} step={0.5} unit="m" onChange={setX2} color={7} /></div>
      <p className={note}>Left {m1 * 10} N × {x1} m, right {m2 * 10} N × {x2} m. The seesaw compares torques, not weights.</p>
    </div>
  )
}

// ---------- Lesson 3 ----------

export function ArmLab() {
  const [ball, setBall] = useState(4)
  const [d, setD] = useState(3)
  const F = biceps(ball * 10, d)
  const X = (cm: number) => 90 + cm * 12
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 300" className={SVG} role="img" aria-label={`The biceps pulls with ${F.toFixed(0)} newtons`}>
        <path d="M90 200 V24" strokeWidth="26" strokeLinecap="round" className="stroke-tint-4-soft" /><path d={`M90 200 H${X(28)}`} strokeWidth="26" strokeLinecap="round" className="stroke-tint-4-soft" /><path d="M90 200 V24" strokeWidth="9" strokeLinecap="round" className="stroke-tint-12" /><path d={`M90 200 H${X(28)}`} strokeWidth="9" strokeLinecap="round" className="stroke-tint-12" />
        <path d={`M${X(d)} 196 Q${X(d) + 34} 110 104 34`} fill="none" strokeWidth="15" strokeLinecap="round" className="learn-move stroke-tint-7" opacity=".55" /><circle cx={X(30)} cy="174" r={12 + ball * 2} className="fill-tint-1" /><circle cx="90" cy="200" r="9" className="fill-tint-6" />
        <Arrow x1={X(d)} y1={190} x2={X(d)} y2={190 - Math.min(150, F * 0.12)} c="stroke-tint-7" /><Arrow x1={X(20)} y1={214} x2={X(20)} y2={214 + 14} c="stroke-tint-2" /><Arrow x1={X(30)} y1={214} x2={X(30)} y2={214 + ball * 4} c="stroke-tint-1" />
        <text x="190" y="44" className="fill-tint-7 text-[19px] font-bold">biceps {F.toFixed(0)} N</text><text x={X(20)} y="250" textAnchor="middle" className={small}>arm 45 N</text><text x={X(30) - 4} y={ball > 7 ? 284 : 268} textAnchor="middle" className={small}>ball {ball * 10} N</text><text x="60" y="238" className={small}>elbow</text>
      </svg>
      <Slider label="Ball" value={ball} min={0} max={10} step={1} unit="kg" onChange={setBall} color={1} />
      <Slider label="The muscle is attached at" value={d} min={2} max={8} step={1} unit="cm" onChange={setD} color={7} />
      <p className={note}>({45} N × 20 cm + {ball * 10} N × 30 cm) ÷ {d} cm = <strong>{F.toFixed(0)} N</strong>. The muscle pulls close to the elbow, so it has to pull many times harder than the load.</p>
    </div>
  )
}

export function LegFigure() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Forelegs of two animals of the same weight. Practice data made for this passage.</figcaption>
      <table className="w-full text-xs text-ink sm:text-sm"><thead><tr className="border-b border-line text-left">{['Animal', 'Elbow to muscle (cm)', 'Elbow to paw (cm)', 'Pull of the muscle (N)'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{LEGS.map((s) => <tr key={s.id} className="border-b border-line/60">{[s.id, s.muscle, s.paw, 400].map((v, k) => <td key={k} className="px-1 py-1.5">{v}</td>)}</tr>)}</tbody></table>
    </figure>
  )
}
