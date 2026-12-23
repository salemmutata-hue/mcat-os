import { useState } from 'react'
import { Chips } from '@/features/lab/Controls'
import { cn } from '@/lib/cn'
import { Scheme, type Frame } from '../Scheme'
import { converts, FAMILY, stericRate, TAFT, type Kind } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const BG: Record<number, string> = { 2: 'bg-tint-2', 4: 'bg-tint-4', 6: 'bg-tint-6', 7: 'bg-tint-7', 12: 'bg-tint-12' }

// ---------- Lesson 1 ----------

const base: Frame['atoms'] = [[250, 110, 'C'], [250, 46, 'O', 7], [176, 150, 'R']]
const FAMILY_FRAMES: Frame[] = [
  { say: 'acid chloride: Cl on the C=O', atoms: [...base, [330, 150, 'Cl', 7]], bonds: [[0, 1, 2, 7], [0, 2], [0, 3, 1, 7]] },
  { say: 'anhydride: two acyl groups share one O', atoms: [[190, 110, 'C'], [190, 46, 'O', 7], [120, 150, 'R'], [260, 150, 'O', 4], [330, 110, 'C'], [330, 46, 'O', 7], [400, 150, 'R']], bonds: [[0, 1, 2, 7], [0, 2], [0, 3, 1, 4], [3, 4, 1, 4], [4, 5, 2, 7], [4, 6]] },
  { say: 'ester: an O with a carbon group', atoms: [...base, [330, 150, 'O–R′', 6]], bonds: [[0, 1, 2, 7], [0, 2], [0, 3, 1, 6]] },
  { say: 'amide: a nitrogen', atoms: [...base, [330, 150, 'NH₂', 2]], bonds: [[0, 1, 2, 7], [0, 2], [0, 3, 1, 2]] },
]
export const FamilySteps = ({ step }: { step: number }) => <Scheme id="d1" frame={FAMILY_FRAMES[step]} />

export function PropertyBars() {
  const [id, setId] = useState<Kind>('amide')
  const rows = FAMILY.filter((f) => f.bp !== null)
  const f = rows.find((x) => x.id === id)!
  const why: Record<string, string> = { chloride: 'It has no O–H or N–H, so its molecules only hold on by their dipoles. In water it reacts violently instead of dissolving.', anhydride: 'It is the heaviest one here, so it boils higher than ethyl acetate. It has no O–H or N–H either.', ester: 'It can accept hydrogen bonds from water, but can’t give any. That is why esters evaporate easily and reach your nose.', amide: 'It is the lightest and boils the highest: its N–H gives hydrogen bonds, and its O is very δ−. At room temperature it is a solid.' }
  return (
    <div className="space-y-3">
      <Chips label="Pick one" value={id} onChange={(v) => setId(v as Kind)} options={rows.map((x) => ({ id: x.id, label: x.example, color: x.tint }))} />
      <div className="space-y-3 rounded-3xl bg-surface-2 p-4 text-sm font-semibold text-ink">{rows.map((x) => <div key={x.id} className={cn('transition-opacity', x.id !== id && 'opacity-50')}><div className="mb-1 flex justify-between gap-2"><span>{x.example}, mass {x.mass}</span><span>{x.bp} °C</span></div><div className={cn('h-4 rounded-full', BG[x.tint])} style={{ width: `${(x.bp! / 230) * 100}%` }} /></div>)}</div>
      <p className={note}>{why[f.id]}</p>
    </div>
  )
}

// ---------- Lesson 2 ----------

