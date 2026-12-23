import { useState, type ReactNode } from 'react'
import { Chips, Slider } from '@/features/lab/Controls'
import { useClock, wantsMotion } from '../../useClock'
import { LEGS, pendulum, springPeriod, together, wavelength } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const TAU = 2 * Math.PI
const Frame = ({ say, h = 270, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Arrow = ({ x1, y1, x2, y2, c, w = 6 }: { x1: number; y1: number; x2: number; y2: number; c: string; w?: number }) => {
  const L = Math.hypot(x2 - x1, y2 - y1)
  if (L < 3) return null
  const k = Math.min(12, L)
  return <g className={c}><path d={`M${x1} ${y1} L${x2} ${y2}`} strokeWidth={w} strokeLinecap="round" /><path transform={`translate(${x2} ${y2}) rotate(${(Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI})`} d={`M${-k} ${-k * 0.7} L0 0 L${-k} ${k * 0.7}`} fill="none" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" /></g>
}
const curve = (f: (x: number) => number, x0: number, x1: number, step = 3) => { let d = ''; for (let x = x0; x <= x1; x += step) d += `${d ? 'L' : 'M'}${x.toFixed(1)} ${f(x).toFixed(1)}`; return d }
/** A moving drawing with its own play and pause button. */
function useMotion() {
  const [on, setOn] = useState(wantsMotion)
  const t = useClock(on)
  const button = <button type="button" onClick={() => setOn((x) => !x)} className="min-h-11 rounded-full bg-tint-1 px-5 text-sm font-semibold text-white dark:text-bg">{on ? 'Pause' : 'Play'}</button>
  return { t, button }
}

export function BobLab() {
  const [A, setA] = useState(40)
  const [T, setT] = useState(2)
  const { t, button } = useMotion()
  const p = (TAU * t) / T
  const y = 120 - A * Math.cos(p)
  const X = (s: number) => 200 + s * 50
  const coil = Array.from({ length: 11 }, (_, i) => `${i ? 'L' : 'M'}${i % 2 ? 92 : 68} ${16 + ((y - 34) * i) / 10}`).join(' ')
  const f = A * Math.cos(p) * 0.9
  const v = A * Math.sin(p) * 0.9
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 240" className={SVG} role="img" aria-label={`A mass swings with period ${T} seconds`}>
        <path d="M40 14 H120" strokeWidth="8" className="stroke-tint-12" /><path d={coil} fill="none" strokeWidth="4" className="stroke-tint-12" /><rect x="60" y={y - 18} width="40" height="36" rx="7" className="fill-tint-4" />
        <Arrow x1={124} y1={y} x2={124} y2={y + f} c="stroke-tint-7" /><Arrow x1={34} y1={y} x2={34} y2={y + v} c="stroke-tint-5" />
        <path d="M150 120 H510" strokeWidth="2" strokeDasharray="4 5" className="stroke-muted" />
        <path d={curve((x) => 120 - A * Math.cos(p - (TAU * (x - 160)) / 50 / T), 160, 506)} fill="none" strokeWidth="4" className="stroke-tint-4" /><circle cx="160" cy={y} r="7" className="fill-tint-4" />
        <Arrow x1={X(0)} y1={214} x2={X(T)} y2={214} c="stroke-tint-1" w={4} /><text x={X(T) + 8} y="219" className={small}>one period</text>
        <text x="28" y="230" className="fill-tint-5 text-[13px] font-semibold">velocity</text><text x="100" y="230" className="fill-tint-7 text-[13px] font-semibold">net force</text>
      </svg>
      {button}
      <Slider label="Amplitude" value={A} min={10} max={60} step={5} unit="cm" onChange={setA} color={4} />
      <Slider label="Period" value={T} min={1} max={4} step={0.5} unit="s" onChange={setT} color={1} />
      <p className={note}>Frequency = 1 ÷ {T} s = <strong>{(1 / T).toFixed(2)} Hz</strong>. The trace on the right is the past of the block: its newest point is on the left.</p>
    </div>
  )
}

export function BeatLab() {
  const [id, setId] = useState('pendulum')
  const [m, setM] = useState(1)
  const [L, setL] = useState(1)
  const [k, setK] = useState(40)
  const [A, setA] = useState(10)
  const { t, button } = useMotion()
  const T = id === 'pendulum' ? pendulum(L) : springPeriod(m, k)
  const c = Math.cos((TAU * t) / T)
  const a = ((A * c) * Math.PI) / 180
  const len = 60 + L * 65
  const [bx, by] = [260 + len * Math.sin(a), 20 + len * Math.cos(a)]
  const sx = 280 + A * 5 * c
  return (
    <div className="space-y-3">
      <Chips label="What swings?" value={id} onChange={setId} options={[{ id: 'pendulum', label: 'Pendulum', color: 1 }, { id: 'spring', label: 'Mass on a spring', color: 5 }]} />
      <svg viewBox="0 0 520 250" className={SVG} role="img" aria-label={`Period ${T.toFixed(2)} seconds`}>
        {id === 'pendulum' ? <><path d="M200 18 H320" strokeWidth="8" className="stroke-tint-12" /><path d={`M260 20 L${bx} ${by}`} strokeWidth="4" className="stroke-muted" /><circle cx={bx} cy={by} r={9 + m * 3} className="fill-tint-1" /></>
          : <><path d="M60 80 V170 H480" fill="none" strokeWidth="6" className="stroke-tint-12" /><path d={Array.from({ length: 13 }, (_, i) => `${i ? 'L' : 'M'}${60 + ((sx - 60) * i) / 12} ${i % 2 ? 120 : 148}`).join(' ')} fill="none" strokeWidth={2 + k / 25} className="stroke-tint-12" /><rect x={sx} y={150 - m * 11} width="50" height={16 + m * 11} rx="6" className="fill-tint-5" /></>}
        <text x="16" y="236" className="fill-ink text-[19px] font-bold">T = {T.toFixed(2)} s</text>
      </svg>
      {button}
      <Slider label="Mass" value={m} min={1} max={4} step={1} unit="kg" onChange={setM} color={4} />
      <Slider label="How far it swings" value={A} min={4} max={16} step={2} unit={id === 'pendulum' ? '°' : 'cm'} onChange={setA} color={7} />
      {id === 'pendulum' ? <Slider label="Length" value={L} min={0.25} max={2} step={0.25} unit="m" onChange={setL} color={1} /> : <Slider label="Stiffness k" value={k} min={10} max={160} step={10} unit="N/m" onChange={setK} color={5} />}
      <p className={note}>{id === 'pendulum' ? 'Only the length changes the beat here. Mass and swing do nothing.' : 'More mass: slower. Stiffer spring: faster. The swing does nothing.'}</p>
    </div>
  )
}

export function WaveLab() {
  const [id, setId] = useState('across')
  const [f, setF] = useState(1)
  const [v, setV] = useState(2)
  const [A, setA] = useState(30)
  const { t, button } = useMotion()
  const lam = wavelength(v, f)
  const px = 110
  const s = (x: number) => Math.sin(TAU * (f * t - x / px / lam))
  const xs = Array.from({ length: 45 }, (_, i) => 20 + i * 11)
  const mark = 22
  return (
    <div className="space-y-3">
      <Chips label="Kind of wave" value={id} onChange={setId} options={[{ id: 'across', label: 'Transverse', color: 1 }, { id: 'along', label: 'Longitudinal', color: 7 }]} />
      <svg viewBox="0 0 520 220" className={SVG} role="img" aria-label={`Wavelength ${lam.toFixed(1)} meters`}>
        {id === 'across' ? <><path d={curve((x) => 95 - A * s(x), 14, 508)} fill="none" strokeWidth="3" className="stroke-tint-1" />{xs.map((x, i) => <circle key={x} cx={x} cy={95 - A * s(x)} r={i === mark ? 9 : 4} className={i === mark ? 'fill-tint-7' : 'fill-tint-1'} />)}</>
          : xs.map((x, i) => [55, 80, 105, 130].map((y) => <circle key={`${x}${y}`} cx={x + (A / 60) * Math.min(24, lam * 14) * s(x)} cy={y} r={i === mark && y === 80 ? 9 : 4} className={i === mark && y === 80 ? 'fill-tint-1' : 'fill-tint-7'} />))}
        <Arrow x1={20} y1={186} x2={Math.min(500, 20 + lam * px)} y2={186} c="stroke-tint-5" w={4} /><text x="20" y="210" className="fill-tint-5 text-[14px] font-semibold">wavelength {lam.toFixed(1)} m</text><text x="500" y="210" textAnchor="end" className={small}>the wave runs to the right</text>
      </svg>
      {button}
      <Slider label="Frequency (your hand decides)" value={f} min={0.5} max={2} step={0.25} unit="Hz" onChange={setF} color={1} />
      <Slider label="Wave speed (the medium decides)" value={v} min={1} max={2} step={0.5} unit="m/s" onChange={setV} color={5} />
      <Slider label="Amplitude" value={A} min={10} max={50} step={10} onChange={setA} color={7} />
      <p className={note}>{v} m/s = {f} Hz × {lam.toFixed(2)} m. Watch the big dot: it only swings around its place. It never travels along.</p>
    </div>
  )
}

export function MediumSteps({ step }: { step: number }) {
  const say = ['your hand swings: 2 waves per second', 'thin rope: fast wave, long wavelength', 'thick rope: same beat, slower, shorter'][step]
  return (
    <Frame say={say}>
      <circle cx="26" cy="110" r="13" className="fill-tint-4" /><Arrow x1={26} y1={88} x2={26} y2={58} c="stroke-tint-4" /><Arrow x1={26} y1={132} x2={26} y2={162} c="stroke-tint-4" />
      {step > 0 && <><path d={curve((x) => 110 - 34 * Math.sin((TAU * (x - 40)) / 120), 40, 280)} fill="none" strokeWidth="3" className="learn-in stroke-tint-1" /><Arrow x1={40} y1={186} x2={160} y2={186} c="stroke-tint-1" w={4} /><text x="40" y="208" className="fill-tint-1 text-[14px] font-semibold">4 m/s, 2 Hz, 2 m</text></>}
      {step > 1 && <><path d={curve((x) => 110 - 20 * Math.sin((TAU * (x - 280)) / 60), 280, 508)} fill="none" strokeWidth="8" className="learn-in stroke-tint-7" /><Arrow x1={310} y1={186} x2={370} y2={186} c="stroke-tint-7" w={4} /><text x="310" y="208" className="fill-tint-7 text-[14px] font-semibold">2 m/s, 2 Hz, 1 m</text></>}
    </Frame>
  )
}

export function PhaseLab() {
  const [deg, setDeg] = useState(0)
  const [B, setB] = useState(20)
  const sum = together(20, B, deg)
  const w = (x: number, d: number) => Math.sin((TAU * (x - 20)) / 160 - (d * Math.PI) / 180)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 260" className={SVG} role="img" aria-label={`Amplitude of the sum ${sum.toFixed(0)}`}>
        <path d="M20 60 H500 M20 185 H500" strokeWidth="1.5" strokeDasharray="4 5" className="stroke-muted" />
        <path d={curve((x) => 60 - 20 * w(x, 0), 20, 500)} fill="none" strokeWidth="4" className="stroke-tint-1" /><path d={curve((x) => 60 - B * w(x, deg), 20, 500)} fill="none" strokeWidth="4" strokeDasharray="9 6" className="stroke-tint-7" />
        <path d={curve((x) => 185 - 20 * w(x, 0) - B * w(x, deg), 20, 500)} fill="none" strokeWidth="6" className="stroke-tint-5" />
        <text x="20" y="20" className={small}>two waves</text><text x="20" y="128" className="fill-tint-5 text-[14px] font-semibold">their sum: amplitude {sum.toFixed(0)}</text>
      </svg>
      <Slider label="Out of step by" value={deg} min={0} max={360} step={15} unit="°" onChange={setDeg} color={7} />
      <Slider label="Amplitude of the red wave" value={B} min={0} max={20} step={5} onChange={setB} color={7} />
      <p className={note}>{deg % 360 === 0 ? 'In step: the amplitudes add up.' : deg === 180 ? 'Half a wavelength apart: they subtract. With equal amplitudes nothing is left.' : `${deg}° is ${(deg / 360).toFixed(2)} of a wavelength.`} The blue wave has an amplitude of 20.</p>
    </div>
  )
}

export function LegTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Artificial legs swinging freely from the hip. Practice data made for this passage.</figcaption>
      <table className="w-full text-xs text-ink sm:text-sm"><thead><tr className="border-b border-line text-left">{['Trial', 'Length to the weight (m)', 'Weight at the end (kg)', 'Period (s)'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{LEGS.map((s, i) => <tr key={i} className="border-b border-line/60">{[i + 1, s.L.toFixed(1), s.m, i === 3 ? '?' : pendulum(s.L).toFixed(2)].map((v, k) => <td key={k} className="px-1 py-1.5">{v}</td>)}</tr>)}</tbody></table>
    </figure>
  )
}
