import { useState, type ReactNode } from 'react'
import { Chips, Slider } from '@/features/lab/Controls'
import { drive, joined, recharges, STEPS, tanks } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const mark = 'fill-surface text-[13px] font-bold'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Line = ({ d, c, w = 9 }: { d: string; c: string; w?: number }) => <path d={d} fill="none" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" className={c} />

export function LakeLab() {
  const [o, setO] = useState('closed')
  const [t, setT] = useState(0)
  const open = o === 'open', { a, b } = tanks(t, open), g = drive(a, Math.max(b, 0.5))
  return (
    <div className="space-y-3">
      <Chips label="System" value={o} onChange={(v) => { setO(v); setT(0) }} options={[{ id: 'closed', label: 'closed: a jar', color: 12 }, { id: 'open', label: 'open: a living cell', color: 5 }]} />
      <svg viewBox="0 0 520 220" className={SVG} role="img" aria-label={`A ${a.toFixed(0)}, B ${b.toFixed(0)}`}>{[[110, a, 'A', 'fill-tint-1'], [310, b, 'B', 'fill-tint-5']].map(([x, v, n, c]) => <g key={n as string}><rect x={x as number} y="50" width="110" height="130" rx="8" fill="none" strokeWidth="5" className="stroke-ink" /><rect x={(x as number) + 4} y={176 - (v as number) * 1.2} width="102" height={(v as number) * 1.2} className={`learn-move ${c}`} /><text x={(x as number) + 55} y="204" textAnchor="middle" className={label}>{n}: {(v as number).toFixed(0)}</text></g>)}<path d="M222 164 H308" strokeWidth="16" className="stroke-tint-1" />{open && <g className="learn-in" fill="none" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round"><path d="M40 34 H160 V62 m-10 -11 l10 11 l10 -11" className="stroke-tint-1" /><path d="M424 150 H486 V190 m-10 -11 l10 11 l10 -11" className="stroke-tint-5" /></g>}<text x="260" y="34" textAnchor="middle" className={label}>{Math.abs(g) < 0.15 ? 'ΔG = 0: standstill' : `ΔG = −${Math.abs(g).toFixed(1)} kJ/mol: it flows`}</text></svg>
      <Slider label="Time" value={t} min={0} max={15} step={1} onChange={setT} color={1} />
      <p className={note}>{open ? t > 8 ? 'The levels no longer change, but the water RUNS. In and out are equal: a steady state. That’s how you live.' : 'Food flows in, waste flows out.' : t > 11 ? 'All even, all still. Equilibrium. For a cell, that means: dead.' : 'It flows until the levels are equal.'}</p>
    </div>
  )
}

export function JoinLab() {
  const [s, setS] = useState(14)
  const g = joined(s)
  const bar = (y: number, v: number, c: string, n: string) => <g><rect x={v < 0 ? 260 + v * 4 : 260} y={y} width={Math.abs(v) * 4} height="30" rx="6" className={`learn-move ${c}`} /><text x="20" y={y + 20} className={small}>{n}</text><text x={v < 0 ? 252 + v * 4 : 268 + v * 4} y={y + 21} textAnchor={v < 0 ? 'end' : 'start'} className={label}>{v > 0 ? '+' : '−'}{Math.abs(v).toFixed(1)}</text></g>
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 180" className={SVG} role="img" aria-label={`sum ${g.toFixed(1)} kilojoule per mole`}><path d="M260 14 V160" strokeWidth="3" className="stroke-ink" />{bar(20, s, 'fill-tint-7', 'the step')}{bar(66, -30.5, 'fill-tint-6', 'ATP split')}{bar(118, g, g < 0 ? 'fill-tint-5' : 'fill-tint-7', 'together')}</svg>
      <Slider label="The uphill step" value={s} min={2} max={45} step={1} unit=" kJ" onChange={setS} color={7} />
      <p className={note}>{g < 0 ? 'Together it goes downhill. But only if ONE enzyme joins both, usually by handing over the phosphate.' : 'One ATP isn’t enough here. Then the cell takes two, or splits off PPᵢ, or takes the product away.'} <span className="text-muted">Standard values, kJ/mol.</span></p>
    </div>
  )
}

