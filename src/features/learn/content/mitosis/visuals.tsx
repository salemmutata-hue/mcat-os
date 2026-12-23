import { useState, type ReactNode } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { SortLab } from '../../SortLab'
import { Cell, Chr } from '../meiosis/visuals'
import { chromatids, CYCLINS, dish, dna, DRUGS, FLOW, GUARD, PARTS, phaseAt, PHASES } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const mark = 'fill-surface text-[13px] font-bold'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const A = 'stroke-tint-3', B = 'stroke-tint-1'
const TINT = { G1: 5, S: 4, G2: 1, M: 7 } as const
const FILL = { 5: 'fill-tint-5', 4: 'fill-tint-4', 1: 'fill-tint-1', 7: 'fill-tint-7' } as const

export const GuardLab = () => <SortLab label="At the checkpoint" cards={GUARD} options={['Let through', 'Stop: G1/S', 'Stop: G2/M', 'Stop: in M']} />

const at = (h: number, r: number) => [170 + r * Math.sin((h / 24) * 2 * Math.PI), 130 - r * Math.cos((h / 24) * 2 * Math.PI)]
const arc = (a: number, b: number) => { const [x, y] = at(a, 108), [X, Y] = at(b, 108), [i, j] = at(b, 70), [k, l] = at(a, 70), big = b - a > 12 ? 1 : 0; return `M${x} ${y} A108 108 0 ${big} 1 ${X} ${Y} L${i} ${j} A70 70 0 ${big} 0 ${k} ${l} Z` }
export function CycleLab() {
  const [h, setH] = useState(4)
  const p = phaseAt(h), [x, y] = at(h, 89), two = h > 11
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 262" className={SVG} role="img" aria-label={`hour ${h}: ${p.id}`}>
        {PHASES.map((s) => { const m = at((s.from + s.to) / 2, 89); return <g key={s.id}><path d={arc(s.from, s.to)} strokeWidth="3" opacity={s.id === p.id ? 1 : 0.45} className={`stroke-surface ${FILL[TINT[s.id]]}`} />{s.id !== 'M' && <text x={m[0]} y={m[1] + 5} textAnchor="middle" className={mark}>{s.id}</text>}</g> })}
        <text x="152" y="16" textAnchor="middle" className={label}>M</text>
        <circle cx={x} cy={y} r="13" strokeWidth="5" className="learn-move fill-surface stroke-ink" />
        <Chr x={170} y={130} h={30} c={A} two={two} />
        <text x="400" y="56" textAnchor="middle" className="fill-ink text-[24px] font-bold">hour {h}</text>
        <text x="400" y="98" textAnchor="middle" className={label}>46 chromosomes</text><text x="400" y="126" textAnchor="middle" className={label}>{h > 11 && h < 19 ? 'being copied: 46 to 92' : `${chromatids(h)} chromatids`}</text>
        <rect x="320" y="150" width="160" height="18" rx="9" className="fill-tint-12-soft" /><rect x="320" y="150" width={dna(h) * 40} height="18" rx="9" className="learn-move fill-tint-4" /><text x="400" y="188" textAnchor="middle" className={small}>DNA: {dna(h).toFixed(1)} (sperm = 1)</text>
        <path d="M400 206 v14 m-7 -7 l7 7 l7 -7" fill="none" strokeWidth="3" className="stroke-tint-12" /><text x="400" y="240" textAnchor="middle" className={small}>side road from G1: G0, at rest</text>
      </svg>
      <Slider label="Hour" value={h} min={0} max={23} step={1} onChange={setH} color={4} />
      <p className={note}><b>{p.id}.</b> {p.line} <span className="text-muted">A typical fast human cell. Others take far longer, mostly in G1.</span></p>
    </div>
  )
}

