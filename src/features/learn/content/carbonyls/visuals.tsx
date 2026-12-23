import { useState } from 'react'
import { Chips } from '@/features/lab/Controls'
import { cn } from '@/lib/cn'
import { Scheme, type Frame } from '../Scheme'
import { aldolCount, HYDRATES, hydrated, PARTNERS, PRODUCTS, type Reagent, type Start } from './models'

const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'

// ---------- Lesson 1 ----------

const FACE: Frame[] = [
  { say: 'flat: three groups at about 120°', atoms: [[260, 104, 'C'], [260, 40, 'O', 7], [196, 148, 'R'], [324, 148, 'R′']], bonds: [[0, 1, 2, 7], [0, 2], [0, 3]] },
  { say: 'oxygen pulls: carbon is δ+, oxygen is δ−', atoms: [[260, 104, 'C'], [260, 40, 'O', 7], [196, 148, 'R'], [324, 148, 'R′']], bonds: [[0, 1, 2, 7], [0, 2], [0, 3]], notes: [[290, 112, 'δ+'], [290, 36, 'δ−']], arrows: ['M284 84 L284 54'] },
  { say: 'a nucleophile attacks the carbon', atoms: [[260, 104, 'C'], [260, 40, 'O', 7], [196, 148, 'R'], [324, 148, 'R′'], [96, 96, 'Nu⁻', 1]], bonds: [[0, 1, 2, 7], [0, 2], [0, 3]], arrows: ['M120 90 Q180 62 240 94', 'M272 80 Q304 66 280 42'] },
]
export const CarbonylFace = ({ step }: { step: number }) => <Scheme id="c1" frame={FACE[step]} />

export function HydrateLab() {
  const [id, setId] = useState('acetaldehyde')
  const h = HYDRATES.find((x) => x.id === id)!
  const f = hydrated(h.K)
  const text = f > 0.99 ? 'more than 99.9%' : f < 0.01 ? 'about 0.1%' : `about ${Math.round(f * 100)}%`
  return (
    <div className="space-y-3">
      <Chips label="Carbonyl compound" value={id} onChange={setId} options={HYDRATES.map((x, i) => ({ id: x.id, label: x.name, color: [7, 4, 6, 1][i] }))} />
      <div className="rounded-3xl bg-surface-2 p-4 text-center"><p className="text-xl font-bold text-ink">{h.formula}</p><div className="mt-3 h-8 overflow-hidden rounded-full bg-tint-5"><div className="h-full rounded-full bg-tint-7 transition-all" style={{ width: `${f * 100}%` }} /></div><div className="mt-1 flex justify-between text-xs font-semibold text-muted"><span>water has added</span><span>still C=O</span></div></div>
      <p className={note}>In water, <strong>{text}</strong> carries an added water (a hydrate, with two OH on one carbon). {h.why}</p>
    </div>
  )
}

// ---------- Lesson 2 ----------

const HYDRIDE: Frame[] = [
  { say: 'H⁻ attacks the δ+ carbon', atoms: [[280, 106, 'C'], [280, 42, 'O', 7], [216, 148, 'R'], [344, 148, 'H'], [110, 96, 'H₃B–H⁻', 1]], bonds: [[0, 1, 2, 7], [0, 2], [0, 3]], arrows: ['M112 84 Q190 44 260 96', 'M292 82 Q324 68 300 44'] },
  { say: 'a tetrahedral alkoxide', atoms: [[280, 106, 'C'], [280, 42, 'O⁻', 7], [216, 148, 'R'], [344, 148, 'H'], [206, 80, 'H', 1], [420, 44, 'H–OH', 5]], bonds: [[0, 1, 1, 7], [0, 2], [0, 3], [0, 4, 1, 1]], arrows: ['M298 34 Q344 14 396 36'] },
  { say: 'water gives H⁺: an alcohol', atoms: [[280, 106, 'C'], [280, 42, 'OH', 7], [216, 148, 'R'], [344, 148, 'H'], [206, 80, 'H', 1]], bonds: [[0, 1, 1, 7], [0, 2], [0, 3], [0, 4, 1, 1]] },
]
export const HydrideSteps = ({ step }: { step: number }) => <Scheme id="c2" frame={HYDRIDE[step]} />

