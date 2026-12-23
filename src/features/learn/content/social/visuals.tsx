import { useState, type ReactNode } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { SortLab } from '../../SortLab'
import { anyone, CALLS, dove, far, hawk, helps, KIN, LIKING, MATES, NEAR, one, rate, STYLES, SUPPORT } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Person = ({ x, y, c, s = 1, o = 1 }: { x: number; y: number; c: string; s?: number; o?: number }) => <g className="learn-move" style={{ transform: `translate(${x}px, ${y}px) scale(${s})` }} opacity={o}><circle cy="-34" r="15" className={c} /><path d="M-22 22 Q-22 -14 0 -14 Q22 -14 22 22 Z" className={c} /></g>

export const LikeLab = () => <SortLab label="Case" cards={LIKING} options={['Nearness', 'Repetition', 'Similarity', 'Being liked', 'Looks']} />
export const StyleLab = () => <SortLab label="Child" cards={STYLES} options={['Secure', 'Avoidant', 'Ambivalent', 'Disorganized']} />
export const SupportLab = () => <SortLab label="Help" cards={SUPPORT} options={['Emotional', 'Esteem', 'Informational', 'Tangible', 'Companionship']} />
export const MateLab = () => <SortLab label="Case" cards={MATES} options={['Random', 'Assortative', 'Disassortative', 'Mate choice', 'Competition']} />

export function RoomSteps({ step }: { step: number }) {
  const mom = step === 0 || step === 1 || step >= 3, stranger = step === 1 || step === 2
  return (
    <Frame say={['the child explores, the caregiver is the safe base', 'a stranger comes in', 'the caregiver leaves', 'the caregiver returns: NOW watch closely', 'comforted, it plays on: secure'][step]} h={280}>
      <rect x="20" y="20" width="480" height="212" rx="14" className="fill-tint-6-soft" /><rect x="430" y="70" width="58" height="150" rx="6" className="fill-tint-12-soft" /><circle cx="440" cy="150" r="5" className="fill-ink" />
      <g className="learn-move" style={{ transform: `translate(${mom ? (step >= 3 ? 250 : 110) : 460}px, 0)` }} opacity={mom ? 1 : 0}><Person x={0} y={176} c="fill-tint-2" s={1.9} /></g>{mom && <text x={step >= 3 ? 250 : 110} y="226" textAnchor="middle" className={small}>caregiver</text>}
      {stranger && <g className="learn-in"><Person x={370} y={176} c="fill-tint-12" s={1.8} /><text x="370" y="226" textAnchor="middle" className={small}>stranger</text></g>}
      <g className="learn-move" style={{ transform: `translate(${[200, 160, 200, 214, 150][step]}px, 0)` }}><Person x={0} y={200} c="fill-tint-4" s={1.05} /><text y="146" textAnchor="middle" style={{ fontSize: 26 }}>{['😀', '😟', '😭', '🥺', '😀'][step]}</text></g>{(step === 0 || step === 4) && <text x={step ? 90 : 270} y="210" textAnchor="middle" style={{ fontSize: 30 }}>🧸</text>}
    </Frame>
  )
}

export function CrowdLab() {
  const [n, setN] = useState(1)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 150" className={SVG} role="img" aria-label={`${n} bystanders`}><text x="60" y="100" textAnchor="middle" style={{ fontSize: 54 }}>🤕</text>{Array.from({ length: n }, (_, i) => <Person key={i} x={146 + (i % 6) * 62} y={i < 6 ? 62 : 126} c={i === 0 ? 'fill-tint-5' : 'fill-tint-12'} s={0.95} />)}</svg>
      <Chart title="More people, less help from each" xLabel="people who see it" yLabel="chance (%)" x={[1, 12]} y={[0, 100]} vLines={[{ at: n }]} series={[{ id: 'o', label: 'one particular person helps', tint: 7, points: sample(one, 1, 12, 60) }, { id: 'a', label: 'anybody at all helps', tint: 5, points: sample(anyone, 1, 12, 60) }]} />
      <Slider label="People who see it" value={n} min={1} max={12} step={1} onChange={setN} color={7} />
      <p className={note}>{n === 1 ? 'You’re alone. It’s clear: it’s up to you.' : `Each thinks “someone will surely…”: diffusion of responsibility. Chance per person: ${Math.round(one(n))}%.`} Need help? Point at ONE person: “You in the red jacket, call 911!” <span className="text-muted">A simple model, not measured values.</span></p>
    </div>
  )
}

