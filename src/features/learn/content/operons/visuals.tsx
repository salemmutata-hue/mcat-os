import { useState } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { doublings, lac, MUTANTS, STRAINS, trp, type Mutant } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const q = 'text-sm font-semibold text-ink'
const YESNO = [{ id: 'no', label: 'No', color: 12 }, { id: 'yes', label: 'Yes', color: 5 }]
const Box = ({ x, w, t, c, broken }: { x: number; w: number; t: string; c: string; broken?: boolean }) => <g><rect x={x} y="156" width={w} height="30" rx="4" className={c} /><text x={x + w / 2} y="176" textAnchor="middle" className="fill-surface text-[12px] font-bold">{t}</text>{broken && <path d={`M${x + 6} 160 L${x + w - 6} 182 M${x + w - 6} 160 L${x + 6} 182`} strokeWidth="5" className="stroke-tint-7" />}</g>
const Blob = ({ x, y, t, c, rx = 32 }: { x: number; y: number; t: string; c: string; rx?: number }) => <g className="learn-move" style={{ transform: `translate(${x}px, ${y}px)` }}><ellipse rx={rx} ry="21" className={c} /><text y="5" textAnchor="middle" className="fill-surface text-[12px] font-bold">{t}</text></g>
const Rna = ({ n, x = 300 }: { n: number; x?: number }) => <g key={n} className="learn-in">{Array.from({ length: n }, (_, i) => <path key={i} d={`M${x} ${134 - i * 13} q24 -9 48 0 t48 0 t48 0 t48 0`} fill="none" strokeWidth="5" strokeLinecap="round" className="stroke-tint-4" />)}</g>

export function LacBoard({ mutants = false }: { mutants?: boolean }) {
  const [glu, setGlu] = useState('no')
  const [lacs, setLacs] = useState('no')
  const [mut, setMut] = useState<Mutant>(mutants ? 'operator' : 'none')
  const s = lac(glu === 'yes', lacs === 'yes', mut)
  const n = s.level === 'high' ? 6 : s.level === 'low' ? 1 : 0
  const missing = mut === 'noRepressor'
  return (
    <div className="space-y-3">
      {mutants && <Chips label="Mutation" value={mut} onChange={(v) => setMut(v as Mutant)} options={MUTANTS.map((m) => ({ id: m.id, label: m.name, color: 2 }))} />}
      <div className="grid grid-cols-2 gap-3"><div className="space-y-1.5"><p className={q}>Glucose there?</p><Chips label="Glucose there?" value={glu} onChange={setGlu} options={YESNO} /></div><div className="space-y-1.5"><p className={q}>Lactose there?</p><Chips label="Lactose there?" value={lacs} onChange={setLacs} options={YESNO} /></div></div>
      <svg viewBox="0 0 520 240" className={SVG} role="img" aria-label={`lac mRNA: ${s.level}`}>
        <path d="M10 171 H510" strokeWidth="6" className="stroke-tint-12" />
        <Box x={20} w={58} t="CAP site" c="fill-tint-5" /><Box x={84} w={98} t="promoter" c="fill-tint-1" /><Box x={188} w={74} t="operator" c="fill-tint-7" broken={mut === 'operator'} /><Box x={274} w={78} t="lacZ" c="fill-tint-2" /><Box x={358} w={70} t="lacY" c="fill-tint-2" /><Box x={434} w={66} t="lacA" c="fill-tint-2" />
        <Blob x={s.cap ? 49 : 50} y={s.cap ? 132 : 44} t={mut === 'cap' ? 'broken' : 'CAP'} c="fill-tint-5" rx={29} />{s.cap && <g className="learn-in"><circle cx="49" cy="103" r="9" className="fill-tint-6" /><text x="49" y="86" textAnchor="middle" className={small}>cAMP</text></g>}
        <Blob x={133} y={134} t="polymerase" c="fill-tint-1" rx={46} />
        {!missing && <Blob x={225} y={s.repressor ? 134 : 44} t="repressor" c="fill-tint-7" rx={40} />}{!missing && !s.repressor && lacs === 'yes' && <g className="learn-in"><circle cx="225" cy="72" r="8" className="fill-tint-6" /><text x="240" y="79" className={small}>allolactose</text></g>}
        <Rna n={n} />
        <text x="260" y="222" textAnchor="middle" className={label}>lac mRNA: {s.level}</text>
      </svg>
      <p className={note}>{mutants ? MUTANTS.find((m) => m.id === mut)!.say : s.level === 'high' ? 'Brake off, gas on: full speed.' : s.level === 'low' ? 'The brake is off, but with glucose there is no cAMP, so CAP doesn’t help. Just a trickle.' : s.cap ? 'CAP is ready, but the repressor blocks the way. Without lactose the enzymes would be useless.' : 'Brake on, gas off. The cell eats glucose.'}</p>
    </div>
  )
}

