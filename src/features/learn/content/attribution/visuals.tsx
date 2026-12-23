import { useState, type ReactNode } from 'react'
import { Chips, Slider } from '@/features/lab/Controls'
import { SortLab } from '../../SortLab'
import { BIASES, CAUSES, CRASH, impression, kelley, ROOMS } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Person = ({ x, y, c, s = 1, o = 1 }: { x: number; y: number; c: string; s?: number; o?: number }) => <g className="learn-move" style={{ transform: `translate(${x}px, ${y}px) scale(${s})` }} opacity={o}><circle cy="-34" r="15" className={c} /><path d="M-22 22 Q-22 -14 0 -14 Q22 -14 22 22 Z" className={c} /></g>

export const CauseLab = () => <SortLab label="Explanation" cards={CAUSES} options={['Person', 'Situation']} />
export const BiasLab = () => <SortLab label="Thought" cards={BIASES} options={['Attribution error', 'Actor-observer', 'Self-serving', 'Just-world']} />

const HL = [{ id: 'high', label: 'high', color: 5 }, { id: 'low', label: 'low', color: 7 }]

export function KelleyLab() {
  const [a, setA] = useState('high'), [b, setB] = useState('low'), [c, setC] = useState('low')
  const v = kelley(a === 'high', b === 'high', c === 'high')
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 190" className={SVG} role="img" aria-label={v.who}>
        <text x="66" y="80" textAnchor="middle" style={{ fontSize: 54 }}>🎬</text><text x="66" y="112" textAnchor="middle" className={small}>this film</text>
        <Person x={210} y={90} c="fill-tint-4" s={1.4} /><text x="210" y="142" textAnchor="middle" className={small}>Mia laughs</text>
        {[0, 1, 2, 3].map((i) => <g key={i}><Person x={330 + i * 48} y={92} c={c === 'high' ? 'fill-tint-4' : 'fill-tint-12'} /><text x={330 + i * 48} y="132" textAnchor="middle" style={{ fontSize: 18 }}>{c === 'high' ? '😂' : '😐'}</text></g>)}
        <text x="260" y="176" textAnchor="middle" className={label}>{v.who}</text>
      </svg>
      <p className="text-sm font-semibold text-ink">Consistency: does Mia laugh every time she sees it?</p><Chips label="Consistency" value={a} onChange={setA} options={HL} />
      <p className="text-sm font-semibold text-ink">Distinctiveness: only at this film?</p><Chips label="Distinctiveness" value={b} onChange={setB} options={HL} />
      <p className="text-sm font-semibold text-ink">Consensus: do the others laugh, too?</p><Chips label="Consensus" value={c} onChange={setC} options={HL} />
      <p className={note}>{v.why}</p>
    </div>
  )
}

export function TripSteps({ step }: { step: number }) {
  const own = step === 2 || step === 3, both = step >= 3
  return (
    <Frame say={['Ben trips over a rug', 'you think: “how clumsy!”', 'then YOU trip: “that stupid rug!”', 'you see: yourself no, the room yes', 'the fix: ask what was around them'][step]} h={270}>
      <path d="M150 214 q20 -16 40 0 t40 0 t40 0" fill="none" strokeWidth={step >= 2 ? 14 : 7} className="learn-move stroke-tint-2" /><text x="214" y="238" textAnchor="middle" className={small}>rug</text>
      <g className="learn-move" style={{ transform: `rotate(${step === 0 || step === 2 ? 28 : 0}deg)`, transformOrigin: '210px 190px' }}><Person x={210} y={176} c={own ? 'fill-tint-1' : 'fill-tint-4'} s={1.6} /></g><text x="150" y="150" textAnchor="end" className={label}>{own ? 'you' : 'Ben'}</text>
      {!own && !both && <><Person x={420} y={176} c="fill-tint-1" s={1.6} /><text x="420" y="238" textAnchor="middle" className={small}>you, watching</text></>}
      {step === 1 && <g className="learn-in"><path d="M390 122 L250 122 m14 -9 l-14 9 l14 9" fill="none" strokeWidth="5" className="stroke-tint-7" /><text x="320" y="106" textAnchor="middle" className={label}>the person</text></g>}
      {step === 2 && <g className="learn-in"><path d="M330 130 L276 200 m2 -16 l-2 16 l16 -5" fill="none" strokeWidth="5" className="stroke-tint-2" /><text x="372" y="114" textAnchor="middle" className={label}>the room stands out</text></g>}
      {both && <g className="learn-in"><rect x="318" y="66" width="188" height="118" rx="18" className="fill-tint-6-soft" /><text x="412" y="96" textAnchor="middle" className={label}>rug? light?</text><text x="412" y="124" textAnchor="middle" className={label}>tired? in a hurry?</text><text x="412" y="152" textAnchor="middle" className={label}>{step === 4 ? 'ask Ben!' : 'you know that'}</text></g>}
    </Frame>
  )
}

