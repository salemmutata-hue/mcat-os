import { useState } from 'react'
import { Chips, Slider } from '@/features/lab/Controls'
import { cn } from '@/lib/cn'
import { Scheme, type Frame } from '../Scheme'
import { ACIDS, esterYield, ionized, LOSERS } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'

// ---------- Lesson 1 ----------

const ACID: Frame[] = [
  { say: 'C=O and OH on one carbon: the carboxyl group', atoms: [[250, 104, 'C'], [250, 40, 'O', 7], [170, 140, 'R'], [330, 140, 'OH', 1]], bonds: [[0, 1, 2, 7], [0, 2], [0, 3, 1, 1]] },
  { say: 'two acids hold each other with two hydrogen bonds', atoms: [[120, 104, 'C'], [190, 60, 'O', 7], [190, 148, 'O–H', 1], [50, 104, 'R'], [400, 104, 'C'], [330, 148, 'O', 7], [330, 60, 'H–O', 1], [470, 104, 'R']], bonds: [[0, 1, 2, 7], [0, 2, 1, 1], [0, 3], [4, 5, 2, 7], [4, 6, 1, 1], [4, 7]], notes: [[260, 64, '· · · · ·'], [260, 152, '· · · · ·']] },
  { say: 'without H⁺: both oxygens share the charge equally', atoms: [[260, 104, 'C'], [200, 54, 'O½⁻', 7], [320, 54, 'O½⁻', 7], [260, 168, 'R']], bonds: [[1, 0, 1.5, 7], [0, 2, 1.5, 7], [0, 3]], notes: [[400, 110, 'each C–O bond is about 1½']] },
]
export const AcidSteps = ({ step }: { step: number }) => <Scheme id="k1" frame={ACID[step]} />

export function AcidLab() {
  const [id, setId] = useState('acetic')
  const [pH, setPH] = useState(3)
  const a = ACIDS.find((x) => x.id === id)!
  const f = ionized(pH, a.pKa)
  return (
    <div className="space-y-3">
      <Chips label="Acid" value={id} onChange={setId} options={ACIDS.map((x, i) => ({ id: x.id, label: x.name.replace(' acid', ''), color: [5, 4, 4, 7, 2, 2, 2][i] }))} />
      <div className="rounded-3xl bg-surface-2 p-4 text-center"><p className="text-lg font-bold text-ink">{a.formula}</p><p className="mt-1 text-sm font-semibold text-muted">pKa about {a.pKa}</p><div className="mt-3 flex h-9 overflow-hidden rounded-full text-sm font-bold text-white dark:text-bg"><span className="grid place-items-center bg-tint-1 transition-all" style={{ width: `${(1 - f) * 100}%` }}>{f < 0.85 ? 'COOH' : ''}</span><span className="grid flex-1 place-items-center bg-tint-7">{f > 0.15 ? 'COO⁻' : ''}</span></div></div>
      <Slider label="pH" value={pH} min={0} max={8} step={0.1} onChange={setPH} color={7} />
      <p className={note}>{a.note} At pH {pH.toFixed(1)}, about {f > 0.999 ? 'all' : f < 0.001 ? 'none' : `${Math.round(f * 100)}%`} of it has lost its H⁺.</p>
    </div>
  )
}

// ---------- Lesson 2 ----------

const FISCHER: Frame[] = [
  { say: 'H⁺ on the C=O, then the alcohol attacks', atoms: [[280, 104, 'C'], [280, 40, 'OH⁺', 7], [216, 148, 'R'], [344, 148, 'OH', 7], [110, 90, 'R′–OH', 1]], bonds: [[0, 1, 2, 7], [0, 2], [0, 3, 1, 7]], arrows: ['M144 84 Q204 56 260 94', 'M292 80 Q324 66 306 44'] },
  { say: 'three oxygens on one carbon: tetrahedral', atoms: [[280, 104, 'C'], [280, 40, 'OH', 7], [216, 148, 'R'], [344, 148, 'OH', 7], [186, 76, 'R′–O', 1]], bonds: [[0, 1, 1, 7], [0, 2], [0, 3, 1, 7], [0, 4, 1, 1]] },
  { say: 'an OH takes H⁺ and leaves as water', atoms: [[280, 104, 'C'], [280, 40, 'OH', 7], [216, 148, 'R'], [354, 148, 'OH₂⁺', 7], [186, 76, 'R′–O', 1]], bonds: [[0, 1, 1, 7], [0, 2], [0, 3, 1, 7], [0, 4, 1, 1]], arrows: ['M298 44 Q322 70 296 84', 'M322 122 Q366 104 370 130'] },
  { say: 'the ester. The bridging O came from the alcohol', atoms: [[260, 104, 'C'], [260, 40, 'O', 7], [196, 148, 'R'], [340, 148, 'O–R′', 1], [440, 60, '+ H₂O', 7]], bonds: [[0, 1, 2, 7], [0, 2], [0, 3, 1, 1]] },
]
export const FischerSteps = ({ step }: { step: number }) => <Scheme id="k2" frame={FISCHER[step]} />

