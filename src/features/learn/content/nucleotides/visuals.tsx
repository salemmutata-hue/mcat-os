import { useState } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { tint } from '@/features/lab/tints'
import { cn } from '@/lib/cn'
import { absorbance, BASES, chargaff, gcPercent, HELPERS, hydrogenBonds, meltingPoint, nameOf, partner, reverseComplement, VIRUSES, type Base } from './models'

const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const fillOf = (b: string) => tint(BASES[b as Base].tint).fill

/** A five-membered sugar ring with its carbon numbers. The base sits on 1′, the phosphate on 5′. */
function Sugar({ x, y, deoxy, numbers }: { x: number; y: number; deoxy: boolean; numbers?: boolean }) {
  const p = [[0, -34], [38, -8], [24, 34], [-24, 34], [-38, -8]].map(([a, b]) => [x + a, y + b])
  return (
    <g>
      <polygon points={p.map((q) => q.join(',')).join(' ')} className="fill-tint-6" opacity="0.85" />
      <text x={x} y={y - 26} textAnchor="middle" className="fill-surface text-[13px] font-bold">O</text>
      {numbers && [[26, 1, '1′'], [16, 26, '2′'], [-16, 26, '3′'], [-26, 1, '4′']].map(([a, b, t]) => <text key={t as string} x={x + (a as number)} y={y + (b as number)} textAnchor="middle" className="fill-surface text-[11px] font-bold">{t}</text>)}
      <line x1={x + 24} x2={x + 24} y1={y + 34} y2={y + 48} className="stroke-ink" strokeWidth="3" /><text x={x + 26} y={y + 62} textAnchor="middle" className={cn('text-[14px] font-bold', deoxy ? 'fill-muted' : 'fill-tint-7')}>{deoxy ? 'H' : 'OH'}</text>
      <line x1={x - 24} x2={x - 24} y1={y + 34} y2={y + 48} className="stroke-ink" strokeWidth="3" /><text x={x - 26} y={y + 62} textAnchor="middle" className="fill-ink text-[14px] font-bold">OH</text>
    </g>
  )
}
function BaseShape({ x, y, b }: { x: number; y: number; b: Base }) {
  const hex = [0, 60, 120, 180, 240, 300].map((d) => [x + 25 * Math.cos((d * Math.PI) / 180), y + 25 * Math.sin((d * Math.PI) / 180)].join(',')).join(' ')
  return <g><polygon points={hex} className={fillOf(b)} />{BASES[b].kind === 'purine' && <polygon points={[[x - 12, y + 22], [x + 12.5, y + 21.6], [x + 18, y + 44], [x, y + 54], [x - 18, y + 44]].map((q) => q.join(',')).join(' ')} className={fillOf(b)} opacity="0.75" />}<text x={x} y={y + 7} textAnchor="middle" className="fill-surface text-[19px] font-bold">{b}</text></g>
}

// ---------- Lesson 1 ----------

export function NucleotideBuilder() {
  const [b, setB] = useState<Base>('A')
  const [deoxy, setDeoxy] = useState(false)
  const [n, setN] = useState(3)
  const sugar = b === 'T' ? true : b === 'U' ? false : deoxy
  const r = nameOf(b, sugar, n)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 224" className={SVG} role="img" aria-label={`${r.name}, a ${r.kind}`}>
        {Array.from({ length: n }, (_, i) => <g key={i} className="learn-in"><line x1={170 - i * 46} x2={204 - i * 46} y1="76" y2="76" className="stroke-ink" strokeWidth="4" /><circle cx={170 - i * 46} cy="76" r="18" className="fill-tint-2" /><text x={170 - i * 46} y="82" textAnchor="middle" className="fill-surface text-[15px] font-bold">P</text><text x={184 - i * 46} y="58" className="fill-tint-7 text-[15px] font-bold">−</text></g>)}
        <path d="M206 76 H232 V108 L246 116" fill="none" className="stroke-ink" strokeWidth="4" strokeLinejoin="round" /><text x="222" y="66" textAnchor="middle" className={small}>5′</text>
        <path d={`M322 114 H362 V${BASES[b].kind === 'purine' ? 92 : 58}`} fill="none" className="stroke-ink" strokeWidth="4" strokeLinejoin="round" />
        <Sugar x={284} y={122} deoxy={sugar} numbers /><BaseShape x={362} y={38} b={b} />
        <text x="404" y="40" className={small}>{BASES[b].name}</text><text x="404" y="58" className={small}>{BASES[b].kind}</text>
        <text x="500" y="196" textAnchor="end" className="fill-tint-4 text-[24px] font-bold">{r.short}</text><text x="500" y="214" textAnchor="end" className={small}>{r.kind}</text>
      </svg>
      <p role="status" className="rounded-2xl bg-surface-2 p-2 text-center font-bold text-ink">{r.name}</p>
      <Chips label="Base" value={b} onChange={(v) => setB(v as Base)} options={(Object.keys(BASES) as Base[]).map((k) => ({ id: k, label: BASES[k].name, color: BASES[k].tint }))} />
      <Chips label="Sugar" value={sugar ? 'd' : 'r'} onChange={(v) => setDeoxy(v === 'd')} options={[{ id: 'r', label: 'ribose', color: 6 }, { id: 'd', label: 'deoxyribose', color: 6 }].filter((o) => (b === 'T' ? o.id === 'd' : b === 'U' ? o.id === 'r' : true))} />
      <Slider label="Phosphates" value={n} min={0} max={3} step={1} onChange={setN} color={2} hint={n === 0 ? 'No phosphate: a nucleoside.' : 'With phosphate: a nucleotide.'} />
    </div>
  )
}

