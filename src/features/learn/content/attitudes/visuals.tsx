import { useState, type ReactNode } from 'react'
import { Chips, Slider } from '@/features/lab/Controls'
import { ABC, ESSAY, FESTINGER, intention, WAYS, type Part } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const NAMES: Record<Part, string> = { A: 'Affective: I feel', B: 'Behavioral: I do', C: 'Cognitive: I think' }

export function AbcLab() {
  const [i, setI] = useState(0)
  const [pick, setPick] = useState<Part | ''>('')
  const q = ABC[i]
  return (
    <div className="space-y-3">
      <div className="rounded-3xl bg-tint-3-soft p-5"><p className="text-xs font-semibold text-muted">Card {i + 1} of {ABC.length}</p><p className="mt-1 text-lg text-ink">{q.say}</p></div>
      <div className="grid gap-2 sm:grid-cols-3">{(['A', 'B', 'C'] as const).map((k) => <button key={k} type="button" aria-pressed={pick === k} onClick={() => setPick(k)} className={`rounded-2xl border-2 px-3 py-3 font-semibold text-ink ${pick && k === q.part ? 'border-tint-5 bg-tint-5-soft' : pick === k ? 'border-tint-7 bg-tint-7-soft' : 'border-line bg-surface'}`}>{NAMES[k]}</button>)}</div>
      {pick && <p className={`learn-in ${note}`}><strong>{NAMES[q.part].split(':')[0]}.</strong> {q.why}</p>}
      <button type="button" onClick={() => { setI((i + 1) % ABC.length); setPick('') }} className="rounded-full bg-tint-3 px-5 py-2 font-semibold text-white dark:text-bg">Next card</button>
    </div>
  )
}

export function PlanLab() {
  const [a, setA] = useState(9)
  const [n, setN] = useState(8)
  const [c, setC] = useState(2)
  const x = intention(a, n, c)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 110" className={SVG} role="img" aria-label={`Intention ${Math.round(x)} of 100`}><text x="60" y="68" textAnchor="middle" className="text-[42px]">{x > 55 ? '🏃' : x > 25 ? '🚶' : '🛋️'}</text><rect x="110" y="36" width="320" height="34" rx="12" className="fill-surface" /><rect x="110" y="36" width={x * 3.2} height="34" rx="12" className="learn-move fill-tint-5" /><text x="270" y="96" textAnchor="middle" className={small}>how likely you will jog tomorrow</text></svg>
      <Slider label="Attitude: jogging is good" value={a} min={0} max={10} step={1} onChange={setA} color={3} />
      <Slider label="Norm: my friends think so too" value={n} min={0} max={10} step={1} onChange={setN} color={2} />
      <Slider label="Control: I have time and shoes" value={c} min={0} max={10} step={1} onChange={setC} color={1} />
      <p className={note}>{c < 4 ? 'You love it, but without time and shoes nothing comes of it.' : n < 4 ? 'You’d like to, but everyone laughs about it.' : a < 4 ? 'Friends push, but you don’t feel like it.' : 'All three pull in the same direction.'} (A simple model.)</p>
    </div>
  )
}

export function RouteLab() {
  const [care, setCare] = useState('yes')
  const [can, setCan] = useState('yes')
  const central = care === 'yes' && can === 'yes'
  return (
    <div className="space-y-3">
      <p className="text-sm font-semibold text-ink">Does the topic matter to you?</p>
      <Chips label="Does the topic matter to you?" value={care} onChange={setCare} options={[{ id: 'yes', label: 'yes, I’m buying one', color: 5 }, { id: 'no', label: 'no', color: 7 }]} />
      <p className="text-sm font-semibold text-ink">Can you think in peace?</p>
      <Chips label="Can you think in peace?" value={can} onChange={setCan} options={[{ id: 'yes', label: 'yes', color: 5 }, { id: 'no', label: 'no, tired and noisy', color: 7 }]} />
      <div key={String(central)} className={`learn-in rounded-3xl p-5 ${central ? 'bg-tint-1-soft' : 'bg-tint-4-soft'}`}><p className="text-3xl">{central ? '🔍 📊' : '✨ 🕺'}</p><p className="mt-2 text-lg font-bold text-ink">{central ? 'Central route' : 'Peripheral route'}</p><p className="mt-1 text-ink">{central ? '“Test winner, 8 years guarantee, uses half the electricity.” What counts is the ARGUMENT. The change lasts.' : '“The star in the ad has one too!” What counts is the look, the face, the number of reasons. The change soon fades.'}</p></div>
    </div>
  )
}

export function AskLab() {
  const [k, setK] = useState('foot')
  const foot = k === 'foot'
  return (
    <div className="space-y-3">
      <Chips label="Strategy" value={k} onChange={setK} options={[{ id: 'foot', label: 'foot in the door', color: 5 }, { id: 'door', label: 'door in the face', color: 7 }]} />
      <svg key={k} viewBox="0 0 520 220" className={SVG} role="img" aria-label={foot ? 'First small, then large' : 'First huge, then smaller'}>
        <g className="learn-in"><circle cx="130" cy="100" r={foot ? 26 : 78} className={foot ? 'fill-tint-5' : 'fill-tint-7'} /><circle cx="380" cy="100" r="56" className="fill-tint-5" /><path d="M222 100 H300 m-14 -10 l15 10 l-15 10" fill="none" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" className="stroke-ink" /><text x="130" y="108" textAnchor="middle" className="fill-surface text-[20px] font-bold">{foot ? 'yes' : 'no!'}</text><text x="380" y="108" textAnchor="middle" className="fill-surface text-[20px] font-bold">yes</text></g>
        <text x="130" y="208" textAnchor="middle" className={small}>{foot ? '“Sign here?”' : '“Help all weekend?”'}</text><text x="380" y="208" textAnchor="middle" className={small}>{foot ? '“Would you donate?”' : '“Then just one hour?”'}</text>
      </svg>
      <p className={note}>{foot ? 'You said yes to something small. Now you see yourself as someone who helps, and want to stay true to that. Behavior changed the attitude.' : 'After the huge request the second one seems small, and you want to give something back for the step down.'}</p>
    </div>
  )
}