export function EsterLab() {
  const [n, setN] = useState(1)
  const [dry, setDry] = useState('no')
  const y = dry === 'yes' ? 1 : esterYield(n)
  return (
    <div className="space-y-3">
      <div className="rounded-3xl bg-surface-2 p-4 text-sm font-semibold text-ink"><div className="mb-1 flex justify-between"><span>Acid turned into ester</span><span>{dry === 'yes' ? 'nearly 100%' : `${Math.round(y * 100)}%`}</span></div><div className="h-9 overflow-hidden rounded-full bg-tint-1-soft"><div className="h-full rounded-full bg-tint-3 transition-all" style={{ width: `${y * 100}%` }} /></div></div>
      <Slider label="Alcohol for 1 mol of acid" value={n} min={1} max={20} step={1} unit="mol" onChange={setN} color={1} />
      <Chips label="Water" value={dry} onChange={setDry} options={[{ id: 'no', label: 'Water stays', color: 5 }, { id: 'yes', label: 'Water is taken away', color: 7 }]} />
      <p className={note}>{dry === 'yes' ? 'Without water there is no way back, so the reaction runs on to the end.' : n === 1 ? 'Equal amounts give only two thirds.' : 'More alcohol pushes the balance toward the ester.'} Calculated for K = 4, a typical value for simple esters.</p>
    </div>
  )
}

const LACTONE: Frame[] = [
  { say: 'an acid and an OH in one chain', atoms: [[120, 70, 'HO', 1], [120, 140, ''], [200, 170, ''], [290, 140, ''], [290, 70, 'C'], [380, 100, 'OH', 7], [290, 22, 'O', 7]], bonds: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 5, 1, 7], [4, 6, 2, 7]], arrows: ['M138 60 Q206 30 270 62'] },
  { say: 'a cyclic ester: a lactone (five-membered: γ)', atoms: [[200, 60, 'O', 1], [150, 112, ''], [186, 166, ''], [262, 166, ''], [296, 104, 'C'], [370, 80, 'O', 7]], bonds: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0, 1, 1], [4, 5, 2, 7]], notes: [[296, 178, 'α'], [170, 184, 'β'], [130, 108, 'γ']] },
  { say: 'with N in place of O: a lactam', atoms: [[200, 60, 'NH', 2], [150, 112, ''], [186, 166, ''], [262, 166, ''], [296, 104, 'C'], [370, 80, 'O', 7]], bonds: [[0, 1], [1, 2], [2, 3], [3, 4], [4, 0, 1, 2], [4, 5, 2, 7]], notes: [[296, 178, 'α'], [170, 184, 'β'], [130, 108, 'γ']] },
]
export const LactoneSteps = ({ step }: { step: number }) => <Scheme id="k3" frame={LACTONE[step]} />

// ---------- Lesson 3 ----------

const DECARB: Frame[] = [
  { say: 'the H reaches over to the other C=O: a ring of six', atoms: [[150, 60, 'C'], [80, 40, 'R'], [220, 40, 'O', 7], [190, 140, 'CH₂', 5], [300, 150, 'C'], [390, 170, 'O', 7], [330, 70, 'H–O', 1]], bonds: [[0, 1], [0, 2, 2, 7], [0, 3], [3, 4], [4, 5, 2, 7], [4, 6, 1, 1]], notes: [[268, 56, '· · ·']] },
  { say: 'six electrons move at once', atoms: [[150, 60, 'C'], [80, 40, 'R'], [220, 40, 'O', 7], [190, 140, 'CH₂', 5], [300, 150, 'C'], [390, 170, 'O', 7], [330, 70, 'H–O', 1]], bonds: [[0, 1], [0, 2, 2, 7], [0, 3], [3, 4], [4, 5, 2, 7], [4, 6, 1, 1]], arrows: ['M190 40 Q250 4 312 52', 'M312 88 Q286 100 304 122', 'M244 160 Q120 212 152 106'] },
  { say: 'CO₂ flies away, an enol stays', atoms: [[150, 70, 'C'], [80, 50, 'R'], [220, 50, 'OH', 7], [180, 140, 'CH₂', 5], [390, 100, 'O=C=O', 7]], bonds: [[0, 1], [0, 2, 1, 7], [0, 3, 2, 5]] },
  { say: 'the enol turns into the ketone', atoms: [[150, 70, 'C'], [80, 50, 'R'], [220, 50, 'O', 7], [180, 140, 'CH₃', 5], [390, 100, 'O=C=O', 7]], bonds: [[0, 1], [0, 2, 2, 7], [0, 3]] },
]
export const DecarbSteps = ({ step }: { step: number }) => <Scheme id="k4" frame={DECARB[step]} />

