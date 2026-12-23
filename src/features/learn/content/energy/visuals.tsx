import { useState, type ReactNode } from 'react'
import { Slider } from '@/features/lab/Controls'
import { coaster, fallHeight, kinetic, power, spring, TENDON, track } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const Frame = ({ say, h = 270, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Car = ({ x, y, c = 'fill-tint-1', tilt = 0 }: { x: number; y: number; c?: string; tilt?: number }) => <g transform={`translate(${x} ${y}) rotate(${tilt})`}><path d="M-30 -8 q0 -12 14 -12 l6 -12 h20 l8 12 q14 0 14 12 z" className={c} /><path d="M-6 -20 l3 -8 h11 l5 8 Z" className="fill-surface" /><circle cx="-16" cy="-7" r="7" className="fill-ink" /><circle cx="17" cy="-7" r="7" className="fill-ink" /></g>

export function CrashHeightLab() {
  const [m, setM] = useState(1000)
  const [v, setV] = useState(20)
  const hgt = fallHeight(v)
  const y = 240 - hgt * 2.3
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 262" className={SVG} role="img" aria-label={`Like a fall from ${hgt.toFixed(0)} meters`}>
        <rect y="240" width="520" height="22" className="fill-tint-5-soft" />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <g key={i}><rect x="330" y={240 - (i + 1) * 23} width="96" height="22" className="fill-tint-12-soft" />{[0, 1, 2].map((j) => <rect key={j} x={340 + j * 28} y={245 - (i + 1) * 23} width="18" height="11" rx="2" className="fill-tint-6" />)}</g>)}
        <text x="436" y="60" className={small}>80 m</text><path d={`M250 238 V${y + 4}`} strokeWidth="3" strokeDasharray="5 6" className="stroke-tint-7" /><Car x={250} y={y} c="fill-tint-7" />
        <text x="16" y="34" className="fill-ink text-[19px] font-bold">{(kinetic(m, v) / 1000).toFixed(0)} kJ</text><text x="16" y="58" className={label}>= a fall from {hgt.toFixed(0)} m</text>
      </svg>
      <Slider label="Speed" value={v} min={0} max={40} step={5} unit="m/s" onChange={setV} color={7} />
      <Slider label="Mass of the car" value={m} min={500} max={2000} step={250} unit="kg" onChange={setM} color={1} />
      <p className={note}>That is {(v * 3.6).toFixed(0)} km/h. Twice the mass doubles the energy. Twice the speed makes it <strong>four times</strong> as great. The height doesn’t care about the mass at all.</p>
    </div>
  )
}

export function SpringLab() {
  const [k, setK] = useState(200)
  const [cm, setCm] = useState(5)
  const E = spring(k, cm / 100)
  const hgt = E / (0.02 * 10)
  const top = 206 + cm * 3
  const coil = Array.from({ length: 9 }, (_, i) => `${i === 0 ? 'M' : 'L'}${i % 2 ? 282 : 238} ${top + ((250 - top) * i) / 8}`).join(' ')
  const Y = (m: number) => top - 12 - m * 17
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 276" className={SVG} role="img" aria-label={`The ball flies ${hgt.toFixed(1)} meters high`}>
        <rect x="200" y="250" width="120" height="10" rx="4" className="fill-tint-12" /><path d={coil} fill="none" strokeWidth="5" strokeLinejoin="round" className="stroke-tint-12" /><path d="M200 206 H232" strokeWidth="2" strokeDasharray="4 4" className="stroke-muted" /><text x="194" y="211" textAnchor="end" className={small}>spring at rest</text>
        <path d={`M260 ${top - 12} V${Y(hgt)}`} strokeWidth="3" strokeDasharray="4 6" className="stroke-tint-7" /><circle cx="260" cy={top - 12} r="11" className="fill-tint-7-soft stroke-tint-7" strokeWidth="2" /><circle cx="260" cy={Math.max(14, Y(hgt))} r="11" className="learn-move fill-tint-7" />
        <text x="16" y="34" className="fill-ink text-[19px] font-bold">{E.toFixed(2)} J</text><text x="16" y="58" className={label}>flies {hgt.toFixed(1)} m high</text><text x="16" y="80" className={small}>force on the spring {((k * cm) / 100).toFixed(0)} N</text>
      </svg>
      <Slider label="Pressed in by" value={cm} min={0} max={10} step={1} unit="cm" onChange={setCm} color={7} />
      <Slider label="Stiffness k" value={k} min={50} max={400} step={50} unit="N/m" onChange={setK} color={12} />
      <p className={note}>A ball of 20 g. ½ × {k} × {(cm / 100).toFixed(2)}² = {E.toFixed(2)} J, and all of it becomes mgh. (No friction, height measured from where the ball starts.)</p>
    </div>
  )
}

