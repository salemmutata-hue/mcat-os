import { useState, type ReactNode } from 'react'
import { Chips, Slider } from '@/features/lab/Controls'
import { AGES, BADGES, MIRROR, overlap, PLACES, QUOTES, TERMS, THOUGHTS, type Term } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const mark = 'fill-surface text-[13px] font-bold'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Person = ({ x, y, c, s = 1, o = 1 }: { x: number; y: number; c: string; s?: number; o?: number }) => <g className="learn-move" style={{ transform: `translate(${x}px, ${y}px) scale(${s})` }} opacity={o}><circle cy="-34" r="15" className={c} /><path d="M-22 22 Q-22 -14 0 -14 Q22 -14 22 22 Z" className={c} /></g>

export function RealIdealLab() {
  const [d, setD] = useState(110)
  const o = overlap(d)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 210" className={SVG} role="img" aria-label={`${Math.round(o)} percent overlap`}><circle cx={260 - d / 2} cy="95" r="80" className="learn-move fill-tint-1" opacity=".55" /><circle cx={260 + d / 2} cy="95" r="80" className="learn-move fill-tint-6" opacity=".6" /><text x={(260 - d / 2) - 44} y="100" textAnchor="middle" className={label}>am</text><text x={(260 + d / 2) + 44} y="100" textAnchor="middle" className={label}>want</text><text x="260" y="198" textAnchor="middle" className={small}>who I am, and who I’d like to be</text></svg>
      <Slider label="Gap between the two" value={d} min={0} max={160} step={10} onChange={setD} color={1} />
      <p className={note}>{o > 60 ? <><b>Congruent:</b> the two selves nearly match. Self-esteem has it easy.</> : o > 25 ? <><b>Some gap:</b> normal, and it can even spur you on.</> : <><b>Incongruent:</b> “I’m never the person I should be.” Self-esteem suffers.</>} <span className="text-muted">A picture for the idea, not a test.</span></p>
    </div>
  )
}

export function QuoteLab() {
  const [i, setI] = useState(0)
  const [pick, setPick] = useState<Term | null>(null)
  const s = QUOTES[i]
  return (
    <div className="space-y-3">
      <div className="rounded-3xl bg-tint-1-soft p-5"><p className="text-xs font-semibold text-muted">Quote {i + 1} of {QUOTES.length}</p><p className="mt-1 text-lg text-ink">{s.say}</p></div>
      <div className="grid gap-2 sm:grid-cols-3">{(Object.keys(TERMS) as Term[]).map((k) => <button key={k} type="button" aria-pressed={pick === k} onClick={() => setPick(k)} className={`min-h-11 rounded-2xl border-2 px-3 py-2 text-sm font-semibold ${pick === k ? 'border-tint-1 bg-tint-1-soft' : 'border-line bg-surface'} text-ink`}>{TERMS[k]}</button>)}</div>
      {pick && <p role="status" className={note}><b>{pick === s.term ? 'Exactly.' : `Rather: ${TERMS[s.term].toLowerCase()}.`}</b> {s.why}</p>}
      {pick && <button type="button" onClick={() => { setI((i + 1) % QUOTES.length); setPick(null) }} className="min-h-11 rounded-full bg-tint-1 px-5 text-sm font-semibold text-white dark:text-bg">{i + 1 < QUOTES.length ? 'Next quote' : 'Start again'}</button>}
    </div>
  )
}

export function LocusLab() {
  const [r, setR] = useState<'good' | 'bad'>('bad')
  const [l, setL] = useState<'internal' | 'external'>('internal')
  const t = THOUGHTS[`${r}-${l}`], x = l === 'internal' ? 150 : 400
  return (
    <div className="space-y-3">
      <Chips label="Exam result" value={r} onChange={(v) => setR(v as 'good' | 'bad')} options={[{ id: 'good', label: 'Exam went well', color: 5 }, { id: 'bad', label: 'Exam went badly', color: 7 }]} />
      <Chips label="Locus of control" value={l} onChange={(v) => setL(v as 'internal' | 'external')} options={[{ id: 'internal', label: 'Internal locus', color: 1 }, { id: 'external', label: 'External locus', color: 4 }]} />
      <svg viewBox="0 0 520 210" className={SVG} role="img" aria-label={`${l} locus: ${t.say}`}><Person x={150} y={130} c="fill-tint-1" s={1.7} /><path d="M400 40 l9 20 l22 2 l-17 14 l6 21 l-20 -12 l-20 12 l6 -21 l-17 -14 l22 -2 Z" className="fill-tint-4" opacity={l === 'external' ? 1 : 0.3} /><text x="400" y="130" textAnchor="middle" className={small}>luck, others, fate</text><circle cx={x} cy={l === 'internal' ? 142 : 160} r="17" fill="none" strokeWidth="6" className="learn-move stroke-tint-7" /><path d={`M${x} ${l === 'internal' ? 125 : 143} v34 m-17 -17 h34`} strokeWidth="4" className="learn-move stroke-tint-7" /><text x="260" y="198" textAnchor="middle" className={label}>who’s at the wheel?</text></svg>
      <p className={note}><b>{t.say}</b> {t.next}</p>
    </div>
  )
}

