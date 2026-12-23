import { useState, type ReactNode } from 'react'
import { Chips, Slider } from '@/features/lab/Controls'
import { Chart, sample } from '@/features/lab/Chart'
import { carbShare, hormones, mass, MENU, PAIRS, phase, supply, type Organ, type State } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const mark = 'fill-surface text-[13px] font-bold'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Line = ({ d, c, w = 9 }: { d: string; c: string; w?: number }) => <path d={d} fill="none" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" className={c} />

export function ClockLab() {
  const [t, setT] = useState(2)
  const s = supply(t), p = phase(t)
  return (
    <div className="space-y-3">
      <Chart title="Where does blood sugar come from?" x={[0, 48]} y={[0, 100]} xLabel="hours after a meal" yLabel="% of supply" series={[{ id: 'f', label: 'food', points: sample((x) => supply(x).food, 0, 48), tint: 5 }, { id: 'g', label: 'liver glycogen', points: sample((x) => supply(x).glycogen, 0, 48), tint: 1 }, { id: 'n', label: 'newly made', points: sample((x) => supply(x).gluconeogenesis, 0, 48), tint: 7 }]} vLines={[{ at: t, label: `${t} h`, tint: 12 }]} />
      <Slider label="Hours" value={t} min={0} max={48} step={1} onChange={setT} color={12} />
      <p className={note}><b>{p === 'fed' ? 'Fed.' : p === 'fasting' ? 'Fasting.' : 'Starting to starve.'}</b> Food {s.food.toFixed(0)}%, glycogen {s.glycogen.toFixed(0)}%, newly made {s.gluconeogenesis.toFixed(0)}%. {p === 'fed' ? 'Insulin rules.' : p === 'fasting' ? 'Glucagon rules. Fat tissue releases fatty acids.' : 'Liver glycogen is almost gone. Ketone bodies rise.'} <span className="text-muted">Sketched curves, not measurements.</span></p>
    </div>
  )
}

export function SeesawSteps({ step }: { step: number }) {
  const say = ['after breakfast: insulin', 'hours later: glucagon', 'fright: epinephrine', 'days of stress: cortisol'][step]
  const L = [['glucose into muscle and fat (GLUT4)', 'glycogen, fat and protein are built'], ['liver: glycogen out, new glucose made', 'fat tissue: fatty acids out'], ['liver AND muscle: glycogen out', 'fat tissue: fatty acids out'], ['protein broken down, new glucose made', 'glucagon and epinephrine work better']][step]
  const up = step === 0
  return <Frame say={say} h={270}><g className="learn-move" style={{ transform: `rotate(${up ? 9 : -9}deg)`, transformOrigin: '260px 96px' }}><rect x="80" y="90" width="360" height="12" rx="6" className="fill-tint-12" /><circle cx="118" cy="62" r="28" className="fill-tint-7" /><text x="118" y="67" textAnchor="middle" className={mark}>burn</text><circle cx="402" cy="62" r="28" className="fill-tint-5" /><text x="402" y="67" textAnchor="middle" className={mark}>store</text></g><path d="M260 100 L232 150 H288 Z" className="fill-tint-4" /><text x="260" y="186" textAnchor="middle" className={label}>{L[0]}</text><text x="260" y="214" textAnchor="middle" className={label}>{L[1]}</text></Frame>
}

export function HormoneLab() {
  const [t, setT] = useState(1)
  const v = hormones(t), open = Math.round(v.insulin / 20)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 190" className={SVG} role="img" aria-label={`insulin ${v.insulin.toFixed(0)}, ${open} of 5 carriers in the membrane`}><text x="260" y="24" textAnchor="middle" className={small}>muscle or fat cell</text><path d="M30 60 H490" strokeWidth="14" className="stroke-tint-4" opacity=".5" />{[0, 1, 2, 3, 4].map((i) => <g key={i} className="learn-move" style={{ transform: `translate(${80 + i * 90}px, ${i < open ? 60 : 140}px)` }}><rect x="-24" y="-17" width="48" height="34" rx="12" className={i < open ? 'fill-tint-5' : 'fill-tint-12'} /><text y="5" textAnchor="middle" className="fill-surface text-[11px] font-bold">GLUT4</text></g>)}</svg>
      <Slider label="Hours after a meal" value={t} min={0} max={8} step={0.5} onChange={setT} color={12} />
      <p className={note}>Insulin {v.insulin.toFixed(0)}, glucagon {v.glucagon.toFixed(0)} (of 100). {open > 2 ? 'Insulin has GLUT4 moved to the surface. Glucose flows in.' : 'GLUT4 waits inside. The glucose stays in the blood for brain and red cells.'} <span className="text-muted">Sketch.</span></p>
    </div>
  )
}