export function BallSteps({ step }: { step: number }) {
  const say = ['let go at your nose: all height', 'lowest point: all speed', 'other side: height again', 'back: a little short of your nose'][step]
  const a = [50, 0, -48.5, 46.5][step]
  const [px, py] = [250, 24]
  const [x, y] = [px + 170 * Math.sin((-a * Math.PI) / 180), py + 170 * Math.cos((a * Math.PI) / 180)]
  return (
    <Frame say={say} h={290}>
      <path d="M150 22 H350" strokeWidth="8" className="stroke-tint-12" /><path d="M118 134 A170 170 0 0 0 382 134" fill="none" strokeWidth="2" strokeDasharray="4 6" className="stroke-muted" />
      <circle cx="68" cy="110" r="24" className="fill-tint-4-soft stroke-tint-4" strokeWidth="4" /><path d="M90 108 l10 8 l-10 5" className="fill-tint-4-soft stroke-tint-4" strokeWidth="4" strokeLinejoin="round" /><circle cx="78" cy="104" r="3" className="fill-ink" /><path d="M68 136 V206 M68 206 L52 252 M68 206 L84 252 M68 156 L46 190" fill="none" strokeWidth="8" strokeLinecap="round" className="stroke-tint-4" />
      <path d={`M${px} ${py} L${x} ${y}`} strokeWidth="4" className="stroke-muted" /><circle cx={x} cy={y} r="20" className="fill-tint-2" />
      {[['PE', [1, 0, 0.98, 0.96][step], 'fill-tint-1'], ['KE', [0, 0.99, 0, 0][step], 'fill-tint-7'], ['heat', [0, 0.01, 0.02, 0.04][step], 'fill-tint-6']].map(([t, v, c], i) => <g key={t as string}><rect x={418 + i * 32} y={214 - (v as number) * 130} width="22" height={(v as number) * 130} rx="4" className={`learn-move ${c}`} /><text x={429 + i * 32} y="232" textAnchor="middle" className={small}>{t}</text></g>)}
    </Frame>
  )
}

export function CoasterLab() {
  const [x, setX] = useState(0)
  const [loss, setLoss] = useState(0)
  const c = coaster(x, loss)
  const X = (s: number) => 20 + s * 4.8
  const Y = (h: number) => 176 - h * 6.6
  const [s0, s1] = [Math.max(0, c.at - 1), Math.min(100, c.at + 1)]
  const tilt = (Math.atan2(Y(track(s1)) - Y(track(s0)), X(s1) - X(s0)) * 180) / Math.PI
  const path = Array.from({ length: 101 }, (_, s) => `${s ? 'L' : 'M'}${X(s)} ${Y(track(s))}`).join(' ')
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 280" className={SVG} role="img" aria-label={`Speed ${c.v.toFixed(0)} meters per second`}>
        <path d={`${path} L500 192 L20 192 Z`} className="fill-tint-5-soft" /><path d={path} fill="none" strokeWidth="5" className="stroke-tint-12" /><path d={`M20 ${Y(20)} H500`} strokeWidth="2" strokeDasharray="4 6" className="stroke-muted" />
        <Car x={X(c.at)} y={Y(c.pe)} c="fill-tint-7" tilt={tilt} />
        <text x="504" y="32" textAnchor="end" className="fill-ink text-[18px] font-bold">{c.v.toFixed(0)} m/s</text>
        {(() => { let at = 20; return [['height', c.pe, 'fill-tint-1'], ['speed', c.ke, 'fill-tint-7'], ['heat', c.heat, 'fill-tint-6']].map(([t, v, k]) => { const w = (v as number) * 24; const r = <g key={t as string}><rect x={at} y="212" width={w} height="26" className={`learn-move ${k}`} /></g>; at += w; return r }) })()}
        {[['height energy', 'fill-tint-1', 20], ['energy of motion', 'fill-tint-7', 170], ['heat', 'fill-tint-6', 340]].map(([t, k, a]) => <g key={t as string}><circle cx={(a as number) + 6} cy="258" r="6" className={k as string} /><text x={(a as number) + 18} y="263" className={small}>{t}</text></g>)}
      </svg>
      <Slider label="Along the track" value={x} min={0} max={100} step={5} unit="m" onChange={setX} color={7} />
      <Slider label="Height lost to friction per 10 m" value={loss} min={0} max={2} step={0.5} unit="m" onChange={setLoss} color={6} />
      <p className={note}>{c.stopped ? <>The car does <strong>not</strong> get this far. Too much has become heat, and it rolls back.</> : <>The bar always has the same length. Only its colors change.</>}</p>
    </div>
  )
}

