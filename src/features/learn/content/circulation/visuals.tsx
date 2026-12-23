import { useState, type ReactNode } from 'react'
import { Slider } from '@/features/lab/Controls'
import { cardiacOutput, DRUG, leak, meanPressure, netOut, STOPS, tap, totalArea } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Line = ({ d, c, w = 9 }: { d: string; c: string; w?: number }) => <path d={d} fill="none" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" className={c} />
const Arrow = ({ x, y, len, c, down }: { x: number; y: number; len: number; c: string; down?: boolean }) => { const s = down ? 1 : -1; return len < 4 ? null : <path d={`M${x} ${y} v${s * len} m-9 ${-s * 11} l9 ${s * 11} l9 ${-s * 11}`} fill="none" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" className={`learn-move ${c}`} /> }
const f1 = (x: number) => (Math.round(x * 10) / 10).toLocaleString('en-US')

export function RideLab() {
  const [i, setI] = useState(0)
  const s = STOPS[i], a = totalArea(s.v)
  const X = (k: number) => 44 + k * 62, Y = (p: number) => 150 - p * 1.05
  const log = (v: number, lo: number, hi: number) => Math.max(0.03, (Math.log10(v) - lo) / (hi - lo))
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 270" className={SVG} role="img" aria-label={`${s.name}: ${s.p} millimeters of mercury, ${s.v} centimeters per second`}>
        <path d={STOPS.map((o, k) => `${k ? 'L' : 'M'}${X(k)} ${Y(o.p)}`).join('') + `L${X(7)} 156 L${X(0)} 156 Z`} className="fill-tint-7-soft" /><Line d={STOPS.map((o, k) => `${k ? 'L' : 'M'}${X(k)} ${Y(o.p)}`).join('')} c="stroke-tint-7" w={5} />
        <g className="learn-move" style={{ transform: `translate(${X(i)}px, ${Y(s.p)}px)` }}><circle r="17" className="fill-tint-7" /><circle r="7" className="fill-surface" opacity=".55" /></g><text x="280" y="36" className={label}>{s.name}</text><text x="280" y="58" className={small}>pressure: {s.p} mm Hg</text>
        <text x="44" y="190" className={small}>speed</text><rect x="126" y="178" width={log(s.v, -1.5, 1.6) * 250} height="15" rx="7" className="learn-move fill-tint-1" /><text x="396" y="191" className={label}>{s.v} cm/s</text>
        <text x="44" y="222" className={small}>total area</text><rect x="126" y="210" width={log(a, 0.2, 3.2) * 250} height="15" rx="7" className="learn-move fill-tint-5" /><text x="396" y="223" className={label}>{a < 10 ? f1(a) : Math.round(a / 10) * 10} cm²</text><text x="260" y="256" textAnchor="middle" className={small}>bars on a log scale, typical rounded values</text>
      </svg>
      <Slider label="Stop" value={i + 1} min={1} max={8} step={1} onChange={(n) => setI(n - 1)} color={7} />
      <p className={note}>{s.say}</p>
    </div>
  )
}

export function BranchSteps({ step }: { step: number }) {
  const say = ['one vessel: small area', 'branches: each thinner, together wider', 'capillaries: enormous total area', 'collected again: faster'][step]
  const n = [1, 3, 9, 2][step], w = [44, 24, 9, 34][step]
  return <Frame say={say} h={250}><g key={step} className="learn-in">{Array.from({ length: n }, (_, i) => { const y = 108 + (i - (n - 1) / 2) * ([0, 56, 20, 70][step]); return <g key={i}><path d={`M60 ${y} H460`} strokeWidth={w} className={step === 3 ? 'stroke-tint-1' : 'stroke-tint-7'} />{Array.from({ length: [3, 4, 9, 3][step] }, (_, k) => <circle key={k} cx={90 + k * [150, 105, 42, 150][step]} cy={y} r={step === 2 ? 3.5 : 7} className="fill-surface" />)}</g> })}</g></Frame>
}

