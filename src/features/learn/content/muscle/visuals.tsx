import { useState, type ReactNode } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { SortLab } from '../../SortLab'
import { BATH, FIBERS, force, fuel, JOBS, need, TYPES, uptake } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>

export const JobLab = () => <SortLab label="Situation" cards={JOBS} options={['Movement', 'Posture', 'Helps the blood along', 'Heat']} />

export function TypeLab() {
  const [k, setK] = useState('0')
  const t = TYPES[+k], N = 'fill-tint-2'
  return (
    <div className="space-y-3">
      <Chips label="Type" value={k} onChange={setK} options={TYPES.map((x, i) => ({ id: String(i), label: x.id, color: [7, 3, 4][i] }))} />
      <svg viewBox="0 0 520 170" className={SVG} role="img" aria-label={`${t.id}: ${t.facts.join(', ')}`}>
        <g key={k} className="learn-in">
          {k === '0' && [0, 1, 2].map((r) => <g key={r}><rect x="-10" y={14 + r * 50} width="540" height="40" className="fill-tint-7-soft stroke-tint-7" strokeWidth="3" />{Array.from({ length: 40 }, (_, i) => <path key={i} d={`M${i * 13 + 4} ${16 + r * 50} v36`} strokeWidth="4" className="stroke-tint-7" opacity=".45" />)}{[70, 210, 350, 470].map((x) => <ellipse key={x} cx={x + r * 22} cy={20 + r * 50} rx="16" ry="5" className={N} />)}</g>)}
          {k === '1' && <><path d="M-10 20 H170 L200 60 H360 L390 20 H530 V62 H410 L380 104 H530 V146 H350 L320 104 H210 L180 146 H-10 V104 H140 L170 62 H-10 Z" className="fill-tint-3-soft stroke-tint-3" strokeWidth="4" />{Array.from({ length: 13 }, (_, i) => <path key={i} d={`M${i * 13 + 4} 24 v34 M${i * 13 + 4} 108 v34 M${i * 13 + 208} 64 v36 M${i * 11 + 398} 24 v34 M${i * 13 + 356} 108 v34`} strokeWidth="4" className="stroke-tint-3" opacity=".4" />)}{[[80, 41], [280, 82], [460, 41], [80, 125], [450, 125]].map(([x, y]) => <ellipse key={x + y} cx={x} cy={y} rx="17" ry="8" className={N} />)}{[[150, 41], [330, 82], [130, 125], [420, 41], [400, 125]].map(([x, y]) => <path key={x + y} d={`M${x} ${y - 21} v14 h8 v14 h-8 v14`} fill="none" strokeWidth="5" className="stroke-ink" />)}</>}
          {k === '2' && [[130, 36], [350, 36], [20, 86], [240, 86], [460, 86], [130, 136], [350, 136]].map(([x, y]) => <g key={`${x}-${y}`}><path d={`M${x - 106} ${y} Q${x} ${y - 46} ${x + 106} ${y} Q${x} ${y + 46} ${x - 106} ${y} Z`} className="fill-tint-4-soft stroke-tint-4" strokeWidth="3" /><ellipse cx={x} cy={y} rx="22" ry="7" className={N} /></g>)}
        </g>
      </svg>
      <ul className={`${note} list-disc space-y-1 pl-8`}>{t.facts.map((f) => <li key={f}>{f}</li>)}<li className="text-muted">{t.where}</li></ul>
    </div>
  )
}

