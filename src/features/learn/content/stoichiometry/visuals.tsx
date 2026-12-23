import { useState } from 'react'
import { Chips, Slider } from '@/features/lab/Controls'
import { tint } from '@/features/lab/tints'
import { fmt } from '@/features/lab/types'
import { cn } from '@/lib/cn'
import { ammonia, atomsOf, AVOGADRO, isBalanced, isSimplest, molarMass, OXIDATION, percentMass, PREFIXES, REACTIONS, sideTotals, SUBSTANCES } from './models'

const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'

const EL_TINT: Record<string, number> = { H: 1, C: 12, N: 2, O: 7, S: 6, Cl: 8, Na: 4, Ca: 5, Fe: 4, Mn: 3, K: 2, Mg: 5, Cu: 4 }
const SUBS = '₀₁₂₃₄₅₆₇₈₉'
const sub = (f: string) => f.replace(/\d/g, (d) => SUBS[Number(d)])
const UPS = '⁰¹²³⁴⁵⁶⁷⁸⁹'
const up = (n: number) => (n < 0 ? '⁻' : '') + String(Math.abs(n)).split('').map((d) => UPS[Number(d)]).join('')
/** Scientific notation with real superscripts. */
const sci = (x: number) => { const p = Math.floor(Math.log10(x)); return `${(x / 10 ** p).toFixed(2)} × 10${up(p)}` }

// ---------- Lesson 1: units and density ----------

export function PrefixLadder() {
  const [from, setFrom] = useState('m')
  const [to, setTo] = useState('u')
  const a = PREFIXES.find((p) => p.id === from)!
  const b = PREFIXES.find((p) => p.id === to)!
  const jump = a.power - b.power
  const unit = (id: string) => (id === 'base' ? 'g' : `${id === 'u' ? 'µ' : id}g`)
  const x = (p: number) => 40 + ((3 - p) / 15) * 440
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 170" className={SVG} role="img" aria-label={`1 ${unit(from)} is 10 to the ${jump} ${unit(to)}`}>
        <line x1="40" x2="480" y1="96" y2="96" className="stroke-tint-12" strokeWidth="5" strokeLinecap="round" />
        {PREFIXES.map((p, i) => {
          const on = p.id === from || p.id === to
          return <g key={p.id}><circle cx={x(p.power)} cy="96" r={on ? 14 : 8} className={cn('transition-all', p.id === from ? 'fill-tint-1' : p.id === to ? 'fill-tint-4' : 'fill-tint-12')} /><text x={x(p.power)} y={i % 2 ? 132 : 72} textAnchor="middle" className={on ? label : small}>{p.id === 'base' ? '1' : p.id === 'u' ? 'µ' : p.id}</text></g>
        })}
        <text x="260" y="34" textAnchor="middle" className="fill-ink text-[19px] font-bold">1 {unit(from)} = {jump === 0 ? '1' : `10${up(jump)}`} {unit(to)}</text>
        <text x="260" y="158" textAnchor="middle" className={small}>{Math.abs(jump)} step{Math.abs(jump) === 1 ? '' : 's'} of ten {jump > 0 ? 'to the right: the number gets bigger' : jump < 0 ? 'to the left: the number gets smaller' : ''}</text>
      </svg>
      <div className="space-y-2">
        <Chips label="From" value={from} onChange={setFrom} options={PREFIXES.map((p) => ({ id: p.id, label: unit(p.id), color: 1 }))} />
        <Chips label="To" value={to} onChange={setTo} options={PREFIXES.map((p) => ({ id: p.id, label: unit(p.id), color: 4 }))} />
      </div>
      <p className={note}><strong>{a.name}</strong>: {a.like}. <strong>{b.name}</strong>: {b.like}.</p>
    </div>
  )
}

