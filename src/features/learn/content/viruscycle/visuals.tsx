import { useState, type ReactNode } from 'react'
import { Chips, Slider } from '@/features/lab/Controls'
import { ASSAY, DRUGS, lysogen, prions, runs, STAGES, SUSPECTS } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Line = ({ d, c, w = 9 }: { d: string; c: string; w?: number }) => <path d={d} fill="none" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" className={c} />
const Virus = ({ x, y, s = 1, env = false, o = 1 }: { x: number; y: number; s?: number; env?: boolean; o?: number }) => <g className="learn-move" style={{ transform: `translate(${x}px, ${y}px) scale(${s})` }} opacity={o}>{env && <circle r="22" className="fill-tint-6-soft stroke-tint-6" strokeWidth="5" />}<path d="M0 -14 L12 -7 V7 L0 14 L-12 7 V-7 Z" className="fill-tint-2" /></g>
const Squiggle = ({ x, y, c = 'stroke-tint-7' }: { x: number; y: number; c?: string }) => <Line d={`M${x} ${y} q7 -9 14 0 t14 0 t14 0`} c={c} w={5} />

export function CycleSteps({ step }: { step: number }) {
  const say = ['1. attach: the key finds its lock', '2. enter', '3. uncoat: the genome is free', '4. the cell copies it and builds the parts', '5. the parts assemble themselves', '6. out: to the next cell'][step]
  return <Frame say={say} h={290}><rect x="60" y="58" width="400" height="186" rx="80" strokeWidth="8" className="fill-tint-5-soft stroke-tint-5" /><circle cx="370" cy="150" r="46" strokeWidth="5" className="fill-tint-1-soft stroke-tint-1" /><path d="M176 58 v-14 m-9 0 h18" strokeWidth="6" strokeLinecap="round" className="stroke-tint-4" />{step === 0 && <Virus x={176} y={27} />}{step === 1 && <Virus x={176} y={100} />}{step >= 2 && step < 4 && <g className="learn-in"><Squiggle x={150} y={118} />{step === 2 && <path d="M206 134 l12 -7 M226 124 l10 6 M210 152 l12 8 M236 146 v14" strokeWidth="5" className="stroke-tint-2" />}</g>}{step === 3 && <g className="learn-in">{[[120, 156], [196, 186], [140, 206]].map(([x, y]) => <Squiggle key={x} x={x} y={y} />)}{[[230, 110], [264, 140], [250, 186], [286, 206], [292, 100]].map(([x, y]) => <path key={x} d={`M${x} ${y} l12 -7 l12 7`} fill="none" strokeWidth="5" className="stroke-tint-2" />)}</g>}{step === 4 && [[140, 120], [200, 110], [260, 126], [150, 180], [214, 176], [270, 196]].map(([x, y]) => <g key={x} className="learn-in"><Virus x={x} y={y} /></g>)}{step === 5 && [[90, 26], [170, 16], [260, 24], [350, 16], [480, 90], [30, 120], [490, 200]].map(([x, y]) => <Virus key={x} x={x} y={y} />)}</Frame>
}

export function LysogenLab() {
  const [n, setN] = useState(0)
  const [uv, setUv] = useState(false)
  const r = lysogen(n, uv), cells = 2 ** n, cols = Math.min(8, Math.max(2, Math.ceil(Math.sqrt(cells * 2)))), rows = Math.ceil(cells / cols)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 210" className={SVG} role="img" aria-label={uv ? `${r.phages} phages` : `${r.cells} cells with a prophage`}>{Array.from({ length: cells }, (_, i) => { const x = 260 + ((i % cols) - (Math.min(cols, cells) - 1) / 2) * 60, y = 105 + (Math.floor(i / cols) - (rows - 1) / 2) * 44; return <g key={i} className="learn-in"><rect x={x - 26} y={y - 16} width="52" height="32" rx="16" strokeWidth="4" strokeDasharray={uv ? '9 9' : undefined} className={uv ? 'fill-surface-2 stroke-tint-12' : 'fill-tint-5-soft stroke-tint-5'} />{uv ? [[-14, -10], [0, 6], [14, -8]].map(([a, b]) => <path key={a} d={`M${x + a} ${y + b - 6} l6 4 v6 l-6 4 l-6 -4 v-6 Z`} className="fill-tint-2" />) : <><circle cx={x} cy={y} r="9" fill="none" strokeWidth="4" className="stroke-tint-12" /><path d={`M${x} ${y - 9} a9 9 0 0 1 9 9`} fill="none" strokeWidth="5" className="stroke-tint-7" /></>}</g> })}</svg>
      <Slider label="Divisions with the sleeping phage" value={n} min={0} max={5} step={1} onChange={(v) => { setN(v); setUv(false) }} color={5} />
      <button type="button" aria-pressed={uv} onClick={() => setUv(!uv)} className="min-h-11 rounded-full bg-tint-2 px-5 text-sm font-semibold text-white dark:text-bg">{uv ? 'Back to sleep' : '☀️ UV light'}</button>
      <p className={note}>{uv ? <><b>Lytic.</b> The phage cuts itself out and builds. {r.phages.toLocaleString('en-US')} phages, and {cells === 1 ? 'the cell is' : 'the cells are'} dead.</> : <><b>Lysogenic.</b> {cells === 1 ? 'One cell carries' : `${cells} cells carry`} the prophage (red), copied free of charge at every division.</>} <span className="text-muted">Model: 100 per cell.</span></p>
    </div>
  )
}

