import { useState } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { tint } from '@/features/lab/tints'
import { cn } from '@/lib/cn'
import { byCode, FAMILIES, peptideCharge, peptidePI, RESIDUES, type Family } from './models'

const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const signed = (q: number) => `${q > 0.05 ? '+' : ''}${Math.abs(q) < 0.05 ? '0' : q.toFixed(1)}`.replace('-', '−')

// ---------- Lesson 1 ----------

export function AminoAnatomy({ step }: { step: number }) {
  return (
    <svg viewBox="0 0 520 226" className={SVG} role="img" aria-label="An amino acid: amino group, carboxyl group, hydrogen and side chain around the alpha carbon">
      {([[130, 104, 'H₃N⁺', 'amino group', 1, 1], [390, 104, 'COO⁻', 'carboxyl group', 7, 1], [260, 34, 'H', '', 12, 0], [260, 176, 'R', 'side chain', 4, 2]] as const).map(([x, y, t, name, c, at]) => <g key={t} opacity={step >= at ? 1 : 0.2} className="learn-move"><line x1="260" y1="104" x2={x} y2={y} className="stroke-ink" strokeWidth="5" /><rect x={x - 38} y={y - 21} width="76" height="42" rx="20" className={tint(c).fill} /><text x={x} y={y + 6} textAnchor="middle" className="fill-surface text-[17px] font-bold">{t}</text><text x={x === 260 ? 312 : x} y={x === 260 ? 182 : 146} textAnchor={x === 260 ? 'start' : 'middle'} className={label}>{name}</text></g>)}
      <circle cx="260" cy="104" r="24" className="fill-tint-5" /><text x="260" y="111" textAnchor="middle" className="fill-surface text-[17px] font-bold">Cα</text>
      <text x="260" y="218" textAnchor="middle" className={small}>{['one central carbon', 'the backbone: the same in all twenty', 'R makes the difference'][step]}</text>
    </svg>
  )
}

export function AminoDeck() {
  const [f, setF] = useState<Family>('nonpolar')
  const [c, setC] = useState('G')
  const x = byCode(c)
  const F = FAMILIES[f]
  return (
    <div className="space-y-3">
      <Chips label="Family" value={f} onChange={(v) => { setF(v as Family); setC(RESIDUES.find((q) => q.family === v)!.code) }} options={(Object.keys(FAMILIES) as Family[]).map((k) => ({ id: k, label: FAMILIES[k].name, color: FAMILIES[k].tint }))} />
      <div className="grid grid-cols-4 gap-2 sm:grid-cols-7">
        {RESIDUES.filter((q) => q.family === f).map((q) => <button key={q.code} type="button" aria-pressed={q.code === c} onClick={() => setC(q.code)} className={cn('min-h-16 rounded-2xl p-2 text-center transition', q.code === c ? cn(tint(F.tint).bg, 'text-white dark:text-bg') : cn(tint(F.tint).soft, 'text-ink'))}><span className="block text-xl font-bold">{q.code}</span><span className="text-xs">{q.short}</span></button>)}
      </div>
      <div className={cn('rounded-3xl p-4 text-center', tint(F.tint).soft)}><p className="text-xl font-bold capitalize text-ink">{x.name}</p><p className="mt-1 font-semibold text-ink">{x.side}</p><p className="mt-1 text-sm text-muted">{F.likes}</p><p className="mt-2 text-sm text-ink">{x.tip}</p></div>
    </div>
  )
}

// ---------- Lesson 2 ----------

export function ZwitterSteps({ step }: { step: number }) {
  const s = [['1', 'H₃N⁺', 'COOH', '+1'], ['6', 'H₃N⁺', 'COO⁻', '0'], ['12', 'H₂N', 'COO⁻', '−1']][step]
  return (
    <svg viewBox="0 0 520 190" className={SVG} role="img" aria-label={`Glycine at pH ${s[0]}: net charge ${s[3]}`}>
      <line x1="150" x2="370" y1="88" y2="88" className="stroke-ink" strokeWidth="5" />
      <rect x="86" y="62" width="100" height="52" rx="24" className={s[1].includes('⁺') ? 'fill-tint-1' : 'fill-tint-12'} /><text x="136" y="96" textAnchor="middle" className="fill-surface text-[21px] font-bold">{s[1]}</text>
      <circle cx="260" cy="88" r="30" className="fill-tint-5" /><text x="260" y="95" textAnchor="middle" className="fill-surface text-[17px] font-bold">CH₂</text>
      <rect x="334" y="62" width="100" height="52" rx="24" className={s[2].includes('⁻') ? 'fill-tint-7' : 'fill-tint-12'} /><text x="384" y="96" textAnchor="middle" className="fill-surface text-[21px] font-bold">{s[2]}</text>
      <text x="30" y="34" className={label}>pH {s[0]}</text><text x="490" y="34" textAnchor="end" className="fill-tint-4 text-[19px] font-bold">net {s[3]}</text>
      <text x="260" y="166" textAnchor="middle" className={label}>{['plenty of H⁺: both ends hold theirs', 'the zwitterion: one plus, one minus', 'hardly any H⁺: both ends have let go'][step]}</text>
    </svg>
  )
}

