import { useState, type ReactNode } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { SortLab } from '../../SortLab'
import { BRAIN, CORD, FACES, ORGANS, PARTS, perform, THEORIES, WHOSE } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>

export const PartsLab = () => <SortLab label="Sign" cards={PARTS} options={['Cognitive', 'Physiological', 'Behavioral']} />
export const WhoseLab = () => <SortLab label="Case" cards={WHOSE} options={['James-Lange', 'Cannon-Bard', 'Schachter-Singer', 'Lazarus']} />
export const BrainLab = () => <SortLab label="Job" cards={BRAIN} options={['Amygdala', 'Hypothalamus', 'Hippocampus', 'Prefrontal cortex', 'Thalamus']} />

export function FaceLab() {
  const [k, setK] = useState<string>('fear')
  const f = FACES.find((x) => x.id === k)!
  return (
    <div className="space-y-3">
      <Chips label="Emotion" value={k} onChange={setK} options={FACES.map((x, i) => ({ id: x.id, label: x.id, color: [2, 7, 6, 1, 5, 4][i] }))} />
      <div key={k} className="learn-in rounded-3xl bg-surface-2 p-5 text-center"><p style={{ fontSize: 96, lineHeight: 1.1 }} role="img" aria-label={`${f.id} face`}>{f.face}</p><p className="text-sm text-muted">{f.sign}</p></div>
      <p className={note}><b>What it’s good for:</b> {f.use}</p>
    </div>
  )
}

export function TheoryLab() {
  const [k, setK] = useState('1')
  const t = THEORIES[+k], X = [56, 188, 326, 464]
  const Card = ({ col, y, e, w, c }: { col: number; y: number; e: string; w: string; c: string }) => <g className="learn-move" style={{ transform: `translate(${X[col]}px, ${y}px)` }}><rect x="-50" y="-34" width="100" height="68" rx="18" className={c} /><text y="0" textAnchor="middle" style={{ fontSize: 28 }}>{e}</text><text y="22" textAnchor="middle" className={label}>{w}</text></g>
  return (
    <div className="space-y-3">
      <Chips label="Theory" value={k} onChange={setK} options={THEORIES.map((x, i) => ({ id: String(i), label: x.id, color: [12, 1, 5, 4, 2][i] }))} />
      <svg viewBox="0 0 520 260" className={SVG} role="img" aria-label={`${t.id}: ${t.say}`}>
        <path d="M20 240 H500 m-12 -8 l12 8 l-12 8" fill="none" strokeWidth="4" className="stroke-line" /><text x="260" y="228" textAnchor="middle" className={small}>time</text>
        {Card({ col: 0, y: 118, e: '🐻', w: 'bear', c: 'fill-tint-6-soft' })}{Card({ col: t.body, y: 56, e: '💓', w: 'body', c: 'fill-tint-7-soft' })}{t.mind !== null && <g className="learn-in">{Card({ col: t.mind, y: 118, e: '💭', w: '“danger!”', c: 'fill-tint-1-soft' })}</g>}{Card({ col: t.fear, y: 178, e: '😨', w: 'fear', c: 'fill-tint-2-soft' })}
      </svg>
      <p className={note}><b>{t.id}:</b> {t.say}</p>
    </div>
  )
}