export function TransductionSteps({ step }: { step: number }) {
  const say = ['a phage breaks up the host’s DNA', 'one head grabs host DNA by mistake', 'it docks onto the next cell', 'and delivers a bacterial gene instead'][step]
  const Phage = ({ x, y, c }: { x: number; y: number; c: string }) => <g className="learn-move" style={{ transform: `translate(${x}px, ${y}px)` }}><path d="M0 -20 L16 -11 V9 L0 18 L-16 9 V-11 Z" strokeWidth="4" className="fill-tint-2-soft stroke-tint-2" /><Line d="M-8 0 q4 -7 8 0 t8 0" c={c} w={4} /><Line d="M0 18 V32 M0 32 l-9 9 M0 32 l9 9" c="stroke-tint-2" w={3} /></g>
  return <Frame say={say} h={240}><rect x="30" y="46" width="200" height="130" rx="58" strokeWidth="7" strokeDasharray={step >= 2 ? '16 14' : undefined} className="fill-tint-5-soft stroke-tint-5" /><rect x="310" y="84" width="180" height="100" rx="48" strokeWidth="7" className="fill-tint-1-soft stroke-tint-1" />{step === 0 && <><Squiggle x={70} y={90} c="stroke-tint-4" /><Squiggle x={140} y={90} c="stroke-tint-7" /><Squiggle x={76} y={140} c="stroke-tint-4" /><Squiggle x={150} y={136} c="stroke-tint-7" /></>}{step === 1 && <><Phage x={84} y={98} c="stroke-tint-7" /><Phage x={176} y={98} c="stroke-tint-7" /></>}{step >= 1 && <Phage x={step === 1 ? 130 : 400} y={step === 1 ? 118 : 42} c={step === 3 ? 'stroke-surface-2' : 'stroke-tint-4'} />}{step === 3 && <g className="learn-in"><Squiggle x={380} y={134} c="stroke-tint-4" /></g>}<text x="130" y="200" textAnchor="middle" className={small}>orange: a gene of the host</text></Frame>
}

export function HivSteps({ step }: { step: number }) {
  const say = ['gp120 docks onto CD4 and a co-receptor', 'the envelope fuses, two RNAs come in', 'reverse transcriptase: RNA to DNA', 'integrase sews it into the chromosome', 'the cell transcribes it like its own gene', 'budding, then protease makes it ripe'][step]
  return <Frame say={say} h={290}><path d="M0 78 H520" strokeWidth="10" className="stroke-tint-5" /><rect x="0" y="83" width="520" height="175" className="fill-tint-5-soft" /><circle cx="380" cy="262" r="112" strokeWidth="6" className="fill-tint-1-soft stroke-tint-1" /><rect x="0" y="258" width="520" height="32" className="fill-surface-2" /><Line d="M300 226 q14 -16 28 0 t28 0 t28 0 t28 0 t28 0 t28 0" c="stroke-tint-12" w={6} /><path d="M100 73 v-14 m-9 -2 v-6 h18 v6 Z" strokeWidth="5" className="fill-tint-4 stroke-tint-4" />{step === 0 && <Virus x={100} y={25} env />}{step === 1 && <g className="learn-in"><path d="M66 78 q0 -46 34 -46 t34 46" fill="none" strokeWidth="6" className="stroke-tint-6" /><Squiggle x={78} y={112} /><Squiggle x={78} y={132} /></g>}{step === 2 && <g className="learn-in"><Squiggle x={90} y={120} /><Squiggle x={90} y={142} c="stroke-tint-1" /><circle cx="152" cy="130" r="17" className="fill-tint-6" /></g>}{step === 3 && <path d="M356 226 q7 -8 14 -8 t14 8 q7 8 14 8 t14 -8" fill="none" strokeWidth="9" strokeLinecap="round" className="learn-in stroke-tint-7" />}{step >= 4 && <path d="M356 226 q7 -8 14 -8 t14 8 q7 8 14 8 t14 -8" fill="none" strokeWidth="9" strokeLinecap="round" className="stroke-tint-7" />}{step === 4 && <g className="learn-in"><Squiggle x={320} y={186} /><Squiggle x={236} y={150} /><Squiggle x={170} y={120} />{[214, 250, 286].map((x) => <path key={x} d={`M${x} 190 l10 -6 l10 6`} fill="none" strokeWidth="5" className="stroke-tint-2" />)}</g>}{step === 5 && <><path d="M226 78 q0 -44 34 -44 t34 44" strokeWidth="6" className="fill-tint-5-soft stroke-tint-6" /><Virus x={260} y={60} /><Virus x={350} y={34} env /><Virus x={440} y={26} env /></>}</Frame>
}

