import { useState, type ReactNode } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { DRAW, drive3, feeling, HUNGER, LEVELS, performance, thirst, TOP, type BEST } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const mark = 'fill-surface text-[14px] font-bold'
const FILL: Record<number, string> = { 1: 'fill-tint-1', 2: 'fill-tint-2', 3: 'fill-tint-3', 4: 'fill-tint-4', 5: 'fill-tint-5', 6: 'fill-tint-6', 7: 'fill-tint-7' }
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Go = ({ d }: { d: string }) => <path d={d} fill="none" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" className="learn-in stroke-ink" />

export function DriveSteps({ step }: { step: number }) {
  const say = ['balance', 'NEED: the body lacks water', 'DRIVE: an unpleasant tension, thirst', 'ACT: drink', 'balance again, the drive is gone'][step]
  const node = (x: number, y: number, t: string, c: string, on: boolean, e: string) => <g opacity={on ? 1 : 0.2}><circle cx={x} cy={y} r="44" className={c} /><text x={x} y={y - 2} textAnchor="middle" className="text-[24px]">{e}</text><text x={x} y={y + 24} textAnchor="middle" className={mark}>{t}</text></g>
  return (
    <Frame say={say} h={320}>
      {node(260, 58, 'balance', 'fill-tint-5', step === 0 || step === 4, '⚖️')}{node(410, 150, 'need', 'fill-tint-1', step >= 1, '🏜️')}{node(260, 236, 'drive', 'fill-tint-7', step >= 2, '😫')}{node(110, 150, 'act', 'fill-tint-4', step >= 3, '🥤')}
      {step >= 1 && <Go d="M312 62 Q376 66 398 98 m-16 -8 l16 9 l5 -17" />}{step >= 2 && <Go d="M400 200 Q372 236 314 242 m15 -12 l-15 12 l17 8" />}{step >= 3 && <Go d="M206 242 Q146 234 120 202 m0 18 l0 -18 l17 6" />}{step >= 4 && <Go d="M122 98 Q146 64 206 60 m-15 -10 l15 10 l-14 11" />}
      {step >= 4 && <text x="260" y="154" textAnchor="middle" className={small}>negative feedback</text>}
    </Frame>
  )
}

export function ThirstLab() {
  const [h, setH] = useState(4)
  const x = thirst(h)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 170" className={SVG} role="img" aria-label={`Drive ${Math.round(x)} percent`}>
        {[['need', x, 'fill-tint-1'], ['drive', x, 'fill-tint-7']].map(([n, v, c], i) => <g key={n as string}><text x="24" y={52 + i * 52} className={label}>{n}</text><rect x="90" y={32 + i * 52} width="300" height="30" rx="10" className="fill-surface" /><rect x="90" y={32 + i * 52} width={(v as number) * 3} height="30" rx="10" className={`learn-move ${c}`} /></g>)}<text x="456" y="100" textAnchor="middle" className="text-[46px]">{x < 25 ? '🙂' : x < 65 ? '😕' : '🥵'}</text>
      </svg>
      <Slider label="Hours without a drink on a hot day" value={h} min={0} max={8} step={1} unit="h" onChange={setH} color={1} />
      <button type="button" onClick={() => setH(0)} className="rounded-full bg-tint-1 px-5 py-2 font-semibold text-white dark:text-bg">Drink 🥤</button>
      <p className={note}>{h === 0 ? 'Balance. No need, no drive, so why drink on? The theory has no answer for the second soda.' : 'The bigger the need, the stronger the drive. Drinking feels good because the tension falls.'} (Schematic.)</p>
    </div>
  )
}

