import { useState, type ReactNode } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { useClock, wantsMotion } from '../../useClock'
import { buoyancy, flowTimes, FLUIDS, gauge, jet, lift, METER, pitot, regime, reynolds, speedIn, under, weight } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const q = 'text-sm font-semibold text-ink'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Line = ({ d, c, w = 9 }: { d: string; c: string; w?: number }) => <path d={d} fill="none" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" className={c} />
const Arrow = ({ x, y, len, c, down }: { x: number; y: number; len: number; c: string; down?: boolean }) => { const s = down ? 1 : -1; return len < 4 ? null : <path d={`M${x} ${y} v${s * len} m-9 ${-s * 11} l9 ${s * 11} l9 ${-s * 11}`} fill="none" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" className={`learn-move ${c}`} /> }
const f1 = (x: number) => (Math.round(x * 10) / 10).toLocaleString('en-US')

export function DiveLab() {
  const [d, setD] = useState(10)
  const atm = gauge(d) / 1e5
  const y = 48 + d * 4.1
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 250" className={SVG} role="img" aria-label={`${d} meters deep: ${1 + atm} atmospheres in all`}>
        <rect y="44" width="300" height="206" className="fill-tint-1-soft" /><path d="M0 44 q25 -8 50 0 t50 0 t50 0 t50 0 t50 0 t50 0" fill="none" strokeWidth="4" className="stroke-tint-1" />
        {[10, 20, 30, 40].map((m) => <g key={m}><path d={`M0 ${48 + m * 4.1} h16`} strokeWidth="3" className="stroke-tint-1" /><text x="22" y={53 + m * 4.1} className={small}>{m} m</text></g>)}
        <g className="learn-move" style={{ transform: `translateY(${y}px)` }}><circle cx="150" cy="0" r="11" className="fill-tint-4" /><Line d="M150 14 L184 26 L214 16 M184 26 L212 34" c="stroke-tint-7" w={8} /><circle cx="250" cy="6" r={26 / Math.cbrt(1 + atm)} className="learn-move fill-tint-6" /></g>
        <rect x="350" y={214 - 34} width="54" height="34" className="fill-tint-5" /><rect x="350" y={180 - atm * 34} width="54" height={atm * 34} className="learn-move fill-tint-1" /><text x="414" y="202" className={small}>air: 1 atm</text>{d > 4 && <text x="414" y={184 - atm * 17} className={small}>water: {f1(atm)}</text>}<text x="377" y="238" textAnchor="middle" className={label}>total {f1(1 + atm)} atm</text>
      </svg>
      <Slider label="Depth" value={d} min={0} max={40} step={5} unit=" m" onChange={setD} color={1} />
      <p className={note}>Gauge pressure (water only): {f1(atm)} atm. Total: {f1(1 + atm)} atm. Double the depth and only the WATER part doubles. The yellow balloon shows how air shrinks.</p>
    </div>
  )
}

export function LiftLab() {
  const [a, setA] = useState(30)
  const F = lift(10, 3, a), up = (20 * 3) / a
  const w = 60 + a * 2.2
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 240" className={SVG} role="img" aria-label={`10 newtons become ${f1(F)} newtons`}>
        <path d={`M70 96 V200 H${280 + w} V120 H280 V170 H110 V96 Z`} className="learn-move fill-tint-1-soft stroke-tint-1" strokeWidth="4" />
        <rect x="70" y="86" width="40" height="14" className="fill-tint-12" /><rect x="280" y="108" width={w} height="14" className="learn-move fill-tint-12" /><Arrow x={90} y={40} len={36} c="stroke-tint-7" down /><Arrow x={280 + w / 2} y={102} len={20 + Math.min(60, F / 3.6)} c="stroke-tint-5" /><text x="90" y="28" textAnchor="middle" className={label}>10 N</text><text x="232" y="78" textAnchor="middle" className={label}>{f1(F)} N</text><text x="190" y="222" textAnchor="middle" className={small}>same pressure everywhere</text>
      </svg>
      <Slider label="Area of the big piston" value={a} min={3} max={60} step={3} unit=" cm²" onChange={setA} color={5} hint="The small one has 3 cm²." />
      <p className={note}>{f1(a / 3)} × the area gives {f1(a / 3)} × the force. But push the small one down 20 cm and the big one rises only {f1(up)} cm. Force × distance stays the same: nothing for free.</p>
    </div>
  )
}