export function NmjSteps({ step }: { step: number }) {
  const say = ['the signal arrives, Ca²⁺ flows into the nerve ending', 'acetylcholine crosses the gap', 'Na⁺ flows in: a new signal on the muscle', 'down the T tubules, into the depth', 'the SR opens: Ca²⁺ floods the cell', 'the end: ACh is cut, Ca²⁺ pumped back'][step]
  const A = [[222, 74], [250, 70], [280, 74]]
  return (
    <Frame say={say} h={330}>
      <path d="M232 0 V34 Q178 46 178 84 Q260 112 342 84 Q342 46 288 34 V0" className="fill-tint-6-soft stroke-tint-6" strokeWidth="5" /><text x="350" y="44" className={small}>motor neuron</text>
      <path d="M0 128 H150 V230 Q160 242 170 230 V128 H350 V230 Q360 242 370 230 V128 H520 V300 H0 Z" className="fill-tint-7-soft stroke-tint-7" strokeWidth="5" />{A.map(([x, y], i) => <g key={x}><circle cx={x} cy={y - 14} r="12" className="fill-tint-6" opacity={step >= 5 ? 0.3 : 1} /><circle r="5" style={{ transform: `translate(${x}px, ${step === 0 ? y - 14 : step < 5 ? 118 : y - 14}px)` }} className="learn-move fill-tint-5" opacity={step >= 5 && i ? 0 : 1} /></g>)}
      {step === 0 && <path className="learn-in stroke-tint-1" d="M260 0 V26 m-8 -9 l8 9 l8 -9" fill="none" strokeWidth="5" />}{step === 1 && <text x="372" y="114" className={label}>ACh</text>}
      {step >= 2 && step < 5 && <g className="learn-in"><path d="M260 116 V148 m-8 -9 l8 9 l8 -9" fill="none" strokeWidth="6" className="stroke-tint-1" /><text x="274" y="154" className={label}>Na⁺</text></g>}
      {(step === 3 || step === 4) && <g className="learn-in"><path d="M210 120 H160 V206 m-8 -9 l8 9 l8 -9 M310 120 H360 V206 m-8 -9 l8 9 l8 -9" fill="none" strokeWidth="5" className="stroke-tint-1" /><text x="140" y="170" textAnchor="end" className={small}>T tubule</text></g>}
      {[186, 274, 386, 24].map((x) => <rect key={x} x={x} y="196" width={x === 24 ? 110 : x === 386 ? 110 : 60} height="26" rx="13" className="fill-tint-2-soft stroke-tint-2" strokeWidth="4" />)}<text x="440" y="188" textAnchor="middle" className={small}>SR</text>
      {(step >= 4 ? [40, 74, 108, 200, 228, 290, 318, 400, 440, 476] : []).map((x, i) => <circle key={x} cx={x} r="6" cy={step === 4 ? 244 + (i % 3) * 12 : 209} className="learn-in fill-tint-4" />)}{step === 4 && <text x="260" y="286" textAnchor="middle" className={label}>Ca²⁺ to the filaments</text>}
    </Frame>
  )
}

export function TwitchLab() {
  const [hz, setHz] = useState(4)
  return (
    <div className="space-y-3">
      <Chart title="One second of signals" xLabel="seconds" yLabel="force (relative)" x={[0, 1]} y={[0, 160]} series={[{ id: 'f', label: `${hz} signals a second`, tint: 7, points: sample((t) => force(t, hz), 0, 1, 300) }]} />
      <Slider label="Signals per second" value={hz} min={2} max={50} step={2} onChange={setHz} color={7} />
      <p className={note}>{hz <= 4 ? 'Single twitches. Each is over before the next one comes.' : hz <= 24 ? 'They pile up: summation. Ca²⁺ isn’t fully gone when the next signal arrives.' : 'Smooth and strong: tetanus. That’s how you normally hold something. (The disease with that name locks muscles in this state.)'} <span className="text-muted">A typical shape.</span></p>
    </div>
  )
}

export function UnitLab() {
  const [n, setN] = useState(1)
  const S = [4, 6, 10, 16, 24], C = ['fill-tint-1', 'fill-tint-5', 'fill-tint-6', 'fill-tint-4', 'fill-tint-7'], tot = S.slice(0, n).reduce((a, b) => a + b, 0)
  let k = 0
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 170" className={SVG} role="img" aria-label={`${tot} fibers pull`}>{S.flatMap((s, u) => Array.from({ length: s }, () => { const i = k++; return <circle key={i} cx={36 + (i % 12) * 28} cy={34 + Math.floor(i / 12) * 28} r={u > 2 ? 12 : 8} className={`${C[u]} ${u < n ? '' : 'opacity-15'}`} /> }))}<text x="446" y="74" textAnchor="middle" className="fill-ink text-[22px] font-bold">{tot}</text><text x="446" y="96" textAnchor="middle" className={small}>fibers pull</text></svg>
      <Slider label="Motor units called" value={n} min={1} max={5} step={1} onChange={setN} color={4} />
      <p className={note}>One motor neuron and ALL its fibers: a <b>motor unit</b> (one color). For an egg one small unit is enough. For a crate the big ones join in. In the eye a neuron has only a few fibers, in the thigh hundreds to over a thousand.</p>
    </div>
  )
}

