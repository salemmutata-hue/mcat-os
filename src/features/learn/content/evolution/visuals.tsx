import { useState, type ReactNode } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { balance, clock, FOXES, selfing, SHAPES, sickle, track } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const q = 'text-sm font-semibold text-ink'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Beetle = ({ x, y, c, s = 1, o = 1 }: { x: number; y: number; c: string; s?: number; o?: number }) => <g className="learn-move" style={{ transform: `translate(${x}px, ${y}px) scale(${s})` }} opacity={o}><path d="M-20 -8 l-10 -8 M-22 2 h-11 M-20 11 l-10 8 M20 -8 l10 -8 M22 2 h11 M20 11 l10 8" strokeWidth="3.5" strokeLinecap="round" className="stroke-ink" /><circle cy="-20" r="9" className="fill-ink" /><ellipse cy="2" rx="19" ry="22" className={c} /><path d="M0 -18 V23" strokeWidth="2.5" className="stroke-surface" /></g>

export function BeetleSteps({ step }: { step: number }) {
  const say = ['variety: green and brown beetles on bark', 'the bird sees the green ones better', 'the survivors have offspring', 'a few generations later: mostly brown'][step]
  const g = [[0, 2, 4, 5, 7, 9], [0, 2, 4, 5, 7, 9], [4, 9], [6]][step]
  return <Frame say={say} h={260}><rect x="20" y="16" width="480" height="206" rx="24" className="fill-tint-4-soft" />{Array.from({ length: 10 }, (_, i) => { const green = g.includes(i), eaten = step === 1 && [0, 2, 5, 7].includes(i); return <Beetle key={i} x={76 + (i % 5) * 92} y={72 + Math.floor(i / 5) * 98} c={green ? 'fill-tint-5' : 'fill-tint-4'} o={eaten ? 0.15 : 1} /> })}{step === 1 && <g className="learn-in"><path d="M232 118 q30 -46 78 -30 l26 -8 l-12 24 q-6 40 -60 36 Z" className="fill-tint-1" /><path d="M232 118 l-22 6 l24 8 Z" className="fill-tint-6" /><circle cx="256" cy="112" r="4.5" className="fill-surface" /></g>}</Frame>
}

export function SelectLab() {
  const [d, setD] = useState(10)
  const [k, setK] = useState('good')
  const w: [number, number, number] = k === 'good' ? [1, 1, 1 - d / 100] : [1 - d / 100, 1 - d / 100, 1]
  const pts = track(k === 'good' ? 0.05 : 0.95, w, 100)
  return (
    <div className="space-y-3">
      <div className="space-y-1.5"><p className={q}>The dominant allele is</p><Chips label="Allele" value={k} onChange={setK} options={[{ id: 'good', label: 'helpful, but still rare', color: 5 }, { id: 'bad', label: 'harmful, but common', color: 7 }]} /></div>
      <Chart title="Selection in a large population (model)" x={[0, 100]} y={[0, 100]} xLabel="generation" yLabel="dominant allele (%)" series={[{ id: 'p', label: 'dominant allele', points: pts, tint: k === 'good' ? 5 : 7 }]} />
      <Slider label="Disadvantage of the weaker type" value={d} min={0} max={50} step={1} unit="%" onChange={setD} color={2} />
      <p className={note}>{d === 0 ? 'No difference in offspring: nothing moves.' : `After 100 generations: ${pts[100][1].toFixed(0)}%. Even small advantages add up.`}{k === 'good' && d > 20 && ' The last bit goes slowly: rare recessive alleles hide in heterozygotes.'}</p>
    </div>
  )
}