const REAGENTS: { id: Reagent; label: string; color: number }[] = [{ id: 'nabh4', label: 'NaBH₄, then water', color: 1 }, { id: 'hcn', label: 'HCN with some CN⁻', color: 3 }, { id: 'one', label: '1 CH₃OH', color: 5 }, { id: 'two', label: '2 CH₃OH, acid, − water', color: 2 }, { id: 'primary', label: 'CH₃NH₂', color: 6 }, { id: 'secondary', label: '(CH₃)₂NH', color: 4 }, { id: 'oxidant', label: 'Oxidant', color: 7 }]
export function ReactionMachine() {
  const [s, setS] = useState<Start>('aldehyde')
  const [r, setR] = useState<Reagent>('nabh4')
  const p = PRODUCTS[s][r]
  return (
    <div className="space-y-3">
      <Chips label="Start with" value={s} onChange={(v) => setS(v as Start)} options={[{ id: 'aldehyde', label: 'Acetaldehyde', color: 7 }, { id: 'ketone', label: 'Acetone', color: 5 }]} />
      <Chips label="Add" value={r} onChange={(v) => setR(v as Reagent)} options={REAGENTS} />
      <div className="rounded-3xl bg-surface-2 p-4 text-center" aria-live="polite"><p className="text-base font-semibold text-muted">{s === 'aldehyde' ? 'CH₃–CHO' : 'CH₃–CO–CH₃'}</p><p aria-hidden className="text-2xl text-tint-4">↓</p><p key={p.formula} className="learn-in text-xl font-bold text-ink">{p.formula}</p><p className="mt-1 text-sm text-ink"><strong>{p.kind}</strong> ({p.name})</p><p className="mt-1 text-sm text-muted">{p.note}</p></div>
    </div>
  )
}

// ---------- Lesson 3 ----------

const ACETAL: Frame[] = [
  { say: 'acid puts H⁺ on O, and the alcohol attacks', atoms: [[260, 104, 'C'], [260, 40, 'OH⁺', 7], [196, 148, 'R'], [324, 148, 'H'], [100, 90, 'CH₃OH', 1]], bonds: [[0, 1, 2, 7], [0, 2], [0, 3]], arrows: ['M134 84 Q184 58 240 94', 'M272 80 Q304 66 286 44'] },
  { say: 'hemiacetal: one OH and one OR', atoms: [[260, 104, 'C'], [260, 40, 'OH', 7], [196, 148, 'R'], [324, 148, 'H'], [172, 78, 'CH₃O', 1]], bonds: [[0, 1, 1, 7], [0, 2], [0, 3], [0, 4, 1, 1]] },
  { say: 'acid drives water out: the OR helps from behind', atoms: [[260, 104, 'C'], [390, 44, 'H₂O', 7], [196, 148, 'R'], [324, 148, 'H'], [172, 78, 'CH₃O⁺', 1]], bonds: [[0, 2], [0, 3], [0, 4, 2, 1]], notes: [[390, 72, 'leaves']] },
  { say: 'a second alcohol attacks: the acetal, two OR', atoms: [[260, 104, 'C'], [260, 40, 'OCH₃', 2], [196, 148, 'R'], [324, 148, 'H'], [172, 78, 'CH₃O', 1]], bonds: [[0, 1, 1, 2], [0, 2], [0, 3], [0, 4, 1, 1]] },
]
export const AcetalSteps = ({ step }: { step: number }) => <Scheme id="c3" frame={ACETAL[step]} />

const AMINE: Frame[] = [
  { say: 'the nitrogen attacks', atoms: [[300, 104, 'C'], [300, 40, 'O', 7], [364, 148, 'CH₃'], [236, 148, 'R'], [110, 92, 'R′–NH₂', 1]], bonds: [[0, 1, 2, 7], [0, 2], [0, 3]], arrows: ['M148 84 Q212 56 280 94', 'M312 80 Q344 66 320 42'] },
  { say: 'OH and N on one carbon: water wants to leave', atoms: [[300, 104, 'C'], [300, 40, 'OH', 7], [364, 148, 'CH₃'], [236, 148, 'R'], [196, 78, 'R′–NH', 1]], bonds: [[0, 1, 1, 7], [0, 2], [0, 3], [0, 4, 1, 1]] },
  { say: 'primary amine: an imine, C=N', atoms: [[300, 104, 'C'], [364, 148, 'CH₃'], [236, 148, 'R'], [300, 40, 'N–R′', 1], [440, 60, '+ H₂O', 7]], bonds: [[0, 1], [0, 2], [0, 3, 2, 1]] },
  { say: 'secondary amine: an enamine, C=C–N', atoms: [[300, 104, 'C'], [364, 148, 'CH₂'], [236, 148, 'R'], [300, 40, 'NR′₂', 1], [440, 60, '+ H₂O', 7]], bonds: [[0, 1, 2, 4], [0, 2], [0, 3, 1, 1]] },
]
export const AmineSteps = ({ step }: { step: number }) => <Scheme id="c4" frame={AMINE[step]} />

