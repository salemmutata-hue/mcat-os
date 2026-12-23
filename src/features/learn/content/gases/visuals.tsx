import { useState, type ReactNode } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { useClock, wantsMotion } from '../../useClock'
import { column, GASES, graham, heat, maxwell, partials, pressure, squeeze, volume, vrms } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const mark = 'fill-surface text-[13px] font-bold'
const q = 'text-sm font-semibold text-ink'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const f1 = (x: number) => (Math.round(x * 10) / 10).toLocaleString('en-US')

export function BarometerLab() {
  const [p, setP] = useState(760)
  const [l, setL] = useState('hg')
  const hg = l === 'hg'
  const m = column(p, hg ? 13600 : 1000), h = p * 0.2
  return (
    <div className="space-y-3">
      <Chips label="Liquid" value={l} onChange={setL} options={[{ id: 'hg', label: 'Mercury', color: 12 }, { id: 'w', label: 'Water', color: 1 }]} />
      <svg viewBox="0 0 520 270" className={SVG} role="img" aria-label={`column ${m.toFixed(2)} meters`}><rect x="120" y="206" width="230" height="44" className={hg ? 'fill-tint-12' : 'fill-tint-1'} /><path d="M120 180 V250 H350 V180" fill="none" strokeWidth="5" className="stroke-ink" /><rect x="220" y={206 - h} width="30" height={h + 24} className={`learn-move ${hg ? 'fill-tint-12' : 'fill-tint-1'}`} /><path d="M218 232 V20 H252 V232" fill="none" strokeWidth="4" className="stroke-ink" /><text x="264" y="34" className={small}>nothing here (vacuum)</text><path d={`M200 ${206 - h} V206 m-6 0 h12 m-12 ${-h} h12`} strokeWidth="3" className="learn-move stroke-tint-7" /><text x="188" y={212 - h / 2} textAnchor="end" className={label}>{hg ? `${p} mm` : `${m.toFixed(1)} m`}</text>{[150, 300].map((x) => <path key={x} d={`M${x} 140 V192 m-8 -10 l8 10 l8 -10`} fill="none" strokeWidth="6" strokeLinecap="round" className="stroke-tint-5" />)}<text x="318" y="150" className={small}>air presses</text></svg>
      <Slider label="Air pressure" value={p} min={500} max={800} step={10} unit=" mm Hg" onChange={setP} color={5} hint="Sea level 760. On a 3,000 m mountain about 530." />
      <p className={note}>{hg ? 'The air holds up the column. When it presses less, the mercury sinks. The width of the tube doesn’t matter.' : 'Water is 13.6 times lighter, so the column is 13.6 times taller. (Drawn shorter here.) That’s why no pump can SUCK water higher than about 10 m.'}</p>
    </div>
  )
}