const POLE = [[78, 130], [442, 130]] as const
export function PartsLab() {
  const [id, setId] = useState<string>('centrosome')
  const p = PARTS.find((x) => x.id === id)!, on = (k: string) => (id === k ? 1 : 0.22)
  const Y = [82, 178]
  return (
    <div className="space-y-3">
      <Chips label="Part" value={id} onChange={setId} options={PARTS.map((x, i) => ({ id: x.id, label: x.id, color: [4, 6, 5, 7, 12, 3][i] }))} />
      <svg viewBox="0 0 520 262" className={SVG} role="img" aria-label={p.line}>
        <Cell x={260} y={130} r={236} ry={120} />
        <g opacity={on('spindle')} fill="none" strokeWidth="4" className="stroke-tint-5">{Y.map((y) => <g key={y}><path d={`M92 130 Q170 ${y} 244 ${y}`} /><path d={`M428 130 Q350 ${y} 276 ${y}`} /></g>)}<path d="M92 130 Q260 14 428 130" /><path d="M92 130 Q260 246 428 130" /><path d="M92 130 H428" /></g>
        <g opacity={on('aster')} strokeWidth="4" strokeLinecap="round" className="stroke-tint-6">{POLE.map(([x, y], s) => [-70, -35, 0, 35, 70].map((d) => { const a = ((s ? d : 180 + d) * Math.PI) / 180; return <path key={`${s}${d}`} d={`M${x + 18 * Math.cos(a)} ${y + 18 * Math.sin(a)} L${x + 42 * Math.cos(a)} ${y + 42 * Math.sin(a)}`} /> }))}</g>
        <g opacity={on('centrosome')}>{POLE.map(([x, y]) => <g key={x}><circle cx={x} cy={y} r="17" className="fill-tint-4-soft stroke-tint-4" strokeWidth="3" /><rect x={x - 10} y={y - 9} width="20" height="7" rx="2" className="fill-tint-4" /><rect x={x + 1} y={y + 1} width="7" height="13" rx="2" className="fill-tint-4" /></g>)}</g>
        <g opacity={id === 'chromatid' || id === 'centromere' || id === 'kinetochore' ? 1 : 0.45}>{Y.map((y, i) => <g key={y}><Chr x={260} y={y} h={i ? 26 : 34} c={i ? B : A} />{id === 'chromatid' && <path d={`M272 ${y - 34} v68`} strokeWidth="3" strokeDasharray="4 5" className="stroke-ink" />}{id === 'kinetochore' && [-11, 11].map((d) => <circle key={d} cx={260 + d} cy={y} r="6" className="learn-in fill-tint-7" />)}{id === 'centromere' && <circle cx="260" cy={y} r="13" fill="none" strokeWidth="4" className="learn-in stroke-ink" />}</g>)}</g>
      </svg>
      <p className={note}><b>{id[0].toUpperCase() + id.slice(1)}:</b> {p.line}</p>
    </div>
  )
}

