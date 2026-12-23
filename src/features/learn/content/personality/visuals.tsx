import { useState, type ReactNode } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { consistency, DEFENSES, NOISE, noiseScore, OCEAN, STAGES, VIEWS } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const mark = 'fill-surface text-[14px] font-bold'
const FILL: Record<number, string> = { 1: 'fill-tint-1', 2: 'fill-tint-2', 3: 'fill-tint-3', 4: 'fill-tint-4', 5: 'fill-tint-5', 6: 'fill-tint-6', 7: 'fill-tint-7' }
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>

export function IcebergSteps({ step }: { step: number }) {
  const say = ['most of the mind lies under water', 'id: I want it NOW', 'superego: that is not DONE', 'ego: let’s find a way'][step]
  return (
    <Frame say={say} h={330}>
      <rect x="0" y="96" width="520" height="200" className="fill-tint-1-soft" /><path d="M0 96 q32 -9 65 0 t65 0 t65 0 t65 0 t65 0 t65 0 t65 0 t65 0" fill="none" strokeWidth="4" className="stroke-tint-1" />
      <path d="M260 20 L310 66 L330 96 H196 L222 58 Z" className="fill-surface stroke-tint-1" strokeWidth="3" /><path d="M196 96 H330 L410 160 L384 236 L290 286 L190 270 L118 200 L134 140 Z" className="fill-surface stroke-tint-1" strokeWidth="3" opacity=".88" />
      <text x="470" y="80" textAnchor="middle" className={small}>conscious</text><text x="462" y="124" textAnchor="middle" className={small}>unconscious</text>
      {step >= 1 && <g className="learn-in"><circle cx="262" cy="236" r="38" className="fill-tint-7" /><text x="262" y="241" textAnchor="middle" className={mark}>id</text></g>}
      {step >= 2 && <g className="learn-in"><circle cx="310" cy="124" r="42" className="fill-tint-2" /><text x="310" y="129" textAnchor="middle" className={mark}>superego</text></g>}
      {step >= 3 && <g className="learn-in"><ellipse cx="226" cy="122" rx="36" ry="54" className="fill-tint-5" /><text x="232" y="127" textAnchor="middle" className={mark}>ego</text></g>}
    </Frame>
  )
}

export function DefenseLab() {
  const [i, setI] = useState(0)
  const [pick, setPick] = useState('')
  const d = DEFENSES[i]
  const choices = [d, DEFENSES[(i + 3) % 8], DEFENSES[(i + 5) % 8]].sort((a, b) => a.name.localeCompare(b.name))
  return (
    <div className="space-y-3">
      <div className="rounded-3xl bg-tint-2-soft p-5"><p className="text-xs font-semibold text-muted">Scene {i + 1} of 8</p><p className="mt-1 text-lg text-ink">{d.scene}</p></div>
      <div className="grid gap-2 sm:grid-cols-3">{choices.map((c) => <button key={c.id} type="button" aria-pressed={pick === c.id} onClick={() => setPick(c.id)} className={`rounded-2xl border-2 px-3 py-3 font-semibold ${pick && c.id === d.id ? 'border-tint-5 bg-tint-5-soft text-ink' : pick === c.id ? 'border-tint-7 bg-tint-7-soft text-ink' : 'border-line bg-surface text-ink'}`}>{c.name}</button>)}</div>
      {pick && <p className={`learn-in ${note}`}><strong>{d.name}.</strong> {d.why}</p>}
      <button type="button" onClick={() => { setI((i + 1) % 8); setPick('') }} className="rounded-full bg-tint-2 px-5 py-2 font-semibold text-white dark:text-bg">Next scene</button>
    </div>
  )
}

