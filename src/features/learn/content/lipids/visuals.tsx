import { useState } from 'react'
import { Chips, Slider } from '@/features/lab/Controls'
import { cn } from '@/lib/cn'
import { build, FATTY, saponify, type Backbone, type Head } from './models'

const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'

/** Zigzag of n bonds from (x, y). `kink` bends the rest of the chain after that bond, `bends` times, three bonds apart. */
function zigzag(x: number, y: number, n: number, kink?: number, dx = 15, bends = 1): string {
  const p = [[x, y]]
  let a = 0
  for (let i = 1; i <= n; i++) {
    if (kink && i >= kink && (i - kink) % 3 === 0 && (i - kink) / 3 < bends) a += bends > 1 ? 0.32 : 0.55
    const up = i % 2 ? -7 : 7
    const [px, py] = p[p.length - 1]
    p.push([px + dx * Math.cos(a) - up * Math.sin(a), py + up * Math.cos(a) + dx * Math.sin(a)])
  }
  return p.map((q) => q.map((v) => v.toFixed(1)).join(',')).join(' ')
}

// ---------- Lesson 1 ----------

export function FattySteps({ step }: { step: number }) {
  const row = (y: number, k?: number) => <g key={y}><polyline points={zigzag(104, y, 17, k)} fill="none" className={k ? 'stroke-tint-5' : 'stroke-tint-6'} strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" /><circle cx="96" cy={y} r="13" className="fill-tint-7" /></g>
  return (
    <svg viewBox="0 0 520 226" className={SVG} role="img" aria-label={['One fatty acid', 'Straight chains packed side by side', 'Bent chains leave gaps'][step]}>
      <g key={step} className="learn-in">{step === 0 && <>{row(96)}<text x="96" y="66" textAnchor="middle" className={label}>COOH</text><text x="96" y="134" textAnchor="middle" className={small}>likes water</text><text x="250" y="66" textAnchor="middle" className={label}>long chain of CH₂</text><text x="250" y="134" textAnchor="middle" className={small}>hides from water</text></>}
        {step === 1 && [44, 72, 100, 128, 156].map((y) => row(y))}{step === 2 && [[22, 13], [62, 11], [102, 9]].map(([y, k]) => row(y, k))}</g>
      <text x="260" y="214" textAnchor="middle" className={label}>{['a fatty acid: a small head, a long tail', 'saturated: straight, packed tightly, solid', 'cis double bond: a kink, loose, liquid'][step]}</text>
    </svg>
  )
}

