import { useState, type ReactNode } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { CLUSTERS, LIMIT, load, MOODS, movement, RATES, somatic, TRIAL, WORRY } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const mark = 'fill-surface text-[14px] font-bold'
const FILL: Record<number, string> = { 1: 'fill-tint-1', 2: 'fill-tint-2', 3: 'fill-tint-3', 4: 'fill-tint-4', 5: 'fill-tint-5', 6: 'fill-tint-6', 7: 'fill-tint-7' }
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>

export function ModelSteps({ step }: { step: number }) {
  const say = ['biomedical: only the body', 'add the mind', 'add the world around: biopsychosocial'][step]
  return (
    <Frame say={say} h={320}>
      <circle cx="196" cy="110" r="88" className="fill-tint-7-soft stroke-tint-7" strokeWidth="4" /><text x="158" y="84" textAnchor="middle" className={label}>bio</text><text x="158" y="104" textAnchor="middle" className={small}>genes, brain</text>
      {step >= 1 && <g className="learn-in"><circle cx="324" cy="110" r="88" className="fill-tint-2-soft stroke-tint-2" strokeWidth="4" opacity=".85" /><text x="362" y="84" textAnchor="middle" className={label}>psycho</text><text x="362" y="104" textAnchor="middle" className={small}>thoughts</text></g>}
      {step >= 2 && <g className="learn-in"><circle cx="260" cy="194" r="88" className="fill-tint-5-soft stroke-tint-5" strokeWidth="4" opacity=".85" /><text x="260" y="232" textAnchor="middle" className={label}>social</text><text x="260" y="252" textAnchor="middle" className={small}>family, culture</text><circle cx="260" cy="142" r="22" className="fill-tint-6" /><text x="260" y="147" textAnchor="middle" className={mark}>me</text></g>}
    </Frame>
  )
}

export function RateLab() {
  const [id, setId] = useState('any')
  const r = RATES.find((x) => x.id === id)!
  return (
    <div className="space-y-3">
      <Chips label="In one year" value={id} onChange={setId} options={RATES.map((x) => ({ id: x.id, label: x.name, color: x.tint }))} />
      <svg viewBox="0 0 520 190" className={SVG} role="img" aria-label={`About ${r.of100} of 100 adults`}>{Array.from({ length: 100 }, (_, i) => <circle key={i} cx={34 + (i % 20) * 24} cy={26 + Math.floor(i / 20) * 30} r="9" className={i < r.of100 ? FILL[r.tint] : 'fill-line'} />)}<text x="260" y="180" textAnchor="middle" className={label}>about {r.of100} of 100 adults</text></svg>
      <p className={note}>Rounded numbers for the United States, in one year. They differ between studies and countries. One person can belong to several groups, so you may not add them up.</p>
    </div>
  )
}

export function StressLab() {
  const [v, setV] = useState(6)
  const [s, setS] = useState(7)
  const [h, setH] = useState(0)
  const x = load(v, s, h)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 210" className={SVG} role="img" aria-label={x > LIMIT ? 'Over the threshold' : 'Below the threshold'}>
        <path d="M190 24 V176 Q190 190 204 190 H316 Q330 190 330 176 V24" fill="none" strokeWidth="5" className="stroke-ink" /><rect x="194" y={186 - Math.min(20, x) * 7.6} width="132" height={Math.min(20, x) * 7.6} rx="8" className={`learn-move ${x > LIMIT ? 'fill-tint-7' : 'fill-tint-1'}`} />
        <path d="M176 110 H344" strokeWidth="4" strokeDasharray="8 7" className="stroke-tint-6" /><text x="352" y="115" className={small}>threshold</text>
      </svg>
      <Slider label="Vulnerability (genes, early life)" value={v} min={0} max={10} step={1} onChange={setV} color={2} />
      <Slider label="Stress right now" value={s} min={0} max={10} step={1} onChange={setS} color={7} />
      <Slider label="Support and coping" value={h} min={0} max={10} step={1} onChange={setH} color={5} />
      <p className={note}>{x > LIMIT ? 'Over the edge: signs of a disorder become likely.' : 'It holds.'} Same stress, different vulnerability, different result. Nobody is “too weak”. (A picture for thinking, not a measurement.)</p>
    </div>
  )
}

