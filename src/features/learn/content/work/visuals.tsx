import { useState, type ReactNode } from 'react'
import { Chips, Slider } from '@/features/lab/Controls'
import { CRASH, speedAfter, stopForce, work } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const mark = 'fill-surface text-[14px] font-bold'
const neg = (n: number) => n.toFixed(0).replace('-', '−')
const Frame = ({ say, h = 270, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Arrow = ({ x1, y1, x2, y2, c, w = 6 }: { x1: number; y1: number; x2: number; y2: number; c: string; w?: number }) => {
  const L = Math.hypot(x2 - x1, y2 - y1)
  if (L < 3) return null
  const k = Math.min(12, L)
  return <g className={c}><path d={`M${x1} ${y1} L${x2} ${y2}`} strokeWidth={w} strokeLinecap="round" /><path transform={`translate(${x2} ${y2}) rotate(${(Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI})`} d={`M${-k} ${-k * 0.7} L0 0 L${-k} ${k * 0.7}`} fill="none" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" /></g>
}

export function PullLab() {
  const [F, setF] = useState(50)
  const [deg, setDeg] = useState(30)
  const [d, setD] = useState(4)
  const W = work(F, d, deg)
  const a = (deg * Math.PI) / 180
  const x = 60 + d * 26
  const L = F * 1.1
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 240" className={SVG} role="img" aria-label={`Work ${neg(W)} joules`}>
        <rect x="0" y="190" width="520" height="10" className="fill-tint-12" /><rect x={x} y="144" width="70" height="44" rx="7" className="learn-move fill-tint-4" /><Arrow x1={60} y1={214} x2={60 + d * 26} y2={214} c="stroke-tint-1" /><text x={76 + d * 26} y="220" className={small}>{d} m</text>
        <Arrow x1={x + 35} y1={150} x2={x + 35 + L * Math.cos(a)} y2={150 - L * Math.sin(a)} c="stroke-tint-7" />{Math.abs(Math.cos(a)) > 0.02 && <Arrow x1={x + 35} y1={150} x2={x + 35 + L * Math.cos(a)} y2={150} c="stroke-tint-5" w={4} />}
        <text x="14" y="30" className="fill-ink text-[19px] font-bold">W = {neg(W)} J</text>
      </svg>
      <Slider label="Force" value={F} min={0} max={100} step={10} unit="N" onChange={setF} color={7} />
      <Slider label="Angle between force and motion" value={deg} min={0} max={180} step={10} unit="°" onChange={setDeg} color={5} />
      <Slider label="Distance" value={d} min={0} max={10} step={1} unit="m" onChange={setD} color={1} />
      <p className={note}>{deg === 90 ? 'At a right angle: NO work, however hard you pull.' : deg > 90 ? 'Against the motion: negative work. It takes energy away.' : 'Only the teal part along the way counts.'}</p>
    </div>
  )
}

export function PushLab() {
  const [F, setF] = useState(100)
  const [f, setf] = useState(80)
  const [d, setD] = useState(6)
  const [m, v0] = [10, 2]
  const keep = f > F ? Math.min(d, (0.5 * m * v0 * v0) / (f - F)) : d
  const [A, B] = [F * keep, -f * keep]
  const k0 = 0.5 * m * v0 * v0
  const bar = (y: number, from: number, by: number, t: string, c: string) => { const s = 0.27; const x = 200 + Math.min(from, from + by) * s; return <g><text x="14" y={y + 5} className={small}>{t}</text><rect x={x} y={y - 11} width={Math.max(2, Math.abs(by) * s)} height="22" rx="5" className={`learn-move ${c}`} /><text x="508" y={y + 5} textAnchor="end" className={label}>{by > 0 ? '+' : ''}{neg(by)} J</text></g> }
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 190" className={SVG} role="img" aria-label={`Kinetic energy at the end ${neg(k0 + A + B)} joules`}><path d="M200 14 V172" strokeWidth="2" className="stroke-line" />{bar(34, 0, k0, 'energy before', 'fill-tint-1')}{bar(76, k0, A, 'your push', 'fill-tint-5')}{bar(118, k0 + A, B, 'friction', 'fill-tint-7')}{bar(160, 0, k0 + A + B, 'energy after', 'fill-tint-1')}</svg>
      <Slider label="Your push" value={F} min={0} max={100} step={10} unit="N" onChange={setF} color={5} />
      <Slider label="Friction" value={f} min={0} max={100} step={10} unit="N" onChange={setf} color={7} />
      <Slider label="Distance" value={d} min={1} max={10} step={1} unit="m" onChange={setD} color={1} />
      <p className={note}>The box (10 kg) was moving at 2 m/s. {keep < d ? <>It stops after {keep.toFixed(1)} m.</> : <>Now it moves at <strong>{speedAfter(m, v0, A + B).toFixed(1)} m/s</strong>.</>}</p>
    </div>
  )
}

