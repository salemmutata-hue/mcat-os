import { useState, type ReactNode } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { SortLab } from '../../SortLab'
import { answer, BOXES, gradient, maze, PLANS, presses, PROCESS, ROLES, START, step as learn, TASTE, type Act, type Pet } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>

export const RoleLab = () => <SortLab label="At the dentist" cards={ROLES} options={['Neutral stimulus', 'Unconditioned stimulus', 'Unconditioned response', 'Conditioned stimulus', 'Conditioned response']} />
export const ProcessLab = () => <SortLab label="Case" cards={PROCESS} options={['Acquisition', 'Extinction', 'Spontaneous recovery', 'Generalization', 'Discrimination']} />
export const BoxLab = () => <SortLab label="Case" cards={BOXES} options={['Positive reinforcement', 'Negative reinforcement', 'Positive punishment', 'Negative punishment']} />

export function BellSteps({ step }: { step: number }) {
  const bell = step !== 0, food = step === 0 || step === 2, drool = step !== 1
  return (
    <Frame say={['food: drool (inborn)', 'bell: a look, nothing more (neutral)', 'bell, then food, again and again', 'bell alone: drool (learned)', 'same drool, new trigger'][step]} h={270}>
      <text x="400" y="180" textAnchor="middle" style={{ fontSize: 110 }}>🐶</text>{drool && <text x="352" y="206" textAnchor="middle" className="learn-in" style={{ fontSize: 34 }}>💧</text>}
      {bell && <g className="learn-in"><text x="90" y="110" textAnchor="middle" style={{ fontSize: 60 }}>🔔</text><path d="M130 92 Q230 60 320 120" fill="none" strokeWidth={step >= 3 ? 9 : 4} strokeDasharray={step === 1 ? '4 10' : undefined} className={step >= 3 ? 'stroke-tint-5' : 'stroke-tint-12'} /></g>}
      {food && <g className="learn-in"><text x="90" y="210" textAnchor="middle" style={{ fontSize: 60 }}>🍖</text><path d="M130 194 H310" strokeWidth="9" className="stroke-tint-4" /></g>}
      <text x="90" y="136" textAnchor="middle" className={small}>{!bell ? '' : step >= 3 ? 'conditioned stimulus' : 'neutral stimulus'}</text><text x="90" y="236" textAnchor="middle" className={small}>{food ? 'unconditioned stimulus' : ''}</text><text x="400" y="36" textAnchor="middle" className={label}>{step === 0 || step === 2 ? 'unconditioned response' : step >= 3 ? 'CONDITIONED response' : ''}</text>
    </Frame>
  )
}

export function PetLab() {
  const [log, setLog] = useState<{ p: Pet; a: Act }[]>([])
  const p = log.at(-1)?.p ?? START, r = answer(p), last = log.at(-1)?.a
  // Recovery needs an extinction first: the last ring before the rest must have come without food.
  const rested = last === 'alone' && log.at(-2)?.a === 'rest' && log.filter((x) => x.a !== 'rest').at(-2)?.a === 'alone' && p.link > 30
  const go = (a: Act) => setLog((l) => [...l, { p: learn(l.at(-1)?.p ?? START, a), a }].slice(-24))
  const btn = 'min-h-11 rounded-2xl border-2 border-line bg-surface px-3 text-sm font-semibold text-ink'
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 200" className={SVG} role="img" aria-label={`Drool at the bell: ${Math.round(r)} percent`}>
        <text x="60" y="92" textAnchor="middle" style={{ fontSize: 62 }}>🐶</text><text x="60" y="126" textAnchor="middle" className={label}>{Math.round(r)}%</text><text x="60" y="146" textAnchor="middle" className={small}>drool at bell</text>
        <path d="M130 20 V170 H508" fill="none" strokeWidth="3" className="stroke-line" />{log.map((x, i) => { const v = answer(x.p) * 1.4; return x.a === 'rest' ? <text key={i} x={140 + i * 15.4} y="166" textAnchor="middle" style={{ fontSize: 14 }}>🌙</text> : <rect key={i} x={134 + i * 15.4} y={168 - v} width="12" height={Math.max(2, v)} rx="3" className={x.a === 'pair' ? 'fill-tint-5' : 'fill-tint-4'} /> })}
        <text x="318" y="190" textAnchor="middle" className={small}>green: with food, orange: bell alone, moon: a day of rest</text>
      </svg>
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4"><button type="button" className={btn} onClick={() => go('pair')}>🔔 + 🍖</button><button type="button" className={btn} onClick={() => go('alone')}>🔔 alone</button><button type="button" className={btn} onClick={() => go('rest')}>🌙 a day of rest</button><button type="button" className={btn} onClick={() => setLog([])}>Start again</button></div>
      <p className={note} role="status">{!last ? 'Give bell and food six times. Then ring without food six times. Then a day of rest, and ring once more.' : last === 'pair' ? 'Acquisition: the first pairings bring the most.' : last === 'rest' ? 'Rest. Now ring once without food…' : rested ? 'A bit of drool is back: spontaneous recovery!' : p.link < 5 ? 'Nothing learned yet, nothing happens.' : 'Extinction: the bell no longer promises anything.'} <span className="text-muted">A simple model.</span></p>
    </div>
  )
}