export function WorryLab() {
  const [id, setId] = useState('gad')
  const w = WORRY.find((x) => x.id === id)!
  return (
    <div className="space-y-3">
      <Chips label="Look at" value={id} onChange={setId} options={WORRY.map((x) => ({ id: x.id, label: x.name, color: x.tint }))} />
      <div key={id} className="learn-in rounded-3xl bg-surface-2 p-5"><p className="text-xs font-semibold text-muted">{w.group}</p><p className="mt-1 text-lg text-ink">{w.story}</p></div>
      <p className={note}><strong>The clue:</strong> {w.clue}.</p>
    </div>
  )
}

export function LoopSteps({ step }: { step: number }) {
  const say = ['obsession: a thought forces itself in', 'it brings anxiety', 'compulsion: an act against the anxiety', 'relief, for a short while', 'so the brain learns to repeat it'][step]
  const node = (x: number, y: number, t: string, c: string, on: boolean) => <g opacity={on ? 1 : 0.2}><rect x={x - 70} y={y - 24} width="140" height="48" rx="16" className={c} /><text x={x} y={y + 5} textAnchor="middle" className={mark}>{t}</text></g>
  const arrow = (d: string, on: boolean) => on && <path d={d} fill="none" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" className="learn-in stroke-ink" />
  return (
    <Frame say={say} h={290}>
      {node(260, 40, 'thought', 'fill-tint-2', true)}{node(420, 130, 'anxiety', 'fill-tint-7', step >= 1)}{node(260, 220, 'act', 'fill-tint-4', step >= 2)}{node(100, 130, 'relief', 'fill-tint-5', step >= 3)}
      {arrow('M336 48 Q398 58 416 98 m-15 -9 l15 10 l6 -17', step >= 1)}{arrow('M416 160 Q400 208 338 218 m14 -12 l-15 12 l18 7', step >= 2)}{arrow('M184 218 Q118 208 104 162 m-6 17 l6 -18 l15 10', step >= 3)}{arrow('M104 98 Q120 56 182 44 m-16 -7 l17 7 l-13 13', step >= 4)}
      {step >= 4 && <text x="260" y="136" textAnchor="middle" className={small}>negative reinforcement</text>}
    </Frame>
  )
}

const SOMA = {
  somatic: ['Somatic symptom disorder', 'A symptom is really there, and the worry about it takes over life.'],
  illness: ['Illness anxiety disorder', 'Hardly any symptoms, but the constant fear of being seriously ill.'],
  conversion: ['Conversion disorder', 'Paralyzed, blind or with seizures, and the findings fit no neurological disease. Not faked!'],
  factitious: ['Factitious disorder', 'Symptoms made on purpose, without a reward outside: it is about the role of the sick person.'],
  malingering: ['Malingering', 'Made up for money, time off or drugs. This is NOT a mental disorder.'],
}
export function SomaLab() {
  const [p, setP] = useState<'no' | 'yes'>('no')
  const [w, setW] = useState<'symptom' | 'fear' | 'loss'>('symptom')
  const [r, setR] = useState<'no' | 'yes'>('no')
  const [name, text] = SOMA[somatic(p, w, r)]
  return (
    <div className="space-y-3">
      <p className="text-sm font-semibold text-ink">Is it made on purpose?</p>
      <Chips label="Is it made on purpose?" value={p} onChange={(x) => setP(x as 'no')} options={[{ id: 'no', label: 'no', color: 5 }, { id: 'yes', label: 'yes', color: 7 }]} />
      <p className="text-sm font-semibold text-ink">{p === 'no' ? 'What stands in front?' : 'Is there a reward outside?'}</p>
      {p === 'no' ? <Chips label="What stands in front?" value={w} onChange={(x) => setW(x as 'fear')} options={[{ id: 'symptom', label: 'a real symptom', color: 4 }, { id: 'fear', label: 'fear of a disease', color: 2 }, { id: 'loss', label: 'a lost function', color: 1 }]} /> : <Chips label="Is there a reward outside?" value={r} onChange={(x) => setR(x as 'no')} options={[{ id: 'no', label: 'no', color: 5 }, { id: 'yes', label: 'yes, such as money', color: 7 }]} />}
      <div key={name} className="learn-in rounded-3xl bg-tint-1-soft p-5"><p className="text-lg font-bold text-ink">{name}</p><p className="mt-1 text-ink">{text}</p></div>
    </div>
  )
}