const ACYL: Frame[] = [
  { say: 'the nucleophile attacks the δ+ carbon', atoms: [[280, 104, 'C'], [280, 40, 'O', 7], [216, 148, 'R'], [344, 148, 'X', 4], [110, 90, 'Nu⁻', 1]], bonds: [[0, 1, 2, 7], [0, 2], [0, 3, 1, 4]], arrows: ['M134 82 Q200 54 260 94', 'M292 82 Q324 66 298 42'] },
  { say: 'four partners: the tetrahedral intermediate', atoms: [[280, 104, 'C'], [280, 40, 'O⁻', 7], [230, 160, 'R'], [354, 140, 'X', 4], [196, 88, 'Nu', 1]], bonds: [[0, 1, 1, 7], [0, 2], [0, 3, 1, 4], [0, 4, 1, 1]], arrows: ['M298 40 Q318 62 290 80', 'M318 112 Q360 92 364 122'] },
  { say: 'the C=O returns and X⁻ is out', atoms: [[260, 104, 'C'], [260, 40, 'O', 7], [196, 148, 'R'], [324, 148, 'Nu', 1], [430, 104, 'X⁻', 4]], bonds: [[0, 1, 2, 7], [0, 2], [0, 3, 1, 1]] },
]
export const AcylSteps = ({ step }: { step: number }) => <Scheme id="d2" frame={ACYL[step]} />

const SOAP: Frame[] = [
  { say: 'HO⁻ attacks the ester', atoms: [[280, 104, 'C'], [280, 40, 'O', 7], [216, 148, 'R'], [354, 148, 'O–R′', 6], [110, 90, 'HO⁻', 1]], bonds: [[0, 1, 2, 7], [0, 2], [0, 3, 1, 6]], arrows: ['M134 82 Q200 54 260 94', 'M292 82 Q324 66 298 42'] },
  { say: 'the acid and an alkoxide, but only for a moment', atoms: [[200, 104, 'C'], [200, 40, 'O', 7], [136, 148, 'R'], [270, 148, 'O–H', 1], [420, 104, '⁻O–R′', 6]], bonds: [[0, 1, 2, 7], [0, 2], [0, 3, 1, 1]], arrows: ['M394 96 Q340 90 292 136'] },
  { say: 'a carboxylate and an alcohol: no way back', atoms: [[200, 104, 'C'], [200, 40, 'O', 7], [136, 148, 'R'], [270, 148, 'O⁻', 1], [420, 104, 'HO–R′', 6]], bonds: [[0, 1, 2, 7], [0, 2], [0, 3, 1, 1]] },
]
export const SoapSteps = ({ step }: { step: number }) => <Scheme id="d3" frame={SOAP[step]} />

// ---------- Lesson 3 ----------

export function Slide() {
  const [from, setFrom] = useState<Kind>('ester')
  const [to, setTo] = useState<Kind>('amide')
  const w = converts(from, to)
  const opts = FAMILY.map((f) => ({ id: f.id, label: f.name, color: f.tint }))
  const text = w === 'down' ? 'Downhill: it works with the right nucleophile. The group that leaves is a weaker base than the one that comes.' : w === 'same' ? (from === 'ester' ? 'Ester to ester is transesterification. Both sides are equally strong, so take a lot of the new alcohol.' : 'Same level: nothing to win.') : 'Uphill: this doesn’t happen by itself. Go to the acid and make the acid chloride with SOCl₂ first, or pay with ATP as cells do.'
  return (
    <div className="space-y-3">
      <Chips label="From" value={from} onChange={(v) => setFrom(v as Kind)} options={opts} />
      <Chips label="To" value={to} onChange={(v) => setTo(v as Kind)} options={opts} />
      <div className="space-y-1.5 rounded-3xl bg-surface-2 p-4">{FAMILY.map((f, i) => <div key={f.id} style={{ marginLeft: `${i * 7}%`, width: '68%' }} className={cn('flex min-h-10 items-center justify-between gap-2 rounded-2xl px-3 text-sm font-bold transition-all', f.id === from || f.id === to ? `${BG[f.tint]} text-white dark:text-bg` : 'bg-surface text-ink')}><span>{f.name}</span><span>{f.id === from ? 'start' : f.id === to ? 'goal' : ''}</span></div>)}</div>
      <p className={note} aria-live="polite"><strong>{w === 'down' ? 'Yes.' : w === 'same' ? 'Level.' : 'No.'}</strong> {text}</p>
    </div>
  )
}