export function ToneLab() {
  const [d, setD] = useState(1), [t, setT] = useState('no')
  const tr = t === 'yes'
  return (
    <div className="space-y-3">
      <Chips label="Training" value={t} onChange={setT} options={[{ id: 'no', label: 'only the middle tone brought food', color: 4 }, { id: 'yes', label: 'neighbor tones were played WITHOUT food, too', color: 1 }]} />
      <Chart title="Who drools at which tone?" xLabel="steps away from the trained tone" yLabel="response (%)" x={[-6, 6]} y={[0, 105]} vLines={[{ at: d }]} series={[{ id: 'g', label: tr ? 'after discrimination training' : 'without it', tint: tr ? 1 : 4, points: sample((x) => gradient(x, tr), -6, 6, 120) }]} />
      <Slider label="Tone" value={d} min={-6} max={6} step={1} onChange={setD} color={4} />
      <p className={note}>{tr ? 'A narrow peak: discrimination.' : 'A wide hill: generalization. The more alike, the stronger.'} Here: {Math.round(gradient(d, tr))}%. <span className="text-muted">Typical shape.</span></p>
    </div>
  )
}

export function ShapeSteps({ step }: { step: number }) {
  const x = [110, 200, 290, 372, 372][step]
  return (
    <Frame say={['goal: the cat switches on the light', '1. looks at the switch: treat', '2. goes there: treat', '3. lifts a paw: treat', '4. only a real press: treat'][step]} h={260}>
      <rect x="440" y="60" width="44" height="66" rx="8" className="fill-surface stroke-ink" strokeWidth="4" /><rect x="452" y={step === 4 ? 72 : 92} width="20" height="22" rx="4" className={step === 4 ? 'fill-tint-5' : 'fill-tint-12'} /><text x="462" y="44" textAnchor="middle" style={{ fontSize: 34 }} opacity={step === 4 ? 1 : 0.25}>💡</text>
      <g className="learn-move" style={{ transform: `translate(${x}px, 170px)` }}><text textAnchor="middle" transform="scale(-1 1)" style={{ fontSize: 74 }}>🐈</text>{step > 0 && <text key={step} x="10" y="-64" textAnchor="middle" className="learn-in" style={{ fontSize: 30 }}>🐟</text>}{step >= 3 && <text x="46" y="-40" className="learn-in" style={{ fontSize: 28 }}>🐾</text>}</g>
      <path d="M30 192 H490" strokeWidth="5" className="stroke-line" />{[1, 2, 3, 4].map((i) => <circle key={i} cx={200 + i * 30} cy="212" r="8" className={step >= i ? 'fill-tint-5' : 'fill-tint-12-soft'} />)}
    </Frame>
  )
}

export function PlanLab() {
  const [k, setK] = useState('1')
  const p = PLANS[+k]
  return (
    <div className="space-y-3">
      <Chips label="Schedule" value={k} onChange={setK} options={PLANS.map((x, i) => ({ id: String(i), label: x.id, color: [4, 7, 1, 5][i] }))} />
      <Chart title="All presses added up" xLabel="minutes" yLabel="presses so far" x={[0, 30]} y={[0, 340]} series={PLANS.map((x, i) => ({ id: x.id, label: x.id, tint: ([4, 7, 1, 5] as const)[i], dashed: i !== +k, points: sample((t) => presses(i, t), 0, 30, 300) }))} />
      <p className={note}><b>{p.id}:</b> {p.ex} {p.shape} <span className="text-muted">The steeper, the faster. Typical shapes.</span></p>
    </div>
  )
}

export function MazeLab() {
  const [d, setD] = useState(10)
  const S = (g: number) => Array.from({ length: 17 }, (_, i) => [i + 1, maze(i + 1, g)] as [number, number])
  return (
    <div className="space-y-3">
      <Chart title="Rats in a maze" xLabel="day" yLabel="wrong turns" x={[1, 17]} y={[0, 11]} vLines={[{ at: d }]} series={[{ id: '0', label: 'food each day', tint: 5, points: S(0) }, { id: '1', label: 'never food', tint: 12, points: S(1) }, { id: '2', label: 'food from day 11 on', tint: 7, points: S(2) }]} />
      <Slider label="Day" value={d} min={1} max={17} step={1} onChange={setD} color={7} />
      <p className={note}>{d < 12 ? 'The red group seems to have learned hardly anything.' : 'One day after the first food the red group is as good as the others! They’d known the way all along: LATENT learning, with a “cognitive map” in the head.'} <span className="text-muted">Typical shape after Tolman, not his numbers.</span></p>
    </div>
  )
}

export function TasteTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Marked water drunk the next day (before: 20 mL everywhere). Made up for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line">{['Signal while drinking', 'Followed by', 'mL'].map((t) => <th key={t} scope="col" className="px-1 py-1.5 text-left">{t}</th>)}</tr></thead><tbody>{TASTE.map((t) => <tr key={t.sig + t.then} className="border-b border-line/60"><th scope="row" className="px-1 py-1.5 text-left">{t.sig}</th><td className="px-1 py-1.5">{t.then}</td><td className="px-1 py-1.5">{t.ml}</td></tr>)}</tbody></table>
    </figure>
  )
}