const TAXI = [
  { id: 'NADH', from: 'glucose, fats, amino acids', to: 'the respiratory chain, for ATP', say: 'Carries a hydride: 2 electrons and 1 proton. Swims freely. Much NAD⁺, little NADH: ready to pick up.', c: 4 }, { id: 'NADPH', from: 'pentose phosphate pathway', to: 'building fats and steroids, protection from oxidants', say: 'The same with one more phosphate, so other enzymes take it. Much NADPH, little NADP⁺: ready to give.', c: 5 }, { id: 'FADH₂', from: 'succinate, fats', to: 'CoQ in the respiratory chain', say: '2 electrons and 2 protons. Sits tight in its enzyme, a flavoprotein.', c: 2 },
] as const
export function TaxiLab() {
  const [n, setN] = useState('NADH')
  const x = TAXI.find((i) => i.id === n)!, f = { 4: 'fill-tint-4', 5: 'fill-tint-5', 2: 'fill-tint-2' }[x.c]
  return (
    <div className="space-y-3">
      <Chips label="Carrier" value={n} onChange={setN} options={TAXI.map((i) => ({ id: i.id, label: i.id, color: i.c }))} />
      <svg viewBox="0 0 520 130" className={SVG} role="img" aria-label={n}><path d="M40 104 H480" strokeWidth="5" strokeDasharray="16 12" className="stroke-tint-12" /><g key={n} className="learn-in"><path d="M170 86 V62 Q170 54 180 54 H204 L222 30 H290 L312 54 H340 Q352 54 352 66 V86 Z" className={f} /><circle cx="210" cy="90" r="13" className="fill-ink" /><circle cx="312" cy="90" r="13" className="fill-ink" /><text x="260" y="76" textAnchor="middle" className={mark}>{n}</text><circle cx="244" cy="42" r="6" className="fill-tint-6" /><circle cx="270" cy="42" r="6" className="fill-tint-6" /></g></svg>
      <p className={note}><strong>From:</strong> {x.from}. <strong>To:</strong> {x.to}. {x.say}</p>
    </div>
  )
}

export function MapSteps({ step }: { step: number }) {
  const say = ['many foods', 'a few small pieces', 'everything ends in acetyl-CoA', 'electrons and CO₂', 'ATP, about ' + recharges().toFixed(0) + ' recharges a day'][step]
  const B = ({ x, y, w, t, c, at }: { x: number; y: number; w: number; t: string; c: string; at: number }) => <g opacity={step >= at ? 1 : 0.18} className="learn-move"><rect x={x - w / 2} y={y - 17} width={w} height="34" rx="10" className={c} /><text x={x} y={y + 5} textAnchor="middle" className={mark}>{t}</text></g>
  return <Frame say={say} h={330}>{step >= 1 && <g><Line d="M90 56 V72 M260 56 V72 M430 56 V72" c="stroke-tint-12" w={4} /></g>}{step >= 2 && <Line d="M90 108 L226 134 M260 108 V132 M430 108 L294 134" c="stroke-tint-12" w={4} />}{step >= 3 && <Line d="M260 168 V196" c="stroke-tint-12" w={4} />}{step >= 4 && <Line d="M260 230 V256" c="stroke-tint-12" w={4} />}<B x={90} y={38} w={120} t="starch, sugar" c="fill-tint-1" at={0} /><B x={260} y={38} w={120} t="fat" c="fill-tint-6" at={0} /><B x={430} y={38} w={120} t="protein" c="fill-tint-7" at={0} /><B x={90} y={90} w={120} t="glucose" c="fill-tint-1" at={1} /><B x={260} y={90} w={130} t="fatty acids" c="fill-tint-6" at={1} /><B x={430} y={90} w={120} t="amino acids" c="fill-tint-7" at={1} /><B x={260} y={150} w={130} t="acetyl-CoA" c="fill-tint-4" at={2} /><B x={260} y={213} w={250} t="NADH, FADH₂ and CO₂" c="fill-tint-2" at={3} /><B x={260} y={273} w={120} t="ATP" c="fill-tint-5" at={4} /></Frame>
}

export function StepTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Free energy in kJ/mol. Practice data made for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line text-left">{['Step', 'ΔG°′', 'ΔG in the cell'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{STEPS.map((s) => <tr key={s.id} className="border-b border-line/60">{[s.id, s.std, s.real].map((v, i) => <td key={i} className="px-1 py-1.5">{typeof v === 'number' ? `${v < 0 ? '−' : '+'}${Math.abs(v)}` : v}</td>)}</tr>)}</tbody></table>
    </figure>
  )
}
