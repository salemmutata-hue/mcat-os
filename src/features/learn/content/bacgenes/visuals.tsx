import { useState, type ReactNode } from 'react'
import { Chips, Slider } from '@/features/lab/Controls'
import { arrived, arrives, efficiency, GENES, MATING, WHY, type Barrier, type Route } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const mark = 'fill-surface text-[13px] font-bold'
const q = 'text-sm font-semibold text-ink'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Line = ({ d, c, w = 9 }: { d: string; c: string; w?: number }) => <path d={d} fill="none" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" className={c} />
const Cell = ({ x, y, w = 150, c = 'tint-5', children }: { x: number; y: number; w?: number; c?: 'tint-5' | 'tint-1'; children?: ReactNode }) => <g><rect x={x - w / 2} y={y - 40} width={w} height="80" rx="40" strokeWidth="7" className={c === 'tint-5' ? 'fill-tint-5-soft stroke-tint-5' : 'fill-tint-1-soft stroke-tint-1'} />{children}</g>
const Ring = ({ x, y, r, c }: { x: number; y: number; r: number; c: string }) => <circle cx={x} cy={y} r={r} fill="none" strokeWidth="5" className={c} />

export function PlasmidLab() {
  const [amp, setAmp] = useState('no')
  const [pl, setPl] = useState('some')
  const has = [1, 4, 9], alive = (i: number) => amp === 'no' || (pl === 'some' && has.includes(i))
  return (
    <div className="space-y-3">
      <div className="grid gap-3 sm:grid-cols-2"><div><p className={q}>Do cells carry a resistance plasmid?</p><Chips label="Plasmid" value={pl} onChange={setPl} options={[{ id: 'none', label: 'none', color: 12 }, { id: 'some', label: 'a few', color: 7 }]} /></div><div><p className={q}>Antibiotic in the dish?</p><Chips label="Antibiotic" value={amp} onChange={setAmp} options={[{ id: 'no', label: 'no', color: 12 }, { id: 'yes', label: 'yes', color: 4 }]} /></div></div>
      <svg viewBox="0 0 520 210" className={SVG} role="img" aria-label={`${Array.from({ length: 12 }, (_, i) => alive(i)).filter(Boolean).length} of 12 cells alive`}>{Array.from({ length: 12 }, (_, i) => { const x = 80 + (i % 4) * 120, y = 42 + Math.floor(i / 4) * 62; return <g key={i} opacity={alive(i) ? 1 : 0.18} className="learn-move"><rect x={x - 44} y={y - 21} width="88" height="42" rx="21" strokeWidth="5" className="fill-tint-5-soft stroke-tint-5" /><Ring x={x - 14} y={y} r={11} c="stroke-tint-12" />{pl === 'some' && has.includes(i) && <Ring x={x + 20} y={y} r={7} c="stroke-tint-7" />}</g> })}</svg>
      <p className={note}>{amp === 'no' ? 'Without the drug, all of them live. The plasmid is no advantage.' : pl === 'some' ? 'Only the cells with the red ring are left. The drug has done the picking: that’s how labs find them.' : 'Nobody has the plasmid. The dish is empty.'}</p>
    </div>
  )
}

export function TransformSteps({ step }: { step: number }) {
  const say = ['a cell has burst, its DNA drifts about', 'a competent cell pulls a piece in', 'the piece is swapped into the chromosome', 'the harmless cell now has the dangerous trait'][step]
  const s = [[70, 80], [240, 104], [330, 96], [330, 96]][step]
  return <Frame say={say} h={250}><path d="M52 60 a40 40 0 1 0 70 60" fill="none" strokeWidth="6" strokeDasharray="14 14" className="stroke-tint-12" />{step === 0 && [[110, 60, 20], [140, 150, -30], [90, 120, 60]].map(([x, y, a]) => <Line key={x} d={`M${x} ${y} q8 -10 16 0 t16 0`} c={a > 50 ? 'stroke-tint-6' : 'stroke-tint-7'} w={5} />)}<rect x="270" y="40" width="190" height="130" rx="60" strokeWidth="8" className={`${step === 3 ? 'fill-tint-6-soft stroke-tint-6' : 'fill-tint-5-soft stroke-tint-5'}`} /><Ring x={365} y={105} r={36} c="stroke-tint-1" />{step < 2 ? <g className="learn-move" style={{ transform: `translate(${s[0]}px, ${s[1]}px)` }}><Line d="M0 0 q10 -12 20 0 t20 0 t20 0" c="stroke-tint-7" w={7} /></g> : <path d="M333.8 87 A36 36 0 0 1 365 69" fill="none" strokeWidth="9" className="learn-in stroke-tint-7" />}{step === 3 && <rect x="258" y="28" width="214" height="154" rx="72" fill="none" strokeWidth="5" strokeDasharray="4 9" strokeLinecap="round" className="learn-in stroke-tint-7" />}</Frame>
}