export function BackboneSteps({ step }: { step: number }) {
  const unit = (y: number, b: Base, last: boolean) => <g key={y} className="learn-in"><circle cx="150" cy={y} r="16" className="fill-tint-2" /><text x="150" y={y + 6} textAnchor="middle" className="fill-surface text-[14px] font-bold">P</text><text x="126" y={y - 8} textAnchor="middle" className="fill-tint-7 text-[16px] font-bold">−</text><line x1="150" x2="190" y1={y + 14} y2={y + 32} className="stroke-ink" strokeWidth="4" /><rect x="180" y={y + 20} width="58" height="34" rx="10" className="fill-tint-6" /><text x="209" y={y + 42} textAnchor="middle" className="fill-surface text-[13px] font-bold">sugar</text><line x1="238" x2="272" y1={y + 37} y2={y + 37} className="stroke-ink" strokeWidth="4" /><rect x="272" y={y + 21} width="44" height="32" rx="10" className={fillOf(b)} /><text x="294" y={y + 43} textAnchor="middle" className="fill-surface text-[16px] font-bold">{b}</text>{!last && <line x1="190" x2="156" y1={y + 54} y2={y + 66} className="stroke-tint-4" strokeWidth="5" />}</g>
  return (
    <svg viewBox="0 0 520 252" className={SVG} role="img" aria-label={['One nucleotide', 'A second one joins at the 3 prime end', 'Three nucleotides in a chain'][step]}>
      {(['A', 'C', 'G'] as Base[]).slice(0, step + 1).map((b, i) => unit(26 + i * 74, b, i === step))}
      <text x="62" y="32" textAnchor="middle" className={label}>5′ end</text><text x="62" y={76 + step * 74} textAnchor="middle" className={label}>3′ end</text><text x="62" y={93 + step * 74} textAnchor="middle" className={small}>free OH</text>
      <text x="420" y="104" textAnchor="middle" className={small}>{step === 0 ? 'one nucleotide' : 'orange: 3′ O to'}</text>{step > 0 && <><text x="420" y="122" textAnchor="middle" className={small}>the next phosphate</text><text x="420" y="150" textAnchor="middle" className="fill-tint-4 text-[14px] font-bold">phosphodiester</text></>}
    </svg>
  )
}

// ---------- Lesson 2 ----------