// ---------- Lesson 3 ----------

export function PeptideLab() {
  const [s, setS] = useState('KADE')
  const [pH, setPH] = useState(7)
  const q = peptideCharge(s, pH)
  const pI = peptidePI(s)
  return (
    <div className="space-y-3">
      <div className="flex min-h-12 flex-wrap items-center justify-center gap-1 rounded-3xl bg-surface-2 p-3"><span className="text-sm text-muted">H₃N⁺</span>{[...s].map((a, i) => <span key={i} className={cn('grid size-9 place-items-center rounded-full font-bold text-white dark:text-bg', tint(FAMILIES[byCode(a).family].tint).bg)}>{a}</span>)}<span className="text-sm text-muted">COO⁻</span></div>
      <div className="flex flex-wrap gap-1.5">{[...'KRHDEYCGA'].map((a) => <button key={a} type="button" disabled={s.length >= 10} aria-label={`Add ${byCode(a).name}`} onClick={() => setS(s + a)} className={cn('size-10 rounded-full font-bold disabled:opacity-40', tint(FAMILIES[byCode(a).family].tint).soft, 'text-ink')}>{a}</button>)}<button type="button" disabled={s.length < 2} onClick={() => setS(s.slice(0, -1))} className="min-h-10 rounded-full border border-line bg-surface px-3 text-sm font-semibold text-ink disabled:opacity-40">Undo</button></div>
      <Chart title="Net charge of the peptide against pH" x={[0, 14]} y={[-6, 6]} xLabel="pH" yLabel="Net charge" series={[{ id: 'q', label: 'Net charge', points: sample((x) => peptideCharge(s, x), 0, 14, 140), tint: 5 }]} vLines={[{ at: pI, label: `pI ${pI.toFixed(1)}`, tint: 3 }]} markers={[{ x: pH, y: q, tint: 4, label: signed(q) }]} onDrag={(v) => setPH(Math.round(Math.min(14, Math.max(0, v)) * 10) / 10)} />
      <Slider label="pH" value={pH} min={0} max={14} step={0.1} onChange={setPH} color={4} />
      <p className={note}>{Math.abs(pH - pI) < 0.15 ? 'At its pI the peptide has no net charge and stays put in an electric field.' : pH < pI ? 'Below its pI: net positive, so it moves to the cathode (the − pole).' : 'Above its pI: net negative, so it moves to the anode (the + pole).'}</p>
    </div>
  )
}

/** OH⁻ added per glycine against pH. */
const added = (pH: number) => 2 - 1 / (1 + 10 ** (pH - 2.2)) - 1 / (1 + 10 ** (pH - 9.6))
export function TitrationCurve() {
  return <Chart title="Titration curve of glycine" x={[0, 2]} y={[0, 14]} xLabel="OH⁻ added per glycine" yLabel="pH" series={[{ id: 'g', label: 'Glycine', points: Array.from({ length: 121 }, (_, i) => 0.6 + i / 10).map((p): [number, number] => [added(p), p]), tint: 5 }]} markers={[{ x: 0.5, y: 2.2, tint: 7, label: 'pKa 2.2' }, { x: 1, y: 5.9, tint: 3, label: 'pI 5.9' }, { x: 1.5, y: 9.6, tint: 1, label: 'pKa 9.6' }]} />
}

// ---------- Lesson 4 ----------

