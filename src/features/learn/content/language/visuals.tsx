import { useState, type ReactNode } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { SortLab } from '../../SortLab'
import { APHASIA, CASES, grammar, LADDER, TALK, VOICES } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Person = ({ x, y, c, s = 1, o = 1 }: { x: number; y: number; c: string; s?: number; o?: number }) => <g className="learn-move" style={{ transform: `translate(${x}px, ${y}px) scale(${s})` }} opacity={o}><circle cy="-34" r="15" className={c} /><path d="M-22 22 Q-22 -14 0 -14 Q22 -14 22 22 Z" className={c} /></g>

export const VoiceLab = () => <SortLab label="Scene" cards={VOICES} options={['Learning (Skinner)', 'Nativist (Chomsky)', 'Interactionist (Vygotsky)']} />

export function TalkLab() {
  const [i, setI] = useState(2)
  const t = TALK[i]
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 210" className={SVG} role="img" aria-label={`${t.m} months: ${t.what}`}><Person x={90} y={110} c="fill-tint-4" s={0.8 + i * 0.13} /><path d="M176 40 H470 Q490 40 490 60 V110 Q490 130 470 130 H200 L168 150 L176 118 Q170 116 170 106 V56 Q170 40 190 40 Z" className="fill-surface stroke-tint-1" strokeWidth="4" /><text x="330" y="94" textAnchor="middle" className="fill-ink text-[24px] font-bold">{t.eg}</text><text x="330" y="180" textAnchor="middle" className={label}>{t.what}, about {t.m} months</text></svg>
      <Slider label="Step" value={i} min={0} max={5} step={1} onChange={setI} color={4} />
      <p className={note}>{i === 5 ? 'A slip that shows progress: the child has found the rule “past = -ed” and uses it too much. That’s overregularization.' : i < 2 ? 'Deaf babies babble, too, and with sign language in the home also with their hands.' : 'Understanding always runs ahead of speaking.'} <span className="text-muted">Ages vary a lot.</span></p>
    </div>
  )
}

export function PeriodLab() {
  const [a, setA] = useState(5)
  return (
    <div className="space-y-3">
      <Chart title="How well does the grammar turn out?" xLabel="age at first contact" yLabel="% on a grammar test" x={[0, 30]} y={[0, 110]} vLines={[{ at: a }]} series={[{ id: 'g', label: 'typical pattern', tint: 5, points: sample(grammar, 0, 30, 60) }]} />
      <Slider label="Age at first contact" value={a} min={0} max={30} step={1} onChange={setA} color={5} />
      <p className={note}>{a <= 7 ? 'Like a native.' : a < 18 ? 'Every year later it gets a bit harder, most of all accent and small grammar words.' : 'Learnable at any age! Only rarely entirely without an accent.'} <span className="text-muted">A rough picture. Where the period ends is debated.</span></p>
    </div>
  )
}

export function LadderLab() {
  const [i, setI] = useState(2)
  const L = LADDER[i]
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 220" className={SVG} role="img" aria-label={L.id}><circle cx="150" cy="106" r={38 + L.t * 26} className="learn-move fill-tint-2" /><circle cx="370" cy="106" r={38 + L.l * 26} className="learn-move fill-tint-4" />
        <text x="150" y="112" textAnchor="middle" className="fill-surface text-[17px] font-bold">thought</text><text x="370" y="112" textAnchor="middle" className="fill-surface text-[15px] font-bold">language</text>
        <path d={i < 2 ? 'M246 106 H300 m-14 -10 l14 10 l-14 10' : i > 2 ? 'M274 106 H220 m14 -10 l-14 10 l14 10' : 'M222 106 H298'} fill="none" strokeWidth="6" strokeLinecap="round" className="stroke-ink" /><text x="260" y="212" textAnchor="middle" className={label}>{L.who}</text></svg>
      <Slider label="From thought to language" value={i} min={0} max={4} step={1} onChange={setI} color={2} />
      <p className={note}><b>{L.id[0].toUpperCase() + L.id.slice(1)}.</b> {L.line}</p>
    </div>
  )
}