export function DensityTank() {
  const [id, setId] = useState('ice')
  const [v, setV] = useState(50)
  const s = SUBSTANCES.find((x) => x.id === id)!
  const floats = s.density < 1
  const size = 30 + Math.cbrt(v) * 10
  // A floating block sits so that its density equals the fraction under water.
  const top = floats ? 96 - size * (1 - s.density) : 208 - size
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 230" className={SVG} role="img" aria-label={`${v} milliliters of ${s.name} has a mass of ${fmt(v * s.density)} grams and ${floats ? 'floats' : 'sinks'}`}>
        <rect x="40" y="96" width="220" height="114" className="fill-tint-1" opacity="0.25" />
        <path d="M38 40 V198 a14 14 0 0 0 14 14 H248 a14 14 0 0 0 14 -14 V40" fill="none" className="stroke-ink" strokeWidth="4" strokeLinecap="round" />
        <rect x={150 - size / 2} y={top} width={size} height={size} rx="8" className={cn(tint(s.tint).fill, 'transition-all duration-500')} opacity="0.85" />
        <text x="292" y="66" className="fill-ink text-[20px] font-bold">{s.name}</text>
        <text x="292" y="96" className={label}>{s.density} g/mL × {v} mL</text>
        <text x="292" y="124" className={label}>= {fmt(v * s.density)} g</text>
        <text x="292" y="156" className={small}>{id === 'ethanol' || id === 'blood' ? 'compared with water, 1.00 g/mL' : 'water is 1.00 g/mL'}</text>
        <text x="292" y="180" className={floats ? 'fill-tint-5 text-[15px] font-bold' : 'fill-tint-7 text-[15px] font-bold'}>{floats ? 'less dense than water' : 'denser than water'}</text>
      </svg>
      <Chips label="Substance" value={id} onChange={setId} options={SUBSTANCES.map((x) => ({ id: x.id, label: x.name, color: x.tint }))} />
      <Slider label="Volume" value={v} min={10} max={100} step={5} unit="mL" onChange={setV} color={1} hint="Change the volume: the mass changes, the density doesn’t. Liquids are drawn as sealed blocks." />
    </div>
  )
}

// ---------- Lesson 2: the mole ----------

export function MoleBridge({ step }: { step: number }) {
  const on = (n: number) => (step >= n ? 1 : 0.25)
  return (
    <svg viewBox="0 0 520 220" className={SVG} role="img" aria-label="Grams divided by molar mass gives moles; moles times Avogadro's number gives particles">
      {([['grams', '⚖️', 90, 0, 'fill-tint-5'], ['moles', '🥚', 260, 1, 'fill-tint-4'], ['particles', '✨', 430, 2, 'fill-tint-2']] as const).map(([t, emoji, x, n, c]) => (
        <g key={t} opacity={on(n)} className="learn-move">
          <circle cx={x} cy="104" r="42" className={c} opacity="0.25" /><text x={x} y="116" textAnchor="middle" className="text-[34px]">{emoji}</text>
          <text x={x} y="172" textAnchor="middle" className={label}>{t}</text>
        </g>
      ))}
      <g opacity={on(1)} className="learn-move"><path d="M138 104 H210 m-10 -8 l10 8 l-10 8" fill="none" className="stroke-ink" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /><text x="174" y="54" textAnchor="middle" className={small}>÷ molar mass</text></g>
      <g opacity={on(2)} className="learn-move"><path d="M308 104 H380 m-10 -8 l10 8 l-10 8" fill="none" className="stroke-ink" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /><text x="346" y="54" textAnchor="middle" className={small}>× 6.022 × 10²³</text></g>
      <text x="260" y="206" textAnchor="middle" className={label}>{['36 g of water', '36 g ÷ 18 g/mol = 2 mol', '2 mol = 1.2 × 10²⁴ molecules'][step]}</text>
    </svg>
  )
}

const FORMULAS = [{ f: 'H2O', name: 'water' }, { f: 'NaCl', name: 'table salt' }, { f: 'C6H12O6', name: 'glucose' }, { f: 'CaCO3', name: 'chalk' }, { f: 'C9H8O4', name: 'aspirin' }]