export function StrandBuilder() {
  const [s, setS] = useState('ATGC')
  const p = partner(s)
  const w = 480 / Math.max(6, s.length)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 190" className={SVG} role="img" aria-label={`5 prime ${s} 3 prime, paired with 3 prime ${p} 5 prime`}>
        <rect x="30" y="34" width={s.length * w - 10 + 10} height="12" rx="6" className="fill-tint-12" /><rect x="30" y="144" width={s.length * w} height="12" rx="6" className="fill-tint-12" />
        <text x="16" y="45" textAnchor="middle" className={label}>5′</text><text x="16" y="156" textAnchor="middle" className={label}>3′</text><text x={42 + s.length * w} y="45" textAnchor="middle" className={label}>3′</text><text x={42 + s.length * w} y="156" textAnchor="middle" className={label}>5′</text>
        {[...s].map((b, i) => {
          const x = 30 + i * w + w / 2 - 16
          const big = BASES[b as Base].kind === 'purine'
          const cut = big ? 102 : 84
          const dots = b === 'G' || b === 'C' ? 3 : 2
          return <g key={i} className="learn-in"><rect x={x} y="46" width="32" height={cut - 48} rx="6" className={fillOf(b)} /><text x={x + 16} y="68" textAnchor="middle" className="fill-surface text-[17px] font-bold">{b}</text><rect x={x} y={cut + 8} width="32" height={144 - cut - 8} rx="6" className={fillOf(p[i])} /><text x={x + 16} y="136" textAnchor="middle" className="fill-surface text-[17px] font-bold">{p[i]}</text>{Array.from({ length: dots }, (_, k) => <circle key={k} cx={x + 16 + (k - (dots - 1) / 2) * 9} cy={cut + 3} r="2.6" className="fill-ink" />)}</g>
        })}
        <text x="260" y="182" textAnchor="middle" className={small}>dots = hydrogen bonds. Purines are drawn longer: they have two rings.</text>
      </svg>
      <div className="flex flex-wrap gap-2">
        {(['A', 'T', 'G', 'C'] as Base[]).map((b) => <button key={b} type="button" disabled={s.length >= 12} aria-label={`Add ${BASES[b].name}`} onClick={() => setS(s + b)} className={cn('size-11 rounded-full text-lg font-bold text-white disabled:opacity-40 dark:text-bg', tint(BASES[b].tint).bg)}>{b}</button>)}
        <button type="button" disabled={s.length <= 1} onClick={() => setS(s.slice(0, -1))} className="min-h-11 rounded-full border border-line bg-surface px-4 text-sm font-semibold text-ink disabled:opacity-40">Undo</button>
      </div>
      <ul className="space-y-1 rounded-2xl bg-surface-2 p-3 text-sm text-ink"><li>Top strand: <strong>5′-{s}-3′</strong></li><li>Partner, written the proper way: <strong>5′-{reverseComplement(s)}-3′</strong></li><li>{hydrogenBonds(s)} hydrogen bonds, {gcPercent(s).toFixed(0)}% G and C</li></ul>
    </div>
  )
}

export function HelixView() {
  const n = 21
  const at = (i: number, ph: number) => 260 + 92 * Math.sin((i / 10) * 2 * Math.PI + ph)
  // Short pieces, so the strand that is nearer to you is drawn on top.
  const parts = (ph: number, cls: string, front: boolean) => Array.from({ length: n * 4 - 1 }, (_, k) => k).filter((k) => Math.cos((k / 40) * 2 * Math.PI + ph) < 0 === front).map((k) => <line key={`${cls}${k}`} x1={at(k / 4, ph)} y1={14 + k * 2.55} x2={at((k + 1) / 4, ph)} y2={14 + (k + 1) * 2.55} className={cls} strokeWidth="8" strokeLinecap="round" />)
  const seq = 'ATGCCGTAAGCTTGCATCGGA'
  return (
    <svg viewBox="0 0 520 244" className={SVG} role="img" aria-label="Double helix with a wide major groove, a narrow minor groove and about ten base pairs per turn">
      {parts(0, 'stroke-tint-12', false)}{parts(2.3, 'stroke-tint-2', false)}
      {Array.from({ length: n }, (_, i) => { const y = 14 + i * 10.2; const a = at(i, 0); const b = at(i, 2.3); return <g key={i}><line x1={a} x2={(a + b) / 2} y1={y} y2={y} className={['stroke-tint-5', 'stroke-tint-4', 'stroke-tint-1', 'stroke-tint-7']['AGCT'.indexOf(seq[i])]} strokeWidth="5" /><line x1={(a + b) / 2} x2={b} y1={y} y2={y} className={['stroke-tint-7', 'stroke-tint-1', 'stroke-tint-4', 'stroke-tint-5']['AGCT'.indexOf(seq[i])]} strokeWidth="5" /></g> })}
      {parts(0, 'stroke-tint-12', true)}{parts(2.3, 'stroke-tint-2', true)}
      <path d="M400 14 V116 M392 14 H408 M392 116 H408" className="stroke-ink" strokeWidth="3" fill="none" /><text x="414" y="60" className={small}>one turn,</text><text x="414" y="78" className={small}>about 10 pairs</text>
      <text x="20" y="51" className={label}>minor groove</text><path d="M120 46 H222" className="stroke-muted" strokeWidth="2" strokeDasharray="4 4" /><text x="20" y="102" className={label}>major groove</text><path d="M120 97 H222" className="stroke-muted" strokeWidth="2" strokeDasharray="4 4" /><text x="392" y="150" className={small}>outside:</text><text x="392" y="166" className={small}>sugar, phosphate</text><text x="392" y="196" className={small}>inside:</text><text x="392" y="212" className={small}>stacked bases</text>
    </svg>
  )
}

