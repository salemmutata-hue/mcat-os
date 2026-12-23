import { useState, type ReactNode } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { SortLab } from '../../SortLab'
import { births, deaths, deprived, GLOBAL, LANDS, MOVES, PYRAMID, rent, STAGE, stay, TACTICS, TOWN } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Person = ({ x, y, c, s = 1, o = 1 }: { x: number; y: number; c: string; s?: number; o?: number }) => <g className="learn-move" style={{ transform: `translate(${x}px, ${y}px) scale(${s})` }} opacity={o}><circle cy="-34" r="15" className={c} /><path d="M-22 22 Q-22 -14 0 -14 Q22 -14 22 22 Z" className={c} /></g>

export const MoveLab = () => <SortLab label="Reason" cards={MOVES} options={['Push', 'Pull']} />
export const TacticLab = () => <SortLab label="Action" cards={TACTICS} options={['Within the system', 'Economic pressure', 'Civil disobedience', 'Terrorism']} />
export const GlobalLab = () => <SortLab label="Voice" cards={GLOBAL} options={['Hyperglobalist', 'Skeptical', 'Transformationalist', 'World systems', 'Modernization']} />

export function StageLab() {
  const [s, setS] = useState(1)
  return (
    <div className="space-y-3">
      <Slider label="Stage" value={s} min={1} max={5} step={1} onChange={setS} color={5} />
      <svg viewBox="0 0 520 240" className={SVG} role="img" aria-label={`Population pyramid, stage ${s}`}>
        {PYRAMID[s - 1].map((w, i) => <g key={i}><rect x={258 - w * 1.9} y={206 - i * 26} width={w * 1.9} height="22" rx="3" className="learn-move fill-tint-1" /><rect x="262" y={206 - i * 26} width={w * 1.9} height="22" rx="3" className="learn-move fill-tint-4" /></g>)}
        <text x="14" y="36" className={small}>old</text><text x="14" y="222" className={small}>children</text>
      </svg>
      <p className={note}><b>Stage {s}.</b> {STAGE[s - 1]}</p>
      <Chart title="Births and deaths" xLabel="stage" yLabel="per 1,000 people a year" x={[0, 5]} y={[0, 45]} vLines={[{ at: s - 0.5 }]} series={[{ id: 'b', label: 'births', tint: 5, points: sample(births, 0, 5, 60) }, { id: 'd', label: 'deaths', tint: 7, points: sample(deaths, 0, 5, 60) }]} />
      <p className="text-xs text-muted">Simplified curves and shapes, not one real country.</p>
    </div>
  )
}

const RATES = [
  { id: 'crude', label: 'crude birth rate', per: TOWN.people, who: 'all people', t: 'Easy to count, but a town full of pensioners looks childless.' },
  { id: 'general', label: 'general fertility', per: TOWN.women, who: 'women of childbearing age (15 to 44)', t: 'Fairer: only those who could give birth.' },
  { id: 'age', label: 'age-specific', per: 0, who: 'women of ONE age, such as 25 to 29', t: 'Shows when children come.' },
  { id: 'total', label: 'total fertility', per: 0, who: 'one woman, over her whole life', t: 'Children per woman. About 2.1 keeps a population level (a little over 2, because some children die early and slightly more boys than girls are born).' },
]
export function RateLab() {
  const [r, setR] = useState('crude')
  const x = RATES.find((a) => a.id === r)!
  return (
    <div className="space-y-3">
      <Chips label="Rate" value={r} onChange={setR} options={RATES.map((a, i) => ({ id: a.id, label: a.label, color: [1, 5, 4, 2][i] }))} />
      <div key={r} className="learn-in rounded-3xl bg-tint-6-soft p-4 text-center text-ink"><p className="text-xl font-bold">👶 births</p><hr className="mx-auto my-2 w-2/3 border-ink" /><p className="font-semibold">{x.who}</p>{x.per > 0 && <p className="mt-3 font-mono">{TOWN.births} ÷ {x.per.toLocaleString('en-US')} × 1,000 = <b>{(1000 * TOWN.births) / x.per}</b></p>}</div>
      <p className={note}>{x.t} <span className="text-muted">Invented town.</span></p>
    </div>
  )
}

export function AngerLab() {
  const [a, setA] = useState(4), [e, setE] = useState(8)
  const d = deprived(a, e)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 170" className={SVG} role="img" aria-label={`gap ${d}`}><rect x="20" y="30" width={a * 34} height="36" rx="6" className="learn-move fill-tint-5" /><rect x="20" y="100" width={e * 34} height="36" rx="6" className="learn-move fill-tint-6" /><text x="22" y="22" className={label}>what we have</text><text x="22" y="92" className={label}>what we think we’re owed</text><text x="450" y="106" textAnchor="middle" style={{ fontSize: 60 }}>{d > 5 ? '😡' : d > 2 ? '😠' : d > 0 ? '😕' : '🙂'}</text></svg>
      <Slider label="Have" value={a} min={1} max={10} step={1} onChange={setA} color={5} /><Slider label="Expected" value={e} min={1} max={10} step={1} onChange={setE} color={6} />
      <p className={note}>{d === 0 ? 'No gap, no movement, even if you have little.' : a >= 6 ? 'You have a lot, and are angry anyway! It’s the COMPARISON that counts.' : 'The gap hurts, not the amount.'} <b>Relative deprivation.</b> <span className="text-muted">Invented scale.</span></p>
    </div>
  )
}