export function MoodLab() {
  const [id, setId] = useState('mdd')
  const m = MOODS.find((x) => x.id === id)!
  return (
    <div className="space-y-3">
      <Chips label="Course" value={id} onChange={setId} options={MOODS.map((x) => ({ id: x.id, label: x.name, color: x.tint }))} />
      <Chart title="Mood over one year (schematic)" x={[0, 12]} y={[-10, 10]} xLabel="months" yLabel="mood" series={[{ id, label: m.name, points: sample(m.mood, 0, 12), tint: m.tint }]} hLines={[{ at: 7, label: 'mania', tint: 7 }, { at: -6, label: 'major depression', tint: 1 }]} />
      <p className={note}>{m.say}</p>
    </div>
  )
}

const SYM = {
  positive: ['Something is ADDED', ['hallucinations: hearing voices', 'delusions: being followed', 'jumbled speech and behavior'], 'Linked with MORE dopamine activity in the path to the limbic system. Medicines that block D₂ receptors help here.'],
  negative: ['Something is TAKEN AWAY', ['flat expression', 'little speech', 'no drive, no joy'], 'Perhaps LESS dopamine activity in the path to the frontal lobe. Medicines help less here.'],
  cognitive: ['Thinking is harder', ['attention', 'working memory', 'planning'], 'Often there early, and decisive for everyday life and work.'],
} as const
export function PsychosisLab() {
  const [k, setK] = useState<keyof typeof SYM>('positive')
  const [t, list, why] = SYM[k]
  return (
    <div className="space-y-3">
      <Chips label="Group" value={k} onChange={(x) => setK(x as 'positive')} options={[{ id: 'positive', label: 'positive', color: 7 }, { id: 'negative', label: 'negative', color: 1 }, { id: 'cognitive', label: 'cognitive', color: 2 }]} />
      <div key={k} className="learn-in rounded-3xl bg-surface-2 p-5"><p className="text-lg font-bold text-ink">{k === 'positive' ? '➕ ' : k === 'negative' ? '➖ ' : '🧩 '}{t}</p><ul className="mt-2 list-disc pl-5 text-ink">{list.map((x) => <li key={x}>{x}</li>)}</ul></div>
      <p className={note}>{why}</p>
    </div>
  )
}

export function ClusterLab() {
  const [id, setId] = useState('A')
  const c = CLUSTERS.find((x) => x.id === id)!
  return (
    <div className="space-y-3">
      <Chips label="Cluster" value={id} onChange={setId} options={CLUSTERS.map((x) => ({ id: x.id, label: x.name, color: x.tint }))} />
      <ul key={id} className="learn-in space-y-2">{c.who.map((w) => { const [n, t] = w.split(': '); return <li key={w} className="rounded-2xl bg-surface-2 p-3 text-ink"><strong>{n}</strong><br />{t}</li> })}</ul>
      <p className={note}>These patterns begin by early adulthood, show up in nearly every part of life, and last. A bad week or a strong character is not a disorder.</p>
    </div>
  )
}

export function AlzSteps({ step }: { step: number }) {
  const say = ['a healthy neuron, cargo on its rails', 'plaques of amyloid-β, OUTSIDE', 'tangles of tau, INSIDE', 'connections and cells are lost'][step]
  return (
    <Frame say={say} h={290}>
      <g opacity={step === 3 ? 0.4 : 1}><path d="M96 90 L60 50 M100 140 L52 150 M112 176 L80 220 M140 84 L146 40" strokeWidth="10" strokeLinecap="round" className="stroke-tint-1" /><circle cx="130" cy="130" r="50" className="fill-tint-1" /><circle cx="130" cy="130" r="17" className="fill-tint-1-soft" /><path d="M176 130 H440 M438 130 l32 -28 M438 130 l34 0 M438 130 l32 28" fill="none" strokeWidth={step === 3 ? 12 : 26} strokeLinecap="round" className="stroke-tint-1" /></g>
      {step < 2 ? <g><path d="M186 125 H430 M186 135 H430" strokeWidth="3" className="stroke-surface" />{[230, 300, 370].map((x) => <circle key={x} cx={x} cy="130" r="7" className="fill-tint-6" />)}</g> : <g className="learn-in">{[210, 262, 316, 372].map((x) => <path key={x} d={`M${x} 124 q10 14 20 2 q10 -10 18 6 q-14 12 -28 2`} fill="none" strokeWidth="4" strokeLinecap="round" className="stroke-tint-7" />)}<path d="M112 116 q16 -12 30 4 q8 16 -12 22 q-20 -4 -10 -18" fill="none" strokeWidth="4" className="stroke-tint-7" /></g>}
      {step >= 1 && <g className="learn-in">{[[236, 62], [350, 212], [220, 214], [408, 56]].map(([x, y]) => <g key={x}><circle cx={x} cy={y} r="19" className="fill-tint-4" />{[0, 60, 120, 180, 240, 300].map((a) => <circle key={a} cx={x + 21 * Math.cos((a * Math.PI) / 180)} cy={y + 21 * Math.sin((a * Math.PI) / 180)} r="7" className="fill-tint-4" />)}</g>)}</g>}
      {step >= 1 && <text x="322" y="36" textAnchor="middle" className={small}>amyloid-β plaque</text>}{step >= 2 && <text x="300" y="174" textAnchor="middle" className={small}>tau tangle</text>}
    </Frame>
  )
}