export function ChargaffSlider() {
  const [a, setA] = useState(30)
  const c = chargaff(a)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 180" className={SVG} role="img" aria-label={Object.entries(c).map(([k, v]) => `${k} ${v} percent`).join(', ')}>
        {Object.entries(c).map(([k, v], i) => <g key={k}><rect x={66 + i * 104} y={146 - v * 2.5} width="72" height={v * 2.5} rx="10" className={cn(fillOf(k), 'transition-all duration-300')} /><text x={102 + i * 104} y={136 - v * 2.5} textAnchor="middle" className={label}>{v}%</text><text x={102 + i * 104} y="168" textAnchor="middle" className="fill-ink text-[17px] font-bold">{k}</text></g>)}
      </svg>
      <Slider label="Adenine" value={a} min={15} max={35} step={1} unit="%" onChange={setA} color={5} />
      <p className={note}>A = T and G = C, always. A + G is always 50%: every purine faces a pyrimidine. This works only for <strong>double-stranded</strong> DNA.</p>
    </div>
  )
}

// ---------- Lesson 3 ----------

export function HairpinSteps({ step }: { step: number }) {
  const s = 'GGCAUUCGUGCC'
  // Straight line, then a stem of four pairs with a loop of four.
  const flat = [...s].map((_, i) => [48 + i * 38.5, 104])
  const fold = [[206, 190], [206, 156], [206, 122], [206, 88], [196, 50], [238, 26], [284, 26], [326, 50], [316, 88], [316, 122], [316, 156], [316, 190]]
  const p = step === 0 ? flat : fold
  return (
    <svg viewBox="0 0 520 240" className={SVG} role="img" aria-label={['A single strand of RNA', 'It folds back and pairs with itself', 'A stem and a loop'][step]}>
      <polyline points={p.map((q) => q.join(',')).join(' ')} fill="none" className="stroke-tint-12" strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" />
      {step > 0 && [0, 1, 2, 3].map((i) => <line key={i} x1="226" x2="296" y1={fold[i][1]} y2={fold[i][1]} className="stroke-ink learn-in" strokeWidth="4" strokeDasharray="3 8" strokeLinecap="round" />)}
      {[...s].map((b, i) => <g key={i} className="learn-move" style={{ transform: `translate(${p[i][0]}px, ${p[i][1]}px)` }}><circle r="15" className={fillOf(b)} /><text y="6" textAnchor="middle" className="fill-surface text-[15px] font-bold">{b}</text></g>)}
      <text x={p[0][0]} y={p[0][1] + 32} textAnchor="middle" className={small}>5′</text><text x={p[11][0]} y={p[11][1] + 32} textAnchor="middle" className={small}>3′</text>
      {step === 2 && <g className="learn-in"><text x="360" y="44" className={label}>loop: no partner</text><text x="360" y="142" className={label}>stem: paired</text></g>}
    </svg>
  )
}