export function TapLab() {
  const [r, setR] = useState(1)
  const t = tap(r)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 200" className={SVG} role="img" aria-label={`flow ${f1(t.flow)} liters per minute`}><path d={`M0 60 H160 L200 ${100 - 26 * r} H300 L340 60 H520 V140 H340 L300 ${100 + 26 * r} H200 L160 140 H0 Z`} className="learn-move fill-tint-7-soft stroke-tint-7" strokeWidth="4" />{[214, 250, 286].map((x) => <ellipse key={x} cx={x} cy="100" rx="8" ry={26 * r + 9} fill="none" strokeWidth="6" className="learn-move stroke-tint-2" />)}<text x="80" y="105" textAnchor="middle" className={label}>93 mm Hg</text><text x="430" y="105" textAnchor="middle" className={label}>{Math.round(t.capillary)} mm Hg</text><text x="250" y="22" textAnchor="middle" className={small}>arteriole with muscle rings</text><text x="430" y="164" textAnchor="middle" className={small}>capillaries</text><text x="250" y="186" textAnchor="middle" className={label}>flow: {f1(t.flow)} L/min</text></svg>
      <Slider label="Radius of the arterioles" value={r} min={0.6} max={1.4} step={0.1} unit=" ×" onChange={setR} color={2} />
      <p className={note}>{r === 1 ? 'At rest: about 5 liters per minute.' : r > 1 ? 'Tap open (vasodilation): more flow, and more pressure arrives in the capillaries.' : 'Tap nearly shut (vasoconstriction): resistance jumps with the 4th power, little arrives behind.'} <span className="text-muted">Simplified: arterial pressure held steady.</span></p>
    </div>
  )
}

export function MapLab() {
  const [s, setS] = useState(120)
  const [d, setD] = useState(80)
  const lo = Math.min(d, s - 10), m = meanPressure(s, lo)
  const y = (p: number) => 200 - (p - 30) * 1.05
  const beat = (x0: number) => `L${x0 + 22} ${y(s)} Q${x0 + 40} ${y(s) + 6} ${x0 + 52} ${y(lo + (s - lo) * 0.45)} L${x0 + 60} ${y(lo + (s - lo) * 0.5)} L${x0 + 150} ${y(lo)}`
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 220" className={SVG} role="img" aria-label={`mean pressure ${Math.round(m)}`}><path d={`M20 ${y(s)} H480`} strokeWidth="2" strokeDasharray="5 6" className="stroke-tint-7" /><path d={`M20 ${y(lo)} H480`} strokeWidth="2" strokeDasharray="5 6" className="stroke-tint-1" /><path d={`M20 ${y(m)} H480`} strokeWidth="4" className="stroke-tint-5" /><Line d={`M20 ${y(lo)} ${beat(20)} ${beat(170)} ${beat(320)}`} c="stroke-tint-7" w={5} /><text x="486" y={y(s) + 4} className={small}>{s}</text><text x="486" y={y(lo) + 6} className={small}>{lo}</text><text x="486" y={y(m) + 5} className="fill-tint-5 text-[14px] font-bold">{Math.round(m)}</text></svg>
      <Slider label="Systolic (top)" value={s} min={90} max={180} step={2} onChange={setS} color={7} />
      <Slider label="Diastolic (bottom)" value={d} min={40} max={110} step={2} onChange={setD} color={1} />
      <p className={note}>Pulse pressure: {s} − {lo} = {s - lo}. Mean: {lo} + {s - lo} / 3 = {Math.round(m)} mm Hg. Not the middle, because the heart rests longer than it pushes.</p>
    </div>
  )
}

export function LoopHeart({ step }: { step: number }) {
  const say = ['filling: volume rises, pressure hardly', 'all valves shut, pressure shoots up', 'ejection: 70 mL go out', 'relaxing, valves shut again'][step]
  const P: [string, string][] = [['M190 196 Q300 200 400 184', 'stroke-tint-1'], ['M400 184 V92', 'stroke-tint-4'], ['M400 92 Q300 30 190 74', 'stroke-tint-7'], ['M190 74 V196', 'stroke-tint-2']]
  return <Frame say={say} h={280}><path d="M120 24 V220 H460" fill="none" strokeWidth="4" className="stroke-tint-12" /><text x="112" y="40" textAnchor="end" className={small}>pressure</text><text x="460" y="240" textAnchor="end" className={small}>volume</text>{P.map(([d, c], i) => <g key={i} opacity={i === step ? 1 : 0.35}><Line d={d} c={c} w={i === step ? 11 : 6} /></g>)}<text x="190" y="240" textAnchor="middle" className={small}>50 mL</text><text x="400" y="216" textAnchor="middle" className={small}>120 mL</text><text x="296" y="136" textAnchor="middle" className={label}>area = work</text></Frame>
}