const fold = (x: number, w: number) => { const m = ((x % (2 * w)) + 2 * w) % (2 * w); return m > w ? 2 * w - m : m }
export function PistonLab() {
  const [T, setT] = useState(300)
  const [n, setN] = useState(1)
  const [mode, setMode] = useState('free')
  const [on, setOn] = useState(wantsMotion)
  const t = useClock(on)
  const free = mode === 'free'
  const V = free ? volume(n, T, 1) : 24.6, P = free ? 1 : pressure(n, T, 24.6)
  const w = 40 + V * 5.2, s = Math.sqrt(T / 300) * 90
  const count = Math.round(n * 12)
  return (
    <div className="space-y-3">
      <div className="space-y-1.5"><p className={q}>The piston is</p><Chips label="The piston is" value={mode} onChange={setMode} options={[{ id: 'free', label: 'free (pressure stays)', color: 5 }, { id: 'locked', label: 'locked (volume stays)', color: 7 }]} /></div>
      <button type="button" onClick={() => setOn(!on)} className="block w-full"><svg viewBox="0 0 520 210" className={SVG} role="img" aria-label={`${f1(V)} liters, ${f1(P)} atmospheres`}><path d="M500 30 H20 V150 H500" fill="none" strokeWidth="6" className="stroke-ink" /><rect x="23" y="33" width={w} height="114" className="fill-tint-6-soft" /><rect x={23 + w} y="33" width="18" height="114" className="fill-tint-12" />{!free && <path d={`M${41 + w} 50 h22 M${41 + w} 130 h22`} strokeWidth="9" className="stroke-tint-7" />}{Array.from({ length: count }, (_, i) => { const a = i * 2.4 + 0.5; return <circle key={i} cx={31 + fold(((i * 0.618 + 0.1) % 1) * (w - 16) + t * s * Math.cos(a), w - 16)} cy={41 + fold(((i * 0.382 * 1.9 + 0.3) % 1) * 98 + t * s * Math.sin(a), 98)} r="6" className="fill-tint-4" /> })}<text x="150" y="184" textAnchor="middle" className={label}>{f1(V)} L</text><text x="370" y="184" textAnchor="middle" className={label}>{P.toFixed(2)} atm</text></svg></button>
      <Slider label="Temperature" value={T} min={150} max={600} step={25} unit=" K" onChange={setT} color={7} />
      <Slider label="Amount" value={n} min={0.5} max={1.5} step={0.25} unit=" mol" onChange={setN} color={4} />
      <p className={note}>{free ? 'Free piston: twice the kelvins, twice the volume (Charles). Twice the moles, twice the volume (Avogadro).' : 'Locked: hotter particles hit harder and more often, so pressure rises with the kelvins.'} Tap the picture to {on ? 'stop' : 'start'} it.</p>
    </div>
  )
}

export function BoyleLab() {
  const [V, setV] = useState(10)
  const c = 20
  return (
    <div className="space-y-3">
      <Chart title="Boyle, at one temperature" x={[0, 20]} y={[0, 11]} xLabel="volume (L)" yLabel="pressure (atm)" series={[{ id: 'p', label: 'P · V = 20', points: sample((v) => c / v, 1.85, 20), tint: 1 }]} markers={[{ x: V, y: c / V, tint: 7 }]} />
      <Slider label="Volume" value={V} min={2} max={20} step={1} unit=" L" onChange={setV} color={1} />
      <p className={note}>{f1(c / V)} atm × {V} L = 20. Half the volume, double the pressure. The product stays.</p>
    </div>
  )
}

export function SpeedLab() {
  const [T, setT] = useState(600)
  const [g, setG] = useState('N2')
  const G = GASES.find((x) => x.id === g)!
  const top = maxwell(Math.sqrt((2 * vrms(G.M, 200) ** 2) / 3), G.M, 200) * 1100
  const xm = Math.ceil((vrms(G.M, 900) * 2) / 500) * 500
  return (
    <div className="space-y-3">
      <Chips label="Gas" value={g} onChange={setG} options={GASES.map((x) => ({ id: x.id, label: `${x.name} (${x.M} g/mol)`, color: x.tint }))} />
      <Chart title="Who is how fast?" x={[0, xm]} y={[0, top]} xLabel="speed (m/s)" yLabel="share of particles" series={[{ id: 'c', label: 'at 300 K', points: sample((v) => maxwell(v, G.M, 300) * 1000, 0, xm), tint: 12, dashed: true }, { id: 'h', label: `at ${T} K`, points: sample((v) => maxwell(v, G.M, T) * 1000, 0, xm), tint: G.tint as 1 }]} vLines={[{ at: vrms(G.M, T), label: `${Math.round(vrms(G.M, T))} m/s`, tint: 5 }]} />
      <Slider label="Temperature" value={T} min={200} max={900} step={50} unit=" K" onChange={setT} color={7} />
      <p className={note}>Hotter: the curve gets flatter, wider, and moves to the right. The area stays the same (all particles). Switch the gas and look at the x axis: light ones are much faster at the same temperature.</p>
    </div>
  )
}