export function PathSteps({ step }: { step: number }) {
  const say = ['straight up: gravity takes 60 J', 'over the ramp: also 60 J', 'up and down and up again: still 60 J', 'with friction the detour costs more'][step]
  return (
    <Frame say={say} h={290}>
      {step < 3 ? <><path d="M60 226 H470 M330 66 H470 V226" fill="none" strokeWidth="5" className="stroke-tint-12" /><path d="M110 226 L330 66" strokeWidth="4" className="stroke-line" /><text x="484" y="150" className={small}>3 m</text>
        {step === 0 && <Arrow x1={310} y1={212} x2={310} y2={60} c="learn-in stroke-tint-1" />}{step === 1 && <Arrow x1={116} y1={210} x2={318} y2={62} c="learn-in stroke-tint-5" />}{step === 2 && <><path d="M116 212 Q160 60 190 60 Q220 60 230 150 Q240 190 262 120 Q276 50 316 54" fill="none" strokeWidth="6" strokeLinecap="round" className="learn-in stroke-tint-7" /><Arrow x1={300} y1={54} x2={322} y2={56} c="stroke-tint-7" /></>}
        <rect x="376" y="28" width="46" height="36" rx="6" className="fill-tint-4" /><text x="399" y="52" textAnchor="middle" className={mark}>2 kg</text></>
        : <g className="learn-in"><Arrow x1={110} y1={200} x2={366} y2={62} c="stroke-tint-5" /><path d="M110 206 H374" strokeWidth="6" className="stroke-tint-7" /><Arrow x1={376} y1={206} x2={376} y2={70} c="stroke-tint-7" /><text x="120" y="106" className="fill-tint-5 text-[15px] font-semibold">5 m: 20 J of heat</text><text x="172" y="236" className="fill-tint-7 text-[15px] font-semibold">4 m + 3 m: 28 J of heat</text><text x="392" y="140" className={small}>friction 4 N</text><text x="392" y="156" className={small}>seen from above</text></g>}
    </Frame>
  )
}

export function MachineLab() {
  const [id, setId] = useState('pulley')
  const [n, setN] = useState(2)
  const load = 600
  const F = load / n
  const ropes = Array.from({ length: n }, (_, i) => 260 + (i - (n - 1) / 2) * 26)
  const Ln = 110 * n
  return (
    <div className="space-y-3">
      <Chips label="Machine" value={id} onChange={(x) => { setId(x); setN((k) => Math.max(2, k)) }} options={[{ id: 'pulley', label: 'Pulleys', color: 1 }, { id: 'ramp', label: 'Ramp', color: 5 }]} />
      <svg viewBox="0 0 520 280" className={SVG} role="img" aria-label={`Mechanical advantage ${n}: ${F.toFixed(0)} newtons instead of ${load}`}>
        {id === 'pulley' ? <><path d="M90 22 H430" strokeWidth="10" className="stroke-tint-12" /><rect x={ropes[0] - 18} y="40" width={ropes[n - 1] - ropes[0] + 36} height="20" rx="10" className="fill-tint-6" /><rect x={ropes[0] - 18} y="160" width={ropes[n - 1] - ropes[0] + 36} height="20" rx="10" className="fill-tint-6" />{ropes.map((x) => <path key={x} d={`M${x} 60 V160`} strokeWidth="4" className="stroke-tint-1" />)}<path d="M260 180 V198" strokeWidth="5" className="stroke-ink" /><rect x="214" y="198" width="92" height="50" rx="7" className="fill-tint-4" /><text x="260" y="228" textAnchor="middle" className={mark}>600 N</text><path d={`M${ropes[n - 1] + 14} 50 Q408 50 408 80 V130`} fill="none" strokeWidth="4" className="stroke-tint-1" /><Arrow x1={408} y1={130} x2={408} y2={130 + 22 + F * 0.14} c="stroke-tint-7" /><text x="424" y="150" className="fill-tint-7 text-[17px] font-bold">{F.toFixed(0)} N</text></>
          : <><path d={`M${490 - Math.min(450, Ln)} 240 H490 V${n > 4 ? 170 : 150} Z`} className="fill-tint-5-soft stroke-tint-5" strokeWidth="5" strokeLinejoin="round" /><text x="484" y="140" textAnchor="end" className={small}>height 1 m</text><text x={490 - Math.min(450, Ln) / 2} y="264" textAnchor="middle" className={small}>length of the slope {n} m</text><Arrow x1={60} y1={90} x2={60 + 26 + F * 0.3} y2={90} c="stroke-tint-7" /><text x="60" y="70" className="fill-tint-7 text-[17px] font-bold">{F.toFixed(0)} N</text></>}
      </svg>
      <Slider label={id === 'pulley' ? 'Ropes that carry the load' : 'Length of the ramp for 1 m of height'} value={n} min={id === 'pulley' ? 1 : 2} max={6} step={1} onChange={setN} color={1} />
      <p className={note}>To raise 600 N by 1 m: <strong>{F.toFixed(0)} N</strong> over {n} m. {F.toFixed(0)} × {n} = 600 J, always. Force saved, distance paid. (No friction.)</p>
    </div>
  )
}

export function CrashTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. A dummy of 75 kg is stopped. Practice data made for this passage.</figcaption>
      <table className="w-full text-xs text-ink sm:text-sm"><thead><tr className="border-b border-line text-left">{['Trial', 'Protection', 'Speed (m/s)', 'Stopping distance (m)', 'Mean force (kN)'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{CRASH.map((s, i) => <tr key={i} className="border-b border-line/60">{[i + 1, s.id, s.v, s.d, i === 3 ? '?' : (stopForce(75, s.v, s.d) / 1000).toFixed(1)].map((v, k) => <td key={k} className="px-1 py-1.5">{v}</td>)}</tr>)}</tbody></table>
    </figure>
  )
}