export function MoleConverter() {
  const [f, setF] = useState('H2O')
  const [g, setG] = useState(36)
  const M = molarMass(f)
  const n = g / M
  return (
    <div className="space-y-3">
      <Chips label="Compound" value={f} onChange={setF} options={FORMULAS.map((x) => ({ id: x.f, label: `${sub(x.f)} ${x.name}`, color: 5 }))} />
      <div className="rounded-3xl bg-surface-2 p-4">
        <p className="text-sm font-semibold text-ink">Molar mass: {M.toFixed(1)} g/mol</p>
        <ul className="mt-1 text-sm text-muted">{Object.entries(atomsOf(f)).map(([el, k]) => <li key={el}>{k} × {el} ({(molarMass(el)).toFixed(1)}) = {(molarMass(el) * k).toFixed(1)}</li>)}</ul>
      </div>
      <Slider label="Mass on the scale" value={g} min={1} max={200} step={1} unit="g" onChange={setG} color={5} />
      <div className="grid grid-cols-2 gap-2">
        <div className="rounded-2xl bg-tint-4-soft p-3 text-center"><p className="text-xs text-muted">moles</p><p className="text-xl font-bold text-tint-4 tabular-nums">{fmt(n)}</p></div>
        <div className="rounded-2xl bg-tint-2-soft p-3 text-center"><p className="text-xs text-muted">{f === 'NaCl' || f === 'CaCO3' ? 'formula units' : 'molecules'}</p><p className="text-xl font-bold text-tint-2 tabular-nums">{sci(n * AVOGADRO)}</p></div>
      </div>
    </div>
  )
}

// ---------- Lesson 3: composition ----------

export function PercentBars() {
  const [f, setF] = useState('C6H12O6')
  const parts = percentMass(f)
  const atoms = parts.reduce((s, p) => s + p.n, 0)
  const before = (i: number, value: (p: (typeof parts)[number]) => number) => parts.slice(0, i).reduce((s, p) => s + value(p), 0)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 206" className={SVG} role="img" aria-label={`${sub(f)}: ${parts.map((p) => `${p.el} ${p.percent.toFixed(1)} percent`).join(', ')}`}>
        <text x="30" y="28" className={label}>By number of atoms</text>
        <text x="30" y="118" className={label}>By mass</text>
        {parts.map((p, i) => {
          const a = 30 + (before(i, (x) => x.n) / atoms) * 460
          const b = 30 + (before(i, (x) => x.percent) / 100) * 460
          const w1 = (p.n / atoms) * 460
          const w2 = (p.percent / 100) * 460
          return (
            <g key={p.el}>
              <rect x={a} y="38" width={w1} height="42" className={cn(tint(EL_TINT[p.el]).fill, 'stroke-surface')} strokeWidth="2" />
              {w1 > 22 && <text x={a + w1 / 2} y="65" textAnchor="middle" className="fill-surface text-[15px] font-bold">{p.el}</text>}
              <rect x={b} y="128" width={w2} height="42" className={cn(tint(EL_TINT[p.el]).fill, 'stroke-surface')} strokeWidth="2" />
              {w2 > 60 && <text x={b + w2 / 2} y="155" textAnchor="middle" className="fill-surface text-[15px] font-bold">{p.el} {p.percent.toFixed(1)}%</text>}
            </g>
          )
        })}
        <text x="30" y="194" className={small}>{parts.map((p) => `${p.el} ${p.percent.toFixed(1)}%`).join('   ')}</text>
      </svg>
      <Chips label="Compound" value={f} onChange={setF} options={FORMULAS.map((x) => ({ id: x.f, label: sub(x.f), color: 5 }))} />
      <p className={note}>Hydrogen is easy to miss: many atoms, very little mass.</p>
    </div>
  )
}

