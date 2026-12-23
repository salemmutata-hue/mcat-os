import { useState } from 'react'
import { Chips } from '@/features/lab/Controls'
import { cn } from '@/lib/cn'
import { byCode, FAMILIES } from '../aminoacids/models'
import { CUTTERS, digest, PUZZLE, swap, type Cutter, type Verdict } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const BG: Record<number, string> = { 1: 'bg-tint-1', 2: 'bg-tint-2', 3: 'bg-tint-3', 4: 'bg-tint-4', 5: 'bg-tint-5', 6: 'bg-tint-6', 7: 'bg-tint-7', 12: 'bg-tint-12' }
const bg = (code: string) => BG[FAMILIES[byCode(code).family].tint]

export function CornSteps({ step }: { step: number }) {
  const say = ['hold the H toward your eye', 'read CO, R, N around the carbon', 'clockwise: L. That is what proteins use'][step]
  const spots: [number, number, string, string][] = [[260, 44, 'CO', 'fill-tint-7'], [346, 158, 'R', 'fill-tint-5'], [174, 158, 'N', 'fill-tint-1']]
  return (
    <svg viewBox="0 0 520 240" className="mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2" role="img" aria-label={say}>
      <defs><marker id="corn" viewBox="0 0 10 10" refX="7" refY="5" markerWidth="4.5" markerHeight="4.5" orient="auto-start-reverse"><path d="M0 0 L10 5 L0 10 Z" className="fill-tint-4" /></marker></defs>
      {spots.map(([x, y]) => <line key={x} x1="260" y1="116" x2={x} y2={y} strokeWidth="5" className="stroke-ink" />)}
      {spots.map(([x, y, t, c]) => <g key={t}><circle cx={x} cy={y} r="25" className={c} /><text x={x} y={y + 6} textAnchor="middle" className="fill-surface text-[16px] font-bold">{t}</text></g>)}
      <circle cx="260" cy="116" r="22" className="fill-tint-12" /><text x="260" y="122" textAnchor="middle" className="fill-surface text-[16px] font-bold">H</text>
      {step > 0 && ['M294 46 Q358 74 356 124', 'M314 176 Q260 200 206 176', 'M164 124 Q162 74 226 46'].slice(0, step === 1 ? 2 : 3).map((d) => <path key={d} d={d} fill="none" strokeWidth="4" className="learn-in stroke-tint-4" markerEnd="url(#corn)" />)}
      {step === 2 && <text x="440" y="120" textAnchor="middle" className="learn-in fill-tint-4 text-[40px] font-bold">L</text>}
      <text x="260" y="228" textAnchor="middle" className="fill-ink text-[15px] font-semibold">{say}</text>
    </svg>
  )
}

const VERDICT: Record<Verdict, { t: string; c: string; why: string }> = {
  same: { t: 'No change', c: 'bg-tint-12', why: 'Pick another one.' },
  mild: { t: 'Often mild', c: 'bg-tint-5', why: 'Similar character: a conservative swap. In an active site it can still matter.' },
  charge: { t: 'Charge changes', c: 'bg-tint-7', why: 'Salt bridges can break, the pI shifts, and the protein runs differently in a native gel.' },
  greasy: { t: 'Water behavior flips', c: 'bg-tint-4', why: 'A greasy side chain on the surface makes proteins stick together. A polar one inside upsets the core.' },
  both: { t: 'Charge and water behavior change', c: 'bg-tint-7', why: 'Two changes at once. A charged spot turns greasy, so proteins may stick together, or a charge lands in the greasy core.' },
  special: { t: 'Special case', c: 'bg-tint-2', why: 'Pro breaks helices, Gly makes the chain floppy, and Cys can hold a disulfide bond. Swaps with these often disturb the fold.' },
}
const FROM = ['E', 'L', 'K', 'S']
const TO = ['V', 'D', 'I', 'R', 'P', 'T']
export function SwapLab() {
  const [a, setA] = useState('E')
  const [b, setB] = useState('V')
  const v = VERDICT[swap(a, b)]
  const opt = (c: string) => ({ id: c, label: byCode(c).short, color: FAMILIES[byCode(c).family].tint })
  return (
    <div className="space-y-3">
      <Chips label="Before" value={a} onChange={setA} options={FROM.map(opt)} />
      <Chips label="After" value={b} onChange={setB} options={TO.map(opt)} />
      <div className="flex items-center justify-center gap-3 rounded-3xl bg-surface-2 p-4 text-center font-bold text-white dark:text-bg">{[a, b].map((c, i) => <span key={i} className={cn('w-32 rounded-2xl px-2 py-3', bg(c))}>{byCode(c).name}<span className="block text-xs font-medium">{FAMILIES[byCode(c).family].name}</span></span>)}</div>
      <div className={cn('rounded-2xl p-3 text-center text-white dark:text-bg', v.c)} aria-live="polite"><p className="text-lg font-bold">{v.t}</p><p className="text-sm font-medium">{v.why}</p></div>
      <p className={note}>{a === 'E' && b === 'V' ? 'This is the sickle cell mutation, position 6 of the β chain of hemoglobin.' : 'A rule of thumb. What really counts is where in the protein it happens.'}</p>
    </div>
  )
}

export function DigestLab() {
  const [c, setC] = useState<Cutter>('trypsin')
  const parts = digest(PUZZLE, c)
  return (
    <div className="space-y-3">
      <Chips label="Scissors" value={c} onChange={(x) => setC(x as Cutter)} options={(Object.keys(CUTTERS) as Cutter[]).map((k, i) => ({ id: k, label: CUTTERS[k].name, color: [1, 3, 6][i] }))} />
      <div key={c} className="learn-in flex flex-wrap items-center gap-x-4 gap-y-3 rounded-3xl bg-surface-2 p-4">{parts.map((p, i) => <span key={i} className="flex gap-1">{[...p].map((x, k) => <span key={k} className={cn('grid size-8 place-items-center rounded-full text-sm font-bold text-white dark:text-bg', bg(x))}>{x}</span>)}</span>)}</div>
      <p className={note}>{CUTTERS[c].name} cuts {CUTTERS[c].rule}: {parts.length} pieces. The last piece doesn’t have to end with a cutting site.</p>
    </div>
  )
}

const ROWS = [['Trypsin', 'Gly-Phe-Lys, Cys-Ala-Tyr-Arg, Glu'], ['Chymotrypsin', 'Gly-Phe, Lys-Cys-Ala-Tyr, Arg-Glu'], ['Left in air', 'one product, mass 2M − 2'], ['Left in air, then DTT', 'mass M again']]
export function FrogTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. What becomes of peptide P (mass M). Practice data made for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line text-left"><th className="px-1.5 py-1.5 font-semibold">Treatment</th><th className="px-1.5 py-1.5 font-semibold">Result</th></tr></thead><tbody>{ROWS.map((r) => <tr key={r[0]} className="border-b border-line/60"><td className="px-1.5 py-1.5 font-semibold">{r[0]}</td><td className="px-1.5 py-1.5">{r[1]}</td></tr>)}</tbody></table>
    </figure>
  )
}