export function OrderLab() {
  const [o, setO] = useState('good'), [d, setD] = useState(0)
  const x = impression(o === 'good', d), W = o === 'good' ? ['clever', 'hard-working', 'stubborn', 'envious'] : ['envious', 'stubborn', 'hard-working', 'clever']
  return (
    <div className="space-y-3">
      <Chips label="Order" value={o} onChange={setO} options={[{ id: 'good', label: 'good things first', color: 5 }, { id: 'bad', label: 'bad things first', color: 7 }]} />
      <svg viewBox="0 0 520 180" className={SVG} role="img" aria-label={`Impression ${Math.round(x)} of 100`}>{W.map((w, i) => <g key={w + i} className="learn-in"><rect x={10 + i * 127} y="20" width="118" height="46" rx="14" className={w === 'clever' || w === 'hard-working' ? 'fill-tint-5' : 'fill-tint-7'} /><text x={69 + i * 127} y="49" textAnchor="middle" className="fill-surface text-[15px] font-bold">{w}</text></g>)}<rect x="60" y="96" width="400" height="28" rx="12" className="fill-tint-12-soft" /><rect x="60" y="96" width={x * 4} height="28" rx="12" className="learn-move fill-tint-4" /><text x="260" y="156" textAnchor="middle" className={label}>how much you like the person: {Math.round(x)}</text></svg>
      <Slider label="Days between the second and third word" value={d} min={0} max={14} step={1} onChange={setD} color={4} />
      <p className={note}>{d < 6 ? 'The same four words! But the first ones color the rest: primacy effect.' : d < 9 ? 'With a pause the first impression pales. Both count about the same.' : 'After a long pause the LAST words weigh more: recency effect.'} <span className="text-muted">Typical direction, not measured values.</span></p>
    </div>
  )
}

export function RoomLab() {
  const [k, setK] = useState('0')
  const r = ROOMS[+k]
  return (
    <div className="space-y-3">
      <Chips label="Place" value={k} onChange={setK} options={ROOMS.map((x, i) => ({ id: String(i), label: x.id, color: [1, 5, 6, 2][i] }))} />
      <svg viewBox="0 0 520 190" className={SVG} role="img" aria-label={r.id}><rect x="0" y="0" width="520" height="190" className={['fill-tint-1-soft', 'fill-tint-5-soft', 'fill-tint-6-soft', 'fill-tint-2-soft'][+k]} /><Person x={260} y={120} c="fill-ink" s={2} />{r.icons.map((e, i) => <text key={e} x={[70, 160, 360, 450][i]} y={i % 2 ? 150 : 90} textAnchor="middle" className="learn-in" style={{ fontSize: 44 }}>{e}</text>)}</svg>
      <p className={note}>Same person, same face. <b>Your guess:</b> {r.guess} <b>Maybe:</b> {r.maybe}</p>
    </div>
  )
}

export function CrashTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Mean blame, 0 to 10. Made up for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line">{['Culture', 'Reading', 'Driver', 'Circumstances'].map((t) => <th key={t} scope="col" className="px-1 py-1.5 text-left">{t}</th>)}</tr></thead><tbody>{CRASH.map((t) => <tr key={t.c + t.r} className="border-b border-line/60"><th scope="row" className="px-1 py-1.5 text-left">{t.c}</th><td className="px-1 py-1.5">{t.r}</td><td className="px-1 py-1.5">{t.p}</td><td className="px-1 py-1.5">{t.s}</td></tr>)}</tbody></table>
    </figure>
  )
}