export function EmpiricalSteps({ step }: { step: number }) {
  const rows = [['C', '40.0', '3.33', '1', '6'], ['H', '6.7', '6.65', '2', '12'], ['O', '53.3', '3.33', '1', '6']]
  const heads = ['grams in 100 g', '÷ atomic mass', '÷ smallest', '× 6']
  return (
    <svg viewBox="0 0 520 230" className={SVG} role="img" aria-label="From percentages to the empirical formula CH2O and the molecular formula C6H12O6">
      {heads.map((t, i) => i <= step && <text key={t} x={150 + i * 104} y="36" textAnchor="middle" className={cn(small, 'learn-in')}>{t}</text>)}
      {rows.map((r, k) => (
        <g key={r[0]}>
          <circle cx="50" cy={74 + k * 46} r="18" className={tint(EL_TINT[r[0]]).fill} /><text x="50" y={80 + k * 46} textAnchor="middle" className="fill-surface text-[16px] font-bold">{r[0]}</text>
          {r.slice(1).map((v, i) => i <= step && <text key={i} x={150 + i * 104} y={80 + k * 46} textAnchor="middle" className={cn('text-[19px] font-bold learn-in', i === step ? 'fill-tint-4' : 'fill-ink')}>{v}</text>)}
        </g>
      ))}
      <text x="260" y="216" textAnchor="middle" className={label}>{['pretend you have 100 g', 'change grams to moles', 'empirical formula: CH₂O (30 g/mol)', 'molar mass 180 ÷ 30 = 6, so C₆H₁₂O₆'][step]}</text>
    </svg>
  )
}

// ---------- Lesson 4: equations ----------

export function BalanceGame() {
  const [id, setId] = useState('water')
  const r = REACTIONS.find((x) => x.id === id)!
  const all = [...r.left, ...r.right]
  const [c, setC] = useState<number[]>([1, 1, 1])
  const choose = (next: string) => { setId(next); const n = REACTIONS.find((x) => x.id === next)!; setC([...n.left, ...n.right].map(() => 1)) }
  const L = sideTotals(r.left, c)
  const R = sideTotals(r.right, c.slice(r.left.length))
  const ok = isBalanced(r, c)
  const done = ok && isSimplest(c)
  return (
    <div className="space-y-3">
      <Chips label="Reaction" value={id} onChange={choose} options={REACTIONS.map((x) => ({ id: x.id, label: x.name, color: 4 }))} />
      <div className="flex flex-wrap items-center justify-center gap-2 rounded-3xl bg-surface-2 p-4">
        {all.map((f, i) => (
          <div key={`${id}${i}`} className="flex items-center gap-2">
            {i > 0 && <span className="text-xl font-bold text-muted">{i === r.left.length ? '→' : '+'}</span>}
            <div className="flex flex-col items-center gap-1">
              <button type="button" aria-label={`More ${sub(f)}`} disabled={c[i] >= 9} onClick={() => setC(c.map((v, k) => (k === i ? v + 1 : v)))} className="size-10 rounded-full bg-surface text-lg font-bold text-ink disabled:opacity-40">+</button>
              <span className="text-lg font-bold text-ink"><span className="text-tint-4">{c[i]}</span> {sub(f)}</span>
              <button type="button" aria-label={`Less ${sub(f)}`} disabled={c[i] <= 1} onClick={() => setC(c.map((v, k) => (k === i ? v - 1 : v)))} className="size-10 rounded-full bg-surface text-lg font-bold text-ink disabled:opacity-40">−</button>
            </div>
          </div>
        ))}
      </div>
      <div className="grid gap-2" style={{ gridTemplateColumns: `repeat(${Object.keys(L).length}, minmax(0, 1fr))` }}>
        {Object.keys(L).map((el) => <div key={el} className={cn('rounded-2xl p-2 text-center text-sm', L[el] === R[el] ? 'bg-tint-8-soft' : 'bg-tint-7-soft')}><strong className="text-ink">{el}</strong><p className="text-ink tabular-nums">{L[el]} {L[el] === R[el] ? '=' : '≠'} {R[el]}</p></div>)}
      </div>
      <p className={note} role="status">{done ? '🎉 Balanced, with the smallest whole numbers.' : ok ? 'Balanced, but you can divide every number by the same factor.' : 'Change only the big numbers in front. The small ones inside a formula are the substance itself.'}</p>
    </div>
  )
}