// ---------- Lesson 4 ----------

const ENOL: Frame[] = [
  { say: 'base takes an α-H, next to the C=O', atoms: [[220, 104, 'Cα', 5], [310, 104, 'C'], [310, 40, 'O', 7], [386, 140, 'R'], [220, 40, 'H', 1], [150, 140, 'R′'], [90, 48, 'B⁻', 1]], bonds: [[0, 1], [1, 2, 2, 7], [1, 3], [0, 4, 1, 1], [0, 5]], arrows: ['M106 40 Q156 10 206 32', 'M230 62 Q254 72 264 94', 'M322 80 Q350 66 328 42'] },
  { say: 'the enolate, one drawing: minus on the α-carbon', atoms: [[220, 104, 'Cα⁻', 5], [310, 104, 'C'], [310, 40, 'O', 7], [386, 140, 'R'], [220, 164, 'H', 1], [150, 140, 'R′']], bonds: [[0, 1], [1, 2, 2, 7], [1, 3], [0, 4], [0, 5]], arrows: ['M224 84 Q242 66 262 94', 'M322 80 Q350 66 328 42'] },
  { say: 'the other drawing: minus on oxygen. Both are the enolate', atoms: [[220, 104, 'Cα', 5], [310, 104, 'C'], [310, 40, 'O⁻', 7], [386, 140, 'R'], [220, 56, 'H', 1], [150, 140, 'R′']], bonds: [[0, 1, 2, 5], [1, 2, 1, 7], [1, 3], [0, 4], [0, 5]] },
  { say: 'H⁺ on oxygen: the enol', atoms: [[220, 104, 'Cα', 5], [310, 104, 'C'], [310, 40, 'OH', 7], [386, 140, 'R'], [220, 56, 'H', 1], [150, 140, 'R′']], bonds: [[0, 1, 2, 5], [1, 2, 1, 7], [1, 3], [0, 4], [0, 5]] },
]
export const EnolSteps = ({ step }: { step: number }) => <Scheme id="c5" frame={ENOL[step]} />

export function EnolateChoice() {
  const [c, setC] = useState('kinetic')
  const k = c === 'kinetic'
  return (
    <div className="space-y-3">
      <Chips label="Conditions" value={c} onChange={setC} options={[{ id: 'kinetic', label: 'LDA, −78 °C, quick', color: 1 }, { id: 'thermo', label: 'Small or weaker base, warm, long', color: 7 }]} />
      <svg viewBox="0 0 520 246" className={SVG} role="img" aria-label={k ? 'The kinetic enolate forms over the lower barrier' : 'The thermodynamic enolate lies lower in energy'}>
        <path d="M260 112 C226 112 224 70 190 70 S150 152 118 152 H60" fill="none" className="stroke-tint-1" strokeWidth={k ? 8 : 3.5} strokeLinecap="round" /><path d="M260 112 C300 112 300 36 334 36 S372 192 408 192 H460" fill="none" className="stroke-tint-7" strokeWidth={k ? 3.5 : 8} strokeLinecap="round" />
        <text x="260" y="136" textAnchor="middle" className={small}>ketone + base</text><text x="190" y="58" textAnchor="middle" className={small}>low barrier</text><text x="334" y="24" textAnchor="middle" className={small}>high barrier</text>
        <circle cx={k ? 88 : 434} cy={k ? 140 : 180} r="12" className="fill-tint-4 learn-move" />
        <text x="92" y="176" textAnchor="middle" className={label}>kinetic</text><text x="430" y="216" textAnchor="middle" className={label}>thermodynamic</text><text x="92" y="193" textAnchor="middle" className={small}>fewer groups on C=C</text><text x="430" y="233" textAnchor="middle" className={small}>more groups on C=C</text>
      </svg>
      <p className={note}>{k ? 'A strong, bulky base grabs the H that is easiest to reach, on the side with fewer groups. It is so cold that nothing goes back. The faster product wins.' : 'The enolates form and go back again and again. In the end the more stable one wins: its C=C carries more groups.'}</p>
    </div>
  )
}