const RES: Frame[] = [
  { say: 'N has a lone pair to give', atoms: [[250, 110, 'C'], [250, 46, 'O', 7], [176, 150, 'R'], [330, 150, 'N̈H₂', 2]], bonds: [[0, 1, 2, 7], [0, 2], [0, 3, 1, 2]], arrows: ['M334 130 Q324 104 296 122', 'M264 82 Q296 66 270 42'] },
  { say: 'the C–N bond is almost a double bond', atoms: [[250, 110, 'C'], [250, 46, 'O⁻', 7], [176, 150, 'R'], [330, 150, 'NH₂⁺', 2]], bonds: [[0, 1, 1, 7], [0, 2], [0, 3, 2, 2]] },
]
export const ResonanceSteps = ({ step }: { step: number }) => <Scheme id="d4" frame={RES[step]} />

export function StericLab() {
  const [id, setId] = useState('methyl')
  const t = TAFT.find((x) => x.id === id)!
  const r = stericRate(t.es)
  const n = id === 'methyl' ? 0 : id === 'ethyl' ? 1 : id === 'isopropyl' ? 2 : 3
  return (
    <div className="space-y-3">
      <Chips label="Group next to the C=O" value={id} onChange={setId} options={TAFT.map((x, i) => ({ id: x.id, label: x.name, color: [1, 6, 5, 7][i] }))} />
      <svg viewBox="0 0 520 220" className="mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2" role="img" aria-label={`${t.name} group with ${n} extra carbons around the carbonyl carbon`}>
        {[[230, 60], [230, 160], [160, 110]].slice(0, n).map(([x, y]) => <g key={y}><line x1="230" y1="110" x2={x} y2={y} className="stroke-ink" strokeWidth="5" /><circle cx={x} cy={y} r="34" className="learn-in fill-tint-7" /><text x={x} y={y + 6} textAnchor="middle" className="fill-surface text-[15px] font-bold">CH₃</text></g>)}
        <path d="M230 110 L330 110 L380 160 M326 110 L326 50 M334 110 L334 50" fill="none" className="stroke-ink" strokeWidth="5" />
        {[[230, 110, 'C', 'fill-tint-6'], [330, 110, 'C', 'fill-tint-5'], [330, 44, 'O', 'fill-tint-4'], [384, 164, 'OR′', 'fill-tint-4']].map(([x, y, s, c]) => <g key={`${x}-${y}`}><circle cx={x} cy={y} r="21" className={c as string} /><text x={x} y={(y as number) + 6} textAnchor="middle" className="fill-surface text-[15px] font-bold">{s}</text></g>)}
      </svg>
      <div className="rounded-3xl bg-surface-2 p-4 text-sm font-semibold text-ink"><div className="mb-1 flex justify-between"><span>Speed compared with methyl</span><span>{r === 1 ? '100%' : `about ${Math.round(r * 100)}%`}</span></div><div className="h-5 rounded-full bg-tint-1 transition-all" style={{ width: `${Math.max(2, r * 100)}%` }} /></div>
      <p className={note}>{n === 0 ? 'Free access to the carbon.' : n < 3 ? 'More carbons in the way, slower attack.' : 'Three CH₃ groups wall off the carbon.'} Speeds of ester hydrolysis in acid, from Taft’s steric constants.</p>
    </div>
  )
}

// ---------- Lesson 4 ----------