export function StairsLab() {
  const [m, setM] = useState(60)
  const [n, setN] = useState(3)
  const [t, setT] = useState(30)
  const W = m * 10 * n * 3
  const P = power(m, n * 3, t)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 220" className={SVG} role="img" aria-label={`Power ${P.toFixed(0)} watts`}>
        <path d={`M20 200 ${Array.from({ length: n * 2 }, () => 'h15 v-14').join(' ')} H270`} fill="none" strokeWidth="5" strokeLinejoin="round" className="stroke-tint-12" />
        <g transform={`translate(${32 + n * 30} ${200 - n * 28})`} className="learn-move"><circle cy="-44" r="9" className="fill-tint-7" /><path d="M0 -34 V-16 M0 -16 L-8 -2 M0 -16 L9 -4 M0 -28 L12 -22 M0 -28 L-10 -20" strokeWidth="5" strokeLinecap="round" className="stroke-tint-7" /></g>
        {[['work', W / 11000, `${(W / 1000).toFixed(1)} kJ`, 'fill-tint-1'], ['power', P / 1100, `${P.toFixed(0)} W`, 'fill-tint-4']].map(([a, v, txt, c], i) => { const H = Math.min(150, (v as number) * 150); return <g key={a as string}><rect x={330 + i * 90} y={186 - H} width="56" height={H} rx="6" className={`learn-move ${c}`} /><text x={358 + i * 90} y={178 - H} textAnchor="middle" className={label}>{txt}</text><text x={358 + i * 90} y="206" textAnchor="middle" className={small}>{a}</text></g> })}
      </svg>
      <Slider label="Floors (3 m each)" value={n} min={1} max={4} step={1} onChange={setN} color={1} />
      <Slider label="Time" value={t} min={10} max={60} step={5} unit="s" onChange={setT} color={4} />
      <Slider label="Body mass" value={m} min={40} max={90} step={5} unit="kg" onChange={setM} color={7} />
      <p className={note}>Time changes the power, never the work. {P > 746 ? 'That is more than one horsepower!' : `That is ${(P / 746).toFixed(2)} horsepower.`}</p>
    </div>
  )
}

export function TendonTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. A heel tendon in a stretching machine. Practice data made for this passage.</figcaption>
      <table className="w-full text-xs text-ink sm:text-sm"><thead><tr className="border-b border-line text-left">{['Stretch (cm)', 'Force (kN)', 'Energy stored (J)'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{TENDON.map((s, i) => <tr key={i} className="border-b border-line/60">{[s.cm.toFixed(1), s.force.toFixed(1), i === 2 ? '?' : s.energy.toFixed(0)].map((v, k) => <td key={k} className="px-1 py-1.5">{v}</td>)}</tr>)}</tbody></table>
    </figure>
  )
}