export function BadgeLab() {
  const [id, setId] = useState<string>('classroom')
  const p = PLACES.find((x) => x.id === id)!
  return (
    <div className="space-y-3">
      <Chips label="Where are you?" value={id} onChange={setId} options={PLACES.map((x, i) => ({ id: x.id, label: x.id, color: [1, 5, 3, 4][i] }))} />
      <svg viewBox="0 0 520 230" className={SVG} role="img" aria-label={`loudest: ${p.loud}`}><Person x={260} y={150} c="fill-tint-12" s={1.6} />{BADGES.map((b, i) => { const [x, y] = [[96, 60], [96, 130], [424, 60], [424, 130], [260, 40]][i], on = b === p.loud; return <g key={b}><rect x={x - 74} y={y - 20} width="148" height="40" rx="20" className={`learn-move ${on ? 'fill-tint-3' : 'fill-tint-12-soft'}`} /><text x={x} y={y + 5} textAnchor="middle" className={on ? mark : small}>{b}</text></g> })}<text x="260" y="216" textAnchor="middle" className={small}>all five are always there</text></svg>
      <p className={note}>Loudest here: <b>{p.loud}</b>. {p.why}</p>
    </div>
  )
}

export function GroupSteps({ step }: { step: number }) {
  const say = ['strangers at a station', '1. categorize: red scarves, blue scarves', '2. identify: I’m one of the red ones', '3. compare: ours is the better club'][step]
  const X = step === 0 ? [70, 150, 230, 310, 390, 460] : [60, 130, 200, 330, 400, 470], red = step === 0 ? [0, 2, 5] : [0, 1, 2]
  return <Frame say={say} h={250}>{X.map((x, i) => { const r = red.includes(i), up = step === 3 ? (r ? -16 : 12) : 0; return <g key={i}><Person x={x} y={140 + up} c={step === 2 && i === 1 ? 'fill-tint-6' : 'fill-tint-12'} s={1.25} /><rect x={x - 17} y={114 + up} width="34" height="11" rx="5" className={`learn-move ${r ? 'fill-tint-7' : 'fill-tint-1'}`} />{step === 2 && i === 1 && <text x={x} y="66" textAnchor="middle" className={label}>me</text>}</g> })}{step > 0 && <path d="M265 60 V190" strokeWidth="3" strokeDasharray="7 7" className="stroke-tint-12" />}{step === 3 && <text x="130" y="42" textAnchor="middle" className={label}>we!</text>}</Frame>
}

export function MirrorTable() {
  const bar = (v: number, c: string) => <span className="flex items-center gap-2"><span className={`h-3 rounded-full ${c}`} style={{ width: `${v * 1.6}px` }} />{v}</span>
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Children who took more than one candy (%). Upper part: children asked for name and address. From the Halloween mirror study by Beaman and colleagues.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line text-left">{['', 'No mirror', 'Mirror'].map((x) => <th key={x} className="py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{MIRROR.map((m) => <tr key={m.who} className="border-b border-line/60"><td className="py-1.5 pr-2">{m.who}</td><td>{bar(m.without, 'bg-tint-4')}</td><td>{bar(m.with, 'bg-tint-1')}</td></tr>)}</tbody></table>
      <table className="mt-3 w-full text-sm text-ink"><thead><tr className="border-b border-line text-left"><th className="py-1.5 font-semibold">Age</th><th className="font-semibold">Took extra (%)</th></tr></thead><tbody>{AGES.map((m) => <tr key={m.who} className="border-b border-line/60"><td className="py-1.5 pr-2">{m.who}</td><td>{bar(m.took, 'bg-tint-2')}</td></tr>)}</tbody></table>
    </figure>
  )
}