export function EfficiencyLab() {
  const [n, setN] = useState(150)
  const [ng, setNg] = useState(10)
  const [ul, setUl] = useState(100)
  const e = efficiency(n, ng / 1000, 1000, ul), p = Math.floor(Math.log10(e))
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 190" className={SVG} role="img" aria-label={`${n} colonies`}><circle cx="150" cy="95" r="82" className="fill-tint-6-soft stroke-tint-12" strokeWidth="6" />{Array.from({ length: Math.round(n / 5) }, (_, i) => { const r = 74 * Math.sqrt((i + 0.5) / 60), a = i * 2.4; return <circle key={i} cx={150 + r * Math.cos(a)} cy={95 + r * Math.sin(a)} r="4" className="fill-tint-5" /> })}<text x="386" y="70" textAnchor="middle" className={small}>in 1 µg there would be</text><text x="386" y="104" textAnchor="middle" className="fill-ink text-[22px] font-bold">{(e / 10 ** p).toFixed(1)} × 10{String(p).split('').map((c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[+c]).join('')}</text><text x="386" y="130" textAnchor="middle" className={small}>colonies</text></svg>
      <Slider label="Colonies counted" value={n} min={20} max={300} step={10} onChange={setN} color={5} />
      <Slider label="DNA added" value={ng} min={1} max={50} step={1} unit="ng" onChange={setNg} color={7} />
      <Slider label="Plated, out of 1,000 µL" value={ul} min={50} max={500} step={50} unit="µL" onChange={setUl} color={1} />
      <p className={note}>{n} ÷ {(ng / 1000).toFixed(3)} µg × (1000 ÷ {ul}). Each dot in the dish stands for five colonies.</p>
    </div>
  )
}

export function ConjugationSteps({ step }: { step: number }) {
  const say = ['F⁺ has the F plasmid, F⁻ doesn’t', 'a sex pilus pulls the two together', 'one strand rolls over, both are filled in', 'now BOTH are F⁺'][step]
  const X = step === 0 ? [120, 400] : [170, 350]
  return <Frame say={say} h={230}><g className="learn-move" style={{ transform: `translate(${X[0]}px, 0px)` }}><Cell x={0} y={95} w={140}><Ring x={-24} y={95} r={22} c="stroke-tint-12" /><Ring x={34} y={95} r={14} c="stroke-tint-7" /></Cell></g><g className="learn-move" style={{ transform: `translate(${X[1]}px, 0px)` }}><Cell x={0} y={95} w={140} c={step === 3 ? 'tint-5' : 'tint-1'}><Ring x={24} y={95} r={22} c="stroke-tint-12" />{step === 3 && <Ring x={-34} y={95} r={14} c="stroke-tint-7" />}</Cell></g>{step === 0 && <Line d="M194 95 H262" c="stroke-tint-5" w={7} />}{(step === 1 || step === 2) && <Line d="M244 86 H276 M244 104 H276" c="stroke-tint-5" w={5} />}{step === 2 && <Line d="M218 95 H308 q8 0 8 -10" c="learn-in stroke-tint-7" w={6} />}<text x={X[0]} y="168" textAnchor="middle" className={label}>F⁺</text><text x={X[1]} y="168" textAnchor="middle" className={label}>{step === 3 ? 'F⁺' : 'F⁻'}</text></Frame>
}

export function HfrLab() {
  const [m, setM] = useState(15)
  const got = arrived(m)
  const X = (t: number) => 236 + (m - t) * 6
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 190" className={SVG} role="img" aria-label={`arrived: ${got.join(', ') || 'none'}`}><defs><clipPath id="hfr"><rect x="20" y="0" width="484" height="190" /></clipPath></defs><rect x="14" y="40" width="200" height="92" rx="46" strokeWidth="7" className="fill-tint-5-soft stroke-tint-5" /><rect x="250" y="40" width="256" height="92" rx="46" strokeWidth="7" className="fill-tint-1-soft stroke-tint-1" /><rect x="204" y="74" width="58" height="24" className="fill-surface-2" /><Line d="M212 72 H254 M212 100 H254" c="stroke-tint-12" w={4} /><g clipPath="url(#hfr)"><path d={`M30 86 H${Math.max(120, X(0))}`} strokeWidth="6" className="stroke-tint-7" />{GENES.map((g, i) => X(g.at) > 30 && <g key={g.id}><circle cx={X(g.at)} cy="86" r="17" className={['fill-tint-7', 'fill-tint-4', 'fill-tint-2', 'fill-tint-3'][i]} /><text x={X(g.at)} y="91" textAnchor="middle" className={mark}>{g.id}</text></g>)}</g><text x="114" y="164" textAnchor="middle" className={label}>Hfr donor</text><text x="378" y="164" textAnchor="middle" className={label}>recipient</text></svg>
      <Slider label="Separate them after" value={m} min={0} max={40} step={1} unit="min" onChange={setM} color={7} />
      <p className={note}>Arrived: <b>{got.length ? got.join(', ') : 'nothing yet'}</b>. The order of arrival is the order on the chromosome. <span className="text-muted">Times invented for this model.</span></p>
    </div>
  )
}