export function LeakLab() {
  const [p, setP] = useState(30)
  const [pr, setPr] = useState(23)
  const net = leak(p, pr)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 220" className={SVG} role="img" aria-label={`net ${net} on average`}><rect y="80" width="520" height="60" className="fill-tint-7-soft" /><path d="M0 80 H520 M0 140 H520" strokeWidth="5" strokeDasharray="30 8" className="stroke-tint-7" /><text x="12" y="115" className={small}>arteriole</text><text x="508" y="115" textAnchor="end" className={small}>venule</text>{[0, 0.25, 0.5, 0.75, 1].map((x) => { const n = netOut(x, p, pr); const px = 100 + x * 320; return n >= 0 ? <Arrow key={x} x={px} y={74} len={Math.min(62, n * 4)} c="stroke-tint-4" /> : <Arrow key={x} x={px} y={74 - Math.min(62, -n * 4)} len={Math.min(62, -n * 4)} c="stroke-tint-1" down /> })}<text x="260" y="176" textAnchor="middle" className={label}>{net > 3 ? 'fluid collects in the tissue: swelling' : net < -3 ? 'fluid is drawn into the blood' : 'in balance'}</text><text x="260" y="200" textAnchor="middle" className={small}>orange: out. blue: in.</text></svg>
      <Slider label="Blood pressure at the start" value={p} min={16} max={44} step={1} unit=" mm Hg" onChange={setP} color={4} />
      <Slider label="Pull of the plasma proteins" value={pr} min={10} max={36} step={1} unit=" mm Hg" onChange={setPr} color={1} />
      <p className={note}>Fluid pressure pushes out and falls along the way. Protein pulls in and stays the same. {pr < 18 ? 'With little protein (liver disease, starvation) the pull is missing.' : p > 36 ? 'High pressure, for example when a vein is blocked, pushes too much out.' : ''}</p>
    </div>
  )
}

export function ValveSteps({ step }: { step: number }) {
  const say = ['the calf muscle is relaxed: blood waits', 'the muscle squeezes: only up is open', 'relaxed again: the valve below closes', 'broken valves: blood pools, veins bulge'][step]
  const w = [30, 13, 26, 44][step]
  const v = (y: number, open: boolean) => <Line d={open ? `M${260 - w} ${y} L${260 - 8} ${y - 24} M${260 + w} ${y} L${260 + 8} ${y - 24}` : `M${260 - w} ${y} L260 ${y - 16} L${260 + w} ${y}`} c="stroke-tint-6" w={6} />
  return <Frame say={say} h={290}><path d={`M${260 - w} 16 V240 M${260 + w} 16 V240`} strokeWidth="6" className="stroke-tint-1" /><rect x={260 - w} y="16" width={w * 2} height="224" className="fill-tint-1" opacity=".3" />{step < 3 && <>{v(84, step === 1)}{v(196, false)}</>}{[-1, 1].map((s) => <ellipse key={s} cx={260 + s * (w + (step === 1 ? 46 : 38))} cy="140" rx={step === 1 ? 40 : 26} ry="76" className="learn-move fill-tint-7" opacity=".8" />)}{step === 1 && <Arrow x={260} y={150} len={110} c="stroke-tint-5" />}{step === 3 && <Arrow x={260} y={60} len={120} c="stroke-tint-7" down />}</Frame>
}

export function DrugTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Before and after a drug. Practice data made for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line text-left">{['', 'Before', 'After'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{([['Mean arterial pressure (mm Hg)', DRUG.before.map, DRUG.after.map], ['Cardiac output (L/min)', DRUG.before.co, DRUG.after.co], ['Pressure in the capillaries (mm Hg)', DRUG.before.cap, DRUG.after.cap]] as [string, number, number][]).map(([a, b, c]) => <tr key={a} className="border-b border-line/60"><td className="px-1 py-1.5">{a}</td><td className="px-1 py-1.5">{b}</td><td className="px-1 py-1.5">{c}</td></tr>)}</tbody></table>
    </figure>
  )
}

export function OutputLab() {
  const [r, setR] = useState(70)
  const [s, setS] = useState(70)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 110" className={SVG} role="img" aria-label={`${f1(cardiacOutput(r, s))} liters per minute`}><text x="260" y="58" textAnchor="middle" className="fill-ink text-[34px] font-bold">{f1(cardiacOutput(r, s))} L/min</text><text x="260" y="86" textAnchor="middle" className={small}>{r} beats × {s} mL</text></svg>
      <Slider label="Beats per minute" value={r} min={40} max={190} step={5} onChange={setR} color={7} />
      <Slider label="Stroke volume" value={s} min={40} max={160} step={5} unit=" mL" onChange={setS} color={4} />
      <p className={note}>You have about 5 liters of blood. At rest, all of it goes round once a minute. A trained heart at full effort can manage 20 and more.</p>
    </div>
  )
}