export function PeptideBondSteps({ step }: { step: number }) {
  const gap = step === 0 ? 34 : 0
  const box = (x: number, t: string, c: number, w = 66) => <g className="learn-move" key={`${x}${t}`}><rect x={x - w / 2} y="70" width={w} height="44" rx="18" className={tint(c).fill} /><text x={x} y="98" textAnchor="middle" className="fill-surface text-[16px] font-bold">{t}</text></g>
  return (
    <svg viewBox="0 0 520 206" className={SVG} role="img" aria-label={['Two amino acids', 'They join and water leaves', 'The peptide unit is flat'][step]}>
      <line x1={70 - gap} x2={226 - gap} y1="92" y2="92" className="stroke-ink" strokeWidth="5" /><line x1={step ? 226 : 336} x2={450 + gap} y1="92" y2="92" className="stroke-ink" strokeWidth="5" />
      {step === 2 && <rect x="112" y="46" width="272" height="92" rx="20" className="fill-tint-4 learn-in" opacity="0.25" />}
      {step > 0 && <line x1="246" x2="278" y1="92" y2="92" className="stroke-tint-4 learn-in" strokeWidth="9" />}
      {box(70 - gap, 'H₃N⁺', 1, 60)}{box(142 - gap, 'CHR₁', 5)}{box(217 - gap, step ? 'C=O' : 'COO⁻', 7, 58)}
      {box(302 + gap, step ? 'N–H' : 'H₃N⁺', 1, 58)}{box(376 + gap, 'CHR₂', 5)}{box(450 + gap, 'COO⁻', 7, 60)}
      {step > 0 && <g className="learn-in"><circle cx="260" cy="38" r="21" className="fill-tint-1" opacity="0.35" /><text x="260" y="44" textAnchor="middle" className="fill-ink text-[14px] font-bold">H₂O</text></g>}
      <text x="260" y="162" textAnchor="middle" className={label}>{['carboxyl meets amino', 'orange: the peptide bond, an amide', 'shaded: six atoms in one flat plane'][step]}</text>
      <text x="260" y="184" textAnchor="middle" className={small}>{['', 'one water leaves for each bond', 'C–N is partly double, so it can’t turn'][step]}</text>
    </svg>
  )
}

export function DisulfideSteps({ step }: { step: number }) {
  return (
    <svg viewBox="0 0 520 196" className={SVG} role="img" aria-label={step ? 'A disulfide bridge between two chains' : 'Two cysteines with S H groups'}>
      <path d="M30 30 Q150 54 260 30 T490 30" fill="none" className="stroke-tint-5" strokeWidth="10" strokeLinecap="round" /><path d="M30 166 Q150 142 260 166 T490 166" fill="none" className="stroke-tint-2" strokeWidth="10" strokeLinecap="round" />
      <line x1="260" x2="260" y1="34" y2={step ? 80 : 58} className="stroke-ink" strokeWidth="4" /><line x1="260" x2="260" y1="162" y2={step ? 116 : 138} className="stroke-ink" strokeWidth="4" />
      {step === 1 && <line x1="260" x2="260" y1="86" y2="112" className="stroke-tint-4 learn-in" strokeWidth="8" />}
      {[step ? 78 : 62, step ? 118 : 134].map((y) => <g key={y} className="learn-move"><circle cx="260" cy={y} r="17" className="fill-tint-6" /><text x="260" y={y + 6} textAnchor="middle" className="fill-surface text-[15px] font-bold">S</text>{!step && <text x="290" y={y + 6} className="fill-tint-1 text-[16px] font-bold">H</text>}</g>)}
      <text x="330" y="94" className={label}>{step ? 'cystine: S–S' : '2 cysteines: S–H'}</text><text x="330" y="114" className={small}>{step ? '2 H⁺ and 2 electrons removed' : 'reduced'}</text>
    </svg>
  )
}

// ---------- Lesson 5 ----------

export function StructureSteps({ step }: { step: number }) {
  const seq = 'MKALGEVF'
  return (
    <svg viewBox="0 0 520 226" className={SVG} role="img" aria-label={['Primary structure: a sequence', 'An alpha helix', 'A beta sheet', 'Tertiary structure: the whole chain folded'][step]}>
      {step === 0 && <line x1="56" x2="462" y1="100" y2="100" className="stroke-tint-4" strokeWidth="6" />}
      {step === 0 && [...seq].map((a, i) => <g key={i} className="learn-in"><circle cx={56 + i * 58} cy="100" r="21" className={tint(FAMILIES[byCode(a).family].tint).fill} /><text x={56 + i * 58} y="107" textAnchor="middle" className="fill-surface text-[18px] font-bold">{a}</text></g>)}
      {step === 1 && <g className="learn-in">
        <polyline points={Array.from({ length: 91 }, (_, k) => `${60 + k * 4.4},${96 + 48 * Math.sin((k / 90) * 8 * Math.PI)}`).join(' ')} fill="none" className="stroke-tint-2" strokeWidth="13" strokeLinecap="round" strokeLinejoin="round" />
        {[0, 1, 2].map((i) => <line key={i} x1={134 + i * 99} x2={233 + i * 99} y1="52" y2="52" className="stroke-tint-4" strokeWidth="4" strokeDasharray="3 8" strokeLinecap="round" />)}
        <text x="260" y="30" textAnchor="middle" className={small}>C=O of one residue holds N–H four farther on</text>
      </g>}
      {step === 2 && <g className="learn-in">{[50, 96, 142].map((y, i) => <g key={y}><path d={i % 2 ? `M420 ${y - 11} H140 V${y - 22} L96 ${y} L140 ${y + 22} V${y + 11} H420 Z` : `M100 ${y - 11} H380 V${y - 22} L424 ${y} L380 ${y + 22} V${y + 11} H100 Z`} className="fill-tint-5" />{i < 2 && [160, 220, 280, 340].map((x) => <line key={x} x1={x} x2={x} y1={y + 13} y2={y + 34} className="stroke-tint-4" strokeWidth="4" strokeDasharray="3 7" strokeLinecap="round" />)}</g>)}</g>}
      {step === 3 && <g className="learn-in"><ellipse cx="260" cy="100" rx="150" ry="84" className="fill-tint-1" opacity="0.14" /><path d="M150 60 C200 20 250 90 300 50 S400 70 360 110 S250 90 220 130 S330 170 360 150" fill="none" className="stroke-tint-12" strokeWidth="8" strokeLinecap="round" />{([[236, 74, 6], [282, 92, 6], [246, 108, 6], [302, 112, 2], [150, 60, 1], [378, 84, 7], [360, 150, 1], [214, 142, 7], [330, 42, 5]] as const).map(([x, y, c]) => <circle key={`${x}${y}`} cx={x} cy={y} r="14" className={tint(c).fill} />)}<text x="436" y="96" className={small}>yellow:</text><text x="436" y="112" className={small}>nonpolar</text><text x="436" y="128" className={small}>inside</text></g>}
      <text x="260" y="212" textAnchor="middle" className={label}>{['1°: the order, held by peptide bonds', '2°: α helix, backbone hydrogen bonds', '2°: β sheet, here antiparallel', '3°: side chains fold the whole chain'][step]}</text>
    </svg>
  )
}

