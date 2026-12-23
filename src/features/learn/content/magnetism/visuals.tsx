import { useState, type ReactNode } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { DIRS, forceDir, IONS, PARTICLES, radius, specRadius, wireField, type Dir } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'

function Arrow({ x1, y1, x2, y2, c, w = 5 }: { x1: number; y1: number; x2: number; y2: number; c: string; w?: number }) {
  const L = Math.hypot(x2 - x1, y2 - y1)
  return <path transform={`translate(${x1} ${y1}) rotate(${(Math.atan2(y2 - y1, x2 - x1) * 180) / Math.PI})`} d={`M0 0 H${L} M${L - 11} -8 L${L} 0 L${L - 11} 8`} fill="none" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" className={c} />
}
/** Field arrow seen end-on: a point comes toward you, a cross goes away. */
function EndOn({ x, y, out, c = 'stroke-tint-1', f = 'fill-tint-1', r = 9 }: { x: number; y: number; out: boolean; c?: string; f?: string; r?: number }) {
  const k = r * 0.62
  return <g><circle cx={x} cy={y} r={r} fill="none" strokeWidth="2" className={c} />{out ? <circle cx={x} cy={y} r={r * 0.32} className={f} /> : <path d={`M${x - k} ${y - k} L${x + k} ${y + k} M${x - k} ${y + k} L${x + k} ${y - k}`} strokeWidth="2" className={c} />}</g>
}
function Ball({ x, y, plus, r = 14 }: { x: number; y: number; plus: boolean; r?: number }) {
  return <g><circle cx={x} cy={y} r={r} className={plus ? 'fill-tint-7' : 'fill-tint-5'} /><text x={x} y={y + r * 0.45} textAnchor="middle" className="fill-surface text-[18px] font-bold">{plus ? '+' : '−'}</text></g>
}
const Frame = ({ say, h = 250, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>

// ---------- Lesson 1 ----------

export function MagnetSteps({ step }: { step: number }) {
  const say = ['outside: from north to south, inside: back again', 'cut in two: two whole magnets', 'around a current: closed circles'][step]
  const Bar = ({ x, w }: { x: number; w: number }) => <g><rect x={x} y="92" width={w / 2} height="36" className="fill-tint-7" /><rect x={x + w / 2} y="92" width={w / 2} height="36" className="fill-tint-1" /><text x={x + w / 4} y="112" textAnchor="middle" className="fill-surface text-[19px] font-bold">N</text><text x={x + (3 * w) / 4} y="112" textAnchor="middle" className="fill-surface text-[19px] font-bold">S</text></g>
  return (
    <Frame say={say}>
      {step === 0 && <>{[34, 62, 92].map((h) => <g key={h} fill="none" strokeWidth="3" className="stroke-tint-6"><path d={`M182 ${104} C${150 - h} ${110 - h * 1.25} ${370 + h} ${110 - h * 1.25} 338 104`} /><path d={`M182 116 C${150 - h} ${110 + h * 1.15} ${370 + h} ${110 + h * 1.15} 338 116`} /><path d={`M254 ${107.5 - h * 0.93} l9 0 m-8 -6 l8 6 l-8 6`} /></g>)}<Bar x={180} w={160} /><path d="M322 121 H198 m9 -5 l-9 5 l9 5" fill="none" strokeWidth="3" className="stroke-surface" /></>}
      {step === 1 && <><Bar x={90} w={130} /><Bar x={300} w={130} /><text x="260" y="70" textAnchor="middle" className={small}>there is never a single N or a single S</text></>}
      {step === 2 && <><circle cx="260" cy="110" r="15" className="fill-tint-4-soft stroke-tint-4" strokeWidth="4" /><circle cx="260" cy="110" r="5" className="fill-tint-4" />{[38, 64, 92].map((r) => <g key={r} fill="none" strokeWidth="3" className="stroke-tint-6"><circle cx="260" cy="110" r={r} /><path d={`M${260 + r - 7} 116 l7 -9 l7 9`} /><path d={`M${260 - r - 7} 104 l7 9 l7 -9`} /></g>)}<text x="372" y="60" className={small}>the current</text><text x="372" y="78" className={small}>comes toward you</text></>}
    </Frame>
  )
}

export function WireLab() {
  const [I, setI] = useState(10)
  const [r, setR] = useState(4)
  const b = wireField(I, r / 100) * 1e6
  return (
    <div className="space-y-3">
      <Chart title="Field around a long straight wire" x={[0, 20]} y={[0, 220]} xLabel="distance (cm)" yLabel="B (µT)" series={[{ id: 'b', label: 'B', points: sample((x) => Math.min(400, wireField(I, x / 100) * 1e6), 0.9, 20), tint: 6 }]} hLines={[{ at: 50, label: 'Earth, about 50 µT', tint: 12 }]} markers={[{ x: r, y: Math.min(b, 218), tint: 3, label: `${b.toFixed(0)} µT` }]} />
      <Slider label="Current" value={I} min={1} max={20} step={1} unit="A" onChange={setI} color={4} />
      <Slider label="Distance" value={r} min={1} max={20} step={1} unit="cm" onChange={setR} color={3} />
      <p className={note}>Twice the current: twice the field. Twice the distance: <strong>half</strong> the field. Not a quarter, because a wire is long and not a point.</p>
    </div>
  )
}

// ---------- Lesson 2 ----------

const NAMES: Record<Dir, string> = { right: 'to the right', left: 'to the left', up: 'up', down: 'down', out: 'out of the screen, toward you', in: 'into the screen, away from you' }
export function HandLab() {
  const [s, setS] = useState('plus')
  const [v, setV] = useState<Dir>('right')
  const [B, setB] = useState<Dir>('in')
  const f = forceDir(v, B, s === 'plus' ? 1 : -1)
  const [vx, vy] = DIRS[v]
  const flat = f && f !== 'out' && f !== 'in'
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 250" className={SVG} role="img" aria-label={`Force ${f ? NAMES[f] : 'zero'}`}>
        {B === 'in' || B === 'out' ? Array.from({ length: 28 }, (_, i) => <EndOn key={i} x={50 + (i % 7) * 70} y={32 + Math.floor(i / 7) * 62} out={B === 'out'} />) : [32, 94, 156, 218].map((y) => <Arrow key={y} x1={40} y1={y} x2={480} y2={y} c="stroke-tint-1" w={2} />)}
        <Arrow x1={260} y1={125} x2={260 + vx * 90} y2={125 - vy * 90} c="stroke-tint-5" w={6} />
        {flat && <Arrow x1={260} y1={125} x2={260 + DIRS[f][0] * 90} y2={125 - DIRS[f][1] * 90} c="stroke-tint-4" w={8} />}
        <Ball x={260} y={125} plus={s === 'plus'} r={18} />
        {f && !flat && <g><circle cx="306" cy="88" r="17" className="fill-surface-2" /><EndOn x={306} y={88} out={f === 'out'} c="stroke-tint-4" f="fill-tint-4" r={17} /></g>}
      </svg>
      <p className="flex flex-wrap gap-x-4 gap-y-1 text-sm font-semibold"><span className="text-tint-5">velocity v</span><span className="text-tint-1">field B</span><span className="text-tint-4">force F: {f ? NAMES[f] : 'none, v runs along B'}</span></p>
      <Chips label="Charge" value={s} onChange={setS} options={[{ id: 'plus', label: 'Plus', color: 7 }, { id: 'minus', label: 'Minus', color: 5 }]} />
      <Chips label="Velocity" value={v} onChange={(x) => setV(x as Dir)} options={(['right', 'left', 'up', 'down'] as const).map((d) => ({ id: d, label: `v ${d}`, color: 5 }))} />
      <Chips label="Field" value={B} onChange={(x) => setB(x as Dir)} options={[{ id: 'in', label: 'B into the screen ⊗', color: 1 }, { id: 'out', label: 'B out of the screen ⊙', color: 1 }, { id: 'right', label: 'B to the right', color: 1 }]} />
    </div>
  )
}

// ---------- Lesson 3 ----------

const PX = 14
/** Path of a particle that enters the field at the left edge, moving right; field into the screen. */
function track(rPx: number, up: boolean): string {
  const pts: string[] = []
  for (let i = 0; i <= 120; i++) {
    const a = (Math.PI * i) / 120
    const x = 150 + rPx * Math.sin(a)
    const y = 140 + (up ? -1 : 1) * rPx * (1 - Math.cos(a))
    if (x > 505 || y < 6 || y > 274) break
    pts.push(`${x.toFixed(1)} ${y.toFixed(1)}`)
  }
  return `M40 140 L${pts.join(' L')}`
}
export function CircleLab() {
  const [id, setId] = useState<string>('proton')
  const [v, setV] = useState(1)
  const [B, setB] = useState(0.25)
  const p = PARTICLES.find((x) => x.id === id)!
  const r = radius(p.u, p.z, v * 1e6, B) * 100
  const plus = p.z > 0
  return (
    <div className="space-y-3">
      <Chips label="Particle" value={id} onChange={setId} options={PARTICLES.map((x) => ({ id: x.id, label: x.name, color: x.z > 0 ? 7 : 5 }))} />
      <svg viewBox="0 0 520 280" className={SVG} role="img" aria-label={`${p.name}: circle with a radius of ${r < 0.1 ? `${(r * 1e4).toFixed(1)} micrometers` : `${r.toFixed(1)} centimeters`}, bending ${plus ? 'up' : 'down'}`}>
        <rect x="150" y="0" width="370" height="280" className="fill-tint-1-soft" />
        {Array.from({ length: 24 }, (_, i) => <EndOn key={i} x={185 + (i % 6) * 60} y={35 + Math.floor(i / 6) * 70} out={false} r={7} />)}
        <path d={track(Math.max(r * PX, 1.5), plus)} fill="none" strokeWidth="5" strokeLinecap="round" className={plus ? 'stroke-tint-7' : 'stroke-tint-5'} />
        <Ball x={40} y={140} plus={plus} r={11} />
        <text x="20" y="30" className={label}>r = {r < 0.1 ? `${(r * 1e4).toFixed(1)} µm` : `${r.toFixed(1)} cm`}</text>
      </svg>
      <Slider label="Speed" value={v} min={0.5} max={2} step={0.1} unit="× 10⁶ m/s" onChange={setV} color={5} />
      <Slider label="Magnetic field" value={B} min={0.1} max={1} step={0.05} unit="T" onChange={setB} color={1} />
      <p className={note}>{id === 'electron' ? 'So light that it turns back almost at once: its circle is 1836 times smaller than that of a proton.' : id === 'alpha' ? 'Four times the mass, twice the charge: twice the radius of the proton.' : 'Faster: wider circle. Stronger field: tighter circle.'} The speed on the circle never changes.</p>
    </div>
  )
}

export function IonTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Radius of the path in the magnet. Practice data made for this passage.</figcaption>
      <table className="w-full text-xs text-ink sm:text-sm"><thead><tr className="border-b border-line text-left">{['Ion', 'Radius (cm)', 'Bends'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{IONS.map((i) => <tr key={i.id} className="border-b border-line/60">{[i.id, (specRadius(i.u, i.z) * 100).toFixed(1), i.z > 0 ? 'up' : 'down'].map((v, k) => <td key={k} className="px-1 py-1.5">{v}</td>)}</tr>)}</tbody></table>
    </figure>
  )
}

// ---------- Lesson 4 ----------

export function SelectorLab() {
  const [v, setV] = useState(1)
  const [E, setE] = useState(20)
  const vPass = E / 0.2 / 100
  const d = (v - vPass) * 160
  const end = Math.max(-62, Math.min(62, d))
  const say = Math.abs(v - vPass) < 0.01 ? 'both forces are equal: straight through' : v > vPass ? 'too fast: the magnetic force wins' : 'too slow: the electric force wins'
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 230" className={SVG} role="img" aria-label={say}>
        <rect x="120" y="22" width="300" height="16" className="fill-tint-7" /><rect x="120" y="172" width="300" height="16" className="fill-tint-1" />
        {Array.from({ length: 10 }, (_, i) => <EndOn key={i} x={150 + (i % 5) * 60} y={62 + Math.floor(i / 5) * 86} out={false} r={7} />)}
        <path d={`M40 105 H120 Q270 105 420 ${105 - end}`} fill="none" strokeWidth="4" strokeDasharray="8 7" className="stroke-ink" />
        <rect x="440" y="0" width="12" height="92" className="fill-tint-12" /><rect x="440" y="118" width="12" height="78" className="fill-tint-12" />
        <Ball x={200} y={105} plus /><Arrow x1={200} y1={87} x2={200} y2={87 - 34 * v} c="stroke-tint-5" /><Arrow x1={200} y1={123} x2={200} y2={123 + 34 * vPass} c="stroke-tint-4" />
        <text x="260" y="218" textAnchor="middle" className={label}>{say}</text>
      </svg>
      <p className="flex flex-wrap gap-x-4 text-sm font-semibold"><span className="text-tint-5">magnetic force q × v × B</span><span className="text-tint-4">electric force q × E</span></p>
      <Slider label="Speed of the ion" value={v} min={0.4} max={1.5} step={0.1} unit="× 10⁵ m/s" onChange={setV} color={5} />
      <Slider label="Electric field" value={E} min={10} max={28} step={2} unit="kV/m" onChange={setE} color={4} />
      <p className={note}>B is 0.2 T. Only ions with v = E ÷ B = <strong>{vPass.toFixed(1)} × 10⁵ m/s</strong> get through the hole. Mass and charge don’t matter.</p>
    </div>
  )
}

export function ParallelSteps({ step }: { step: number }) {
  const say = ['currents in the same direction: the wires attract', 'currents in opposite directions: they repel'][step]
  const same = step === 0
  return (
    <Frame say={say} h={230}>
      {[180, 340].map((x, i) => <g key={x}><rect x={x - 7} y="20" width="14" height="170" rx="7" className="fill-tint-4-soft" /><Arrow x1={x} y1={same || !i ? 180 : 30} x2={x} y2={same || !i ? 30 : 180} c="stroke-tint-4" />{(same === !i) ? <Arrow x1={x + 16} y1={105} x2={x + 62} y2={105} c="stroke-tint-2" w={7} /> : <Arrow x1={x - 16} y1={105} x2={x - 62} y2={105} c="stroke-tint-2" w={7} />}</g>)}
    </Frame>
  )
}