export function MenuLab() {
  const [o, setO] = useState<Organ>('muscle')
  const [s, setS] = useState<State>('fed')
  const m = MENU[o]
  return (
    <div className="space-y-3">
      <Chips label="Organ" value={o} onChange={(v) => setO(v as Organ)} options={(Object.keys(MENU) as Organ[]).map((id) => ({ id, label: id, color: 4 }))} />
      <Chips label="State" value={s} onChange={(v) => setS(v as State)} options={[{ id: 'fed', label: 'after a meal', color: 5 }, { id: 'fasting', label: 'overnight', color: 1 }, { id: 'starved', label: 'after days', color: 2 }, { id: 'sprint', label: 'sprint', color: 7 }]} />
      <div className="grid gap-2 sm:grid-cols-2"><div className="rounded-xl bg-tint-5-soft p-3 text-sm text-ink"><p className="font-semibold">On the plate</p><p>{m.eats[s]}</p></div><div className="rounded-xl bg-tint-1-soft p-3 text-sm text-ink"><p className="font-semibold">What it does</p><p>{m.does[s]}</p></div></div>
      <p className={note}>{m.note}</p>
    </div>
  )
}

export function BreathLab() {
  const [r, setR] = useState(0.82)
  const c = 100 * carbShare(r)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 110" className={SVG} role="img" aria-label={`${c.toFixed(0)}% carbohydrate`}><rect x="30" y="30" width={4.6 * c} height="34" rx="10" className="learn-move fill-tint-1" /><rect x={30 + 4.6 * c} y="30" width={4.6 * (100 - c)} height="34" rx="10" className="learn-move fill-tint-6" /><text x="260" y="92" textAnchor="middle" className={label}>{c.toFixed(0)}% carbohydrate, {(100 - c).toFixed(0)}% fat</text></svg>
      <Slider label="CO₂ breathed out ÷ O₂ used" value={r} min={0.7} max={1} step={0.01} onChange={setR} color={7} />
      <p className={note}>{r > 0.95 ? 'Almost pure carbohydrate: a sprint, or just after pasta.' : r < 0.76 ? 'Almost pure fat: fasting, or a very low-carb diet.' : 'A mixture, as usual at rest.'} <span className="text-muted">Protein left out.</span></p>
    </div>
  )
}

export function AppetiteSteps({ step }: { step: number }) {
  const say = ['empty stomach: ghrelin calls “eat!”', 'fat in the gut: CCK says “enough for now”', 'full fat stores: leptin says “enough on hand”', 'often in obesity: much leptin, little heard'][step]
  const from = [[118, 176, 'stomach', 'fill-tint-4'], [118, 176, 'gut', 'fill-tint-3'], [118, 176, 'fat tissue', 'fill-tint-6'], [118, 176, 'fat tissue', 'fill-tint-6']][step] as [number, number, string, string]
  const go = step === 0 || step === 3
  return <Frame say={say} h={270}><path d="M330 96 a34 34 0 0 1 42 -40 a40 40 0 0 1 66 4 a32 32 0 0 1 14 58 H350 a24 24 0 0 1 -20 -22 z" className="fill-tint-3" /><text x="394" y="94" textAnchor="middle" className={mark}>hypothalamus</text><ellipse cx={from[0]} cy={from[1]} rx={step === 3 ? 92 : 66} ry={step === 3 ? 50 : 38} className={`learn-move ${from[3]}`} /><text x={from[0]} y={from[1] + 5} textAnchor="middle" className={mark}>{from[2]}</text><Line d="M196 146 L318 100 m-17 -3 l17 3 l-10 14" c={step === 0 ? 'stroke-tint-5' : 'stroke-tint-7'} w={step === 3 ? 10 : 6} /><text x="236" y="102" textAnchor="middle" className={label}>{['ghrelin', 'CCK', 'leptin', 'leptin'][step]}</text>{step === 3 && <Line d="M322 72 l-12 44" c="stroke-tint-12" w={9} />}<rect x="340" y="164" width="110" height="38" rx="14" className={go ? 'fill-tint-5' : 'fill-tint-12'} /><text x="395" y="188" textAnchor="middle" className={mark}>{go ? 'hungry' : 'full'}</text></Frame>
}

export function ScaleLab() {
  const [e, setE] = useState(2100)
  const end = e / 30
  return (
    <div className="space-y-3">
      <Chart title="A made-up person of 80 kg" x={[0, 36]} y={[50, 110]} xLabel="months" yLabel="kg" series={[{ id: 'm', label: 'body mass', points: sample((m) => mass(m * 30.4, e), 0, 36), tint: 4 }]} hLines={[{ at: Math.min(110, Math.max(50, end)), label: `settles near ${end.toFixed(0)} kg`, tint: 12 }]} />
      <Slider label="Energy eaten per day" value={e} min={1600} max={3200} step={100} unit="kcal" onChange={setE} color={4} />
      <p className={note}>{e === 2400 ? 'In = out: the mass stays.' : e < 2400 ? 'Less in than out. It falls, but ever more slowly: a lighter body uses less.' : 'More in than out. It rises until the heavier body uses just as much.'} <span className="text-muted">Very simple model, not advice for anyone.</span></p>
    </div>
  )
}

export function PairTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Change in food eaten after 3 weeks (%). Practice data made for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line text-left">{['Pair (first + second)', 'First mouse', 'Second mouse'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{PAIRS.map((s) => <tr key={s.id} className="border-b border-line/60">{[s.id, s.a, s.b].map((v, i) => <td key={i} className="px-1 py-1.5">{v}</td>)}</tr>)}</tbody></table>
    </figure>
  )
}