const HEAD = 'M120 196 Q70 190 74 130 Q80 40 210 30 Q360 22 410 92 Q440 146 392 178 Q350 200 296 186 Q250 214 190 200 Q150 210 120 196 Z'
const B = { broca: [166, 130], wernicke: [312, 138], ear: [246, 158], motor: [214, 70] } as const
export function BoothLab() {
  const [id, setId] = useState('none')
  const a = APHASIA.find((x) => x.id === id)!, hurt = (k: string) => id === k || (id === 'both' && k !== 'arcuate')
  return (
    <div className="space-y-3">
      <p className="text-sm font-semibold text-ink">Where is the stroke?</p>
      <Chips label="Stroke" value={id} onChange={setId} options={APHASIA.map((x, i) => ({ id: x.id, label: x.id, color: [12, 4, 1, 6, 7][i] }))} />
      <svg viewBox="0 0 520 272" className={SVG} role="img" aria-label={a.name}><path d={HEAD} className="fill-tint-3-soft stroke-tint-3" strokeWidth="5" /><path d="M186 118 Q240 70 296 120" fill="none" strokeWidth="9" strokeDasharray={hurt('arcuate') ? '6 14' : undefined} className={hurt('arcuate') ? 'stroke-tint-7' : 'stroke-tint-6'} />
        {([['Broca', B.broca, 'fill-tint-4'], ['Wernicke', B.wernicke, 'fill-tint-1']] as const).map(([k, [x, y], f]) => <g key={k}><ellipse cx={x} cy={y} rx="34" ry="24" className={hurt(k) ? 'fill-ink' : f} opacity={hurt(k) ? 0.55 : 1} /><text x={x} y={y + 6} textAnchor="middle" className="fill-surface text-[14px] font-bold">{hurt(k) ? '✕' : k}</text></g>)}
        <text x="96" y="22" className={small}>front</text><text x="410" y="40" textAnchor="middle" className={small}>back</text>
        {([['speaks fluently', a.fluent], ['understands', a.understands], ['repeats', a.repeats]] as const).map(([t, v], i) => <g key={t}><circle cx={50 + i * 170} cy="244" r="13" className={v > 0.7 ? 'fill-tint-5' : 'fill-tint-7'} /><text x={50 + i * 170} y="249" textAnchor="middle" className="fill-surface text-[14px] font-bold">{v > 0.7 ? '✓' : '✕'}</text><text x={70 + i * 170} y="249" className={label}>{t}</text></g>)}
      </svg>
      <p className={note}><b>“What did you do this morning?”</b> {a.says} <span className="text-muted">({a.name})</span></p>
    </div>
  )
}

export function RepeatSteps({ step }: { step: number }) {
  const say = ['you hear “apple”: auditory cortex', 'Wernicke: what does it mean?', 'arcuate fasciculus: the cable', 'Broca: plan for the mouth', 'motor cortex: lips and tongue move'][step]
  const D = [B.ear, B.wernicke, [240, 124], B.broca, B.motor][step]
  return (
    <Frame say={say} h={270}>
      <path d={HEAD} className="fill-tint-3-soft stroke-tint-3" strokeWidth="5" />
      <path d="M186 118 Q240 70 296 120" fill="none" strokeWidth="9" className="stroke-tint-6" opacity={step === 2 ? 1 : 0.4} />
      {([['ear', B.ear, 'fill-tint-5', 0, 22], ['Wernicke', B.wernicke, 'fill-tint-1', 1, 32], ['Broca', B.broca, 'fill-tint-4', 3, 30], ['motor', B.motor, 'fill-tint-7', 4, 28]] as const).map(([t, [x, y], f, s, r]) => <g key={t} opacity={s === step ? 1 : 0.45}><ellipse cx={x} cy={y} rx={r} ry="20" className={f} /><text x={x} y={y + 5} textAnchor="middle" className="fill-surface text-[13px] font-bold">{t}</text></g>)}
      <circle r="12" fill="none" strokeWidth="5" style={{ transform: `translate(${D[0]}px, ${D[1] - 30}px)` }} className="learn-move stroke-ink" />
      <text x="470" y="90" textAnchor="middle" style={{ fontSize: 34 }}>{step === 0 ? '👂' : step === 4 ? '👄' : '🍎'}</text>
    </Frame>
  )
}

export function CaseTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Three patients after a stroke (% correct). Made up for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line">{['Patient', 'Fluent speech', 'Understanding', 'Repeating'].map((t) => <th key={t} scope="col" className="px-1 py-1.5 text-left">{t}</th>)}</tr></thead><tbody>{CASES.map((c) => <tr key={c.id} className="border-b border-line/60"><th scope="row" className="px-1 py-1.5 text-left">{c.id}</th><td className="px-1 py-1.5">{c.fluent}</td><td className="px-1 py-1.5">{c.understand}</td><td className="px-1 py-1.5">{c.repeat}</td></tr>)}</tbody></table>
    </figure>
  )
}