export function AlkaliSteps({ step }: { step: number }) {
  return (
    <svg viewBox="0 0 520 214" className={SVG} role="img" aria-label={['In RNA the 2 prime OH sits next to the phosphate', 'Base takes the hydrogen and oxygen attacks', 'The chain breaks. DNA has no 2 prime OH.'][step]}>
      {[['RNA', 130, false], ['DNA', 390, true]].map(([t, x, d]) => {
        const X = x as number
        const cut = step === 2 && !d
        return (
          <g key={t as string}>
            <text x={X} y="26" textAnchor="middle" className={label}>{t}</text>
            <rect x={X - 50} y="42" width="100" height="40" rx="14" className="fill-tint-6" /><text x={X} y="68" textAnchor="middle" className="fill-surface text-[14px] font-bold">sugar</text>
            <line x1={X - 30} x2={X - 30} y1="82" y2="112" className="stroke-ink" strokeWidth="4" /><circle cx={X - 30} cy="128" r="18" className="fill-tint-2" /><text x={X - 30} y="134" textAnchor="middle" className="fill-surface text-[15px] font-bold">P</text>
            <line x1={X + 30} x2={X + 30} y1="82" y2="104" className="stroke-ink" strokeWidth="4" /><text x={X + 32} y="122" textAnchor="middle" className={cn('text-[16px] font-bold', d ? 'fill-muted' : 'fill-tint-7')}>{d ? 'H' : step === 2 ? 'O' : step ? 'O⁻' : 'OH'}</text>
            {cut && <path d={`M${X + 22} 118 L${X - 14} 126`} className="stroke-tint-4 learn-in" strokeWidth="5" strokeLinecap="round" />}
            {!d && step === 1 && <path d={`M${X + 16} 126 H${X - 8} m9 -7 l-9 7 l9 7`} fill="none" className="stroke-tint-4 learn-in" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />}
            <g className="learn-move" style={{ transform: cut ? 'translate(-22px, 16px)' : undefined }}><line x1={X - 30} x2={X - 30} y1={cut ? 156 : 146} y2="164" className="stroke-ink" strokeWidth="4" /><rect x={X - 66} y="164" width="72" height="28" rx="10" className="fill-tint-6" opacity="0.7" /><text x={X - 30} y="183" textAnchor="middle" className="fill-surface text-[12px] font-bold">next sugar</text></g>
            {cut && <text x={X + 40} y="164" textAnchor="middle" className="fill-tint-7 text-[15px] font-bold learn-in">broken</text>}
            {d && step === 2 && <text x={X + 46} y="164" textAnchor="middle" className="fill-tint-5 text-[15px] font-bold learn-in">still whole</text>}
          </g>
        )
      })}
      <text x="260" y="116" textAnchor="middle" className={small}>{step ? '+ OH⁻' : ''}</text>
    </svg>
  )
}

// ---------- Lesson 4 ----------

export function MeltingLab() {
  const [gc, setGc] = useState(50)
  const [na, setNa] = useState(0.1)
  const [len, setLen] = useState(500)
  const tm = meltingPoint(gc, na, len)
  return (
    <div className="space-y-3">
      <Chart title="Absorbance at 260 nm against temperature as DNA melts" x={[50, 110]} y={[0.95, 1.45]} xLabel="Temperature (°C)" yLabel="Relative absorbance, 260 nm" series={[{ id: 'a', label: 'Absorbance', points: sample((t) => absorbance(t, tm), 50, 110, 120), tint: 2 }]} markers={[{ x: tm, y: absorbance(tm, tm), tint: 4, label: `Tm ${tm.toFixed(0)} °C` }]} />
      <div className="grid gap-3 sm:grid-cols-3">
        <Slider label="G and C" value={gc} min={20} max={80} step={5} unit="%" onChange={setGc} color={4} />
        <Slider label="Salt (Na⁺)" value={na} min={0.05} max={0.5} step={0.05} unit="M" onChange={setNa} color={1} />
        <Slider label="Length" value={len} min={50} max={1000} step={50} unit="pairs" onChange={setLen} color={5} />
      </div>
      <p className={note}>At <strong>Tm</strong> half of the DNA is single-stranded. Salt helps, because Na⁺ hides the minus charges of the two backbones from each other. The Tm comes from a common estimate, and the shape of the curve is simplified.</p>
    </div>
  )
}

export function HelperTour() {
  const [id, setId] = useState('ATP')
  const x = HELPERS.find((v) => v.id === id)!
  return (
    <div className="space-y-3">
      <div className="rounded-3xl bg-surface-2 p-5 text-center"><p className="text-6xl" aria-hidden>{x.emoji}</p><p className="mt-2 text-xl font-bold text-ink">{x.name}</p><p className="font-semibold text-tint-4">{x.job}</p><p className="mt-2 text-sm text-ink">{x.text}</p></div>
      <Chips label="Molecule" value={id} onChange={setId} options={HELPERS.map((v) => ({ id: v.id, label: v.name, color: 2 }))} />
    </div>
  )
}

export function VirusTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Three purified genomes. Practice data made for this passage.</figcaption>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-ink">
          <thead><tr className="border-b border-line text-left">{['Genome', 'A', 'T or U', 'G', 'C', 'A₂₆₀ rise on heating', 'In 0.3 M NaOH'].map((x) => <th key={x} className="px-2 py-1.5 font-semibold">{x}</th>)}</tr></thead>
          <tbody>{VIRUSES.map((v) => <tr key={v.id} className="border-b border-line/60">{[v.id, `${v.c.A}%`, v.c.T ? `T ${v.c.T}%` : `U ${v.c.U}%`, `${v.c.G}%`, `${v.c.C}%`, `${v.rise}%`, v.alkali].map((c, i) => <td key={i} className={cn('px-2 py-1.5', i === 0 && 'whitespace-nowrap font-semibold')}>{c}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </figure>
  )
}