// ---------- Lesson 5: limiting reactant ----------

function Pair({ x, y, a, b, faded }: { x: number; y: number; a: string; b?: string; faded?: boolean }) {
  return <g opacity={faded ? 0.35 : 1}><circle cx={x} cy={y} r="8" className={a} /><circle cx={x + 12} cy={y} r="8" className={b ?? a} /></g>
}

export function LimitingLab() {
  const [n, setN] = useState(3)
  const [h2, setH] = useState(6)
  const r = ammonia(n, h2)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 220" className={SVG} role="img" aria-label={`${n} moles of nitrogen and ${h2} of hydrogen make ${fmt(r.made)} of ammonia; ${r.limiting ?? 'nothing'} limits`}>
        <text x="28" y="30" className={label}>N₂: {n} mol</text>
        {Array.from({ length: n }, (_, i) => <Pair key={i} x={36 + (i % 3) * 40} y={54 + Math.floor(i / 3) * 26} a="fill-tint-2" faded={i >= n - r.leftN2} />)}
        <text x="28" y="126" className={label}>H₂: {h2} mol</text>
        {Array.from({ length: h2 }, (_, i) => <Pair key={i} x={36 + (i % 6) * 34} y={148 + Math.floor(i / 6) * 26} a="fill-tint-1" faded={i >= h2 - r.leftH2} />)}
        <path d="M256 104 H304 m-11 -9 l11 9 l-11 9" fill="none" className="stroke-ink" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        <text x="330" y="30" className={label}>NH₃: {fmt(r.made)} mol</text>
        {Array.from({ length: Math.floor(r.made + 1e-9) }, (_, i) => { const x = 346 + (i % 4) * 44; const y = 60 + Math.floor(i / 4) * 40; return <g key={i} className="learn-in"><circle cx={x - 9} cy={y + 8} r="6" className="fill-tint-1" /><circle cx={x + 9} cy={y + 8} r="6" className="fill-tint-1" /><circle cx={x} cy={y - 11} r="6" className="fill-tint-1" /><circle cx={x} cy={y} r="10" className="fill-tint-2" /></g> })}
        <text x="330" y="186" className={small}>left over: {fmt(r.leftN2)} N₂, {fmt(r.leftH2)} H₂</text>
        <text x="330" y="206" className={small}>one drawing = one mole</text>
      </svg>
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider label="Nitrogen, N₂" value={n} min={1} max={6} step={1} unit="mol" onChange={setN} color={2} />
        <Slider label="Hydrogen, H₂" value={h2} min={1} max={12} step={1} unit="mol" onChange={setH} color={1} />
      </div>
      <p className={note}>N₂ ÷ 1 = {n}, H₂ ÷ 3 = {fmt(h2 / 3)}. {r.limiting ? `The smaller number wins: ${r.limiting} runs out first and sets how much forms.` : 'They match exactly, so nothing is left over.'}</p>
    </div>
  )
}

// ---------- Lesson 6: oxidation numbers ----------

const signed = (n: number) => (n > 0 ? `+${n}` : n < 0 ? `−${-n}` : '0')