const Star = ({ x, y }: { x: number; y: number }) => <g className="learn-move" style={{ transform: `translate(${x}px, ${y}px)` }}>{[0, 45, 90, 135].map((a) => <path key={a} d="M-15 0 H15" transform={`rotate(${a})`} strokeWidth="3" className="stroke-tint-4" />)}<circle r="6" className="fill-tint-4" /></g>
export function MitosisSteps({ step }: { step: number }) {
  const say = ['interphase: DNA copied, but still loose', 'prophase: condense, envelope breaks down', 'metaphase: single file in the middle', 'anaphase: the sisters part', 'telophase: two new nuclei', 'cytokinesis: the ring pinches, two cells'][step]
  const apart = step >= 3, d = [0, 0, 0, 74, 112, 118][step], two = step === 5
  return (
    <Frame say={say} h={296}>
      {two ? <><Cell x={146} y={130} r={108} ry={100} /><Cell x={374} y={130} r={108} ry={100} /></> : <Cell x={260} y={130} r={[130, 136, 150, 184, 210][step]} ry={108} />}
      {step === 0 && <><circle cx="260" cy="130" r="74" strokeWidth="4" className="fill-surface stroke-tint-2" /><path d="M210 112 q18 -30 36 0 t36 0 t30 -4 M206 146 q18 -26 36 0 t36 0 t32 6 M226 172 q18 -20 34 0 t38 -4" fill="none" strokeWidth="4" className={A} /><path d="M214 128 q20 24 40 0 t48 4 M222 92 q20 20 38 0 t36 6" fill="none" strokeWidth="4" className={B} /></>}
      {step === 1 && <circle cx="260" cy="130" r="80" fill="none" strokeWidth="4" strokeDasharray="14 16" className="stroke-tint-2" />}
      {(step === 2 || step === 3) && [64, 106, 154, 196].map((y) => { const X0 = step === 2 ? 122 : 96, X1 = 520 - X0; return <g key={y} strokeWidth="3" className="learn-in stroke-tint-5" fill="none"><path d={`M${X0} 130 L${apart ? 260 - d + 8 : 250} ${y}`} /><path d={`M${X1} 130 L${apart ? 260 + d - 8 : 270} ${y}`} /></g> })}
      {step === 0 && <><Star x={176} y={80} /><Star x={196} y={62} /></>}
      {step === 1 && <><Star x={150} y={120} /><Star x={370} y={140} /></>}
      {(step === 2 || step === 3) && <><Star x={step === 2 ? 122 : 96} y={130} /><Star x={step === 2 ? 398 : 424} y={130} /></>}
      {step >= 4 && <>{[-1, 1].map((s) => <circle key={s} cx={260 + s * (step === 4 ? 112 : 114)} cy="130" r="66" strokeWidth="4" className="learn-in fill-surface stroke-tint-2" />)}</>}
      {step === 4 && <path d="M260 26 v26 M260 208 v26" strokeWidth="8" strokeLinecap="round" className="learn-in stroke-tint-7" />}
      {step > 0 && !apart && [[A, 64, 19], [B, 106, 19], [A, 154, 15], [B, 196, 15]].map(([c, y, h], i) => <Chr key={i} x={step === 1 ? [226, 292, 232, 288][i] : 260} y={step === 1 ? [104, 96, 160, 158][i] : +y} h={+h} c={String(c)} r={step === 1 ? [20, -30, 60, 15][i] : 0} />)}
      {apart && [-1, 1].map((s) => [[A, 64, 19], [B, 106, 19], [A, 154, 15], [B, 196, 15]].map(([c, y, h], i) => <Chr key={`${s}${i}`} two={false} x={260 + s * (step === 3 ? d : (step === 4 ? 112 : 114) + [-18, 18, -14, 20][i] * s)} y={step === 3 ? +y : [112, 116, 156, 158][i]} h={+h * (step === 3 ? 1 : 0.8)} c={String(c)} />))}
    </Frame>
  )
}

export function DrugLab() {
  const [id, setId] = useState<string>('none')
  const d = DRUGS.find((x) => x.id === id)!
  return (
    <div className="space-y-3">
      <Chips label="Drug" value={id} onChange={setId} options={DRUGS.map((x, i) => ({ id: x.id, label: x.label, color: [5, 4, 2, 7][i] }))} />
      <svg viewBox="0 0 520 210" className={SVG} role="img" aria-label={d.line}>
        {id === 'none' ? <><Cell x={156} y={104} r={84} /><Cell x={364} y={104} r={84} /></> : <Cell x={260} y={104} r={id === 'cytochalasin' ? 176 : 130} ry={88} />}
        {(id === 'none' || id === 'cytochalasin') && [156, 364].map((x) => <g key={x} className="learn-in"><circle cx={id === 'none' ? x : x > 260 ? 336 : 184} cy="104" r="50" strokeWidth="4" className="fill-surface stroke-tint-2" />{[[-22, A, 20], [-6, B, 20], [10, A, 13], [24, B, 13]].map(([o, c, h]) => <Chr key={String(o)} two={false} x={(id === 'none' ? x : x > 260 ? 336 : 184) + +o} y={104} h={+h} c={String(c)} />)}</g>)}
        {id === 'taxol' && <g className="learn-in stroke-tint-5" strokeWidth="4" fill="none">{[52, 86, 122, 156].map((y) => <path key={y} d={`M150 104 L250 ${y} M370 104 L270 ${y}`} />)}</g>}
        {(id === 'taxol' || id === 'colchicine') && [[A, 52, 20], [B, 86, 20], [A, 122, 13], [B, 156, 13]].map(([c, y, h], i) => <Chr key={i} x={id === 'taxol' ? 260 : [206, 304, 238, 316][i]} y={id === 'taxol' ? +y : [76, 80, 142, 134][i]} h={+h} c={String(c)} r={id === 'taxol' ? 0 : [30, -20, 70, 10][i]} />)}
        {id === 'taxol' && <><Star x={150} y={104} /><Star x={370} y={104} /></>}
      </svg>
      <p className={note}>{d.line}</p>
    </div>
  )
}