export function RoadSteps({ step }: { step: number }) {
  const N = [[70, 150, 'thalamus', 'fill-tint-12', 0], [250, 214, 'amygdala', 'fill-tint-7', 1], [430, 214, 'hypothalamus', 'fill-tint-4', 2], [250, 70, 'cortex', 'fill-tint-1', 3], [430, 70, 'prefrontal', 'fill-tint-5', 4]] as const
  return (
    <Frame say={['something long and thin in the grass!', 'the short road: alarm, before you know why', 'the body starts: heart, sweat, hormones', 'the long road: “look closely… a hose”', 'the brake: all clear'][step]} h={300}>
      <text x="70" y="92" textAnchor="middle" style={{ fontSize: 40 }}>{step >= 3 ? '🪴' : '🐍'}</text><text x="430" y="160" textAnchor="middle" style={{ fontSize: 40 }} opacity={step >= 2 ? 1 : 0}>{step === 4 ? '😌' : '💓'}</text>
      {([['M124 164 L194 200', 1, 'stroke-tint-7', 8], ['M306 214 H366', 2, 'stroke-tint-4', 8], ['M120 132 L194 88', 3, 'stroke-tint-1', 5], ['M306 70 H372', 4, 'stroke-tint-5', 5], ['M392 96 L290 186', 4, 'stroke-tint-5', 5]] as const).map(([d, s, c, w]) => step >= s && <path key={d} d={d} strokeWidth={w} strokeLinecap="round" strokeDasharray={d.startsWith('M392') ? '4 10' : undefined} className={`learn-in ${c}`} />)}
      {N.map(([x, y, t, c, s]) => <g key={t} opacity={step >= s ? (step === 4 && t === 'amygdala' ? 0.45 : 1) : 0.25}><rect x={x - 58} y={y - 22} width="116" height="44" rx="18" className={c} /><text x={x} y={y + 5} textAnchor="middle" className="fill-surface text-[14px] font-bold">{t}</text></g>)}
    </Frame>
  )
}

export function OrganLab() {
  const [k, setK] = useState('s')
  const s = k === 's'
  return (
    <div className="space-y-3">
      <Chips label="Branch" value={k} onChange={setK} options={[{ id: 's', label: 'sympathetic: fight or flight', color: 7 }, { id: 'p', label: 'parasympathetic: rest and digest', color: 5 }]} />
      <div className="grid grid-cols-3 gap-2">{ORGANS.map((o) => <div key={o.t} className={`rounded-2xl p-3 text-center ${s ? 'bg-tint-7-soft' : 'bg-tint-5-soft'}`}><p className="text-3xl">{o.icon}</p><p className="text-xs text-muted">{o.t}</p><p key={k} className="learn-in font-bold text-ink">{s ? o.s : o.p}</p></div>)}</div>
      <p className={note}>{s ? 'Fear, anger and joy look quite SIMILAR here. That’s the weak point of James-Lange, and the reason lie detectors are unreliable: they measure arousal, not lies.' : 'After the scare: everything back.'}</p>
    </div>
  )
}

export function ArousalLab() {
  const [a, setA] = useState(3)
  return (
    <div className="space-y-3">
      <Chart title="How much arousal is good?" xLabel="arousal" yLabel="performance" x={[0, 10]} y={[0, 100]} vLines={[{ at: a }]} series={[{ id: 'e', label: 'easy, well practiced', tint: 5, points: sample((x) => perform(x, false), 0, 10, 100) }, { id: 'h', label: 'hard, new', tint: 7, points: sample((x) => perform(x, true), 0, 10, 100) }]} />
      <Slider label="Arousal" value={a} min={0} max={10} step={0.5} onChange={setA} color={7} />
      <p className={note}>{a < 2.5 ? 'Half asleep. Hardly any drive.' : a <= 5 ? 'Alert and calm: best for hard tasks. A bit of a flutter before an exam is useful!' : a <= 7.5 ? 'Good for sprinting or a routine. Too much for a hard passage.' : 'Too much: attention narrows. Breathe out slowly for longer than you breathe in.'} <span className="text-muted">Typical shape (Yerkes-Dodson).</span></p>
    </div>
  )
}

export function CordTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Means after a scary scene. Made up for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line">{['Spinal cord', 'Fear (0 to 10)', 'Extra heartbeats per minute', 'Fear in the face (0 to 10)'].map((t) => <th key={t} scope="col" className="px-1 py-1.5 text-left">{t}</th>)}</tr></thead><tbody>{CORD.map((t) => <tr key={t.id} className="border-b border-line/60"><th scope="row" className="px-1 py-1.5 text-left">{t.id}</th><td className="px-1 py-1.5">{t.fear}</td><td className="px-1 py-1.5">{t.hr}</td><td className="px-1 py-1.5">{t.face}</td></tr>)}</tbody></table>
    </figure>
  )
}