export function DopamineLab() {
  const [left, setLeft] = useState(100)
  const m = movement(left)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 190" className={SVG} role="img" aria-label={`${left} percent of the dopamine cells left`}>
        <text x="150" y="24" textAnchor="middle" className={small}>dopamine cells, substantia nigra</text>{Array.from({ length: 40 }, (_, i) => <circle key={i} cx={38 + (i % 10) * 25} cy={50 + Math.floor(i / 10) * 32} r="10" className={((i * 17) % 40) * 2.5 < left ? 'fill-tint-2' : 'fill-line'} />)}
        <text x="410" y="24" textAnchor="middle" className={small}>smooth movement</text><rect x="330" y="60" width="160" height="34" rx="12" className="fill-surface" /><rect x="330" y="60" width={m * 1.6} height="34" rx="12" className="learn-move fill-tint-5" /><text x="410" y="130" textAnchor="middle" className={label}>{m > 97 ? 'nothing to notice' : m > 75 ? 'tremor, slower' : 'stiff, small steps'}</text>
      </svg>
      <Slider label="Cells left" value={left} min={10} max={100} step={5} unit="%" onChange={setLeft} color={2} />
      <p className={note}>{left > 55 ? 'For a long time the others make up for it. So the disease begins years before it shows.' : 'By the time movement changes, around half of the cells or more are gone.'} The medicine L-DOPA is turned into dopamine by the cells that remain. It eases the signs, but doesn’t stop the loss. (Schematic.)</p>
    </div>
  )
}

export function StemSteps({ step }: { step: number }) {
  const say = ['a stem cell can become many things', 'signals in the dish guide it', 'young dopamine neurons are grafted', 'they grow in and make dopamine: the goal'][step]
  return (
    <Frame say={say} h={280}>
      <circle cx="80" cy="120" r="36" className="fill-tint-6" /><circle cx="80" cy="120" r="13" className="fill-surface" /><text x="80" y="182" textAnchor="middle" className={small}>stem cell</text>
      {step >= 1 && <g className="learn-in"><path d="M126 120 H186 m-13 -9 l14 9 l-14 9" fill="none" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" className="stroke-ink" /><circle cx="232" cy="120" r="24" className="fill-tint-2" /><path d="M214 104 L196 84 M250 104 L268 84 M232 144 V172" strokeWidth="7" strokeLinecap="round" className="stroke-tint-2" /><text x="232" y="196" textAnchor="middle" className={small}>young neuron</text></g>}
      <path d="M402 44 Q318 44 318 116 Q320 176 382 186 L392 226 H424 L428 186 Q492 176 490 110 Q480 44 402 44 Z" className="fill-tint-3-soft stroke-tint-3" strokeWidth="4" /><text x="404" y="38" textAnchor="middle" className={small}>brain</text>
      {step >= 2 && <g className="learn-in"><path d="M274 120 H318 m-13 -9 l14 9 l-14 9" fill="none" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" className="stroke-ink" />{[[380, 104], [404, 124], [430, 104]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="11" className="fill-tint-2" />)}</g>}
      {step >= 3 && <g className="learn-in"><path d="M380 94 Q370 72 352 74 M430 94 Q446 72 462 78 M404 136 Q404 156 424 162" fill="none" strokeWidth="5" strokeLinecap="round" className="stroke-tint-2" />{[[348, 88], [464, 94], [436, 158]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="5" className="fill-tint-4" />)}</g>}
    </Frame>
  )
}

export function TrialTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Symptom score (0 to 40, averages). Practice data made for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line text-left">{['Group', 'Before', 'After 12 weeks'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{TRIAL.map((s) => <tr key={s.id} className="border-b border-line/60"><td className="px-1 py-1.5">{s.id}</td><td className="px-1 py-1.5">{s.before}</td><td className="px-1 py-1.5">{s.after}</td></tr>)}</tbody></table>
    </figure>
  )
}