export function JumpSteps({ step }: { step: number }) {
  const say = ['a jumping gene, an enzyme waiting', 'the enzyme cuts it out', 'and pastes it somewhere else', 'a gene in the way is broken'][step]
  const x = [110, 210, 340, 340][step], y = step === 1 ? 60 : 130
  return <Frame say={say} h={230}><Line d="M40 130 H480" c="stroke-tint-12" w={9} /><rect x="290" y="114" width="150" height="32" rx="8" className="fill-tint-5" opacity={step === 3 ? 0.4 : 1} /><text x={step >= 2 ? 418 : 365} y="135" textAnchor="middle" className={mark}>{step >= 2 ? 'gene' : 'gene A'}</text><g className="learn-move" style={{ transform: `translate(${x}px, ${y}px)` }}><rect x="-44" y="-18" width="88" height="36" rx="8" className="fill-tint-7" /><path d="M-38 0 l12 -8 v16 Z M38 0 l-12 -8 v16 Z" className="fill-surface" /></g>{step < 3 && <circle cx={[110, 262, 340][step]} cy={[76, 60, 92][step]} r="18" className="learn-move fill-tint-6" />}{step === 3 && <Line d="M300 84 l-16 -16 M365 76 v-20 M430 84 l16 -16" c="learn-in stroke-tint-7" w={6} />}</Frame>
}

export function BarrierLab() {
  const [r, setR] = useState<Route>('transformation')
  const [b, setB] = useState<Barrier>('none')
  const ok = arrives(r, b)
  return (
    <div className="space-y-3">
      <Chips label="Route" value={r} onChange={(v) => setR(v as Route)} options={(['transformation', 'conjugation', 'transduction'] as Route[]).map((id, i) => ({ id, label: id, color: [7, 5, 2][i] }))} />
      <Chips label="Barrier" value={b} onChange={(v) => setB(v as Barrier)} options={[{ id: 'none', label: 'no barrier', color: 12 }, { id: 'DNase', label: 'DNase', color: 4 }, { id: 'filter', label: 'fine filter', color: 1 }, { id: 'antibody', label: 'antibody against phages', color: 6 }]} />
      <svg viewBox="0 0 520 190" className={SVG} role="img" aria-label={ok ? 'the gene arrives' : 'the gene does not arrive'}><Cell x={95} y={95} w={140}><Ring x={95} y={95} r={18} c="stroke-tint-7" /></Cell><Cell x={425} y={95} w={140} c="tint-1">{ok && <g className="learn-in"><Ring x={425} y={95} r={18} c="stroke-tint-7" /></g>}</Cell>{r === 'conjugation' && <Line d={ok ? 'M168 88 H352 M168 102 H352' : 'M168 88 H236 M168 102 H236'} c="stroke-tint-5" w={5} />}{r === 'transformation' && <Line d={`M${b === 'DNase' ? 206 : 276} 95 q8 -12 16 0 ${b === 'DNase' ? 'm14 0 q8 -12 16 0 m14 0 q8 -12 16 0' : 't16 0 t16 0'}`} c="stroke-tint-7" w={6} />}{r === 'transduction' && <g transform={`translate(${b === 'antibody' ? 226 : 300} 95)`}><path d="M-14 -20 L0 -30 L14 -20 V-4 L0 6 L-14 -4 Z" className="fill-tint-2" /><Line d="M0 6 V24 M0 24 l-14 12 M0 24 l14 12" c="stroke-tint-2" w={4} />{b === 'antibody' && <Line d="M34 -14 l10 14 l10 -14 M44 0 v16" c="stroke-tint-6" w={6} />}</g>}{b === 'filter' && <path d="M256 20 V172" strokeWidth="8" strokeDasharray="10 7" className="stroke-tint-1" />}</svg>
      <p className={note}><b>{ok ? 'The gene arrives.' : 'Stopped.'}</b> {WHY[r]} {b === 'none' ? '' : b === 'DNase' ? 'DNase cuts up DNA that lies in the open.' : b === 'filter' ? 'Whole cells don’t fit through the pores, DNA and phages do.' : 'The antibody catches phages.'}</p>
    </div>
  )
}

export function MatingTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Recipients that carry the gene (%). Practice data made for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line text-left">{['Bridge cut at', 'gene a', 'gene b', 'gene c'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{MATING.map((s) => <tr key={s.min} className="border-b border-line/60">{[`${s.min} min`, s.a, s.b, s.c].map((v, i) => <td key={i} className="px-1 py-1.5">{v}</td>)}</tr>)}</tbody></table>
    </figure>
  )
}