export function HeatLab() {
  const [o, setO] = useState('no')
  const s = heat(o === 'yes')
  return (
    <div className="space-y-3">
      <div className="space-y-1.5"><p className={q}>May the piston move?</p><Chips label="May the piston move?" value={o} onChange={setO} options={[{ id: 'no', label: 'No (constant volume)', color: 7 }, { id: 'yes', label: 'Yes (constant pressure)', color: 5 }]} /></div>
      <svg viewBox="0 0 520 170" className={SVG} role="img" aria-label={`${s.inner} joules warm the gas, ${s.work} joules do work`}><rect x="60" y="50" width={s.inner * 4} height="46" className="learn-move fill-tint-7" /><rect x={60 + s.inner * 4} y="50" width={s.work * 4} height="46" className="learn-move fill-tint-5" /><text x={60 + s.inner * 2} y="79" textAnchor="middle" className={mark}>{s.inner} J warm it</text>{s.work > 0 && <text x={60 + s.inner * 4 + s.work * 2} y="79" textAnchor="middle" className={mark}>{s.work} J push</text>}<text x="260" y="34" textAnchor="middle" className={small}>100 J of heat for 1 mol of helium</text><text x="260" y="138" textAnchor="middle" className={label}>gets {f1(s.rise)} K warmer</text></svg>
      <p className={note}>{o === 'yes' ? 'Part of the heat lifts the piston. For the same warming you need MORE heat: Cp is greater than Cv.' : 'Nothing moves, so all the heat goes into the motion of the particles.'}</p>
    </div>
  )
}

export function RaceLab() {
  const [t, setT] = useState(3)
  const G = [{ n: 'H₂', M: 2, c: 'fill-tint-4' }, { n: 'CH₄', M: 16, c: 'fill-tint-5' }, { n: 'SO₂', M: 64, c: 'fill-tint-7' }]
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 210" className={SVG} role="img" aria-label="Three gases leaking at different speeds">{G.map((g, i) => { const r = graham(g.M, 64); return <g key={g.n}><text x="22" y={52 + i * 62} className={label}>{g.n}</text><text x="22" y={70 + i * 62} className={small}>{g.M} g/mol</text><path d={`M110 ${50 + i * 62} H500`} strokeWidth="3" className="stroke-line" /><rect x="110" y={38 + i * 62} width={r * t * 12} height="24" rx="8" className={`learn-move ${g.c}`} /><text x={122 + r * t * 12} y={56 + i * 62} className={small}>{f1(r)} ×</text></g> })}</svg>
      <Slider label="Time" value={t} min={0} max={5} step={0.5} unit=" min" onChange={setT} color={4} />
      <p className={note}>Graham: speed goes with 1/√M. CH₄ is 4 times lighter than SO₂ and only TWICE as fast. H₂ is 32 times lighter: 5.7 times.</p>
    </div>
  )
}

export function MixLab() {
  const [n, setN] = useState([1, 4, 0])
  const [P, setP] = useState(1)
  const p = partials(n, P), c = ['fill-tint-7', 'fill-tint-1', 'fill-tint-4'], names = ['O₂', 'N₂', 'He']
  let x = 40
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 150" className={SVG} role="img" aria-label={names.map((g, i) => `${g} ${p[i].toFixed(2)} atm`).join(', ')}>{names.map((g, i) => { const w = (p[i] / P) * 440, at = x; x += w; return <g key={g}><rect x={at} y="36" width={w} height="44" className={`learn-move ${c[i]}`} />{w > 44 && <text x={at + w / 2} y="63" textAnchor="middle" className={mark}>{g}</text>}</g> })}{names.map((g, i) => <text key={g} x={110 + i * 150} y="112" textAnchor="middle" className={label}>{g}: {p[i].toFixed(2)} atm</text>)}<text x="260" y="136" textAnchor="middle" className={small}>together {f1(P)} atm</text></svg>
      {names.map((g, i) => <Slider key={g} label={`${g}, moles`} value={n[i]} min={0} max={5} step={1} onChange={(v) => setN(n.map((o, k) => (k === i && (v > 0 || n.some((m, j) => j !== i && m > 0)) ? v : o)))} color={[7, 1, 4][i] as 1} />)}
      <Slider label="Total pressure" value={P} min={1} max={6} step={0.5} unit=" atm" onChange={setP} color={5} />
      <p className={note}>Each gas acts as if it were alone. Its share of the pressure is its share of the MOLES, no matter how heavy it is.</p>
    </div>
  )
}