export function FloatLab() {
  const [o, setO] = useState(600)
  const [fl, setFl] = useState('water')
  const f = FLUIDS.find((x) => x.id === fl)!
  const u = under(o, f.rho), W = weight(o), Bu = buoyancy(o, f.rho)
  const sinks = o > f.rho
  const y = sinks ? 166 : 100 - 70 * (1 - u)
  const s = 56 / Math.max(W, Bu, 1)
  const fill: Record<number, string> = { 1: 'fill-tint-1-soft', 6: 'fill-tint-6-soft', 5: 'fill-tint-5-soft', 12: 'fill-tint-12' }
  return (
    <div className="space-y-3">
      <Chips label="Fluid" value={fl} onChange={setFl} options={FLUIDS.map((x) => ({ id: x.id, label: x.name, color: x.tint }))} />
      <svg viewBox="0 0 520 250" className={SVG} role="img" aria-label={sinks ? 'sinks' : `floats, ${Math.round(u * 100)} percent under`}><rect x="20" y="100" width="330" height="138" className={fill[f.tint]} opacity={f.tint === 12 ? 0.45 : 1} /><path d="M20 100 H350" strokeWidth="4" className="stroke-tint-1" /><rect x="150" y={y} width="70" height="70" rx="6" className="learn-move fill-tint-4" /><Arrow x={106} y={y + 35 - 28} len={W * s} c="stroke-tint-7" down /><Arrow x={264} y={y + 35 + 28} len={Bu * s} c="stroke-tint-2" /><text x="436" y="64" textAnchor="middle" className={small}>weight ↓</text><text x="436" y="86" textAnchor="middle" className={label}>{f1(W)} N</text><text x="436" y="124" textAnchor="middle" className={small}>buoyancy ↑</text><text x="436" y="146" textAnchor="middle" className={label}>{f1(Bu)} N</text><text x="436" y="184" textAnchor="middle" className={small}>{sinks ? 'scale under water' : 'under water'}</text><text x="436" y="206" textAnchor="middle" className={label}>{sinks ? `${f1(W - Bu)} N` : `${Math.round(u * 100)}%`}</text></svg>
      <Slider label="Density of the 1 L block" value={o} min={100} max={3000} step={50} unit=" kg/m³" onChange={setO} color={4} hint="Cork 200, ice 920, aluminum 2,700." />
      <p className={note}>{sinks ? 'It sinks: buoyancy can’t keep up with the weight. A scale under water shows the difference, the apparent weight.' : 'It floats, so buoyancy EQUALS the weight, no matter how much is under. The share under is the ratio of the densities.'}</p>
    </div>
  )
}