const SAY = { stabilizing: 'The average wins, extremes lose out. Example: birth weight. Too small and too large are both risky.', directional: 'One extreme wins, and the whole curve wanders. Example: resistance of bacteria to an antibiotic.', disruptive: 'Both extremes win, the middle loses. Example: seeds are either tiny or huge, and medium beaks suit neither. Can lead to two species.' }
export function ShapeLab() {
  const [k, setK] = useState('stabilizing')
  return (
    <div className="space-y-3">
      <Chips label="Kind of selection" value={k} onChange={setK} options={[{ id: 'stabilizing', label: 'stabilizing', color: 5 }, { id: 'directional', label: 'directional', color: 4 }, { id: 'disruptive', label: 'disruptive', color: 2 }]} />
      <Chart title="Schematic" x={[0, 100]} y={[0, 100]} xLabel="trait, for example size" yLabel="how many" series={[{ id: 's', label: 'before', points: sample(SHAPES.start, 0, 100), tint: 12, dashed: true }, { id: 'e', label: 'after', points: sample(SHAPES[k as keyof typeof SHAPES], 0, 100), tint: k === 'stabilizing' ? 5 : k === 'directional' ? 4 : 2 }]} />
      <p className={note}>{SAY[k as keyof typeof SAY]}</p>
    </div>
  )
}

export function SickleLab() {
  const [m, setM] = useState(15)
  const pts = track(0.95, sickle(m / 100), 100).map(([g, p]) => [g, 100 - p] as [number, number])
  return (
    <div className="space-y-3">
      <Chart title="Sickle allele S (model)" x={[0, 100]} y={[0, 30]} xLabel="generation" yLabel="allele S (%)" series={[{ id: 's', label: 'allele S', points: pts, tint: 7 }]} hLines={m ? [{ at: balance(m / 100), label: 'balance', tint: 12 }] : []} />
      <Slider label="How much malaria costs people without S" value={m} min={0} max={30} step={1} unit="%" onChange={setM} color={7} />
      <p className={note}>{m === 0 ? 'Without malaria S only harms: it slowly disappears.' : `S settles at about ${balance(m / 100).toFixed(0)}%. Heterozygotes (AS) do best, so BOTH alleles stay.`}</p>
    </div>
  )
}

const DOTS = [1, 5, 4, 2, 5, 1, 4, 6, 2, 5, 4, 1, 6, 5, 2, 4, 1, 5, 4, 2, 6, 5, 4, 1, 2, 5, 4, 5, 1, 4]
const F = ['', 'fill-tint-1', 'fill-tint-2', '', 'fill-tint-4', 'fill-tint-5', 'fill-tint-6']
export function BottleSteps({ step }: { step: number }) {
  const say = ['a large population with five alleles', 'a disaster: only a few get through, by chance', 'the survivors: two alleles are gone', 'many again, but variety stays low'][step]
  return <Frame say={say} h={280}><path d="M40 20 V196 Q40 214 58 214 H190 Q208 214 214 196 L262 146 H480 M40 20 H196 Q208 20 214 36 L262 100 H480" fill="none" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" className="stroke-ink" />{DOTS.map((c, i) => <circle key={i} cx={62 + (i % 5) * 32} cy={42 + Math.floor(i / 5) * 31} r="11" className={`learn-move ${F[c]}`} opacity={step === 0 ? 1 : 0.2} />)}{step >= 1 && step < 3 && [5, 4, 5, 1, 5].map((c, i) => <circle key={i} cx={(step === 1 ? 256 : 300) + i * 38} cy={123} r="11" className={`learn-move ${F[c]}`} />)}{step === 3 && [5, 4, 5, 5, 1, 5, 4, 5, 5, 4, 5, 1, 5, 5, 4, 5].map((c, i) => <circle key={i} cx={290 + (i % 8) * 25} cy={112 + Math.floor(i / 8) * 23} r="9.5" className={`learn-in ${F[c]}`} />)}</Frame>
}