export function MeltLab() {
  const [id, setId] = useState('stearic')
  const [t, setT] = useState(20)
  const f = FATTY.find((x) => x.id === id)!
  const liquid = t > f.melts
  const pos = (v: number) => `${((v + 20) / 100) * 100}%`
  return (
    <div className="space-y-3">
      <Chips label="Fatty acid" value={id} onChange={setId} options={FATTY.map((x) => ({ id: x.id, label: x.code, color: x.kinks ? 5 : x.trans ? 4 : 6 }))} />
      <svg viewBox="0 0 520 196" className={SVG} role="img" aria-label={`${f.name}: ${liquid ? 'liquid' : 'solid'} at ${t} °C`}>
        {[0, 1, 2, 3].map((r) => <polyline key={`${id}${r}`} points={zigzag(90, 34 + r * 27, f.carbons - 1, f.kinks ? 9 : undefined, 14, f.kinks)} fill="none" className={cn('learn-move', f.kinks ? 'stroke-tint-5' : 'stroke-tint-6')} strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" style={{ transform: liquid ? `translate(${[8, -34, 40, -8][r]}px, ${[-4, 4, -2, 6][r]}px)` : undefined }} />)}
        <text x="506" y="28" textAnchor="end" className={label}>{liquid ? 'liquid' : 'solid'}</text>
      </svg>
      <div className="relative h-9 rounded-full bg-gradient-to-r from-tint-1-soft to-tint-7-soft"><span className="absolute top-0 h-9 w-1.5 -translate-x-1/2 rounded bg-tint-7" style={{ left: pos(f.melts) }} /><span className="absolute top-1.5 size-6 -translate-x-1/2 rounded-full bg-tint-1" style={{ left: pos(t) }} /></div>
      <Slider label="Temperature" value={t} min={-20} max={80} step={1} unit="°C" onChange={setT} color={1} />
      <p className={note}><strong>{f.name}</strong> ({f.from}) melts at {f.melts < 0 ? `−${-f.melts}` : f.melts} °C, the red mark. {f.trans ? 'Its trans double bond hardly bends the chain, so it melts far higher than the cis form.' : f.kinks ? `${f.kinks} cis double bond${f.kinks > 1 ? 's' : ''}: the kinks keep the chains apart.` : 'No double bonds: the chains pack tightly.'}</p>
    </div>
  )
}

// ---------- Lesson 2 ----------

export function SoapSteps({ step }: { step: number }) {
  const y = [34, 80, 126]
  return (
    <svg viewBox="0 0 520 226" className={SVG} role="img" aria-label={['A triacylglycerol', 'Three hydroxides attack the esters', 'Glycerol and three soaps'][step]}>
      <g className="learn-move" style={{ transform: `translateX(${step === 2 ? -34 : 0}px)` }}><path d="M88 34 V126" className="stroke-tint-1" strokeWidth="14" strokeLinecap="round" />{y.map((v) => <g key={v}><line x1="88" x2="118" y1={v} y2={v} className="stroke-tint-1" strokeWidth="8" /><text x="136" y={v + 6} textAnchor="middle" className="fill-tint-7 text-[17px] font-bold">{step === 2 ? 'OH' : 'O'}</text></g>)}</g>
      {y.map((v, i) => <g key={v} className="learn-move" style={{ transform: `translateX(${step === 2 ? 34 : 0}px)` }}><text x="184" y={v + 6} textAnchor="middle" className="fill-tint-7 text-[17px] font-bold">{step === 2 ? '⁻O–C=O' : 'C=O'}</text>{step < 2 && <line x1="148" x2="164" y1={v} y2={v} className="stroke-tint-4" strokeWidth="6" />}<polyline points={zigzag(step === 2 ? 224 : 210, v, 15 + (i % 2) * 2, i === 2 ? 11 : undefined, 14)} fill="none" className="stroke-tint-6" strokeWidth="5" strokeLinejoin="round" strokeLinecap="round" /></g>)}
      {step === 1 && y.map((v) => <g key={v} className="learn-in"><text x="170" y={v - 16} textAnchor="middle" className="fill-tint-2 text-[16px] font-bold">OH⁻</text></g>)}
      <text x="260" y="214" textAnchor="middle" className={label}>{['fat: glycerol + 3 fatty acids, 3 esters (orange)', 'one OH⁻ for each ester', 'glycerol + 3 carboxylates = soap'][step]}</text>
    </svg>
  )
}

export function SoapLab() {
  const [fat, setFat] = useState(2)
  const [base, setBase] = useState(3)
  const r = saponify(fat, base)
  const cells = Array.from({ length: fat * 3 }, (_, i) => i < r.soap)
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap justify-center gap-3 rounded-3xl bg-surface-2 p-4" role="img" aria-label={`${r.soap} of ${fat * 3} ester bonds cut`}>{Array.from({ length: fat }, (_, f) => <div key={f} className="flex items-center gap-1 rounded-2xl bg-tint-1-soft p-2">{cells.slice(f * 3, f * 3 + 3).map((cut, i) => <span key={i} className={cn('grid h-10 w-7 place-items-center rounded-lg text-xs font-bold text-white transition dark:text-bg', cut ? 'bg-tint-2' : 'bg-tint-4')}>{cut ? '✓' : '–'}</span>)}</div>)}</div>
      <Slider label="Fat (triacylglycerol)" value={fat} min={1} max={4} step={1} unit="mol" onChange={setFat} color={4} />
      <Slider label="NaOH" value={base} min={0} max={15} step={1} unit="mol" onChange={setBase} color={2} />
      <p className={note}>{r.estersLeft > 0 ? `NaOH runs out: ${r.soap} mol of soap, and ${r.estersLeft} mol of ester bonds stay.` : `All esters are cut: ${r.soap} mol of soap and ${fat} mol of glycerol${r.baseLeft ? `, with ${r.baseLeft} mol of NaOH left over` : ', and nothing left over'}.`}</p>
    </div>
  )
}

export function MicelleSteps({ step }: { step: number }) {
  return (
    <svg viewBox="0 0 520 226" className={SVG} role="img" aria-label={['Grease on a plate', 'Soap tails dip into the grease', 'A micelle carries it away'][step]}>
      {step < 2 && <line x1="40" x2="480" y1="172" y2="172" className="stroke-tint-12" strokeWidth="12" strokeLinecap="round" />}
      {step < 2 ? <path d="M176 166 A84 74 0 0 1 344 166 Z" className="fill-tint-6" /> : <circle cx="260" cy="98" r="42" className="fill-tint-6 learn-in" />}
      {step > 0 && Array.from({ length: step === 1 ? 7 : 14 }, (_, i) => { const a = step === 1 ? Math.PI + ((i + 0.5) / 7) * Math.PI : (i / 14) * 2 * Math.PI; const [cx, cy, r] = step === 1 ? [260, 166, 82] : [260, 98, 42]; const X = (q: number) => cx + q * Math.cos(a); const Y = (q: number) => cy + q * Math.sin(a) * (step === 1 ? 0.9 : 1); return <g key={i} className="learn-in"><line x1={X(r - 22)} y1={Y(r - 22)} x2={X(r + 20)} y2={Y(r + 20)} className="stroke-ink" strokeWidth="4" /><circle cx={X(r + 24)} cy={Y(r + 24)} r="9" className="fill-tint-7" /><text x={X(r + 24)} y={Y(r + 24) + 5} textAnchor="middle" className="fill-surface text-[13px] font-bold">−</text></g> })}
      <text x="260" y="212" textAnchor="middle" className={label}>{['grease sticks, water runs off it', 'tails go into the grease, heads stay in water', 'a micelle: water can carry it away'][step]}</text>
    </svg>
  )
}

// ---------- Lesson 3 ----------

const HEADS: { id: Head; label: string; color: number }[] = [{ id: 'none', label: 'Just OH', color: 12 }, { id: 'acid', label: 'A third fatty acid', color: 6 }, { id: 'pc', label: 'Phosphate + choline', color: 7 }, { id: 'sugar', label: 'One sugar', color: 5 }, { id: 'oligo', label: 'Many sugars + sialic acid', color: 3 }]
export function LipidBuilder() {
  const [b, setB] = useState<Backbone>('glycerol')
  const [head, setHead] = useState<Head>('pc')
  const x = build(b, head)
  const tail = (y: number, k?: number, c = 'stroke-tint-6') => <polyline points={zigzag(236, y, 16, k, 14)} fill="none" className={c} strokeWidth="6" strokeLinejoin="round" strokeLinecap="round" />
  return (
    <div className="space-y-3">
      <Chips label="Backbone" value={b} onChange={(v) => setB(v as Backbone)} options={[{ id: 'glycerol', label: 'Glycerol', color: 1 }, { id: 'sphingosine', label: 'Sphingosine', color: 2 }]} />
      <Chips label="Third place" value={head} onChange={(v) => setHead(v as Head)} options={HEADS} />
      <svg viewBox="0 0 520 176" className={SVG} role="img" aria-label={x ? x.name : 'Not a natural lipid'}>
        {b === 'glycerol' ? <>{tail(44)}{tail(88, 9)}<rect x="190" y="26" width="22" height="124" rx="10" className="fill-tint-1" />{[44, 88].map((y) => <rect key={y} x="212" y={y - 5} width="24" height="10" className="fill-tint-4" />)}</> : <><path d="M201 38 H236" className="stroke-tint-2" strokeWidth="12" />{tail(38, undefined, 'stroke-tint-2')}{tail(88)}<rect x="190" y="26" width="22" height="124" rx="10" className="fill-tint-2" /><rect x="212" y="83" width="24" height="10" className="fill-tint-7" /></>}
        <line x1="150" x2="192" y1="136" y2="136" className="stroke-ink" strokeWidth="5" />
        {head === 'none' && <text x="140" y="142" textAnchor="end" className={label}>OH</text>}
        {head === 'acid' && <polyline points={zigzag(236, 136, 16, undefined, 14)} fill="none" className="stroke-tint-6" strokeWidth="6" strokeLinejoin="round" />}{head === 'acid' && <rect x="212" y="131" width="24" height="10" className="fill-tint-4" />}
        {head === 'pc' && <><circle cx="132" cy="136" r="21" className="fill-tint-7" /><text x="132" y="142" textAnchor="middle" className="fill-surface text-[17px] font-bold">P⁻</text><circle cx="78" cy="136" r="26" className="fill-tint-1" /><text x="78" y="141" textAnchor="middle" className="fill-surface text-[14px] font-bold">N⁺</text></>}
        {(head === 'sugar' || head === 'oligo') && Array.from({ length: head === 'sugar' ? 1 : 3 }, (_, i) => <polygon key={i} points={`${154 - i * 44},136 ${143 - i * 44},117 ${121 - i * 44},117 ${110 - i * 44},136 ${121 - i * 44},155 ${143 - i * 44},155`} className={i === 2 ? 'fill-tint-3' : 'fill-tint-5'} />)}
      </svg>
      {x ? <div className="rounded-3xl bg-tint-2-soft p-4 text-center"><p className="text-lg font-bold text-ink">{x.name}</p><p className="text-sm font-semibold text-muted">{x.group}</p><p className="mt-1 text-sm text-ink">{x.tails}. {x.note}</p></div> : <p className={note}>This one isn’t on the list of lipids to know. Try another pair.</p>}
    </div>
  )
}

// ---------- Lesson 4 ----------

const hex = (cx: number, cy: number) => [[0, -30], [26, -15], [26, 15], [0, 30], [-26, 15], [-26, -15]].map(([x, y]) => `${cx + x},${cy + y}`).join(' ')
export function SteroidSteps({ step }: { step: number }) {
  return (
    <svg viewBox="0 0 520 226" className={SVG} role="img" aria-label={['The four fused rings', 'Cholesterol', 'What the body makes from cholesterol'][step]}>
      <g transform={step === 2 ? 'translate(18 14) scale(0.74)' : 'translate(70 0)'} className="learn-move" fill="none" strokeWidth="4.5" strokeLinejoin="round" strokeLinecap="round">
        {([['A', 110, 130], ['B', 162, 130], ['C', 188, 85]] as const).map(([t, x, y]) => <g key={t}><polygon points={hex(x, y)} className="fill-tint-5-soft stroke-tint-5" /><text x={x} y={y + 6} textAnchor="middle" strokeWidth="0" className="fill-ink text-[16px] font-bold">{t}</text></g>)}
        <polygon points="214,70 242.5,60.7 260.2,85 242.5,109.3 214,100" className="fill-tint-5-soft stroke-tint-5" /><text x="236" y="91" textAnchor="middle" strokeWidth="0" className="fill-ink text-[16px] font-bold">D</text>
        {step > 0 && <g className="learn-in"><path d="M84 145 L58 160" className="stroke-tint-7" /><text x="38" y="171" textAnchor="middle" strokeWidth="0" className="fill-tint-7 text-[17px] font-bold">OH</text><path d="M242 61 L256 34 L286 34 L300 58 L330 58 L344 34 L374 34 M344 34 L330 10 M256 34 L242 12" className="stroke-tint-6" /><path d="M136 115 V88 M214 70 V44" className="stroke-tint-6" /><path d="M139 138 L160 150" className="stroke-tint-4" /></g>}
      </g>
      {step === 1 && <><text x="14" y="196" className={small}>small polar head</text><text x="396" y="98" className={small}>greasy tail</text></>}
      {step === 2 && [['cortisol, aldosterone', 1], ['testosterone, estradiol, progesterone', 3], ['bile acids', 6], ['vitamin D', 4]].map(([t, c], i) => <g key={t} className="learn-in"><circle cx="318" cy={34 + i * 40} r="8" className={['', 'fill-tint-1', '', 'fill-tint-3', 'fill-tint-4', '', 'fill-tint-6'][c as number]} />{i === 1 ? <><text x="332" y="69" className={label}>testosterone, estradiol,</text><text x="332" y="87" className={label}>progesterone</text></> : <text x="332" y={39 + i * 40} className={label}>{t}</text>}</g>)}
      <text x="260" y="216" textAnchor="middle" className={label}>{['four fused rings: 6, 6, 6, 5', 'cholesterol: rings, one OH, a tail', 'cholesterol is the raw material'][step]}</text>
    </svg>
  )
}

export function ProstaglandinSteps({ step }: { step: number }) {
  const b = [['membrane phospholipid', 'phospholipase A₂ cuts off a tail', 5], ['arachidonic acid (20 C, 4 double bonds)', 'cyclooxygenase (COX)', 6], ['prostaglandins (20 C, one ring)', '', 7]] as const
  return (
    <svg viewBox="0 0 520 226" className={SVG} role="img" aria-label="From membrane phospholipid to arachidonic acid to prostaglandins">
      {b.map(([t, e, c], i) => <g key={t} className="learn-move" opacity={step >= i ? 1 : 0.2}><rect x="60" y={12 + i * 72} width="400" height="38" rx="19" className={{ 5: 'fill-tint-5', 6: 'fill-tint-6', 7: 'fill-tint-7' }[c]} /><text x="260" y={37 + i * 72} textAnchor="middle" className="fill-surface text-[16px] font-bold">{t}</text>{e && <><path d={`M120 ${54 + i * 72} v22 m-6 -7 l6 7 l6 -7`} fill="none" className="stroke-ink" strokeWidth="3.5" strokeLinecap="round" /><text x="140" y={72 + i * 72} className={small}>{e}</text></>}</g>)}
      <text x="260" y="218" textAnchor="middle" className={label}>{['the raw material waits in the membrane', 'cut free only when needed', 'pain, fever, swelling, stomach protection'][step]}</text>
    </svg>
  )
}

const ROWS = [['Glycerol', 'yes', 'yes', 'no'], ['Fatty acids per lipid', '3', '2', '1'], ['Phosphate and choline', 'no', 'yes', 'yes'], ['Sphingosine', 'no', 'no', 'yes'], ['Fatty acid set free by mild base?', 'yes', 'yes', 'no']]
export function LipidTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Products after complete hydrolysis in hot acid (rows 1 to 4) and a test with mild base (row 5). Practice data made for this passage.</figcaption>
      <table className="w-full text-sm text-ink">
        <thead><tr className="border-b border-line text-left">{['', 'Lipid X', 'Lipid Y', 'Lipid Z'].map((x, i) => <th key={i} className="px-2 py-1.5 font-semibold">{x}</th>)}</tr></thead>
        <tbody>{ROWS.map((r) => <tr key={r[0]} className="border-b border-line/60">{r.map((c, i) => <td key={i} className={cn('px-2 py-1.5', i === 0 && 'font-semibold')}>{c}</td>)}</tr>)}</tbody>
      </table>
    </figure>
  )
}