const Pipe = ({ d1, d2, y = 100 }: { d1: number; d2: number; y?: number }) => { const a = d1 * 11, b = d2 * 11; return <path d={`M0 ${y - a} H200 L250 ${y - b} H520 V${y + b} H250 L200 ${y + a} H0 Z`} className="learn-move fill-tint-1-soft stroke-tint-1" strokeWidth="4" /> }
export function HoseLab() {
  const [d2, setD2] = useState(2)
  const [on, setOn] = useState(wantsMotion)
  const t = useClock(on)
  const v2 = speedIn(1, 4, d2)
  const A1 = 16, A2 = d2 * d2, S = 225 * A1 + 295 * A2
  const n = 16
  return (
    <div className="space-y-3">
      <button type="button" onClick={() => setOn(!on)} className="block w-full"><svg viewBox="0 0 520 210" className={SVG} role="img" aria-label={`Speed goes from 1 to ${f1(v2)} meters per second`}><Pipe d1={4} d2={d2} />{Array.from({ length: n }, (_, i) => { const s = ((i / n) * S + t * 42 * A1) % S; const x = s < 225 * A1 ? s / A1 : 225 + (s - 225 * A1) / A2; const k = ((i * 7) % 5) - 2; const h = (x < 200 ? 4 : x > 250 ? d2 : 4 + ((d2 - 4) * (x - 200)) / 50) * 11 - 10; return <circle key={i} cx={x} cy={100 + (k / 2) * h} r="7" className="fill-tint-1" /> })}<text x="90" y="184" textAnchor="middle" className={label}>4 cm: 1 m/s</text><text x="400" y="184" textAnchor="middle" className={label}>{d2} cm: {f1(v2)} m/s</text></svg></button>
      <Slider label="Diameter on the right" value={d2} min={2} max={6} step={0.5} unit=" cm" onChange={setD2} color={1} />
      <p className={note}>{d2 === 4 ? 'Same width, same speed.' : d2 < 4 ? 'The same water has to get through a smaller opening, so it hurries.' : 'More room, so the water dawdles.'} Area goes with the SQUARE of the diameter: half the diameter, 4 times the speed. Tap to {on ? 'stop' : 'start'}.</p>
    </div>
  )
}

export function PipeLab() {
  const [r, setR] = useState(1)
  const [e, setE] = useState('1')
  const [l, setL] = useState('1')
  const Q = flowTimes(r, +l, +e)
  return (
    <div className="space-y-3">
      <div className="space-y-1.5"><p className={q}>What flows?</p><Chips label="Viscosity" value={e} onChange={setE} options={[{ id: '1', label: 'Water', color: 1 }, { id: '3', label: 'Blood, 3 × as thick', color: 7 }]} /></div>
      <div className="space-y-1.5"><p className={q}>How long is the pipe?</p><Chips label="Length" value={l} onChange={setL} options={[{ id: '1', label: '1 m', color: 5 }, { id: '2', label: '2 m', color: 5 }]} /></div>
      <Chart title="Flow at the same pressure drop" x={[0, 2]} y={[0, 16]} xLabel="radius (1 = standard)" yLabel="flow (1 = standard)" series={[{ id: 'q', label: 'flow, radius to the 4th', points: sample((x) => flowTimes(x, +l, +e), 0, 2), tint: 7 }]} markers={[{ x: r, y: Q, tint: 7 }]} />
      <Slider label="Radius" value={r} min={0.5} max={2} step={0.1} unit=" ×" onChange={setR} color={7} />
      <p className={note}>Flow now: {Q < 0.1 ? Q.toFixed(3) : f1(Q)} × the standard. Radius 2 gives 16 ×, radius ½ only 1/16. Length and thickness just divide.</p>
    </div>
  )
}

export function ReynoldsLab() {
  const [v, setV] = useState(0.4)
  const [fl, setFl] = useState('blood')
  const F = { blood: { rho: 1060, eta: 0.003, n: 'Blood' }, water: { rho: 1000, eta: 0.001, n: 'Water' }, honey: { rho: 1400, eta: 10, n: 'Honey' } }
  const f = F[fl as keyof typeof F]
  const re = reynolds(f.rho, v, 0.02, f.eta), say = regime(re)
  const a = say === 'smooth layers' ? 0 : say === 'in between' ? 7 : 20
  return (
    <div className="space-y-3">
      <Chips label="Fluid" value={fl} onChange={setFl} options={Object.entries(F).map(([id, x]) => ({ id, label: x.n, color: 7 }))} />
      <Frame say={`Re = ${re < 10 ? re.toFixed(1) : Math.round(re).toLocaleString('en-US')}: ${say}`} h={200}><rect x="0" y="24" width="520" height="130" className="fill-tint-1-soft" /><path d="M0 24 H520 M0 154 H520" strokeWidth="5" className="stroke-tint-1" />{[-2, -1, 0, 1, 2].map((k) => <Line key={k} d={Array.from({ length: 53 }, (_, i) => `${i ? 'L' : 'M'}${i * 10} ${(89 + k * 22 + a * Math.sin(i * (0.7 + 0.13 * k) + k * 2) * Math.cos(i * 0.31 + k)).toFixed(1)}`).join('')} c={k ? 'stroke-tint-1' : 'stroke-tint-7'} w={5} />)}</Frame>
      <Slider label="Speed in a tube 2 cm wide" value={v} min={0.05} max={1.5} step={0.05} unit=" m/s" onChange={setV} color={1} />
      <p className={note}>{a === 0 ? 'Layers slide past each other. The one in the middle is fastest, at the wall it stands still.' : a === 7 ? 'It starts to flicker. Small disturbances can tip it over.' : 'Whirls. They cost energy and make noise: a doctor hears them.'}</p>
    </div>
  )
}