export function StrainLab() {
  const [ring, setRing] = useState('open')
  const four = ring === 'four'
  return (
    <div className="space-y-3">
      <Chips label="Amide" value={ring} onChange={setRing} options={[{ id: 'open', label: 'Normal amide', color: 2 }, { id: 'four', label: 'β-Lactam', color: 7 }]} />
      <div key={ring} className="learn-in">{four
        ? <Scheme id="d5" frame={{ say: 'angles near 90°, though the C=O carbon wants 120°', atoms: [[220, 60, 'CH₂'], [300, 60, 'CH₂'], [300, 140, 'C'], [220, 140, 'N', 2], [360, 176, 'O', 7]], bonds: [[0, 1], [1, 2], [2, 3, 1, 2], [3, 0], [2, 4, 2, 7]], notes: [[260, 106, '90°']] }} />
        : <Scheme id="d5" frame={{ say: 'angles near 120°: C, O and N lie flat and relaxed', atoms: [[180, 140, 'CH₃'], [250, 104, 'C'], [250, 40, 'O', 7], [320, 140, 'NH', 2], [390, 104, 'CH₃']], bonds: [[0, 1], [1, 2, 2, 7], [1, 3, 1, 2], [3, 4]], notes: [[216, 96, '120°']] }} />}</div>
      <p className={note}>{four ? 'The ring is under tension. In penicillin a second ring also bends the N out of the plane, so its lone pair can’t help the C=O well. An attack opens the ring and releases the tension.' : 'The lone pair of N flows into the C=O. Boiling water does nothing for hours: it takes strong acid or base and heat.'}</p>
    </div>
  )
}

const PEN: Frame[] = [
  { say: 'a serine of the enzyme attacks the β-lactam', atoms: [[90, 110, 'Ser–OH', 1], [260, 80, 'C'], [260, 160, 'CH', 5], [350, 160, 'CH', 5], [350, 80, 'N', 2], [210, 34, 'O', 7], [430, 60, 'R']], bonds: [[1, 2], [2, 3], [3, 4], [4, 1, 1, 2], [1, 5, 2, 7], [4, 6]], arrows: ['M126 96 Q180 64 240 80', 'M248 54 Q264 28 230 28'] },
  { say: 'the ring springs open: the enzyme is acylated', atoms: [[130, 80, 'Ser–O', 1], [240, 80, 'C'], [240, 160, 'CH', 5], [350, 160, 'CH', 5], [420, 90, 'NH', 2], [240, 26, 'O', 7], [480, 50, 'R']], bonds: [[0, 1, 1, 1], [1, 2], [2, 3], [3, 4], [1, 5, 2, 7], [4, 6]] },
  { say: 'the enzyme stays blocked, and the cell wall gets holes', atoms: [[130, 80, 'Ser–O', 1], [240, 80, 'C'], [240, 160, 'CH', 5], [350, 160, 'CH', 5], [420, 90, 'NH', 2], [240, 26, 'O', 7], [480, 50, 'R'], [60, 34, 'H₂O ?', 12]], bonds: [[0, 1, 1, 1], [1, 2], [2, 3], [3, 4], [1, 5, 2, 7], [4, 6]], notes: [[150, 116, 'an ester that hardly lets go']] },
]
export const PenicillinSteps = ({ step }: { step: number }) => <Scheme id="d6" frame={PEN[step]} />

const T1 = [['Open-chain amide', '1660', 'under 1%'], ['Simple β-lactam', '1745', '6%'], ['Penicillin', '1775', '65%']]
const T2 = [['Normal', '1.0', '2%'], ['Serine changed to alanine', '0.0', '0%'], ['Normal, then washed', '1.0', '2%']]
export function LactamTables() {
  const cell = 'px-1.5 py-1.5'
  const table = (cap: string, head: string[], rows: string[][]) => (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">{cap}</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line text-left">{head.map((x) => <th key={x} className={cn(cell, 'font-semibold')}>{x}</th>)}</tr></thead><tbody>{rows.map((r) => <tr key={r[0]} className="border-b border-line/60">{r.map((c, i) => <td key={i} className={cn(cell, i === 0 && 'font-semibold')}>{c}</td>)}</tr>)}</tbody></table>
    </figure>
  )
  return <div className="space-y-4">{table('Table 1. C=O stretch and hydrolysis at pH 10 in 24 hours. Practice data made for this passage.', ['Compound', 'C=O (cm⁻¹)', 'Hydrolyzed'], T1)}{table('Table 2. A cell wall enzyme mixed with penicillin. Practice data made for this passage.', ['Enzyme', 'Penicillin bound per enzyme', 'Activity left'], T2)}</div>
}