export function InbreedLab() {
  const [g, setG] = useState(0)
  const h = selfing(g) / 2
  return (
    <div className="space-y-3">
      <Slider label="Generations of self-fertilization" value={g} min={0} max={7} step={1} onChange={setG} color={3} />
      <svg viewBox="0 0 520 150" className={SVG} role="img" aria-label={`${h.toFixed(1)} percent heterozygous`}><rect x="40" y="40" width={((100 - h) / 2) * 4.4} height="52" className="learn-move fill-tint-1" /><rect x={40 + ((100 - h) / 2) * 4.4} y="40" width={h * 4.4} height="52" className="learn-move fill-tint-6" /><rect x={40 + ((100 + h) / 2) * 4.4} y="40" width={((100 - h) / 2) * 4.4} height="52" className="learn-move fill-tint-7" />{[['AA', (100 - h) / 2, 130, 'fill-tint-1'], ['Aa', h, 260, 'fill-tint-6'], ['aa', (100 - h) / 2, 390, 'fill-tint-7']].map(([t, v, x, c]) => <g key={String(t)}><circle cx={Number(x) - 40} cy="120" r="7" className={String(c)} /><text x={Number(x) - 28} y="125" className={label}>{t} {Number(v) < 1 ? Number(v).toFixed(1) : Math.round(Number(v))}%</text></g>)}</svg>
      <p className={note}>{g === 0 ? 'Start: 25% AA, 50% Aa, 25% aa.' : 'Heterozygotes are halved each time. The ALLELES stay at 50 : 50, only the mix changes. But hidden harmful aa now come to light.'}</p>
    </div>
  )
}

export function SplitSteps({ step }: { step: number }) {
  const say = ['one species, one gene pool', 'a river cuts it in two: no more gene flow', 'different mutations, selection and drift', 'the river dries up: they no longer mate'][step]
  const C = [['fill-tint-6', 'fill-tint-6'], ['fill-tint-6', 'fill-tint-6'], ['fill-tint-5', 'fill-tint-4'], ['fill-tint-5', 'fill-tint-4']][step]
  return <Frame say={say} h={260}><rect x="20" y="14" width="480" height="206" rx="24" className="fill-tint-5-soft" />{(step === 1 || step === 2) && <path d="M250 14 Q290 70 254 120 T262 220" fill="none" strokeWidth="34" className="learn-in stroke-tint-1" />}{Array.from({ length: 8 }, (_, i) => { const L = i % 4 < 2, x = [80, 168, 352, 440][i % 4] + (step === 0 && i % 4 === 1 ? 40 : 0) - (step === 0 && i % 4 === 2 ? 40 : 0) + (step === 3 ? (L ? 26 : -26) : 0); return <Beetle key={i} x={x} y={72 + Math.floor(i / 4) * 96} c={L ? C[0] : C[1]} s={step > 1 && !L ? 1.25 : 1} /> })}</Frame>
}

export function ClockLab() {
  const [t, setT] = useState(20)
  const n = clock(t), H = 40
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 210" className={SVG} role="img" aria-label={`${n} differences`}><path d={`M60 96 H${120} M120 96 L170 46 H460 M120 96 L170 146 H460`} fill="none" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" className="stroke-ink" />{[46, 146].map((y, r) => <g key={y}>{Array.from({ length: Math.min(H, t) }, (_, i) => <path key={i} d={`M${182 + i * 6.8} ${y - 11} v22`} strokeWidth="4" className={`learn-in ${r ? 'stroke-tint-4' : 'stroke-tint-1'}`} />)}<text x="474" y={y + 5} className={label}>{r ? 'B' : 'A'}</text></g>)}<text x="60" y="80" className={small}>ancestor</text><text x="260" y="196" textAnchor="middle" className={label}>{t} + {t} = {n} differences</text></svg>
      <Slider label="Time since the split (million years)" value={t} min={0} max={40} step={1} onChange={setT} color={1} />
      <p className={note}>Here each line gathers 1 change per million years. BOTH lines tick, so differences grow by 2. An invented rate, to practice with.</p>
    </div>
  )
}

export function FoxTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Practice data made for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line text-left">{['Foxes', 'Heterozygosity', 'Pups that reach 1 year'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{FOXES.map((s) => <tr key={s.id} className="border-b border-line/60"><td className="px-1 py-1.5">{s.id}</td><td className="px-1 py-1.5">{s.het.toFixed(2)}</td><td className="px-1 py-1.5">{s.pups}%</td></tr>)}</tbody></table>
    </figure>
  )
}
