import { useState, type ReactNode } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { SortLab } from '../../SortLab'
import { both, CHILD, crystal, factorial, fluid, height, percentile, phi, plants, PUZZLE, STAGES, TRAPS, zone } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const mark = 'fill-surface text-[13px] font-bold'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>

export const StageLab = () => <SortLab label="Child" cards={CHILD} options={STAGES} />
export const TrapLab = () => <SortLab label="Thought" cards={TRAPS} options={['Availability', 'Representativeness', 'Confirmation bias', 'Belief perseverance', 'Overconfidence']} />

export function FlowSteps({ step }: { step: number }) {
  const say = ['input: the senses deliver', 'attention lets some of it on', 'working memory: this is where you think', 'long-term memory: file and fetch', 'output: say, do, decide'][step]
  const B = [['senses', 52, 'fill-tint-1'], ['attention', 156, 'fill-tint-6'], ['working', 260, 'fill-tint-4'], ['long-term', 260, 'fill-tint-2'], ['answer', 440, 'fill-tint-5']] as const
  return (
    <Frame say={say} h={260}>
      <g fill="none" strokeWidth="5" className="stroke-tint-12"><path d="M96 78 H112 M204 78 H212 M308 78 H392 M246 106 V152 M274 152 V106" /></g>
      {B.map(([t, x, f], i) => <g key={t} opacity={i <= step ? 1 : 0.25}><rect x={x - 46} y={i === 3 ? 154 : 50} width="92" height="54" rx="14" strokeWidth="5" className={`${f} ${i === step ? 'stroke-ink' : 'stroke-surface'}`} /><text x={x} y={i === 3 ? 186 : 82} textAnchor="middle" className={mark}>{t}</text></g>)}
      <circle r="10" style={{ transform: `translate(${[52, 156, 260, 260, 440][step]}px, ${step === 3 ? 222 : 34}px)` }} className="learn-move fill-tint-7" />
    </Frame>
  )
}

export function PourLab() {
  const [d, setD] = useState(6)
  const h = height(300, d), W = d * 14, H = h * 11
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 262" className={SVG} role="img" aria-label={`glass ${d} cm wide, juice ${h.toFixed(1)} cm high`}>{[[150, 8 * 14, height(300, 8) * 11], [360, W, H]].map(([x, w, y], i) => <g key={i}><rect x={x - w / 2} y={226 - y} width={w} height={y} className="learn-move fill-tint-4" /><path d={`M${x - w / 2} 14 V226 H${x + w / 2} V14`} fill="none" strokeWidth="5" className="stroke-tint-12" /><text x={x} y="250" textAnchor="middle" className={small}>{i ? 'your glass' : 'before'}</text></g>)}<text x="255" y="130" textAnchor="middle" className={label}>300 mL</text></svg>
      <Slider label="Width of the new glass" value={d} min={5} max={12} step={0.5} unit=" cm" onChange={setD} color={4} />
      <p className={note}>The juice is now <b>{h.toFixed(1)} cm</b> high instead of {height(300, 8).toFixed(1)}. {d < 8 ? 'A 4-year-old says: “More!”' : d > 8 ? 'A 4-year-old says: “Less!”' : ''} An 8-year-old says: “The same, you can pour it <b>back</b>.” That’s <b>conservation</b>.</p>
    </div>
  )
}

export function ZoneLab() {
  const [d, setD] = useState(6)
  const [w, setW] = useState('no')
  const z = zone(d, w === 'yes')
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 200" className={SVG} role="img" aria-label={z}><circle cx="200" cy="104" r="92" className="fill-tint-7-soft stroke-tint-7" strokeWidth="4" /><circle cx="200" cy="104" r="64" className="fill-tint-6-soft stroke-tint-6" strokeWidth="4" /><circle cx="200" cy="104" r="36" className="fill-tint-5-soft stroke-tint-5" strokeWidth="4" /><circle r="11" cx={200 + (d <= 4 ? d * 7.5 : d <= 7 ? 32 + (d - 4) * 8.5 : 60 + (d - 7) * 9)} cy="104" className="learn-move fill-ink" /><text x="310" y="54" className={small}>red: too hard</text><text x="310" y="78" className={small}>yellow: with help (the zone)</text><text x="310" y="102" className={small}>green: alone</text><text x="310" y="146" className={label}>{z}</text></svg>
      <Slider label="Difficulty of the task" value={d} min={1} max={10} step={1} onChange={setD} color={6} />
      <Chips label="Is someone helping?" value={w} onChange={setW} options={[{ id: 'no', label: 'on its own', color: 12 }, { id: 'yes', label: 'someone helps', color: 5 }]} />
      <p className={note}>{{ alone: 'Easy already. There’s little to learn here.', 'with help': 'Here’s where learning happens. The help is a scaffold: later you take it away again.', 'not yet': 'Too hard alone, but within reach. Get someone to help.', 'too hard': 'Not even help is enough yet.' }[z]}</p>
    </div>
  )
}

