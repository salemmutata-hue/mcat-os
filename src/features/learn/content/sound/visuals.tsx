import { useState, type ReactNode } from 'react'
import { Chips, Slider } from '@/features/lab/Controls'
import { Chart, sample } from '@/features/lab/Chart'
import { useClock, wantsMotion } from '../../useClock'
import { cone, DB, decibels, depth, ECHOES, fits, fromDecibels, passing, shape, SPEEDS, spread, type Pipe } from './models'

const TAU = 2 * Math.PI
const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'

const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Line = ({ d, c, w = 9 }: { d: string; c: string; w?: number }) => <path d={d} fill="none" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" className={c} />
const Play = ({ on, set }: { on: boolean; set: (f: (x: boolean) => boolean) => void }) => <button type="button" onClick={() => set((x) => !x)} className="min-h-11 rounded-full bg-tint-1 px-5 text-sm font-semibold text-white dark:text-bg">{on ? 'Pause' : 'Play'}</button>

export function AirLab() {
  const [on, setOn] = useState(wantsMotion)
  const [f, setF] = useState(0.6)
  const [A, setA] = useState(12)
  const t = useClock(on)
  const lam = 90 / f
  const move = (x: number) => A * Math.sin(TAU * (0.6 * f * t - x / lam))
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 190" className={SVG} role="img" aria-label="air particles swinging back and forth along the direction of travel"><rect x={24 + move(0)} y="26" width="12" height="116" rx="5" className="fill-tint-4" />{Array.from({ length: 40 }, (_, i) => 48 + i * 11.4).map((x, i) => [0, 1, 2, 3, 4].map((j) => <circle key={`${i}${j}`} cx={x + move(x - 30)} cy={36 + j * 24} r="4" className={i === 20 ? 'fill-tint-7' : 'fill-tint-1'} />))}<text x="260" y="174" textAnchor="middle" className={label}>one column marked: it only swings back and forth</text></svg>
      <Play on={on} set={setOn} />
      <Slider label="Frequency (pitch)" value={f} min={0.4} max={1.4} step={0.1} onChange={setF} color={1} />
      <Slider label="Amplitude (loudness)" value={A} min={3} max={14} step={1} onChange={setA} color={4} />
      <p className={note}>Crowded = <b>compression</b> (high pressure). Thinned out = <b>rarefaction</b>. The pattern travels, the air doesn’t. <span className="text-muted">Hugely slowed down and exaggerated.</span></p>
    </div>
  )
}

export function RaceLab() {
  const [d, setD] = useState(1000)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 176" className={SVG} role="img" aria-label="how long sound needs">{SPEEDS.map((s, i) => <g key={s.id}><text x="20" y={44 + i * 50} className={label}>{s.id}</text><rect x="90" y={28 + i * 50} width={300 * (344 / s.v)} height="24" rx="8" className={`learn-move ${['fill-tint-1', 'fill-tint-5', 'fill-tint-12'][i]}`} /><text x={100 + 300 * (344 / s.v)} y={45 + i * 50} className={small}>{(d / s.v).toFixed(2)} s</text></g>)}</svg>
      <Slider label="Distance" value={d} min={200} max={3000} step={100} unit="m" onChange={setD} color={5} />
      <p className={note}>Air {SPEEDS[0].v} m/s, water {SPEEDS[1].v} m/s, steel about {SPEEDS[2].v} m/s. Solid beats liquid beats gas.</p>
    </div>
  )
}

export function DecibelLab() {
  const [b, setB] = useState(60)
  const near = DB.reduce((a, x) => (Math.abs(x.dB - b) < Math.abs(a.dB - b) ? x : a))
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 150" className={SVG} role="img" aria-label={`${b} decibels`}>{Array.from({ length: 13 }, (_, i) => <rect key={i} x={26 + i * 36} y={104 - i * 6.5} width="28" height={18 + i * 6.5} rx="6" className={`learn-move ${i * 10 <= b ? (i < 7 ? 'fill-tint-5' : i < 9 ? 'fill-tint-6' : 'fill-tint-7') : 'fill-tint-12-soft'}`} />)}<text x="260" y="142" textAnchor="middle" className={small}>each stair = 10 dB = ten times the intensity</text></svg>
      <Slider label="Sound level" value={b} min={0} max={120} step={10} unit="dB" onChange={setB} color={7} />
      <p className={note}><b>{b} dB</b>, about like {near.what}. Intensity 10<sup>{Math.round(Math.log10(fromDecibels(b)))}</sup> W/m², that’s {b === 0 ? 'the reference itself' : <>10<sup>{b / 10}</sup> times the reference</>}.</p>
    </div>
  )
}