export function VenturiLab() {
  const [v, setV] = useState(1)
  const v2 = speedIn(v, 4, 2), drop = pitot(v2) - pitot(v)
  const col = (x: number, h: number, base: number, c: string) => <g key={x}><rect x={x - 13} y="16" width="26" height={base - 16} className="fill-surface" opacity=".7" /><rect x={x - 13} y={base - h * 58} width="26" height={h * 58} className={`learn-move ${c}`} /><path d={`M${x - 13} 16 V${base} M${x + 13} 16 V${base}`} strokeWidth="3" className="stroke-tint-12" /></g>
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 260" className={SVG} role="img" aria-label="The column over the narrow part is lower"><path d="M0 150 H160 L200 168 H320 L360 150 H520 V230 H360 L320 210 H200 L160 230 H0 Z" className="fill-tint-1-soft stroke-tint-1" strokeWidth="4" />{col(80, 2, 150, 'fill-tint-1')}{col(260, Math.max(0, 2 - drop) + 0.31, 168, 'fill-tint-7')}{col(440, 2, 150, 'fill-tint-1')}<text x="80" y="196" textAnchor="middle" className={label}>{f1(v)} m/s</text><text x="260" y="196" textAnchor="middle" className={label}>{f1(v2)} m/s</text><text x="440" y="196" textAnchor="middle" className={label}>{f1(v)} m/s</text></svg>
      <Slider label="Speed in the wide part" value={v} min={0} max={1.5} step={0.1} unit=" m/s" onChange={setV} color={1} />
      <p className={note}>{v === 0 ? 'Water at rest: all columns equally high.' : `In the narrow part the pressure is ${f1((drop * 1e4) / 1000)} kPa lower. Pressure has turned into speed, and afterward it comes back (in an ideal fluid).`}</p>
    </div>
  )
}

export function TankLab() {
  const [h, setH] = useState(1)
  const v = jet(h), y0 = 24 + h * 88, fall = 2 - h
  const pts = Array.from({ length: 25 }, (_, i) => { const y = (fall * i) / 24; return `${i ? 'L' : 'M'}${(170 + v * Math.sqrt(y / 5) * 132).toFixed(1)} ${(y0 + y * 88).toFixed(1)}` }).join('')
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 236" className={SVG} role="img" aria-label={`The jet leaves at ${f1(v)} meters per second`}><rect x="40" y="24" width="130" height="176" className="fill-tint-1-soft" /><path d="M40 10 V200 H170 V10" fill="none" strokeWidth="6" className="stroke-tint-12" /><path d="M40 24 H170" strokeWidth="4" className="stroke-tint-1" /><Line d={pts} c="stroke-tint-1" w={7} /><path d="M20 203 H500" strokeWidth="6" className="stroke-tint-5" /><path d={`M105 28 V${y0}`} strokeWidth="3" strokeDasharray="6 5" className="stroke-tint-7" /><text x="116" y={Math.max(48, (28 + y0) / 2 + 5)} className={small}>{f1(h)} m</text><text x="400" y="60" textAnchor="middle" className={label}>{f1(v)} m/s</text></svg>
      <Slider label="Depth of the hole below the surface" value={h} min={0.1} max={1.9} step={0.1} unit=" m" onChange={setH} color={7} />
      <p className={note}>v = √(2gh): exactly as fast as something that fell from the surface. The deeper, the faster. How far the jet gets also depends on the time to fall: farthest from the middle.</p>
    </div>
  )
}