export function AgeLab() {
  const [a, setA] = useState(30)
  return (
    <div className="space-y-3">
      <Chart title="Thinking over a lifetime" xLabel="age" yLabel="% of the peak" x={[10, 85]} y={[0, 110]} vLines={[{ at: a }]} series={[{ id: 'f', label: 'fluid: solving new things', tint: 4, points: sample(fluid, 10, 85, 75) }, { id: 'c', label: 'crystallized: knowledge', tint: 1, points: sample(crystal, 10, 85, 75) }]} />
      <Slider label="Age" value={a} min={10} max={85} step={5} onChange={setA} color={4} />
      <p className={note}>{a < 25 ? 'Both are climbing.' : a < 60 ? 'Speed and new puzzles slowly decline, knowledge grows.' : 'Slower with new things, but strong in vocabulary, facts and experience.'} <span className="text-muted">A rough picture. People differ a lot.</span></p>
    </div>
  )
}

export function AlgoLab() {
  const [n, setN] = useState(4)
  const f = factorial(n), W = ['', '', '', 'CAT', 'LAMP', 'BREAD', 'SPIRAL', 'KITCHEN', 'ELEPHANT'][n]
  const mix = [...W].reverse().join(' ')
  return (
    <div className="space-y-3">
      <div className="rounded-3xl bg-tint-6-soft p-5 text-center"><p className="text-xs font-semibold text-muted">Which word is this?</p><p className="mt-1 text-2xl font-bold tracking-wider text-ink">{mix}</p></div>
      <Slider label="Letters" value={n} min={3} max={8} step={1} onChange={setN} color={1} />
      <p className={note}><b>Algorithm:</b> try all <b>{f.toLocaleString('en-US')}</b> orders. Sure to succeed, at one per second in {f < 120 ? `${f} seconds` : f < 7200 ? `${Math.round(f / 60)} minutes` : `${Math.round(f / 3600)} hours`}. <b>Heuristic:</b> “try common beginnings”. Fast, but it can miss. <b>Insight:</b> suddenly you see it ({W.toLowerCase()}).</p>
    </div>
  )
}

export function CandleSteps({ step }: { step: number }) {
  const say = ['a candle, matches, a box of tacks', 'most try: tack the candle to the wall', 'empty the box: it’s more than a container', 'a shelf!'][step]
  const box = (x: number, y: number) => <g className="learn-move" style={{ transform: `translate(${x}px, ${y}px)` }}><rect x="-52" y="-14" width="104" height="40" rx="4" className="fill-tint-4" />{step < 2 && [-34, -14, 6, 26].map((a) => <circle key={a} cx={a} cy="-14" r="7" className="fill-tint-6" />)}</g>
  const candle = (x: number, y: number, r = 0) => <g className="learn-move" style={{ transform: `translate(${x}px, ${y}px) rotate(${r}deg)` }}><rect x="-11" y="-60" width="22" height="60" rx="4" className="fill-tint-7" /><path d="M0 -60 v-8" strokeWidth="3" className="stroke-ink" />{step === 3 && <path d="M0 -92 q12 14 0 24 q-12 -10 0 -24" className="learn-in fill-tint-6" />}</g>
  return (
    <Frame say={say} h={270}>
      <rect x="0" y="0" width="520" height="190" className="fill-tint-6-soft" /><path d="M0 190 H520" strokeWidth="6" className="stroke-tint-12" />
      {step === 3 ? box(260, 112) : step === 2 ? box(360, 162) : box(390, 162)}
      {step === 0 ? candle(130, 188) : step === 1 ? candle(260, 130, 24) : step === 2 ? candle(130, 188) : candle(260, 98)}
      {step === 1 && <text x="306" y="92" className="learn-in fill-tint-7 text-[30px] font-bold">✕</text>}
      {step < 3 && <g><rect x="172" y="166" width="66" height="22" rx="3" className="fill-tint-1" /><text x="205" y="182" textAnchor="middle" className={mark}>matches</text></g>}
      {step === 2 && [280, 296, 312, 440, 456].map((x) => <circle key={x} cx={x + 14} cy="182" r="6" className="learn-in fill-tint-6 stroke-tint-12" />)}
    </Frame>
  )
}

export function ConjLab() {
  const [t, setT] = useState(20)
  const [a, setA] = useState(40)
  const b = both(t, a), r = Math.sqrt(t) * 11, k = Math.sqrt(b) * 11
  return (
    <div className="space-y-3">
      <div className={note}>Mia is 31, outspoken, and marched for the climate as a student. What’s more likely: “bank teller”, or “bank teller <b>and</b> active in politics”?</div>
      <svg viewBox="0 0 520 210" className={SVG} role="img" aria-label={`${t} percent tellers, ${b.toFixed(0)} percent both`}><rect x="60" y="10" width="190" height="190" rx="14" className="fill-surface stroke-tint-12" strokeWidth="4" /><circle cx="155" cy="105" r={r} className="learn-move fill-tint-1" /><circle cx="155" cy="105" r={k} className="learn-move fill-tint-4" /><text x="280" y="70" className={label}>teller (blue + orange): {t}%</text><text x="280" y="104" className={label}>teller AND active: {b % 1 ? b.toFixed(1) : b}%</text><text x="280" y="138" className={small}>square: everyone who fits the story</text></svg>
      <Slider label="Tellers among them" value={t} min={5} max={60} step={5} unit="%" onChange={setT} color={1} />
      <Slider label="Of those, active" value={a} min={0} max={100} step={10} unit="%" onChange={setA} color={4} />
      <p className={note}>Whatever you set: orange always lies <b>inside</b> blue. “A and B” can’t be more likely than “A”. It only sounds more fitting: <b>representativeness</b>.</p>
    </div>
  )
}