// ---------- Lesson 6 ----------

function Recipe({ step, steps, title }: { step: number; steps: [string, string, string][]; title: string }) {
  const [from, over, to] = steps[step]
  return (
    <svg viewBox="0 0 520 208" className={SVG} role="img" aria-label={`${title}, step ${step + 1}: ${from}, ${over}, gives ${to}`}>
      <g key={step} className="learn-in">
        <rect x="60" y="16" width="400" height="52" rx="18" className="fill-tint-5-soft" /><text x="260" y="49" textAnchor="middle" className="fill-ink text-[19px] font-bold">{from}</text>
        <path d="M260 78 V122 m-10 -11 l10 11 l10 -11" fill="none" className="stroke-tint-4" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /><text x="284" y="106" className={label}>{over}</text>
        <rect x="60" y="132" width="400" height="52" rx="18" className="fill-tint-4-soft" /><text x="260" y="165" textAnchor="middle" className="fill-ink text-[19px] font-bold">{to}</text>
      </g>
    </svg>
  )
}
export const StreckerSteps = ({ step }: { step: number }) => <Recipe step={step} title="Strecker synthesis" steps={[['CH₃–CH=O', '+ NH₃, − H₂O', 'CH₃–CH=NH'], ['CH₃–CH=NH', '+ HCN', 'CH₃–CH(NH₂)–C≡N'], ['CH₃–CH(NH₂)–C≡N', '+ H₃O⁺, heat', 'CH₃–CH(NH₃⁺)–COOH']]} />
export const GabrielSteps = ({ step }: { step: number }) => <Recipe step={step} title="Gabriel synthesis" steps={[['Phth=N⁻ + Br–CH(COOEt)₂', 'SN2, − Br⁻', 'Phth=N–CH(COOEt)₂'], ['Phth=N–CH(COOEt)₂', 'strong base, then R–Br', 'Phth=N–CR(COOEt)₂'], ['Phth=N–CR(COOEt)₂', 'H₃O⁺, heat', 'H₃N⁺–CR(COOH)₂'], ['H₃N⁺–CR(COOH)₂', 'heat, − CO₂', 'H₃N⁺–CHR–COOH']]} />

const ROWS = [['Nothing', '1', '+0.0'], ['DTT (reduces S–S)', '1', '+2.0'], ['Trypsin', '2', ''], ['Trypsin, then DTT', '3', '']]
export function ToxinTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Pieces found after each treatment. Practice data made for this passage.</figcaption>
      <table className="w-full text-sm text-ink">
        <thead><tr className="border-b border-line text-left">{['Treatment', 'Separate pieces', 'Change in mass (Da)'].map((x) => <th key={x} className="px-2 py-1.5 font-semibold">{x}</th>)}</tr></thead>
        <tbody>{ROWS.map((r) => <tr key={r[0]} className="border-b border-line/60">{r.map((c, i) => <td key={i} className={cn('px-2 py-1.5', i === 0 && 'font-semibold')}>{c || 'not measured'}</td>)}</tr>)}</tbody>
      </table>
    </figure>
  )
}