export function DissonanceSteps({ step }: { step: number }) {
  const say = ['belief and act agree', 'an act against the belief', 'the gap hurts: dissonance', 'one of them must move'][step]
  const tilt = [0, 0, 14, 0][step]
  return (
    <Frame say={say} h={290}>
      <path d="M260 120 L222 236 H298 Z" className="fill-tint-12" /><g className="learn-move" style={{ transform: `rotate(${tilt}deg)`, transformOrigin: '260px 120px' }}>
        <path d="M90 120 H430" strokeWidth="10" strokeLinecap="round" className="stroke-ink" />
        <rect x="70" y="52" width="140" height="62" rx="16" className="fill-tint-1" /><text x="140" y="78" textAnchor="middle" className="fill-surface text-[13px] font-bold">I think:</text><text x="140" y="98" textAnchor="middle" className="fill-surface text-[14px] font-bold">{step === 3 ? 'it was fun' : 'it is boring'}</text>
        <rect x="310" y="52" width="140" height="62" rx="16" className={step === 0 ? 'fill-tint-5' : 'fill-tint-7'} /><text x="380" y="78" textAnchor="middle" className="fill-surface text-[13px] font-bold">I say:</text><text x="380" y="98" textAnchor="middle" className="fill-surface text-[14px] font-bold">{step === 0 ? '“boring!”' : '“great fun!”'}</text>
      </g>
      <text x="260" y="36" textAnchor="middle" className="text-[32px]">{['😌', '😬', '😣', '😌'][step]}</text>
    </Frame>
  )
}

export function FestingerLab() {
  const [open, setOpen] = useState(false)
  const [guess, setGuess] = useState('')
  return (
    <div className="space-y-3">
      <p className="text-sm font-semibold text-ink">Who will rate the task as MOST fun afterward?</p>
      <Chips label="Your guess" value={guess} onChange={(x) => { setGuess(x); setOpen(true) }} options={FESTINGER.map((f) => ({ id: f.id, label: f.name, color: f.tint }))} />
      <svg viewBox="0 0 520 230" className={SVG} role="img" aria-label={open ? 'Ratings: no lie -0.45, one dollar +1.35, twenty dollars -0.05' : 'Make a guess first'}>
        <path d="M60 150 H470" strokeWidth="3" className="stroke-muted" /><text x="52" y="155" textAnchor="end" className={small}>0</text>
        {FESTINGER.map((f, i) => { const v = open ? f.rating * 78 : 0; return <g key={f.id}><rect x={96 + i * 130} y={v > 0 ? 150 - v : 150} width="76" height={Math.max(2, Math.abs(v))} rx="6" className={`learn-move ${['fill-tint-12', 'fill-tint-5', 'fill-tint-7'][i]}`} />{open && <text x={134 + i * 130} y={v > 0 ? 142 - v : 168 - v} textAnchor="middle" className={label}>{f.rating > 0 ? '+' : '−'}{Math.abs(f.rating).toFixed(2)}</text>}<text x={134 + i * 130} y="220" textAnchor="middle" className={small}>{['no lie', '$1', '$20'][i]}</text></g> })}
        {!open && <text x="265" y="90" textAnchor="middle" className={label}>Guess first</text>}
      </svg>
      {open && <p className={`learn-in ${note}`}>{guess === 'one' ? 'Right!' : 'Surprising:'} It was those with $1. For $20 everyone knows why they lied. One dollar is no good excuse, so the mind says: “Then it can’t have been that dull.” (Festinger and Carlsmith, 1959, scale from −5 to +5.)</p>}
    </div>
  )
}

export function WaysLab() {
  const [id, setId] = useState('both')
  const w = WAYS.find((x) => x.id === id)!
  return (
    <div className="space-y-3">
      <Chips label="Way out" value={id} onChange={setId} options={WAYS.map((x, i) => ({ id: x.id, label: x.name, color: [5, 1, 4, 2, 3, 7][i] }))} />
      <svg viewBox="0 0 520 100" className={SVG} role="img" aria-label="Remaining tension"><text x="20" y="58" className={label}>tension</text><rect x="100" y="34" width="380" height="36" rx="12" className="fill-surface" /><rect x="100" y="34" width={Math.max(6, w.left * 3.8)} height="36" rx="12" className={`learn-move ${w.left > 60 ? 'fill-tint-7' : 'fill-tint-5'}`} /></svg>
      <p className={note}><strong>{w.say}</strong> {id === 'both' ? 'That is no way out. The tension stays, and exams like to ask exactly this.' : id === 'act' ? 'The honest way, and the hardest.' : 'It works in the head, although the lungs notice nothing.'}</p>
    </div>
  )
}

export function EssayTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Agreement with the higher fee afterward (1 not at all, 7 fully; averages). Practice data made for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line text-left">{['Group', 'Agreement'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{ESSAY.map((s) => <tr key={s.id} className="border-b border-line/60"><td className="px-1 py-1.5">{s.id}</td><td className="px-1 py-1.5">{s.score.toFixed(1)}</td></tr>)}</tbody></table>
    </figure>
  )
}