export function FiberLab() {
  const [k, setK] = useState('0')
  const f = FIBERS[+k]
  return (
    <div className="space-y-3">
      <Chips label="Fiber" value={k} onChange={setK} options={FIBERS.map((x, i) => ({ id: String(i), label: x.id, color: [7, 4, 6][i] }))} />
      <svg viewBox="0 0 520 170" className={SVG} role="img" aria-label={f.line}>{([['speed', f.speed, 'fill-tint-1'], ['force', f.power, 'fill-tint-4'], ['stamina', f.stamina, 'fill-tint-5'], ['mitochondria', f.mito, 'fill-tint-2']] as const).map(([t, v, c], i) => <g key={t}><text x="130" y={34 + i * 36} textAnchor="end" className={label}>{t}</text><rect x="142" y={18 + i * 36} width="350" height="22" rx="8" className="fill-tint-12-soft" /><rect x="142" y={18 + i * 36} width={v * 3.5} height="22" rx="8" className={`learn-move ${c}`} /></g>)}</svg>
      <p className={note}>{f.line} <span className="text-muted">Bars: rough comparison, not measured values.</span></p>
    </div>
  )
}

export function FuelLab() {
  const [t, setT] = useState(5)
  const S = (f: (x: number) => number) => sample(f, 0, 180, 90)
  return (
    <div className="space-y-3">
      <Chart title="Who pays for the ATP?" xLabel="seconds at full effort" yLabel="share (%)" x={[0, 180]} y={[0, 105]} vLines={[{ at: t }]} series={[{ id: 'c', label: 'stored ATP + creatine phosphate', tint: 6, points: S((x) => fuel(x).cp) }, { id: 'g', label: 'glycolysis (lactate)', tint: 7, points: S((x) => fuel(x).g) }, { id: 'o', label: 'with oxygen', tint: 1, points: S((x) => fuel(x).ox) }]} />
      <Slider label="Seconds" value={t} min={0} max={180} step={5} unit=" s" onChange={setT} color={7} />
      <p className={note}>{t <= 10 ? 'Creatine phosphate hands its phosphate straight to ADP. Instant, but soon used up.' : t <= 60 ? 'Glycolysis without oxygen: fast, 2 ATP per glucose, lactate.' : 'More and more comes from mitochondria: slow, but a lot per glucose.'} <span className="text-muted">Typical shape.</span></p>
    </div>
  )
}

export function DebtLab() {
  const [m, setM] = useState(3)
  return (
    <div className="space-y-3">
      <Chart title="Eight minutes of running" xLabel="minutes" yLabel="oxygen (relative)" x={[0, 20]} y={[0, 100]} vLines={[{ at: m }]} series={[{ id: 'n', label: 'needed', tint: 12, dashed: true, points: [[0, 12], [2, 12], [2, 80], [10, 80], [10, 12], [20, 12]] }, { id: 'u', label: 'breathed in', tint: 1, points: sample(uptake, 0, 20, 200) }]} />
      <Slider label="Minute" value={m} min={0} max={20} step={1} onChange={setM} color={1} />
      <p className={note}>{m < 2 ? 'Rest.' : m < 6 ? `You need ${need(m)}, but only ${Math.round(uptake(m))} arrives. The rest is borrowed: creatine phosphate, myoglobin, lactate.` : m < 10 ? 'Now breathing keeps up.' : 'You’ve stopped, but you’re still panting: you’re paying back. Creatine phosphate, myoglobin and ATP are refilled, lactate is cleared.'}</p>
    </div>
  )
}

export function BathTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Force in percent. Made up for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line">{['Drug', 'Nerve stimulated', 'Muscle stimulated', 'Nerve + inhibitor'].map((t) => <th key={t} scope="col" className="px-1 py-1.5 text-left">{t}</th>)}</tr></thead><tbody>{BATH.map((t) => <tr key={t.id} className="border-b border-line/60"><th scope="row" className="px-1 py-1.5 text-left">{t.id}</th><td className="px-1 py-1.5">{t.nerve}</td><td className="px-1 py-1.5">{t.muscle}</td><td className="px-1 py-1.5">{t.both}</td></tr>)}</tbody></table>
    </figure>
  )
}