// ---------- Lesson 5 ----------

const ALDOL: Frame[] = [
  { say: 'the enolate carbon attacks a second aldehyde', atoms: [[84, 104, 'OHC'], [172, 104, 'CH₂⁻', 5], [320, 104, 'C'], [320, 40, 'O', 7], [400, 104, 'CH₃'], [320, 160, 'H']], bonds: [[0, 1], [2, 3, 2, 7], [2, 4], [2, 5]], arrows: ['M196 94 Q246 60 302 94', 'M332 80 Q362 66 340 42'] },
  { say: 'a new C–C bond (orange), and O takes an H⁺', atoms: [[84, 104, 'OHC'], [190, 104, 'CH₂', 5], [320, 104, 'CH'], [320, 40, 'OH', 7], [410, 104, 'CH₃']], bonds: [[0, 1], [1, 2, 1, 4], [2, 3, 1, 7], [2, 4]], notes: [[190, 136, 'α'], [320, 136, 'β'], [255, 90, 'new']] },
  { say: 'heat: water leaves, an α,β-unsaturated aldehyde', atoms: [[84, 104, 'OHC'], [190, 104, 'CH', 5], [320, 104, 'CH'], [410, 104, 'CH₃'], [320, 40, '+ H₂O', 7]], bonds: [[0, 1], [1, 2, 2, 4], [2, 3]], notes: [[190, 136, 'α'], [320, 136, 'β']] },
]
export const AldolSteps = ({ step }: { step: number }) => <Scheme id="c6" frame={ALDOL[step]} />

export function AldolMixer() {
  const [a, setA] = useState('acetaldehyde')
  const [b, setB] = useState('benzaldehyde')
  const n = aldolCount(a, b)
  const opts = PARTNERS.map((p, i) => ({ id: p.id, label: p.name, color: [5, 2, 6, 7][i] }))
  const same = a === b
  const [A, B] = [a, b].map((id) => PARTNERS.find((p) => p.id === id)!)
  return (
    <div className="space-y-3">
      <Chips label="First" value={a} onChange={setA} options={opts} /><Chips label="Second" value={b} onChange={setB} options={opts} />
      <div className="grid grid-cols-2 gap-2">{[A, B].map((p, i) => <div key={i} className={cn('rounded-2xl p-3 text-center', p.alpha ? 'bg-tint-5-soft' : 'bg-tint-7-soft')}><p className="font-bold text-ink">{p.formula}</p><p className="text-sm text-muted">{p.alpha ? `${p.alpha} α-H: can attack` : 'no α-H: can only be attacked'}</p></div>)}</div>
      <div className="flex justify-center gap-2">{Array.from({ length: 4 }, (_, i) => <span key={i} className={cn('size-9 rounded-full transition', i < n ? 'bg-tint-4' : 'bg-line')} />)}</div>
      <p className={note}>{n === 0 ? 'No α-H anywhere, so no aldol at all.' : same ? 'One compound with itself: one aldol product.' : n === 4 ? 'Both can attack and both can be attacked: four products, a mess.' : 'Only one can attack: two products. Add it slowly to a lot of the other one, and mostly the mixed product forms.'}</p>
    </div>
  )
}

const ROWS = [['A', 'C₆H₅–CO–CH(CH₃)–C₂H₅', '1', 'falls to 0'], ['B', 'C₆H₅–CO–C(CH₃)(C₂H₅)–C₃H₇', '0', 'unchanged'], ['C', 'C₆H₅–CO–CH₂–CH(CH₃)–C₂H₅', '2', 'unchanged']]
export function KetoneTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Three ketones after a day in NaOD and D₂O. Practice data made for this passage.</figcaption>
      <table className="w-full text-sm text-ink">
        <thead><tr className="border-b border-line text-left">{['', 'Structure', 'D atoms taken up', 'Optical rotation'].map((x, i) => <th key={i} className="px-1.5 py-1.5 font-semibold">{x}</th>)}</tr></thead>
        <tbody>{ROWS.map((r) => <tr key={r[0]} className="border-b border-line/60">{r.map((c, i) => <td key={i} className={cn('px-1.5 py-1.5', i === 0 && 'font-semibold')}>{c}</td>)}</tr>)}</tbody>
      </table>
    </figure>
  )
}