export function LoserQuiz() {
  const [id, setId] = useState('acetoacetic')
  const [said, setSaid] = useState<boolean | null>(null)
  const a = LOSERS.find((x) => x.id === id)!
  return (
    <div className="space-y-3">
      <Chips label="Acid" value={id} onChange={(v) => { setId(v); setSaid(null) }} options={LOSERS.map((x, i) => ({ id: x.id, label: x.name, color: [4, 5, 1, 2][i] }))} />
      <div className="rounded-3xl bg-surface-2 p-4 text-center"><p className="text-lg font-bold text-ink">{a.formula}</p><p className="mt-1 text-sm text-muted">Heat it to about 150 °C. Does CO₂ come off?</p><div className="mt-3 flex justify-center gap-2">{[true, false].map((v) => <button key={String(v)} type="button" onClick={() => setSaid(v)} aria-pressed={said === v} className={cn('min-h-11 rounded-full px-5 font-semibold', said === v ? 'bg-tint-3 text-white dark:text-bg' : 'border border-line bg-surface text-ink')}>{v ? 'Yes, it does' : 'No, it stays'}</button>)}</div></div>
      {said !== null && <p className={note} aria-live="polite"><strong>{said === a.loses ? 'Right.' : 'Look again.'}</strong> {a.why} Product: {a.product}.</p>}
    </div>
  )
}

// ---------- Lesson 4 ----------

const ALPHA: Frame[] = [
  { say: 'a carboxylic acid with α-hydrogens', atoms: [[130, 104, 'R'], [220, 104, 'CH₂', 5], [320, 104, 'C'], [320, 40, 'O', 7], [400, 140, 'OH', 7]], bonds: [[0, 1], [1, 2], [2, 3, 2, 7], [2, 4, 1, 7]], notes: [[220, 136, 'α (position 2)']] },
  { say: 'Br₂ and a little PBr₃, then water', atoms: [[130, 104, 'R'], [220, 104, 'CH', 5], [320, 104, 'C'], [320, 40, 'O', 7], [400, 140, 'OH', 7], [220, 44, 'Br', 4]], bonds: [[0, 1], [1, 2], [2, 3, 2, 7], [2, 4, 1, 7], [1, 5, 1, 4]], notes: [[220, 136, 'α']] },
  { say: 'much NH₃ replaces Br: an amino acid', atoms: [[130, 104, 'R'], [220, 104, 'CH', 5], [320, 104, 'C'], [320, 40, 'O', 7], [400, 140, 'O⁻', 7], [220, 44, 'NH₃⁺', 1]], bonds: [[0, 1], [1, 2], [2, 3, 2, 7], [2, 4, 1, 7], [1, 5, 1, 1]], notes: [[220, 136, 'α']] },
]
export const AlphaSteps = ({ step }: { step: number }) => <Scheme id="k5" frame={ALPHA[step]} />

const ROWS = [['1', '1 mol, O-18 in the OH', 'stays', '67%', 'ester'], ['2', '10 mol, O-18 in the OH', 'stays', '97%', 'ester'], ['3', '1 mol, O-18 in the OH', 'removed', '99%', 'ester'], ['4', 'as in 1, but NaOH instead of acid', 'stays', '0%', 'alcohol']]
export function PearTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Making isoamyl acetate from 1 mol of acetic acid. Practice data made for this passage.</figcaption>
      <table className="w-full text-sm text-ink">
        <thead><tr className="border-b border-line text-left">{['', 'Alcohol', 'Water', 'Ester', 'O-18 is found in'].map((x, i) => <th key={i} className="px-1.5 py-1.5 font-semibold">{x}</th>)}</tr></thead>
        <tbody>{ROWS.map((r) => <tr key={r[0]} className="border-b border-line/60">{r.map((c, i) => <td key={i} className={cn('px-1.5 py-1.5', i === 0 && 'font-semibold')}>{c}</td>)}</tr>)}</tbody>
      </table>
    </figure>
  )
}