export function ArousalLab() {
  const [a, setA] = useState(5)
  const [k, setK] = useState<keyof typeof BEST>('hard')
  const p = performance(a, k)
  return (
    <div className="space-y-3">
      <Chips label="Task" value={k} onChange={(x) => setK(x as 'hard')} options={[{ id: 'easy', label: 'easy: sorting socks', color: 5 }, { id: 'middle', label: 'medium: a game', color: 4 }, { id: 'hard', label: 'hard: physics exam', color: 7 }]} />
      <Chart title="Arousal and performance (schematic)" x={[0, 10]} y={[0, 110]} xLabel="arousal (asleep to panic)" yLabel="performance (%)" series={[{ id: 'e', label: 'easy', points: sample((x) => performance(x, 'easy'), 0, 10), tint: 5, faded: k !== 'easy' }, { id: 'm', label: 'medium', points: sample((x) => performance(x, 'middle'), 0, 10), tint: 4, faded: k !== 'middle' }, { id: 'h', label: 'hard', points: sample((x) => performance(x, 'hard'), 0, 10), tint: 7, faded: k !== 'hard' }]} markers={[{ x: a, y: p, tint: 1, label: 'you' }]} />
      <Slider label="Your arousal" value={a} min={0} max={10} step={0.5} onChange={setA} color={1} />
      <p className={note}>{p > 85 ? 'Just right.' : a < 5 ? 'Too sleepy. Move, go outside, play music.' : 'Too much. Breathe out slowly, and start with a task you can do.'}</p>
    </div>
  )
}

export function MaslowLab() {
  const [id, setId] = useState('body')
  const all = [TOP, ...LEVELS]
  const p = all.find((x) => x.id === id)!
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 300" className={SVG} role="img" aria-label="Maslow’s pyramid">
        {all.map((l, i) => { const y = 14 + i * 55, a = 24 + i * 40, b = 24 + (i + 1) * 40; return <g key={l.id} onClick={() => setId(l.id)} className="cursor-pointer" opacity={id === l.id ? 1 : 0.55}><path d={`M${260 - a} ${y} H${260 + a} L${260 + b} ${y + 50} H${260 - b} Z`} className={FILL[l.tint]} /><text x="260" y={y + 31} textAnchor="middle" className="fill-surface text-[13px] font-bold">{['Self', 'Esteem', 'Love, belonging', 'Safety', 'Body'][i]}</text></g> })}
      </svg>
      <p className={note}><strong>{p.name}:</strong> {p.eg}. {id === 'body' ? 'This comes first: nobody writes poems while they can’t breathe.' : 'Mostly it matters once the levels below are more or less met. But people also break the order: some go hungry for an idea.'}</p>
    </div>
  )
}

export function ExpectLab() {
  const [e, setE] = useState(8)
  const [i, setI] = useState(8)
  const [v, setV] = useState(1)
  const x = drive3(e, i, v)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 90" className={SVG} role="img" aria-label={`Motivation ${Math.round(x)} of 100`}><rect x="30" y="30" width="380" height="32" rx="12" className="fill-surface" /><rect x="30" y="30" width={x * 3.8} height="32" rx="12" className="learn-move fill-tint-5" /><text x="456" y="53" textAnchor="middle" className="fill-ink text-[20px] font-bold">{Math.round(x)}</text></svg>
      <Slider label="Expectancy: if I try, I can do it" value={e} min={0} max={10} step={1} onChange={setE} color={1} />
      <Slider label="Instrumentality: if I do it, I get it" value={i} min={0} max={10} step={1} onChange={setI} color={2} />
      <Slider label="Value: I want what I get" value={v} min={0} max={10} step={1} onChange={setV} color={4} />
      <p className={note}>The three are MULTIPLIED. One zero, and nothing is left. {v < 3 ? 'Here: you can do it and will get it, but who wants a mug with the company logo?' : e < 3 ? 'Here: “I can’t do it anyway.”' : i < 3 ? 'Here: “The boss never keeps promises.”' : 'All three are there, so off you go.'}</p>
    </div>
  )
}