export function DrugLab() {
  const [id, setId] = useState<string>('none')
  const d = DRUGS.find((x) => x.id === id)!
  return (
    <div className="space-y-3">
      <Chips label="Drug" value={id} onChange={setId} options={DRUGS.map((x, i) => ({ id: x.id, label: x.id, color: [12, 4, 6, 7, 2][i] }))} />
      <ol className="space-y-1.5">{STAGES.map((s, i) => { const on = runs(d.stops, i); return <li key={s} className={`flex items-center gap-3 rounded-2xl px-3 py-2.5 text-sm font-semibold ${on ? 'bg-tint-7-soft text-ink' : 'bg-surface-2 text-muted'}`}><span aria-hidden="true">{on ? '🦠' : '⛔'}</span><span className={on ? '' : 'line-through'}>{i + 1}. {s}</span></li> })}</ol>
      <p className={note}>{d.say}</p>
    </div>
  )
}

export function PrionLab() {
  const [m, setM] = useState(0)
  const n = prions(m)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 210" className={SVG} role="img" aria-label={`${n} of 60 misfolded`}>{Array.from({ length: 60 }, (_, i) => { const x = 40 + (i % 12) * 40, y = 34 + Math.floor(i / 12) * 36, bad = (i * 7) % 60 < n; return bad ? <path key={i} d={`M${x - 12} ${y + 8} l6 -16 l6 16 l6 -16 l6 16`} fill="none" strokeWidth="4.5" strokeLinejoin="round" className="learn-in stroke-tint-7" /> : <path key={i} d={`M${x - 12} ${y} q3 -11 6 0 t6 0 t6 0 t6 0`} fill="none" strokeWidth="4.5" className="stroke-tint-5" /> })}</svg>
      <Slider label="Time (steps)" value={m} min={0} max={15} step={1} onChange={setM} color={7} />
      <p className={note}><b>{n} of 60</b> misfolded. {m < 6 ? 'For a long time you notice nothing.' : n < 60 ? 'The more there are, the faster it goes.' : 'Clumps everywhere, nerve cells die.'} Nobody made a new protein: the existing ones <b>folded over</b>. <span className="text-muted">A model.</span></p>
    </div>
  )
}

export function SuspectLab() {
  const [id, setId] = useState<string>('virus')
  const s = SUSPECTS.find((x) => x.id === id)!
  const rows = [['Has protein', s.protein ? 'yes' : 'no'], ['Nucleic acid', s.acid], ['Cover', s.coat], ['Multiplies on its own', s.own ? 'yes' : 'no'], ['What helps', s.stop]]
  return (
    <div className="space-y-3">
      <Chips label="Suspect" value={id} onChange={setId} options={SUSPECTS.map((x, i) => ({ id: x.id, label: x.id, color: [5, 2, 4, 7][i] }))} />
      <dl className="divide-y divide-line rounded-3xl bg-surface-2 px-4">{rows.map(([a, b]) => <div key={a} className="flex justify-between gap-4 py-2.5 text-sm"><dt className="text-muted">{a}</dt><dd className="text-right font-semibold text-ink">{b}</dd></div>)}</dl>
    </div>
  )
}

export function AssayTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Percent of the value without a compound. Practice data made for this passage.</figcaption>
      <div className="overflow-x-auto"><table className="w-full text-sm text-ink"><thead><tr className="border-b border-line text-left">{['Compound', 'Viral DNA', 'Integrated', 'Particles made', 'Infectious'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{ASSAY.map((s) => <tr key={s.id} className="border-b border-line/60">{[s.id, s.dna, s.inDna, s.made, s.inf].map((v, i) => <td key={i} className="px-1 py-1.5">{v}</td>)}</tr>)}</tbody></table></div>
    </figure>
  )
}