export function BendsSteps({ step }: { step: number }) {
  const say = ['surface: little gas dissolved', 'deep: high pressure pushes gas into the blood', 'up slowly: it leaves through the lungs', 'up too fast: bubbles, as in a soda bottle'][step]
  const n = [4, 18, 8, 14][step]
  return <Frame say={say} h={250}><rect x="90" y="30" width="340" height="60" className="fill-tint-1-soft" /><rect x="90" y="90" width="340" height="120" className="fill-tint-7-soft" /><path d="M90 90 H430" strokeWidth="4" className="stroke-tint-7" />{Array.from({ length: [4, 14, 8, 4][step] }, (_, i) => <circle key={i} cx={106 + ((i * 73) % 310)} cy={42 + ((i * 29) % 38)} r="5" className="fill-tint-1" />)}<g key={step} className="learn-in">{Array.from({ length: n }, (_, i) => <circle key={i} cx={108 + ((i * 97) % 306)} cy={106 + ((i * 41) % 90)} r={step === 3 ? 9 + (i % 3) * 4 : 5} strokeWidth="3" className={step === 3 ? 'fill-surface stroke-tint-1' : 'fill-tint-1'} />)}</g><text x="82" y="64" textAnchor="end" className={small}>lungs</text><text x="82" y="154" textAnchor="end" className={small}>blood</text><text x="440" y="64" className={small}>{['1 atm', '4 atm', '2 atm', '1 atm'][step]}</text></Frame>
}

export function RealLab() {
  const [T, setT] = useState(350)
  const [g, setG] = useState('CO2')
  const G = GASES.find((x) => x.id === g)!
  return (
    <div className="space-y-3">
      <Chips label="Gas" value={g} onChange={setG} options={GASES.map((x) => ({ id: x.id, label: x.name, color: x.tint }))} />
      <Chart title="How far from ideal? (van der Waals)" x={[0, 800]} y={[0, 2.4]} xLabel="pressure (atm)" yLabel="real / ideal volume" series={[{ id: 'g', label: G.name, points: squeeze(T, G.a, G.b), tint: G.tint as 1 }]} hLines={[{ at: 1, label: 'ideal', tint: 12 }]} />
      <Slider label="Temperature" value={T} min={320} max={900} step={10} unit=" K" onChange={setT} color={7} />
      <p className={note}>Below 1: the particles pull on each other and the gas is smaller than expected. Above 1: they have no more room, their own size counts. On the far left (low pressure) every gas is almost ideal, and heat helps too.{g === 'He' && ' Helium hardly attracts at all, so only its size shows.'}</p>
    </div>
  )
}

export function StickySteps({ step }: { step: number }) {
  const say = ['ideal: points that ignore each other', 'a: they pull each other, hit the wall more softly', 'b: they take up room themselves', 'both corrections: van der Waals'][step]
  const P: [number, number][] = [[170, 70], [250, 56], [330, 90], [200, 140], [290, 150], [370, 170], [150, 190], [250, 200]]
  return <Frame say={say} h={280}><rect x="120" y="26" width="290" height="206" rx="8" className="fill-tint-6-soft stroke-ink" strokeWidth="4" />{(step === 1 || step === 3) && <g className="learn-in">{[[0, 1], [1, 2], [0, 3], [3, 4], [4, 5], [3, 6], [4, 7], [2, 4]].map(([a, b]) => <path key={`${a}${b}`} d={`M${P[a][0]} ${P[a][1]} L${P[b][0]} ${P[b][1]}`} strokeWidth="4" strokeDasharray="7 7" className="stroke-tint-5" />)}</g>}{P.map(([x, y], i) => <circle key={i} cx={x} cy={y} r={step >= 2 ? 22 : 7} className="learn-move fill-tint-4" />)}</Frame>
}

export function TankTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. The tank. Practice data made for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><tbody>{[['Volume', '12 L'], ['Pressure', '200 atm'], ['Temperature', '300 K'], ['Contents', '32% O₂, 68% N₂ (by moles)'], ['Planned depth', '30 m (4 atm in all)']].map(([a, b]) => <tr key={a} className="border-b border-line/60"><td className="px-1 py-1.5">{a}</td><td className="px-1 py-1.5">{b}</td></tr>)}</tbody></table>
    </figure>
  )
}