export function PitotLab() {
  const [v, setV] = useState(2)
  const h = pitot(v)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 260" className={SVG} role="img" aria-label={`difference ${Math.round(h * 100)} centimeters`}><rect y="176" width="520" height="56" className="fill-tint-1-soft" /><path d="M0 176 H188 M216 176 H288 M316 176 H520 M0 232 H520" strokeWidth="5" className="stroke-tint-1" />{[40, 110, 380, 450].map((x) => <Line key={x} d={`M${x} 205 h34 m-10 -9 l10 9 l-10 9`} c="stroke-tint-1" w={5} />)}<rect x="190" y={150 - 10} width="24" height="40" className="fill-tint-5" /><path d="M188 14 V178 M216 14 V178" strokeWidth="4" className="stroke-tint-12" /><rect x="290" y={140 - h * 145} width="24" height={78 + h * 145} className="learn-move fill-tint-7" /><path d="M288 14 V194 H262 V218 H316 V14" fill="none" strokeWidth="4" className="stroke-tint-12" /><rect x="262" y="196" width="30" height="20" className="fill-tint-7" /><text x="180" y="60" textAnchor="end" className={small}>pressure only</text><text x="326" y="60" className={small}>pressure plus impact</text></svg>
      <Slider label="Speed of the flow" value={v} min={0} max={4} step={0.5} unit=" m/s" onChange={setV} color={1} />
      <p className={note}>Difference: {f1(h * 100)} cm. At twice the speed it’s 4 times as much, because h = v² / 2g. Airplanes measure their speed like this.</p>
    </div>
  )
}

export function MeniscusLab() {
  const [id, setId] = useState('water')
  const M = { water: { n: 'Water', y: 88, b: 26, c: 'fill-tint-1', t: 'Water likes glass better than itself: adhesion wins. It climbs, and the surface is hollow (concave). Read the bottom of the curve.' }, soap: { n: 'Water with soap', y: 138, b: 16, c: 'fill-tint-5', t: 'Soap loosens the hold of the surface. The tension falls, and the water climbs less.' }, mercury: { n: 'Mercury', y: 204, b: -24, c: 'fill-tint-12', t: 'Mercury likes itself better than glass: cohesion wins. It is pushed down, and the surface bulges (convex).' } }
  const m = M[id as keyof typeof M]
  return (
    <div className="space-y-3">
      <Chips label="Liquid" value={id} onChange={setId} options={Object.entries(M).map(([k, x]) => ({ id: k, label: x.n, color: 1 }))} />
      <svg viewBox="0 0 520 270" className={SVG} role="img" aria-label={m.n}><g key={id} className="learn-in"><rect x="90" y="176" width="340" height="80" className={m.c} opacity=".45" /><path d={`M224 254 V${m.y} Q260 ${m.y + 2 * m.b} 296 ${m.y} V254 Z`} className={m.c} /></g><path d="M224 24 V240 M296 24 V240" strokeWidth="6" className="stroke-tint-12" /><path d="M90 150 V256 H430 V150" fill="none" strokeWidth="6" className="stroke-tint-12" /><text x="312" y="60" className={small}>thin glass tube</text></svg>
      <p className={note}>{m.t}</p>
    </div>
  )
}

export function MeterTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Pressure along a level pipe. Measured values are practice data.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line text-left">{['Place', 'Diameter', 'Pressure (kPa)'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{[['Before', METER.d1, METER.wide], ['Throat', METER.d2, METER.throat], ['After', METER.d1, METER.after]].map(([a, b, c]) => <tr key={a} className="border-b border-line/60"><td className="px-1 py-1.5">{a}</td><td className="px-1 py-1.5">{b} cm</td><td className="px-1 py-1.5">{(Number(c) / 1000).toFixed(1)}</td></tr>)}</tbody></table>
      <p className="mt-2 text-sm text-ink">Speed before the throat: 1 m/s. Water: 1,000 kg/m³.</p>
    </figure>
  )
}