export function HungerLab() {
  const [id, setId] = useState('before')
  const x = HUNGER.find((k) => k.id === id)!
  return (
    <div className="space-y-3">
      <Chips label="When?" value={id} onChange={setId} options={HUNGER.map((k, i) => ({ id: k.id, label: k.name, color: [4, 5, 7][i] }))} />
      <svg viewBox="0 0 520 220" className={SVG} role="img" aria-label={x.say}>
        {([['ghrelin', 'from the stomach', x.ghrelin, 'fill-tint-7'], ['insulin', 'from the pancreas', x.insulin, 'fill-tint-1'], ['leptin', 'from FAT cells', x.leptin, 'fill-tint-5']] as const).map(([n, f, v, c], i) => <g key={n}><text x="20" y={42 + i * 58} className={label}>{n}</text><text x="20" y={60 + i * 58} className={small}>{f}</text><rect x="150" y={28 + i * 58} width="230" height="30" rx="10" className="fill-surface" /><rect x="150" y={28 + i * 58} width={v * 2.3} height="30" rx="10" className={`learn-move ${c}`} /></g>)}
        <text x="452" y="110" textAnchor="middle" className="text-[48px]">{id === 'after' ? '😌' : '🍽️'}</text><text x="452" y="146" textAnchor="middle" className={label}>{id === 'after' ? 'stop' : 'eat'}</text><text x="260" y="208" textAnchor="middle" className={small}>levels as an example, not measured</text>
      </svg>
      <p className={note}>{x.say}</p>
    </div>
  )
}

export function RewardSteps({ step }: { step: number }) {
  const say = ['the reward path of the brain', 'cake: a normal wave of dopamine', 'a drug: a flood', 'the brain pulls receptors in: tolerance'][step]
  const n = [0, 4, 14, 14][step]
  const receptors = step === 3 ? [1, 4] : [0, 1, 2, 3, 4, 5]
  return (
    <Frame say={say} h={290}>
      <circle cx="96" cy="190" r="42" className="fill-tint-2" /><text x="96" y="195" textAnchor="middle" className={mark}>VTA</text><path d="M130 164 Q200 96 262 104" fill="none" strokeWidth="14" strokeLinecap="round" className="stroke-tint-2" /><path d="M256 60 Q292 104 256 148" fill="none" strokeWidth="22" strokeLinecap="round" className="stroke-tint-2" />
      <path d="M356 40 Q330 104 356 172 Q440 206 492 150 V60 Q440 14 356 40 Z" className="fill-tint-5-soft stroke-tint-5" strokeWidth="4" /><text x="424" y="102" textAnchor="middle" className={label}>nucleus</text><text x="424" y="122" textAnchor="middle" className={label}>accumbens</text>
      {receptors.map((i) => <path key={i} d={`M${340 - (i > 0 && i < 5 ? 6 : 0)} ${52 + i * 21} h-10 v11 h10`} fill="none" strokeWidth="5" className="stroke-tint-5" />)}
      {Array.from({ length: n }, (_, i) => <circle key={i} cx={288 + ((i * 13) % 34)} cy={56 + ((i * 29) % 100)} r="6" className="learn-in fill-tint-4" />)}
      <text x="96" y="252" textAnchor="middle" className={small}>midbrain</text>
    </Frame>
  )
}

export function OpponentLab() {
  const [n, setN] = useState(1)
  return (
    <div className="space-y-3">
      <Chart title="Feeling during and after (schematic)" x={[-1, 24]} y={[-10, 10]} xLabel="hours" yLabel="feeling" series={[{ id: 'f', label: `after ${n} ${n === 1 ? 'use' : 'uses'}`, points: sample((t) => feeling(t, n), -1, 24, 400), tint: 7 }]} hLines={[{ at: 0, label: 'normal', tint: 5 }]} vLines={[{ at: 10, label: 'wears off', tint: 1 }]} />
      <Slider label="How often taken" value={n} min={1} max={20} step={1} unit="times" onChange={setN} color={7} />
      <p className={note}>{n < 6 ? 'A strong high, a small low afterward.' : 'The high has become small (tolerance), the low deep and long (withdrawal). Now it is taken no longer to feel good, but to feel NORMAL.'}</p>
    </div>
  )
}

export function DrawTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Minutes of free drawing in one hour of play (averages). Practice data made for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line text-left">{['Group', 'Before', 'Two weeks after'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{DRAW.map((s) => <tr key={s.id} className="border-b border-line/60"><td className="px-1 py-1.5">{s.id}</td><td className="px-1 py-1.5">{s.before}</td><td className="px-1 py-1.5">{s.after}</td></tr>)}</tbody></table>
    </figure>
  )
}