export function StageStrip() {
  const [i, setI] = useState(0)
  return (
    <div className="space-y-3">
      <Chips label="Stage" value={String(i)} onChange={(v) => setI(+v)} options={STAGES.map((s, k) => ({ id: String(k), label: s.name, color: [7, 4, 2, 5, 3][k] }))} />
      <div className="rounded-3xl bg-surface-2 p-5 text-center"><p className="text-4xl">{['👄', '🚽', '👨‍👩‍👧', '🎒', '💞'][i]}</p><p className="mt-2 text-lg font-bold text-ink">{STAGES[i].name}: {STAGES[i].age}</p><p className="text-sm text-muted">{STAGES[i].about}</p></div>
      <p className={note}>If a stage goes badly, a person stays stuck there, said Freud: <strong>fixation</strong>. Today there is hardly any evidence for these stages. On the exam you still have to know them.</p>
    </div>
  )
}

export function SelfLab() {
  const [m, setM] = useState(30)
  const gap = 150 - m * 1.3
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 220" className={SVG} role="img" aria-label={`Real and ideal self overlap ${m} percent`}>
        <circle cx={260 - gap / 2} cy="110" r="78" className="learn-move fill-tint-4" opacity=".75" /><circle cx={260 + gap / 2} cy="110" r="78" className="learn-move fill-tint-3" opacity=".75" />
        <text x={260 - gap / 2 - 24} y="24" textAnchor="middle" className={label}>real self</text><text x={260 + gap / 2 + 24} y="24" textAnchor="middle" className={label}>ideal self</text><text x="260" y="120" textAnchor="middle" className="text-[30px]">{m > 65 ? '😌' : m > 35 ? '🙂' : '😣'}</text>
      </svg>
      <Slider label="How well do they match?" value={m} min={0} max={100} step={5} unit="%" onChange={setM} color={3} />
      <p className={note}>{m > 65 ? 'Congruence: I am nearly who I want to be. Grown on love without conditions.' : m > 35 ? 'Some tension. It can spur you on.' : 'Incongruence: “I ought to be someone else.” That hurts, and often began with love that had conditions.'}</p>
    </div>
  )
}

export function OceanLab() {
  const [v, setV] = useState([4, 3, 2, 4, 3])
  return (
    <div className="space-y-2">
      {OCEAN.map((o, i) => (
        <div key={o.id} className="rounded-2xl bg-surface-2 p-3"><p className="flex justify-between text-sm font-semibold text-ink"><span>{o.name}</span><span className="font-normal text-muted">{v[i] < 3 ? o.low : v[i] > 3 ? o.high : 'in the middle, like most'}</span></p>
          <div className="mt-2 flex gap-1.5">{[1, 2, 3, 4, 5].map((k) => <button key={k} type="button" aria-label={`${o.name} ${k} of 5`} aria-pressed={v[i] === k} onClick={() => setV(v.map((x, j) => (j === i ? k : x)))} className="h-8 flex-1"><svg viewBox="0 0 60 24" className="h-full w-full" preserveAspectRatio="none"><rect width="60" height="24" rx="6" className={k <= v[i] ? FILL[o.tint] : 'fill-surface'} /></svg></button>)}</div></div>
      ))}
      <p className={note}>Build a friend, a movie hero, yourself. Each scale runs smoothly from low to high: traits aren’t boxes. (A toy, not a test.)</p>
    </div>
  )
}

export function NoiseLab() {
  const [n, setN] = useState(3)
  return (
    <div className="space-y-3">
      <Chart title="Noise and performance (schematic)" x={[0, 10]} y={[0, 110]} xLabel="noise (0 to 10)" yLabel="performance (%)" series={[{ id: 'i', label: 'introvert', points: sample((x) => noiseScore(x, false), 0, 10), tint: 1 }, { id: 'e', label: 'extravert', points: sample((x) => noiseScore(x, true), 0, 10), tint: 4 }]} vLines={[{ at: n, label: 'here', tint: 12 }]} />
      <Slider label="Noise around you" value={n} min={0} max={10} step={0.5} onChange={setN} color={4} />
      <p className={note}>{n < 4.5 ? 'The introvert works best here. The extravert is bored and looks for music.' : n > 5 ? 'The extravert blooms. For the introvert it is too much already.' : 'Both do about equally well.'} Eysenck’s idea: introverts are more aroused to begin with, so they need less from outside.</p>
    </div>
  )
}