export function DiauxieLab() {
  const [g, setG] = useState(4)
  return (
    <div className="space-y-3">
      <Chart title="Bacteria on glucose plus lactose (schematic)" x={[0, 9]} y={[0, 10]} xLabel="hours" yLabel="doublings" series={[{ id: 'n', label: 'E. coli', points: sample((t) => doublings(t, g), 0, 9), tint: 5 }]} vLines={g > 0 ? [{ at: g * 0.5, label: 'glucose gone', tint: 7 }] : []} />
      <Slider label="Glucose at the start (enough for … doublings)" value={g} min={0} max={6} step={1} onChange={setG} color={5} />
      <p className={note}>{g ? 'First glucose. Then a pause: the lac enzymes have to be built. Then on with lactose, a bit slower.' : 'Only lactose: no pause in the middle here, the enzymes are already there (the cells came from lactose).'}</p>
    </div>
  )
}

export function TrpLab() {
  const [t, setT] = useState('no')
  const s = trp(t === 'yes')
  return (
    <div className="space-y-3">
      <p className={q}>Is there plenty of tryptophan in the cell?</p><Chips label="Tryptophan" value={t} onChange={setT} options={YESNO} />
      <svg viewBox="0 0 520 240" className={SVG} role="img" aria-label={s.on ? 'trp operon on' : 'trp operon off'}>
        <path d="M10 171 H510" strokeWidth="6" className="stroke-tint-12" /><Box x={30} w={110} t="promoter" c="fill-tint-1" /><Box x={146} w={84} t="operator" c="fill-tint-7" />{['E', 'D', 'C', 'B', 'A'].map((g, i) => <Box key={g} x={244 + i * 52} w={47} t={`trp${g}`} c="fill-tint-3" />)}
        <Blob x={82} y={134} t="polymerase" c="fill-tint-1" rx={46} /><Blob x={188} y={s.repressor ? 134 : 44} t="repressor" c="fill-tint-7" rx={40} />{s.repressor && <g className="learn-in"><circle cx="188" cy="106" r="9" className="fill-tint-6" /><text x="203" y="102" className={small}>Trp, the corepressor</text></g>}
        <Rna n={s.on ? 4 : 0} x={272} /><text x="260" y="222" textAnchor="middle" className={label}>{s.on ? 'on: the cell makes Trp' : 'off: there is enough'}</text>
      </svg>
      <p className={note}>{s.on ? 'Alone, this repressor can’t hold on to DNA. So the operon is on by default.' : 'Trp binds the repressor and gives it the right shape. The product switches off its own factory.'}</p>
    </div>
  )
}

export function StrainTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. β-Galactosidase, in units. Practice data made for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line text-left">{['', 'No sugar', 'Lactose', 'Lactose + glucose', 'Plasmid, no sugar'].map((x) => <th key={x} className="px-1 py-1.5 align-bottom font-semibold">{x}</th>)}</tr></thead><tbody>{STRAINS.map((s) => <tr key={s.id} className="border-b border-line/60"><td className="px-1 py-1.5">{s.id}</td>{[...s.units, s.plasmid].map((u, i) => <td key={i} className="px-1 py-1.5">{u}</td>)}</tr>)}</tbody></table>
      <p className="mt-2 text-sm text-ink">Plasmid: a small ring with a healthy lacI gene and nothing else of the operon.</p>
    </figure>
  )
}