export function OxidationExplorer() {
  const [id, setId] = useState('sulfate')
  const c = OXIDATION.find((x) => x.id === id)!
  const atoms = Object.entries(atomsOf(c.formula))
  return (
    <div className="space-y-3">
      <Chips label="Compound" value={id} onChange={setId} options={OXIDATION.map((x) => ({ id: x.id, label: x.show, color: 4 }))} />
      <div className="rounded-3xl bg-surface-2 p-4">
        <div className="flex flex-wrap items-end justify-center gap-4">
          {atoms.map(([el, n]) => (
            <div key={el} className="text-center">
              <p className="text-xl font-bold text-tint-4">{signed(c.numbers[el])}</p>
              <div className="mt-1 flex justify-center gap-1">{Array.from({ length: n }, (_, i) => <span key={i} className={cn('grid size-10 place-items-center rounded-full font-bold text-white dark:text-bg', tint(EL_TINT[el]).bg)}>{el}</span>)}</div>
            </div>
          ))}
        </div>
        <p className="mt-4 text-center text-sm font-semibold text-ink">{atoms.map(([el, n]) => `${n} × (${signed(c.numbers[el])})`).join(' + ')} = {signed(c.charge)}</p>
      </div>
      <p className={note}>{c.note}</p>
    </div>
  )
}

export function HalfSteps({ step }: { step: number }) {
  const lines: [string, string][][] = [
    [['MnO₄⁻ → Mn²⁺', 'gains electrons'], ['Fe²⁺ → Fe³⁺', 'loses electrons']],
    [['MnO₄⁻ → Mn²⁺ + 4 H₂O', 'O: add water'], ['Fe²⁺ → Fe³⁺', 'nothing to do']],
    [['MnO₄⁻ + 8 H⁺ → Mn²⁺ + 4 H₂O', 'H: add H⁺'], ['Fe²⁺ → Fe³⁺', 'nothing to do']],
    [['MnO₄⁻ + 8 H⁺ + 5 e⁻ → Mn²⁺ + 4 H₂O', 'charge: +7 to +2'], ['Fe²⁺ → Fe³⁺ + e⁻', 'charge: +2 to +3']],
    [['MnO₄⁻ + 8 H⁺ + 5 Fe²⁺ → Mn²⁺ + 4 H₂O + 5 Fe³⁺', 'iron × 5, add, cancel the electrons']],
  ]
  return (
    <svg viewBox="0 0 520 200" className={SVG} role="img" aria-label="Balancing permanganate and iron by half-reactions">
      <text x="260" y="28" textAnchor="middle" className="fill-tint-4 text-[15px] font-bold">{['1. Split', '2. Oxygen', '3. Hydrogen', '4. Charge', '5. Match the electrons and add'][step]}</text>
      {lines[step].map(([eq, why], i) => (
        <g key={`${step}${i}`} className="learn-in">
          <rect x="16" y={46 + i * 74} width="488" height="62" rx="14" className={i ? 'fill-tint-5-soft' : 'fill-tint-3-soft'} />
          <text x="260" y={72 + i * 74} textAnchor="middle" className="fill-ink text-[17px] font-bold">{eq}</text>
          <text x="260" y={94 + i * 74} textAnchor="middle" className={small}>{why}</text>
        </g>
      ))}
      {step === 4 && <text x="260" y="148" textAnchor="middle" className={cn(label, 'learn-in')}>check the charge: −1 + 8 + 10 = +17, and +2 + 15 = +17</text>}
    </svg>
  )
}

// ---------- Passage figure ----------

const ROWS = [['Salicylic acid', 'C₇H₆O₃', '138', '2.00 g'], ['Acetic anhydride', 'C₄H₆O₃', '102', '3.0 mL (1.08 g/mL)'], ['Aspirin, still damp', 'C₉H₈O₄', '180', '2.75 g'], ['Aspirin, dried', 'C₉H₈O₄', '180', '2.09 g']]

export function AspirinTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Amounts used and collected. Practice data made for this passage.</figcaption>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-ink">
          <thead><tr className="border-b border-line text-left">{['Substance', 'Formula', 'g/mol', 'Amount'].map((x) => <th key={x} className="px-2 py-1.5 font-semibold">{x}</th>)}</tr></thead>
          <tbody>{ROWS.map((r) => <tr key={r[0]} className="border-b border-line/60">{r.map((c, i) => <td key={i} className={cn('px-2 py-1.5', i === 0 && 'font-semibold')}>{c}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </figure>
  )
}