export function TriangleLab() {
  const [k, setK] = useState('person')
  const T = { person: ['You begin to think: “I can learn to swim.”', 'you go to the pool (behavior)', 'and meet people who swim (environment)'], behavior: ['You just go to the pool once.', 'you notice “I can do it” (person)', 'and a coach invites you to join (environment)'], environment: ['A friend moves in who swims every day.', 'you go along (behavior)', 'and begin to see yourself as sporty (person)'] }[k]!
  const node = (id: string, x: number, y: number, tint: number, n: string) => <g key={id} onClick={() => setK(id)} className="cursor-pointer" opacity={k === id ? 1 : 0.55}><circle cx={x} cy={y} r="50" className={FILL[tint]} /><text x={x} y={y + 5} textAnchor="middle" className={mark}>{n}</text></g>
  return (
    <div className="space-y-3">
      <Chips label="Push here first" value={k} onChange={setK} options={[{ id: 'person', label: 'person', color: 2 }, { id: 'behavior', label: 'behavior', color: 4 }, { id: 'environment', label: 'environment', color: 5 }]} />
      <svg viewBox="0 0 520 280" className={SVG} role="img" aria-label="Person, behavior and environment push on each other">
        {['M224 104 L152 176', 'M296 104 L368 176', 'M180 214 H340'].map((d) => <path key={d} d={d} strokeWidth="7" strokeLinecap="round" className="stroke-ink" />)}
        {([[224, 104, -45], [152, 176, 135], [296, 104, -135], [368, 176, 45], [180, 214, 180], [340, 214, 0]] as const).map(([x, y, a]) => <path key={`${x}${y}`} transform={`translate(${x} ${y}) rotate(${a})`} d="M-15 -11 L0 0 L-15 11" fill="none" strokeWidth="7" strokeLinecap="round" strokeLinejoin="round" className="stroke-ink" />)}
        {node('person', 260, 64, 2, 'person')}{node('behavior', 120, 214, 4, 'behavior')}{node('environment', 400, 214, 5, 'environment')}
      </svg>
      <div className={note}><p><strong>{T[0]}</strong></p><p>So {T[1]}, {T[2]}.</p></div>
    </div>
  )
}

export function ViewLab() {
  const [id, setId] = useState('psy')
  const v = VIEWS.find((x) => x.id === id)!
  return (
    <div className="space-y-3">
      <div className="flex items-center gap-4 rounded-3xl bg-surface-2 p-4"><span className="text-5xl">🙎‍♀️</span><p className="text-ink"><strong>Nora, 16,</strong> knows the answer nearly every time. She never raises her hand.</p></div>
      <Chips label="Who explains?" value={id} onChange={setId} options={VIEWS.map((x) => ({ id: x.id, label: x.name, color: x.tint }))} />
      <p key={id} className={`learn-in ${note}`}>“{v.says}”</p>
    </div>
  )
}

export function SituationLab() {
  const [n, setN] = useState(1)
  return (
    <div className="space-y-3">
      <Chart title="How well can you predict? (model)" x={[1, 30]} y={[0, 1]} xLabel="number of situations observed" yLabel="agreement (0 to 1)" series={[{ id: 'a', label: 'your average against a new average', points: sample((x) => consistency(x), 1, 30), tint: 5 }]} markers={[{ x: n, y: consistency(n), tint: 7, label: consistency(n).toFixed(2) }]} />
      <Slider label="Situations you have seen" value={n} min={1} max={30} step={1} onChange={setN} color={5} />
      <p className={note}>{n < 4 ? 'One evening tells you little about a person. The situation decides a lot.' : n < 12 ? 'A pattern shows.' : 'Averaged over many situations, traits predict well. Both sides were right.'}</p>
    </div>
  )
}

export function NoiseTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Words remembered out of 30 (averages). Practice data made for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line text-left">{['Group', 'Quiet', 'Loud'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{NOISE.map((s) => <tr key={s.id} className="border-b border-line/60"><td className="px-1 py-1.5">{s.id}</td><td className="px-1 py-1.5">{s.quiet}</td><td className="px-1 py-1.5">{s.loud}</td></tr>)}</tbody></table>
    </figure>
  )
}