export function MoveSteps({ step }: { step: number }) {
  return (
    <Frame say={['1 emergence: grumbling, each alone', '2 coalescence: they find each other', '3 bureaucratization: office, funds, paid staff', '4 decline: success, absorbed, split, or suppressed'][step]} h={270}>
      {Array.from({ length: 9 }, (_, i) => { const p = step === 0 ? [50 + (i % 5) * 105, i < 5 ? 80 : 180] : step === 3 ? [70 + i * 48, 180] : [170 + (i % 5) * 45 + (i > 4 ? 22 : 0), i < 5 ? 120 : 180]; return <g key={i} className="learn-move" style={{ transform: `translate(${p[0]}px, ${p[1]}px)` }} opacity={step === 3 && i % 3 ? 0.3 : 1}><Person x={0} y={0} c={step === 0 ? 'fill-tint-12' : 'fill-tint-4'} s={0.95} /></g> })}
      {step === 0 && <text x="420" y="170" style={{ fontSize: 26 }}>💭</text>}{step === 1 && <text x="260" y="62" textAnchor="middle" className="learn-in" style={{ fontSize: 40 }}>📣✊</text>}{step === 2 && <text x="260" y="62" textAnchor="middle" className="learn-in" style={{ fontSize: 40 }}>🏢📋</text>}{step === 3 && <text x="260" y="90" textAnchor="middle" className="learn-in" style={{ fontSize: 44 }}>📜</text>}
    </Frame>
  )
}

export function ShirtSteps({ step }: { step: number }) {
  const s = [['🌾', 'cotton from one continent', 90, 150], ['🏭', 'sewn on another, for low wages', 210, 90], ['🚢', 'shipped in a container', 320, 150], ['🛍️', 'sold here, cheap', 440, 90], ['📱', 'worn, posted, copied worldwide', 260, 200]] as const
  return (
    <Frame say={s[step][1]} h={280}>
      <path d="M90 140 L210 80 L320 140 L440 80 L260 190" fill="none" strokeWidth="4" strokeDasharray="4 9" className="stroke-tint-12" />
      {s.map(([e, , x, y], i) => i <= step && <text key={e} x={x} y={y} textAnchor="middle" className={i === step ? 'learn-in' : ''} style={{ fontSize: i === step ? 58 : 34 }}>{e}</text>)}
    </Frame>
  )
}

export function CitySteps({ step }: { step: number }) {
  const mid = ['🏡', '🏭', '🏭', '🏚️', '🏢'][step], out = ['🌾', '🌾', '🏡', '🏡', '🏡'][step]
  return (
    <Frame say={['a village and fields', 'industrialization: jobs draw people into the city', 'suburbanization: those who can afford it move out', 'urban decline: taxes, shops and jobs follow them', 'renewal and gentrification: the rich return, the poor must go'][step]} h={280}>
      <circle cx="260" cy="124" r="112" className="fill-tint-5-soft" /><circle cx="260" cy="124" r="58" className={step === 0 ? 'fill-tint-5-soft' : step === 3 ? 'fill-tint-12-soft' : 'fill-tint-6-soft'} />
      {[0, 60, 120, 180, 240, 300].map((a) => <text key={a} x={260 + 84 * Math.cos((a * Math.PI) / 180)} y={134 + 84 * Math.sin((a * Math.PI) / 180)} textAnchor="middle" style={{ fontSize: 26 }}>{out}</text>)}
      <g key={step} className="learn-in">{(step === 0 ? [260] : [236, 284]).map((x) => <text key={x} x={x} y="138" textAnchor="middle" style={{ fontSize: 38 }}>{mid}</text>)}</g>
      {step > 0 && [70, 450].map((x, i) => <text key={x} x={x} y="132" textAnchor="middle" className="learn-in" style={{ fontSize: 30 }}>{[['🚶', '🚶'], ['🚗', '🚗'], ['🚪', '🔒'], ['💼', '📦']][step - 1][i]}</text>)}
    </Frame>
  )
}

export function RentLab() {
  const [n, setN] = useState(0)
  const s = stay(n)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 150" className={SVG} role="img" aria-label={`${s}% of old residents stay, rent ${rent(n)}`}>{Array.from({ length: 10 }, (_, i) => <text key={i} x={36 + i * 50} y="60" textAnchor="middle" style={{ fontSize: 34 }} opacity={i < s / 10 ? 1 : 0.15}>👵</text>)}<text x="260" y="122" textAnchor="middle" className={label}>rent {rent(n)} · {n < 30 ? '🥖 corner bakery' : n < 65 ? '☕ café' : '🥑 brunch bar'}</text></svg>
      <Slider label="Newcomers with money" value={n} min={0} max={100} step={5} unit="%" onChange={setN} color={2} />
      <p className={note}>The street looks nicer, the shops are full, taxes flow. And {s}% of the old residents can still afford it. <b>Gentrification</b> renews houses, but displaces people. <span className="text-muted">Invented numbers.</span></p>
    </div>
  )
}

export function LandTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Per 1,000 inhabitants in a year. Made up for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line">{['Country', 'Births', 'Deaths', 'In', 'Out'].map((t) => <th key={t} scope="col" className="px-1 py-1.5 text-left">{t}</th>)}</tr></thead><tbody>{LANDS.map((t) => <tr key={t.id} className="border-b border-line/60"><th scope="row" className="px-1 py-1.5 text-left">{t.id}</th><td className="px-1 py-1.5">{t.b}</td><td className="px-1 py-1.5">{t.d}</td><td className="px-1 py-1.5">{t.i}</td><td className="px-1 py-1.5">{t.e}</td></tr>)}</tbody></table>
    </figure>
  )
}