export function FrameLab() {
  const [f, setF] = useState('live')
  const live = f === 'live'
  return (
    <div className="space-y-3">
      <Chips label="Wording" value={f} onChange={setF} options={[{ id: 'live', label: '“200 will be saved”', color: 5 }, { id: 'die', label: '“400 will die”', color: 7 }]} />
      <svg viewBox="0 0 520 170" className={SVG} role="img" aria-label="600 people, 200 saved, 400 not">{Array.from({ length: 60 }, (_, i) => { const s = i % 15 < 5; return <circle key={i} cx={50 + (i % 15) * 30} cy={32 + Math.floor(i / 15) * 30} r="10" className={s ? 'fill-tint-5' : 'fill-tint-7'} opacity={live === s ? 1 : 0.22} /> })}<text x="260" y="154" textAnchor="middle" className={small}>one dot = 10 people</text></svg>
      <p className={note}>600 are ill. Program A: <b>{live ? '200 will be saved' : '400 will die'}</b>. Program B: {live ? '1 in 3 that all 600 are saved' : '1 in 3 that nobody dies'}. {live ? 'Here most people take the safe one, A.' : 'Here most people gamble on B.'} The programs are the <b>same</b> both times. On average each saves 200.</p>
    </div>
  )
}

export function BellLab() {
  const [q, setQ] = useState(115)
  const pdf = (x: number) => 100 * Math.exp(-(((x - 100) / 15) ** 2) / 2)
  return (
    <div className="space-y-3">
      <Chart title="Test scores in the population" xLabel="score" yLabel="how common" x={[55, 145]} y={[0, 110]} vLines={[{ at: q }]} series={[{ id: 'n', label: 'mean 100, standard deviation 15', tint: 2, points: sample(pdf, 55, 145, 90) }]} />
      <Slider label="Score" value={q} min={55} max={145} step={5} onChange={setQ} color={2} />
      <p className={note}><b>{percentile(q)}%</b> score lower than {q}. Between 85 and 115 lie about <b>{Math.round((phi(1) - phi(-1)) * 100)}%</b> of all people. The number says how you did on THIS test compared with others, not what a person is worth.</p>
    </div>
  )
}

export function FieldLab() {
  const [s, setS] = useState('same')
  const L = plants('good'), Rr = plants(s === 'same' ? 'good' : 'poor'), m = (v: number[]) => Math.round(v.reduce((a, b) => a + b) / v.length)
  return (
    <div className="space-y-3">
      <p className="text-sm font-semibold text-ink">The soil in the right field</p>
      <Chips label="Soil" value={s} onChange={setS} options={[{ id: 'same', label: 'the same', color: 5 }, { id: 'poor', label: 'poor', color: 7 }]} />
      <svg viewBox="0 0 520 210" className={SVG} role="img" aria-label={`left mean ${m(L)}, right mean ${m(Rr)}`}>{[L, Rr].map((P, k) => <g key={k}><rect x={20 + k * 250} y="160" width="230" height="16" rx="8" className={k && s === 'poor' ? 'fill-tint-6-soft stroke-tint-6' : 'fill-tint-4'} strokeWidth="3" />{P.map((h, i) => { const x = 50 + k * 250 + i * 42; return <g key={i}><path d={`M${x} 160 v${-h * 1.6}`} strokeWidth="6" strokeLinecap="round" className="learn-move stroke-tint-5" /><circle cx={x} cy={158 - h * 1.6} r="9" className="learn-move fill-tint-3" /></g> })}<text x={135 + k * 250} y="198" textAnchor="middle" className={small}>average {m(P)} cm</text></g>)}</svg>
      <p className={note}>All seeds come from <b>one</b> bag. <b>Within</b> a field, the genes decide who’s taller. {s === 'same' ? 'And the fields are equal.' : <>But <b>between</b> the fields it’s only the soil.</>} That’s why heritability within a group says nothing about the reason for a difference <b>between</b> groups.</p>
    </div>
  )
}

export function PuzzleTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Children who solve the puzzle (%). Made up for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line">{['Age', 'Alone', 'With hints from an adult'].map((t) => <th key={t} scope="col" className="px-1 py-1.5 text-left">{t}</th>)}</tr></thead><tbody>{PUZZLE.map((p) => <tr key={p.id} className="border-b border-line/60"><th scope="row" className="px-1 py-1.5 text-left">{p.id}</th><td className="px-1 py-1.5">{p.alone}</td><td className="px-1 py-1.5">{p.hint}</td></tr>)}</tbody></table>
    </figure>
  )
}
