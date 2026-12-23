import { useState, type ReactNode } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { rcCharge } from '@/features/lab/physics/models'
import { LOADS, plates, realBattery, WIRES, wireResistance } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const wire = 'fill-none stroke-ink'

function Numbers({ rows }: { rows: [string, string][] }) {
  return <dl className="grid grid-cols-2 gap-2 text-center text-ink sm:grid-cols-4">{rows.map(([t, v]) => <div key={t} className="rounded-2xl bg-tint-5-soft p-2"><dt className="text-xs text-muted">{t}</dt><dd className="font-bold">{v}</dd></div>)}</dl>
}
/** Battery standing in a vertical wire: long plate (+) on top. */
function Battery({ x, y }: { x: number; y: number }) {
  return <g><rect x={x - 26} y={y - 9} width="52" height="18" className="fill-surface-2" /><path d={`M${x - 24} ${y - 9} H${x + 24}`} strokeWidth="5" className="stroke-tint-7" /><path d={`M${x - 13} ${y + 9} H${x + 13}`} strokeWidth="8" className="stroke-tint-1" /><text x={x - 40} y={y - 4} textAnchor="middle" className="fill-tint-7 text-[18px] font-bold">+</text><text x={x - 40} y={y + 18} textAnchor="middle" className="fill-tint-1 text-[18px] font-bold">−</text></g>
}
function Resistor({ x, y, c = 'stroke-tint-4', vertical }: { x: number; y: number; c?: string; vertical?: boolean }) {
  return <g transform={`translate(${x} ${y}) rotate(${vertical ? 90 : 0})`}><rect x="-32" y="-14" width="64" height="28" className="fill-surface-2" /><path d="M-32 0 L-26 -11 L-15 11 L-4 -11 L7 11 L18 -11 L27 11 L32 0" fill="none" strokeWidth="4" strokeLinejoin="round" className={c} /></g>
}
/** Bulb: p = brightness from 0 to 1. */
function Bulb({ x, y, p }: { x: number; y: number; p: number }) {
  return <g>{p > 0 && <circle cx={x} cy={y} r={18 + 24 * Math.sqrt(p)} className="learn-in fill-tint-6" opacity={0.15 + 0.35 * p} />}<circle cx={x} cy={y} r="17" strokeWidth="3" className={p > 0 ? 'fill-tint-6 stroke-ink' : 'fill-surface stroke-ink'} /><path d={`M${x - 11} ${y - 11} L${x + 11} ${y + 11} M${x - 11} ${y + 11} L${x + 11} ${y - 11}`} strokeWidth="2.5" className={p > 0 ? 'stroke-surface' : 'stroke-ink'} /></g>
}
function Meter({ x, y, t, bad }: { x: number; y: number; t: string; bad?: boolean }) {
  return <g className="learn-in"><circle cx={x} cy={y} r="20" className={bad ? 'fill-tint-7' : 'fill-tint-2'} /><text x={x} y={y + 7} textAnchor="middle" className="fill-surface text-[19px] font-bold">{t}</text></g>
}
const Frame = ({ say, h = 230, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>

// ---------- Lesson 1 ----------

export function CurrentSteps({ step }: { step: number }) {
  const say = ['open circuit: no way around, no current', 'closed: electrons leave the minus pole', 'by convention, current is drawn from plus to minus'][step]
  return (
    <Frame say={say}>
      <path d="M120 40 H400 V170 H120 Z" strokeWidth="4" className={wire} />
      {step === 0 && <><rect x="226" y="30" width="60" height="20" className="fill-surface-2" /><path d="M226 40 L278 18" strokeWidth="5" strokeLinecap="round" className="stroke-ink" /></>}
      <Battery x={120} y={105} /><Bulb x={400} y={105} p={step ? 0.8 : 0} />
      {step >= 1 && [[180, 170], [250, 170], [320, 170], [340, 40], [270, 40], [200, 40]].map(([x, y], i) => <g key={i} className="learn-in"><circle cx={x} cy={y} r="9" className="fill-tint-1" /><path d={`M${x - 5} ${y} h10`} strokeWidth="2.5" className="stroke-surface" />{step === 1 && <path d={y > 100 ? `M${x + 16} ${y - 18} h22 m-7 -6 l7 6 l-7 6` : `M${x - 16} ${y - 18} h-22 m7 -6 l-7 6 l7 6`} fill="none" strokeWidth="3" className="stroke-tint-1" />}</g>)}
      {step === 2 && <g className="learn-in"><path d="M190 66 h120 m-13 -9 l13 9 l-13 9 M310 146 h-120 m13 -9 l-13 9 l13 9" fill="none" strokeWidth="5" strokeLinecap="round" className="stroke-tint-7" /><text x="250" y="112" textAnchor="middle" className="fill-tint-7 text-[17px] font-bold">I</text></g>}
    </Frame>
  )
}

export function BatteryLab() {
  const [R, setR] = useState(8)
  const b = realBattery(9, 1, R)
  return (
    <div className="space-y-3">
      <Chart title="Voltage at the poles of a real battery" x={[0, 9]} y={[0, 10]} xLabel="current (A)" yLabel="voltage at the poles (V)" series={[{ id: 'v', label: 'Pole voltage', points: sample((i) => 9 - i, 0, 9), tint: 2 }]} hLines={[{ at: 9, label: 'EMF 9 V', tint: 7 }]} markers={[{ x: b.i, y: b.v, tint: 3, label: `${b.v.toFixed(1)} V` }]} />
      <Slider label="Resistance connected" value={R} min={0} max={20} step={0.5} unit="Ω" onChange={setR} color={4} />
      <Numbers rows={[['Current', `${b.i.toFixed(2)} A`], ['At the poles', `${b.v.toFixed(2)} V`], ['Lost inside', `${b.i.toFixed(2)} V`], ['Heat inside', `${b.pInside.toFixed(1)} W`]]} />
      <p className={note}>{R === 0 ? 'A short circuit: all the energy heats the battery itself. Dangerous.' : 'The more current you draw, the lower the voltage at the poles. The EMF stays 9 V.'} Battery with 1 Ω inside.</p>
    </div>
  )
}

export function LoadTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Four resistors on the same battery. Practice data made for this passage.</figcaption>
      <table className="w-full text-xs text-ink sm:text-sm"><thead><tr className="border-b border-line text-left">{['Trial', 'Ammeter (A)', 'Voltmeter at the poles (V)'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{LOADS.map((R, i) => { const b = realBattery(9, 1, R); return <tr key={R} className="border-b border-line/60"><td className="px-1 py-1.5">{i + 1}</td><td className="px-1 py-1.5">{b.i.toFixed(1)}</td><td className="px-1 py-1.5">{b.v.toFixed(1)}</td></tr> })}</tbody></table>
    </figure>
  )
}

// ---------- Lesson 2 ----------

export function WireLab() {
  const [id, setId] = useState<string>('copper')
  const [L, setL] = useState(10)
  const [d, setD] = useState(1)
  const w = WIRES.find((x) => x.id === id)!
  const R = wireResistance(w.rho, L, d)
  const len = 60 + L * 17
  return (
    <div className="space-y-3">
      <Chips label="Metal" value={id} onChange={setId} options={WIRES.map((x) => ({ id: x.id, label: x.name, color: x.tint }))} />
      <svg viewBox="0 0 520 110" className={SVG} role="img" aria-label={`Wire of ${w.name}, ${L} meters long, ${d} millimeters thick`}><rect x={260 - len / 2} y={50 - d * 11} width={len} height={d * 22} rx={Math.min(12, d * 8)} className={['fill-tint-7', 'fill-tint-12', 'fill-tint-4'][WIRES.indexOf(w)]} /><text x="260" y="100" textAnchor="middle" className="fill-ink text-[18px] font-bold">{R < 1 ? R.toFixed(3) : R.toFixed(1)} Ω</text></svg>
      <Slider label="Length" value={L} min={1} max={20} step={1} unit="m" onChange={setL} color={1} />
      <Slider label="Thickness (diameter)" value={d} min={0.5} max={3} step={0.5} unit="mm" onChange={setD} color={5} />
      <p className={note}>Double the length: twice the resistance. Double the thickness: four times the area, so only a <strong>quarter</strong> of the resistance.</p>
    </div>
  )
}

export function CarrierSteps({ step }: { step: number }) {
  const say = ['metal: only electrons move', 'salt water: ions of both signs move', 'warm metal: the atoms shake and get in the way'][step]
  return (
    <Frame say={say} h={210}>
      <rect x="60" y="34" width="400" height="126" rx="20" className={step === 1 ? 'fill-tint-1-soft' : 'fill-tint-12-soft'} />
      {step !== 1 ? <>
        {Array.from({ length: 15 }, (_, i) => { const x = 100 + (i % 5) * 80; const y = 58 + Math.floor(i / 5) * 39; return <g key={i}><circle cx={x} cy={y} r="13" className="fill-tint-12" />{step === 2 && <path d={`M${x - 20} ${y - 9} q-7 9 0 18 M${x + 20} ${y - 9} q7 9 0 18`} fill="none" strokeWidth="3" className="learn-in stroke-tint-7" />}</g> })}
        {[[140, 78], [220, 78], [300, 117], [380, 78], [220, 117], [380, 117]].map(([x, y], i) => <g key={i}><circle cx={x} cy={y} r="7" className="fill-tint-1" /><path d={`M${x + 11} ${y} h${step === 2 ? 10 : 20} m-6 -5 l6 5 l-6 5`} fill="none" strokeWidth="3" className="stroke-tint-1" /></g>)}
      </> : [[120, 66, 1], [230, 98, 1], [330, 62, 1], [200, 134, 1], [170, 92, 0], [290, 130, 0], [400, 96, 0], [270, 58, 0]].map(([x, y, p], i) => <g key={i} className="learn-in"><circle cx={x} cy={y} r="13" className={p ? 'fill-tint-7' : 'fill-tint-5'} /><text x={x} y={y + 6} textAnchor="middle" className="fill-surface text-[17px] font-bold">{p ? '+' : '−'}</text><path d={p ? `M${x + 18} ${y} h22 m-7 -6 l7 6 l-7 6` : `M${x - 18} ${y} h-22 m7 -6 l-7 6 l7 6`} fill="none" strokeWidth="3" className={p ? 'stroke-tint-7' : 'stroke-tint-5'} /></g>)}
    </Frame>
  )
}

// ---------- Lesson 3 ----------

export function BranchSteps({ step }: { step: number }) {
  const say = ['one bulb', 'two in series: each gets half the voltage', 'series, one taken out: all dark', 'two in parallel: both at full brightness', 'parallel, one taken out: the other stays bright'][step]
  const par = step >= 3
  return (
    <Frame say={say} h={250}>
      <path d="M110 45 H400 V185 H110 Z" strokeWidth="4" className={wire} /><Battery x={110} y={115} />
      {par && <path d="M270 45 V185" strokeWidth="4" className={wire} />}
      {step === 0 && <Bulb x={400} y={115} p={1} />}
      {(step === 1 || step === 2) && <><Bulb x={255} y={45} p={step === 1 ? 0.25 : 0} />{step === 1 ? <Bulb x={400} y={115} p={0.25} /> : <rect x="390" y="92" width="20" height="46" className="fill-surface-2" />}</>}
      {par && <><Bulb x={270} y={115} p={1} />{step === 3 ? <Bulb x={400} y={115} p={1} /> : <rect x="390" y="92" width="20" height="46" className="fill-surface-2" />}</>}
    </Frame>
  )
}

// ---------- Lesson 4 ----------

export function WalkLab() {
  const [a, setA] = useState(2)
  const [b, setB] = useState(4)
  const i = 12 / (a + b)
  const v1 = 12 - i * a
  return (
    <div className="space-y-3">
      <Chart title="Voltage on a walk around the circuit" x={[0, 6]} y={[0, 13]} xLabel="battery, wire, R₁, wire, R₂, wire" yLabel="voltage (V)" series={[{ id: 'v', label: 'Height', points: [[0, 0], [1, 12], [2, 12], [3, v1], [4, v1], [5, 0], [6, 0]], tint: 2 }]} markers={[{ x: 0.5, y: 6, tint: 7, label: '+12' }, { x: 2.5, y: (12 + v1) / 2, tint: 4, label: `−${(i * a).toFixed(1)}` }, { x: 4.5, y: v1 / 2, tint: 5, label: `−${(i * b).toFixed(1)}` }]} />
      <Slider label="R₁" value={a} min={1} max={10} step={1} unit="Ω" onChange={setA} color={4} />
      <Slider label="R₂" value={b} min={1} max={10} step={1} unit="Ω" onChange={setB} color={5} />
      <p className={note}>Current: 12 V ÷ {a + b} Ω = <strong>{i.toFixed(2)} A</strong>, the same everywhere. You always come back to zero. The larger resistor takes the larger drop.</p>
    </div>
  )
}

export function MeterSteps({ step }: { step: number }) {
  const say = ['ammeter: IN the line, almost no resistance', 'voltmeter: ACROSS the resistor, huge resistance', 'ammeter across the resistor: short circuit!'][step]
  return (
    <Frame say={say} h={240}>
      <path d="M110 60 H400 V180 H110 Z" strokeWidth="4" className={wire} /><Battery x={110} y={120} /><Resistor x={290} y={180} />
      {step === 0 && <Meter x={400} y={120} t="A" />}
      {step >= 1 && <><path d="M235 180 V122 H345 V180" strokeWidth={step === 2 ? 8 : 3} className={step === 2 ? 'fill-none stroke-tint-7' : 'fill-none stroke-tint-2'} /><Meter x={290} y={122} t={step === 1 ? 'V' : 'A'} bad={step === 2} /></>}
    </Frame>
  )
}

// ---------- Lesson 5 ----------

export function PlateLab() {
  const [on, setOn] = useState('on')
  const [gap, setGap] = useState(2)
  const [area, setArea] = useState(100)
  const [k, setK] = useState(1)
  const p = plates(gap, area, k, on === 'on')
  const n = Math.max(1, Math.min(15, Math.round(p.Q * 1e9)))
  const w = 90 + area
  const g = gap * 15
  return (
    <div className="space-y-3">
      <Chips label="Battery" value={on} onChange={setOn} options={[{ id: 'on', label: 'Battery connected (100 V)', color: 7 }, { id: 'off', label: 'Charged, then disconnected', color: 1 }]} />
      <svg viewBox="0 0 520 190" className={SVG} role="img" aria-label="Two plates with charges and a filling between them">
        {k > 1 && <rect x={260 - w / 2} y={95 - g / 2} width={w} height={g} className="fill-tint-5" opacity={0.15 + k * 0.1} />}
        <rect x={260 - w / 2} y={81 - g / 2} width={w} height="14" className="fill-tint-7" /><rect x={260 - w / 2} y={95 + g / 2} width={w} height="14" className="fill-tint-1" />
        {Array.from({ length: n }, (_, i) => { const x = 260 - w / 2 + ((i + 0.5) * w) / n; return <g key={i}><text x={x} y={76 - g / 2} textAnchor="middle" className="fill-tint-7 text-[17px] font-bold">+</text><text x={x} y={125 + g / 2} textAnchor="middle" className="fill-tint-1 text-[17px] font-bold">−</text></g> })}
      </svg>
      <Slider label="Gap" value={gap} min={1} max={6} step={0.5} unit="mm" onChange={setGap} color={2} />
      <Slider label="Plate area" value={area} min={50} max={200} step={10} unit="cm²" onChange={setArea} color={4} />
      <Slider label="Filling (κ, 1 = air)" value={k} min={1} max={5} step={0.5} onChange={setK} color={5} />
      <Numbers rows={[['Capacitance', `${(p.C * 1e12).toFixed(0)} pF`], ['Charge', `${(p.Q * 1e9).toFixed(1)} nC`], ['Voltage', `${p.V.toFixed(0)} V`], ['Energy', `${(p.U * 1e9).toFixed(0)} nJ`]]} />
      <p className={note}>{on === 'on' ? 'The battery holds the voltage at 100 V. When C grows, more charge flows onto the plates.' : 'The charge can’t leave. When C grows, the voltage and the energy fall.'}</p>
    </div>
  )
}

// ---------- Lesson 6 ----------

export function CapSteps({ step }: { step: number }) {
  const say = ['parallel: the plates add up to one large plate', 'series: the gaps add up to one large gap'][step]
  const P = ({ x, y, w }: { x: number; y: number; w: number }) => <g><rect x={x - w / 2} y={y - 13} width={w} height="9" className="fill-tint-7" /><rect x={x - w / 2} y={y + 4} width={w} height="9" className="fill-tint-1" /></g>
  return (
    <Frame say={say} h={240}>
      {step === 0 ? <><path d="M60 50 H240 M60 170 H240 M100 50 V170 M200 50 V170" strokeWidth="4" className={wire} />{[100, 200].map((x) => <g key={x}><rect x={x - 5} y="106" width="10" height="8" className="fill-surface-2" />{P({ x, y: 110, w: 70 })}</g>)}</> : <><path d="M150 30 V190" strokeWidth="4" className={wire} />{[78, 142].map((y) => <g key={y}><rect x="145" y={y - 4} width="10" height="8" className="fill-surface-2" />{P({ x: 150, y, w: 80 })}</g>)}</>}
      <text x="290" y="118" textAnchor="middle" className="fill-ink text-[26px] font-bold">=</text>
      {step === 0 ? <g><path d="M410 50 V170" strokeWidth="4" className={wire} /><rect x="405" y="106" width="10" height="8" className="fill-surface-2" />{P({ x: 410, y: 110, w: 150 })}<text x="410" y="150" textAnchor="middle" className={small}> </text></g> : <g><path d="M410 30 V190" strokeWidth="4" className={wire} /><rect x="404" y="92" width="12" height="36" className="fill-surface-2" /><rect x="370" y="83" width="80" height="9" className="fill-tint-7" /><rect x="370" y="128" width="80" height="9" className="fill-tint-1" /></g>}
    </Frame>
  )
}

export function ChargeLab() {
  const [R, setR] = useState(10)
  const [C, setC] = useState(100)
  const [show, setShow] = useState('charge')
  const tau = (R * C) / 1000
  const up = show === 'charge'
  const v = (t: number) => (up ? rcCharge(12, R * 1000, C * 1e-6, t) : 12 - rcCharge(12, R * 1000, C * 1e-6, t))
  return (
    <div className="space-y-3">
      <Chips label="What happens" value={show} onChange={setShow} options={[{ id: 'charge', label: 'Charging', color: 5 }, { id: 'discharge', label: 'Discharging', color: 7 }]} />
      <Chart title={up ? 'Charging to 12 V' : 'Discharging from 12 V'} x={[0, 10]} y={[0, 13]} xLabel="time (s)" yLabel="V" series={[{ id: 'v', label: 'Voltage on the capacitor', points: sample(v, 0, 10), tint: up ? 5 : 7 }]} vLines={[{ at: tau, label: 'R × C', tint: 4 }]} markers={[{ x: tau, y: v(tau), tint: 3, label: up ? '63%' : '37%' }]} />
      <Slider label="Resistance" value={R} min={2} max={40} step={2} unit="kΩ" onChange={setR} color={4} />
      <Slider label="Capacitance" value={C} min={20} max={200} step={20} unit="µF" onChange={setC} color={2} />
      <p className={note}>R × C = <strong>{tau.toFixed(1)} s</strong>. After this time {up ? '63% is reached' : '37% is left'}. After about five times that, it is practically done.</p>
    </div>
  )
}