export function CyclinLab() {
  const [h, setH] = useState(20)
  const top = CYCLINS.reduce((a, b) => (b.at(h) > a.at(h) ? b : a))
  return (
    <div className="space-y-3">
      <Chart title="Cyclins over one cycle" xLabel="hours" yLabel="amount (%)" x={[0, 24]} y={[0, 110]} vLines={[{ at: h }, { at: 11, label: 'S' }, { at: 19, label: 'G2' }, { at: 23, label: 'M' }]} series={[{ id: 'cdk', label: 'CDK', tint: 12, dashed: true, points: [[0, 60], [24, 60]] }, ...CYCLINS.map((c) => ({ id: c.id, label: c.label, tint: c.tint, points: sample(c.at, 0, 24, 96) }))]} />
      <Slider label="Hour" value={h} min={0} max={24} step={1} onChange={setH} color={1} />
      <p className={note}>{top.at(h) < 5 ? 'Hardly any cyclin. The kinases (CDKs) are there, but idle.' : <>Now mostly <b>{top.label}</b>. It sits down on its CDK, and the pair phosphorylates what the next step needs.</>} <span className="text-muted">Curves simplified.</span></p>
    </div>
  )
}

export function DishLab() {
  const [d, setD] = useState(4)
  const dots = (n: number, cancer: boolean) => Array.from({ length: Math.min(n, 256) }, (_, i) => { const k = i % 64, lay = Math.floor(i / 64); return <circle key={i} cx={24 + (k % 16) * 12.6 + (lay % 2) * 5} cy={130 - Math.floor(k / 16) * 12 - lay * 14} r="5.6" className={cancer ? 'fill-tint-7' : 'fill-tint-5'} opacity={cancer ? 0.75 : 1} /> })
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 190" className={SVG} role="img" aria-label={`healthy ${dish(d, false)}, cancer ${dish(d, true)}`}>{[false, true].map((c) => <g key={String(c)} transform={`translate(${c ? 270 : 10} 0)`}><path d="M10 60 V144 H228 V60" fill="none" strokeWidth="5" className="stroke-tint-12" /><g>{dots(dish(d, c), c)}</g><text x="119" y="168" textAnchor="middle" className={label}>{c ? 'cancer cells' : 'healthy cells'}: {dish(d, c)}</text></g>)}</svg>
      <Slider label="Days" value={d} min={0} max={8} step={1} onChange={setD} color={7} />
      <p className={note}>{d < 6 ? 'Both double every day.' : d === 6 ? 'The bottom is full. Now watch what happens tomorrow.' : 'Healthy cells touch each other and stop. Cancer cells pile up: they’ve lost contact inhibition.'}</p>
    </div>
  )
}

export function FlowTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Share of cells by phase (%) after one day. Made up for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line">{['Culture', 'G1', 'S', 'G2 or M'].map((t) => <th key={t} scope="col" className="px-1 py-1.5 text-left">{t}</th>)}</tr></thead><tbody>{FLOW.map((f) => <tr key={f.id} className="border-b border-line/60"><th scope="row" className="px-1 py-1.5 text-left">{f.id}</th><td className="px-1 py-1.5">{f.g1}</td><td className="px-1 py-1.5">{f.s}</td><td className="px-1 py-1.5">{f.g2m}</td></tr>)}</tbody></table>
    </figure>
  )
}