export function DistanceLab() {
  const [r, setR] = useState(2)
  const I = spread(0.01, r)
  return (
    <div className="space-y-3">
      <Chart title="A small speaker, 0.01 W" x={[1, 10]} y={[0, 0.0008]} xLabel="distance (m)" yLabel="W/m²" series={[{ id: 'i', label: 'intensity', points: sample((x) => spread(0.01, x), 1, 10), tint: 7 }]} markers={[{ x: r, y: I, tint: 7, label: `${decibels(I).toFixed(0)} dB` }]} />
      <Slider label="Distance" value={r} min={1} max={10} step={1} unit="m" onChange={setR} color={7} />
      <p className={note}>At {r} m: {(100 / (r * r)).toFixed(0)}% of the intensity at 1 m, {decibels(I).toFixed(0)} dB. Twice as far: a <b>quarter</b> of the intensity, 6 dB less.</p>
    </div>
  )
}

export function PassLab() {
  const [x, setX] = useState(-80)
  const p = passing(x)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 190" className={SVG} role="img" aria-label={`heard frequency ${p.f.toFixed(0)} hertz`}><path d="M20 70 H500" strokeWidth="8" className="stroke-tint-12" opacity=".4" /><g style={{ transform: `translate(${260 + x * 2}px, 52px)` }} className="learn-move"><rect x="-30" y="-20" width="60" height="26" rx="9" className="fill-tint-7" /><circle cx="-16" cy="10" r="8" className="fill-ink" /><circle cx="16" cy="10" r="8" className="fill-ink" /></g><circle cx="260" cy="106" r="11" className="fill-tint-4" /><text x="280" y="111" className={small}>you</text><text x="24" y="150" className={small}>pitch</text><rect x="90" y="138" width={(p.f - 420) * 2.6} height="16" rx="6" className="fill-tint-1" /><text x={98 + (p.f - 420) * 2.6} y="151" className={small}>{p.f.toFixed(0)} Hz</text><text x="24" y="176" className={small}>loudness</text><rect x="90" y="164" width={4 + 330 * p.loud} height="16" rx="6" className="fill-tint-4" /></svg>
      <Slider label="Where is the ambulance?" value={x} min={-100} max={100} step={5} unit="m" onChange={setX} color={7} />
      <p className={note}>{x < -20 ? 'It’s coming. The pitch is high and almost STEADY. Only the loudness rises.' : x > 20 ? 'It’s leaving. The pitch is low and almost steady. The loudness falls.' : 'It’s passing: the pitch drops quickly to the true 500 Hz and below.'} <span className="text-muted">30 m/s, 10 m to the side, travel time of the sound left out.</span></p>
    </div>
  )
}

export function DopplerSteps({ step }: { step: number }) {
  const m = [0, 0.5, 0.5, 0.5][step]
  const say = ['standing still: same all around', 'moving right: waves crowd in front', 'in front: short λ, high pitch', 'behind: long λ, low pitch'][step]
  return <Frame say={say} h={280}>{[1, 2, 3, 4, 5].map((i) => <circle key={i} cx={260 - m * 22 * i + m * 40} cy="122" r={22 * i} fill="none" strokeWidth="4" className="learn-move stroke-tint-1" />)}<circle cx={260 + m * 40} cy="122" r="11" className="learn-move fill-tint-7" />{step === 2 && <text x="440" y="128" textAnchor="middle" className={label}>higher</text>}{step === 3 && <text x="62" y="128" textAnchor="middle" className={label}>lower</text>}{step === 1 && <Line d="M400 122 h60 m-13 -10 l13 10 l-13 10" c="stroke-tint-7" w={6} />}</Frame>
}