export function ForageLab() {
  const [w, setW] = useState(2)
  const f = far(w), a = rate(NEAR.gain, NEAR.cost, NEAR.min), b = rate(f.gain, f.cost, f.min)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 190" className={SVG} role="img" aria-label={`near ${a.toFixed(1)}, far ${b.toFixed(1)} kilojoules a minute`}>
        <text x={b > a ? 250 : 140} y="100" textAnchor="middle" style={{ fontSize: 40 }} className="learn-move">🐦</text><text x="70" y="104" textAnchor="middle" style={{ fontSize: 34 }}>🫐</text><path d="M170 120 H400" strokeWidth="4" strokeDasharray="4 10" className="stroke-tint-12" /><text x="450" y="108" textAnchor="middle" style={{ fontSize: 60 }}>🫐</text>
        <text x="70" y="150" textAnchor="middle" className={label}>{a.toFixed(1)} kJ/min</text><text x="450" y="150" textAnchor="middle" className={label}>{b.toFixed(1)} kJ/min</text><text x="70" y="170" textAnchor="middle" className={small}>(60 − 10) ÷ 5</text><text x="430" y="170" textAnchor="middle" className={small}>({f.gain} − {f.cost}) ÷ {f.min}</text>
      </svg>
      <Slider label="Way to the big bush" value={w} min={0} max={12} step={1} unit=" min" onChange={setW} color={1} />
      <p className={note}>{b > a ? 'The way is worth it: more energy per minute.' : 'Too far. The small bush next door now yields more per minute.'} <b>Optimal foraging:</b> not the biggest meal wins, but the most energy for the least effort (and risk). <span className="text-muted">Example numbers.</span></p>
    </div>
  )
}

export function HawkLab() {
  const [p, setP] = useState(20)
  const h = hawk(p / 100), d = dove(p / 100)
  return (
    <div className="space-y-3">
      <Chart title="Hawk or dove?" xLabel="hawks in the population (%)" yLabel="gain per meeting" x={[0, 100]} y={[-30, 55]} vLines={[{ at: p }]} series={[{ id: 'h', label: 'hawk: always fights', tint: 7, points: sample((x) => hawk(x / 100), 0, 100, 50) }, { id: 'd', label: 'dove: threatens, then gives way', tint: 1, points: sample((x) => dove(x / 100), 0, 100, 50) }]} />
      <Slider label="Hawks" value={p} min={0} max={100} step={10} unit="%" onChange={setP} color={7} />
      <p className={note}>{Math.abs(h - d) < 0.5 ? 'Both gain equally. Here it stays: an evolutionarily stable mix.' : h > d ? 'Few hawks: being one pays off. Their share GROWS.' : 'Many hawks: they injure one another. Doves do better, and hawks become FEWER.'} <span className="text-muted">Prize 50, injury 100: invented example.</span></p>
    </div>
  )
}

export function KinLab() {
  const [k, setK] = useState('1'), [b, setB] = useState(3), [c, setC] = useState(1)
  const r = KIN[+k].r, yes = helps(r, b, c)
  return (
    <div className="space-y-3">
      <Chips label="Who’s in danger" value={k} onChange={setK} options={KIN.map((x, i) => ({ id: String(i), label: x.id, color: [4, 5, 1, 2, 12][i] }))} />
      <svg viewBox="0 0 520 130" className={SVG} role="img" aria-label={yes ? 'helps' : 'doesn’t help'}><text x="260" y="58" textAnchor="middle" className="fill-ink text-[30px] font-bold">{r} × {b} = {+(r * b).toFixed(3)} {r * b > c ? '>' : r * b === c ? '=' : '<'} {c}</text><text x="260" y="104" textAnchor="middle" className="fill-ink text-[20px] font-bold">{yes ? '📣 it calls' : '🤫 it keeps quiet'}</text></svg>
      <Slider label="Benefit to the other" value={b} min={1} max={10} step={1} onChange={setB} color={5} /><Slider label="Cost to oneself" value={c} min={0.5} max={4} step={0.5} onChange={setC} color={7} />
      <p className={note}><b>Hamilton’s rule:</b> relatedness × benefit &gt; cost. Nobody does sums. Genes that led to such behavior simply became more frequent.</p>
    </div>
  )
}

export function CallTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Ground squirrels and a predator. Made up for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line">{['Animals', 'Alarm calls per 100 visits', 'Callers caught (%)'].map((t) => <th key={t} scope="col" className="px-1 py-1.5 text-left">{t}</th>)}</tr></thead><tbody>{CALLS.map((t) => <tr key={t.id} className="border-b border-line/60"><th scope="row" className="px-1 py-1.5 text-left">{t.id}</th><td className="px-1 py-1.5">{t.n}</td><td className="px-1 py-1.5">{t.caught}</td></tr>)}</tbody></table>
    </figure>
  )
}
