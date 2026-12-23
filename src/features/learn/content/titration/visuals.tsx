import { useState, type ReactNode } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { CASES, curve, INDICATORS, POLY, polyPH, redoxE, unknownPH, volumeAt } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const mark = 'fill-surface text-[14px] font-bold'
const FILL: Record<number, string> = { 1: 'fill-tint-1', 3: 'fill-tint-3', 4: 'fill-tint-4', 5: 'fill-tint-5', 6: 'fill-tint-6', 7: 'fill-tint-7', 12: 'fill-tint-12' }
const Frame = ({ say, h = 300, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
/** Burette above a flask; `level` 0 to 1 is what is left in the burette. */
const Setup = ({ level, liquid, soft = 1, x = 150 }: { level: number; liquid: string; soft?: number; x?: number }) => (
  <g>
    <rect x={x - 11} y={14 + (1 - level) * 110} width="22" height={level * 110} className="learn-move fill-tint-1" opacity=".7" /><path d={`M${x - 12} 10 V124 L${x - 3} 134 V150 H${x + 3} V134 L${x + 12} 124 V10`} fill="none" strokeWidth="4" strokeLinejoin="round" className="stroke-muted" /><path d={`M${x - 14} 136 H${x + 14}`} strokeWidth="6" strokeLinecap="round" className="stroke-ink" />
    <path d={`M${x - 46} 218 L${x - 66} 250 Q${x - 72} 264 ${x - 56} 264 H${x + 56} Q${x + 72} 264 ${x + 66} 250 L${x + 46} 218 Z`} className={liquid} opacity={soft} /><path d={`M${x - 18} 160 V186 L${x - 68} 250 Q${x - 74} 266 ${x - 56} 266 H${x + 56} Q${x + 74} 266 ${x + 68} 250 L${x + 18} 186 V160`} fill="none" strokeWidth="5" strokeLinejoin="round" className="stroke-muted" />
  </g>
)

export function NeutralSteps({ step }: { step: number }) {
  const say = ['the flask: acid of unknown amount', 'each OH⁻ takes one H⁺: water', 'equivalence: moles base = moles acid', 'one drop more: OH⁻ is left over'][step]
  const h = [6, 3, 0, 0][step]
  const oh = [0, 0, 0, 2][step]
  return (
    <Frame say={say} h={310}>
      <Setup level={[1, 0.6, 0.25, 0.2][step]} liquid={['fill-tint-7', 'fill-tint-4', 'fill-tint-5', 'fill-tint-1'][step]} soft={0.7} x={130} />
      {step > 0 && step !== 2 && <circle cx="130" cy="170" r="5" className="learn-in fill-tint-1" />}
      <text x="250" y="44" className={small}>in the flask</text>
      {Array.from({ length: 6 }, (_, k) => { const x = 270 + (k % 3) * 82, y = 82 + Math.floor(k / 3) * 60; return k < h ? <g key={k}><circle cx={x} cy={y} r="20" className="fill-tint-7" /><text x={x} y={y + 5} textAnchor="middle" className={mark}>H⁺</text></g> : <g key={`w${k}`} className="learn-in"><circle cx={x} cy={y} r="23" className="fill-tint-1-soft" /><text x={x} y={y + 5} textAnchor="middle" className="fill-ink text-[13px] font-semibold">H₂O</text></g> })}
      {Array.from({ length: oh }, (_, k) => <g key={k} className="learn-in"><circle cx={290 + k * 70} cy="204" r="20" className="fill-tint-1" /><text x={290 + k * 70} y="209" textAnchor="middle" className={mark}>OH⁻</text></g>)}
      <text x="250" y="254" className={label}>{['pH low', 'pH rises slowly', 'nothing left over', 'pH shoots up'][step]}</text>
    </Frame>
  )
}

export function CompareLab() {
  const [id, setId] = useState('ws')
  const [v, setV] = useState(12.5)
  const c = CASES.find((x) => x.id === id)!
  const p = curve(id, v)
  const where = v === 25 ? 'Equivalence point' : v > 25 ? 'Too much titrant' : v === 12.5 && id !== 'ss' ? 'Halfway: pH = pKa' : v === 0 ? 'Start' : 'On the way'
  return (
    <div className="space-y-3">
      <Chips label="Case" value={id} onChange={setId} options={CASES.map((x) => ({ id: x.id, label: x.name, color: x.tint }))} />
      <Chart title={c.name} x={[0, 50]} y={[0, 14]} xLabel="titrant (mL)" yLabel="pH" series={[{ id, label: 'pH', points: sample((x) => curve(id, x), 0, 50, 200), tint: c.tint }]} markers={[{ x: v, y: p, tint: 4, label: p.toFixed(1) }]} vLines={[{ at: 25, label: 'equivalence', tint: 12 }]} />
      <Slider label="Titrant added" value={v} min={0} max={50} step={0.5} unit="mL" onChange={setV} color={c.tint} hint={where} />
      <p className={note}><strong>{where}, pH {p.toFixed(1)}.</strong> {v === 25 ? { ss: 'Only water and NaCl: exactly 7.', ws: 'Only acetate is left, a weak base: above 7.', wb: 'Only NH₄⁺ is left, a weak acid: below 7.' }[id] : v < 25 && v > 0 && id !== 'ss' ? 'Both partners are there: this is a buffer, so the curve is flat.' : v < 25 ? 'The stuff in the flask still has the say.' : 'From here on only the spare titrant counts.'} (25 mL of 0.10 M, titrant 0.10 M.)</p>
    </div>
  )
}

export function PolyLab() {
  const [id, setId] = useState('h3po4')
  const p = POLY.find((x) => x.id === id)!
  const n = p.pKa.length
  return (
    <div className="space-y-3">
      <Chips label="Acid" value={id} onChange={setId} options={POLY.map((x) => ({ id: x.id, label: x.name, color: x.tint }))} />
      <Chart title={p.name} x={[0, 85]} y={[0, 14]} xLabel="0.10 M NaOH (mL)" yLabel="pH" series={[{ id, label: 'pH', points: sample((x) => polyPH(id, x), 0, 85, 200), tint: p.tint }]} markers={p.pKa.map((k, i) => ({ x: 12.5 + 25 * i, y: polyPH(id, 12.5 + 25 * i), tint: 4, label: `${k}` }))} vLines={p.pKa.map((_, i) => ({ at: 25 * (i + 1), label: '', tint: 12 }))} />
      <p className={note}>{n} protons, {n} flat steps. The middle of each step is a pKa (orange), the dashed lines are the equivalence points. {id === 'h3po4' ? 'The third jump is hardly visible: at such a high pH water itself gets in the way. (Near pH 2 the reading also lies a bit above the true pKa.)' : id === 'gly' ? 'Between the two steps lies the isoelectric point: (2.34 + 9.6) ÷ 2 = 5.97.' : 'The first step is the buffer of your blood.'}</p>
    </div>
  )
}

export function IndicatorLab() {
  const [id, setId] = useState('ws')
  const [ind, setInd] = useState('pp')
  const c = CASES.find((x) => x.id === id)!
  const k = INDICATORS.find((x) => x.id === ind)!
  const [a, b] = [volumeAt(id, k.lo), volumeAt(id, k.hi)].sort((x, y) => x - y)
  const good = Math.abs(a - 25) < 0.6 && Math.abs(b - 25) < 0.6
  return (
    <div className="space-y-3">
      <Chips label="Titration" value={id} onChange={setId} options={CASES.map((x) => ({ id: x.id, label: x.name, color: x.tint }))} />
      <Chips label="Indicator" value={ind} onChange={setInd} options={INDICATORS.map((x) => ({ id: x.id, label: x.name, color: 3 }))} />
      <Chart title="Where does the color change?" x={[0, 50]} y={[0, 14]} xLabel="titrant (mL)" yLabel="pH" series={[{ id, label: 'pH', points: sample((x) => curve(id, x), 0, 50, 200), tint: c.tint }]} hLines={[{ at: k.lo, label: `${k.lo}`, tint: 3 }, { at: k.hi, label: `${k.hi}`, tint: 3 }]} />
      <svg viewBox="0 0 520 60" className={SVG} role="img" aria-label={`${k.a} to ${k.b}`}><rect x="16" y="14" width={(a / 50) * 488} height="32" className={FILL[id === 'wb' ? k.tb : k.ta]} opacity={(id === 'wb' ? k.tb : k.ta) === 12 ? 0.25 : 0.85} /><rect x={16 + (a / 50) * 488} y="14" width={((b - a) / 50) * 488} height="32" className="fill-ink" opacity=".35" /><rect x={16 + (b / 50) * 488} y="14" width={((50 - b) / 50) * 488} height="32" className={FILL[id === 'wb' ? k.ta : k.tb]} opacity={(id === 'wb' ? k.ta : k.tb) === 12 ? 0.25 : 0.85} /><path d="M260 6 V54" strokeWidth="4" className="stroke-ink" /></svg>
      <p className={note}>{k.name}: {k.a} below pH {k.lo}, {k.b} above {k.hi}. The bar shows the flask from 0 to 50 mL, the line is the equivalence point. <strong>{good ? 'It fits: the change comes right at the line.' : `It doesn’t fit: the color changes between ${a.toFixed(1)} and ${b.toFixed(1)} mL.`}</strong></p>
    </div>
  )
}

export function RedoxSteps({ step }: { step: number }) {
  const say = ['Fe²⁺ in the flask, purple MnO₄⁻ above it', 'one MnO₄⁻ takes five electrons: colorless', 'all Fe²⁺ is used up', 'one drop too many stays pink: the end'][step]
  const left = [5, 2, 0, 0][step]
  return (
    <Frame say={say} h={310}>
      <g><rect x="119" y={14 + [0, 40, 80, 84][step]} width="22" height={110 - [0, 40, 80, 84][step]} className="learn-move fill-tint-2" /></g><Setup level={0} liquid={step === 3 ? 'fill-tint-3' : 'fill-tint-12'} soft={step === 3 ? 0.7 : 0.15} x={130} />
      {step === 1 && <circle cx="130" cy="172" r="6" className="learn-in fill-tint-2" />}
      {Array.from({ length: 5 }, (_, k) => { const x = 262 + k * 50; return <g key={`${k}${k < left}`} className="learn-in"><circle cx={x} cy="90" r="22" className={k < left ? 'fill-tint-5' : 'fill-tint-4'} /><text x={x} y="95" textAnchor="middle" className={mark}>{k < left ? 'Fe²⁺' : 'Fe³⁺'}</text></g> })}
      {step === 1 && <g className="learn-in">{[2, 3, 4].map((k) => <g key={k}><circle cx={262 + k * 50} cy="138" r="10" className="fill-tint-6" /><text x={262 + k * 50} y="143" textAnchor="middle" className={mark}>e⁻</text></g>)}</g>}
      <circle cx="312" cy="196" r="30" className={step === 0 || step === 3 ? 'fill-tint-2' : 'fill-tint-12'} opacity={step === 0 || step === 3 ? 1 : 0.35} /><text x="312" y="201" textAnchor="middle" className={step === 0 || step === 3 ? mark : 'fill-ink text-[14px] font-bold'}>{step === 0 || step === 3 ? 'MnO₄⁻' : 'Mn²⁺'}</text><text x="356" y="192" className={small}>{step === 0 || step === 3 ? 'Mn at +7: purple' : 'Mn at +2: as good as'}</text><text x="356" y="210" className={small}>{step === 0 || step === 3 ? '' : 'colorless'}</text>
    </Frame>
  )
}

export function RedoxLab() {
  const [v, setV] = useState(12.5)
  const e = redoxE(v)
  return (
    <div className="space-y-3">
      <Chart title="Fe²⁺ titrated with Ce⁴⁺" x={[0, 50]} y={[0.5, 1.8]} xLabel="Ce⁴⁺ solution (mL)" yLabel="voltage (V)" series={[{ id: 'e', label: 'E against hydrogen', points: sample(redoxE, 0.2, 50, 250), tint: 2 }]} hLines={[{ at: 0.77, label: 'E° Fe', tint: 5 }, { at: 1.61, label: 'E° Ce', tint: 7 }]} markers={[{ x: v, y: e, tint: 4, label: `${e.toFixed(2)} V` }]} />
      <Slider label="Ce⁴⁺ added" value={v} min={0.5} max={50} step={0.5} unit="mL" onChange={setV} color={2} />
      <p className={note}>{v === 12.5 ? 'Halfway: as much Fe³⁺ as Fe²⁺, so E = E° of iron. Just as pH = pKa!' : v === 25 ? 'Equivalence: the steep middle.' : v === 50 ? 'Twice the volume: as much Ce⁴⁺ as Ce³⁺, so E = E° of cerium.' : v < 25 ? 'Iron still has the say.' : 'Now cerium has the say.'} (Nernst equation, 25 °C, 25 mL of 0.10 M, both solutions 0.10 M.)</p>
    </div>
  )
}

export function UnknownChart() {
  return (
    <figure>
      <Chart title="Figure 1. An unknown acid with 0.100 M NaOH" x={[0, 35]} y={[0, 14]} xLabel="NaOH (mL)" yLabel="pH" series={[{ id: 'u', label: 'pH', points: sample(unknownPH, 0, 35, 200), tint: 5 }]} hLines={[{ at: unknownPH(10), label: '4.2', tint: 12 }]} vLines={[{ at: 10, label: '10 mL', tint: 12 }, { at: 20, label: '20 mL', tint: 12 }]} />
      <figcaption className="mt-1 text-xs text-muted">Practice data, calculated in the app.</figcaption>
    </figure>
  )
}