export function PipeLab() {
  const [kind, setKind] = useState<Pipe>('string')
  const [n, setN] = useState(1)
  const [on, setOn] = useState(wantsMotion)
  const t = useClock(on)
  const L = 0.85, r = fits(kind, n, L, 340), X = (u: number) => 70 + 380 * u
  const line = (a: number) => Array.from({ length: 81 }, (_, i) => `${i ? 'L' : 'M'}${X(i / 80)} ${95 - 44 * a * shape(kind, n, i / 80)}`).join(' ')
  return (
    <div className="space-y-3">
      <Chips label="What vibrates" value={kind} onChange={(v) => setKind(v as Pipe)} options={[{ id: 'string', label: 'string', color: 4 }, { id: 'open', label: 'open pipe', color: 1 }, { id: 'closed', label: 'pipe closed at one end', color: 2 }]} />
      <svg viewBox="0 0 520 190" className={SVG} role="img" aria-label={`${kind}, harmonic ${r.harmonic}`}>{kind !== 'string' && <><path d="M70 40 H450 M70 150 H450" strokeWidth="6" className="stroke-tint-12" />{kind === 'closed' && <path d="M70 38 V152" strokeWidth="9" className="stroke-tint-12" />}</>}{kind === 'string' && <><circle cx="70" cy="95" r="8" className="fill-tint-12" /><circle cx="450" cy="95" r="8" className="fill-tint-12" /></>}<path d={line(1)} fill="none" strokeWidth="2.5" strokeDasharray="5 6" className="stroke-tint-1" /><path d={line(-1)} fill="none" strokeWidth="2.5" strokeDasharray="5 6" className="stroke-tint-1" /><path d={line(Math.cos(3 * t))} fill="none" strokeWidth="6" strokeLinecap="round" className="stroke-tint-7" /><text x="260" y="178" textAnchor="middle" className={label}>{r.harmonic === 1 ? 'fundamental' : `harmonic ${r.harmonic}`}: λ = {r.lambda.toFixed(2)} m, {r.f.toFixed(0)} Hz</text></svg>
      <Play on={on} set={setOn} />
      <Slider label="Which pattern that fits" value={n} min={1} max={4} step={1} onChange={setN} color={7} />
      <p className={note}>{kind === 'closed' ? 'Still at the closed end, widest at the open end. Only 1, 3, 5, 7 fit.' : kind === 'open' ? 'Widest at both open ends. Every whole number fits.' : 'Still at both ends. Every whole number fits.'} <span className="text-muted">0.85 m long, 340 m/s in all three. In pipes the curve shows how far the air swings along the pipe.</span></p>
    </div>
  )
}

export function EchoLab() {
  const [us, setUs] = useState(26)
  const d = depth(us)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 160" className={SVG} role="img" aria-label={`echo from ${d.toFixed(0)} mm`}><rect x="14" y="44" width="46" height="56" rx="10" className="fill-tint-4" /><rect x="60" y="28" width="430" height="88" rx="12" className="fill-tint-3-soft" /><rect x={60 + d * 8} y="28" width="12" height="88" className="learn-move fill-tint-12" /><Line d={`M66 60 H${52 + d * 8} m-12 -9 l12 9 l-12 9`} c="learn-move stroke-tint-1" w={5} /><Line d={`M${52 + d * 8} 86 H70 m12 -9 l-12 9 l12 9`} c="learn-move stroke-tint-7" w={5} /><text x="260" y="146" textAnchor="middle" className={label}>out AND back: {(d * 2).toFixed(0)} mm. Depth: {d.toFixed(0)} mm</text></svg>
      <Slider label="Echo after" value={us} min={10} max={60} step={2} unit="µs" onChange={setUs} color={7} />
      <p className={note}>1.54 mm per µs × {us} µs ÷ <b>2</b> = {d.toFixed(1)} mm.</p>
    </div>
  )
}

export function MachLab() {
  const [m, setM] = useState(0.6)
  const a = cone(m), x0 = 420
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 240" className={SVG} role="img" aria-label={a ? `shock cone, half angle ${a.toFixed(0)} degrees` : 'no shock wave'}>{[1, 2, 3, 4, 5, 6].map((i) => <circle key={i} cx={x0 - m * 18 * i} cy="120" r={18 * i} fill="none" strokeWidth="3" className="learn-move stroke-tint-1" />)}{a && <path d={`M${x0} 120 L${x0 - 330} ${120 - 330 * Math.tan((a * Math.PI) / 180)} M${x0} 120 L${x0 - 330} ${120 + 330 * Math.tan((a * Math.PI) / 180)}`} strokeWidth="6" className="learn-move stroke-tint-7" />}<path d="M-26 -8 L20 0 L-26 8 Z" className="fill-tint-4" transform={`translate(${x0} 120)`} /></svg>
      <Slider label="Speed ÷ speed of sound" value={m} min={0} max={2.5} step={0.1} onChange={setM} color={7} />
      <p className={note}>{m < 1 ? 'Slower than sound: the waves run ahead of the plane.' : m === 1 ? 'As fast as sound: all waves pile up at the nose.' : `Faster than sound: the waves pile up into a cone, ${a?.toFixed(0)}° to each side. When it sweeps over you, you hear a bang.`}</p>
    </div>
  )
}

export function EchoTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Echoes from a forearm. Practice data made for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line text-left">{['Echo', 'Comes from', 'Time (µs)'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{ECHOES.map((s) => <tr key={s.id} className="border-b border-line/60">{[s.id, s.what, s.us].map((v, i) => <td key={i} className="px-1 py-1.5">{v}</td>)}</tr>)}</tbody></table>
    </figure>
  )
}
