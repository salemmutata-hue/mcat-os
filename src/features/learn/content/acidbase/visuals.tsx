import { useState, type ReactNode } from 'react'
import { Chips, Slider } from '@/features/lab/Controls'
import { ACIDS, beaker, BEAKERS, blood, HOT, ionized, nearest, pHof, phTint, SALTS, waterPH } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const mark = 'fill-surface text-[14px] font-bold'
const FILL: Record<number, string> = { 1: 'fill-tint-1', 2: 'fill-tint-2', 4: 'fill-tint-4', 5: 'fill-tint-5', 6: 'fill-tint-6', 7: 'fill-tint-7', 12: 'fill-tint-12' }
const SOFT: Record<number, string> = { 1: 'fill-tint-1-soft', 2: 'fill-tint-2-soft', 4: 'fill-tint-4-soft', 5: 'fill-tint-5-soft', 7: 'fill-tint-7-soft' }
const Frame = ({ say, h = 250, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Go = ({ d, c = 'stroke-ink' }: { d: string; c?: string }) => <path d={d} fill="none" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" className={`learn-in ${c}`} />
const Ball = ({ x, y, r = 22, t, c }: { x: number; y: number; r?: number; t: string; c: string }) => <g transform={`translate(${x} ${y})`} className="learn-move"><circle r={r} className={c} /><text y="5" textAnchor="middle" className={mark}>{t}</text></g>

export function ProtonSteps({ step }: { step: number }) {
  const say = ['HF holds a proton, water has a free pair', 'the proton changes hands', 'and it can go back again', 'two pairs, each differs by one H⁺'][step]
  const over = step === 1 || step === 3
  return (
    <Frame say={say}>
      <Ball x={130} y={104} r={40} t={over ? 'F⁻' : 'F'} c="fill-tint-5" /><Ball x={390} y={104} r={40} t="O" c="fill-tint-7" />
      <Ball x={420} y={62} r={18} t="H" c="fill-tint-12" /><Ball x={436} y={136} r={18} t="H" c="fill-tint-12" />{!over && <g className="learn-in fill-ink"><circle cx="338" cy="98" r="4.5" /><circle cx="338" cy="112" r="4.5" /></g>}
      <Ball x={over ? 338 : 184} y={104} r={19} t="H" c="fill-tint-6" />
      {step === 1 && <Go d="M184 74 Q260 24 326 72 m-3 -17 l4 18 l-18 -1" c="stroke-tint-6" />}{step === 2 && <Go d="M330 144 Q260 188 194 142 m3 17 l-4 -18 l18 1" c="stroke-tint-6" />}
      <text x="130" y="176" textAnchor="middle" className={label}>{over ? 'F⁻' : 'HF'}</text><text x="390" y="176" textAnchor="middle" className={label}>{over ? 'H₃O⁺' : 'H₂O'}</text>
      <text x="130" y="198" textAnchor="middle" className={small}>{['acid: gives', 'conjugate base', 'acid', 'conjugate base of HF'][step]}</text><text x="390" y="198" textAnchor="middle" className={small}>{['base: takes', 'conjugate acid', 'base', 'conjugate acid of H₂O'][step]}</text>
    </Frame>
  )
}

export function PhLab() {
  const [p, setP] = useState(7)
  const t = phTint(p)
  const bar = (x: number, e: number, name: string, c: string) => <g><rect x={x} y="20" width="70" height="160" rx="10" className="fill-surface" /><rect x={x} y={180 - (e / 14) * 160} width="70" height={Math.max(3, (e / 14) * 160)} rx="10" className={`learn-move ${c}`} /><text x={x + 35} y="204" textAnchor="middle" className={label}>{name}</text><text x={x + 35} y="224" textAnchor="middle" className={small}>10{sup(-(14 - e))} M</text></g>
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 240" className={SVG} role="img" aria-label={`pH ${p}`}>
        {bar(50, 14 - p, '[H⁺]', 'fill-tint-7')}{bar(160, p, '[OH⁻]', 'fill-tint-1')}
        <path d="M296 40 V180 Q296 204 320 204 H440 Q464 204 464 180 V40" fill="none" strokeWidth="6" strokeLinecap="round" className="stroke-line" /><path d="M300 84 H460 V180 Q460 200 440 200 H320 Q300 200 300 180 Z" className={FILL[t]} opacity=".75" />
        <text x="380" y="138" textAnchor="middle" className="fill-surface text-[26px] font-bold">pH {p}</text><text x="380" y="166" textAnchor="middle" className={mark}>pOH {+(14 - p).toFixed(1)}</text><text x="380" y="66" textAnchor="middle" className={small}>close to {nearest(p).name}</text>
      </svg>
      <Slider label="pH" value={p} min={0} max={14} step={0.5} onChange={setP} color={5} hint={p < 7 ? 'acidic: more H⁺' : p > 7 ? 'basic: more OH⁻' : 'neutral: both equal'} />
      <p className={note}>One step of pH is a factor of <strong>ten</strong>. Compared with pH 7 there is {p === 7 ? 'no difference' : <><strong>{Math.round(10 ** Math.abs(7 - p)).toLocaleString('en-US')} times</strong> {p < 7 ? 'more' : 'less'} H⁺</>}. The bars show powers of ten.</p>
    </div>
  )
}
const DIG = '⁰¹²³⁴⁵⁶⁷⁸⁹'
const sup = (n: number) => [...String(+n.toFixed(1))].map((c) => (c === '-' ? '⁻' : c === '.' ? '·' : DIG[Number(c)])).join('')

export function HotLab() {
  const [i, setI] = useState('1')
  const w = HOT[Number(i)]
  const p = w.pKw / 2
  const n = Math.round(10 ** (7 - p) * 3)
  return (
    <div className="space-y-3">
      <Chips label="Temperature of pure water" value={i} onChange={setI} options={HOT.map((x, k) => ({ id: String(k), label: `${x.t} °C`, color: [1, 5, 4, 7][k] }))} />
      <svg viewBox="0 0 520 210" className={SVG} role="img" aria-label={`Water at ${w.t} degrees, pH ${p.toFixed(2)}`}>
        <path d="M40 24 V160 Q40 190 70 190 H270 Q300 190 300 160 V24" className="fill-tint-1-soft stroke-line" strokeWidth="6" strokeLinecap="round" />
        {Array.from({ length: n }, (_, k) => <g key={`${i}${k}`} className="learn-in"><circle cx={62 + ((k * 61) % 218)} cy={44 + ((k * 37) % 128)} r="8" className="fill-tint-7" /><circle cx={78 + ((k * 83) % 206)} cy={52 + ((k * 53) % 126)} r="8" className="fill-tint-1" /></g>)}
        <text x="410" y="80" textAnchor="middle" className="fill-ink text-[26px] font-bold">pH {p.toFixed(2)}</text><text x="410" y="112" textAnchor="middle" className={small}>red H⁺: {n}, blue OH⁻: {n}</text><text x="410" y="140" textAnchor="middle" className={label}>neutral</text>
      </svg>
      <p className={note}>Hot water splits more, so its pH falls. But H⁺ and OH⁻ stay <strong>equal</strong>. Neutral means equal, not 7. (3 dots stand for 10⁻⁷ M.)</p>
    </div>
  )
}

export function StrengthLab() {
  const [id, setId] = useState('acetic')
  const [e, setE] = useState('-1')
  const c = 10 ** Number(e)
  const a = ACIDS.find((x) => x.id === id)!
  const pc = ionized(id, c)
  const n = Math.round(pc)
  return (
    <div className="space-y-3">
      <Chips label="Acid" value={id} onChange={setId} options={ACIDS.map((x) => ({ id: x.id, label: x.name, color: x.tint }))} />
      <Chips label="Concentration" value={e} onChange={setE} options={['0', '-1', '-2', '-3'].map((x) => ({ id: x, label: `${10 ** Number(x)} M`, color: 12 }))} />
      <svg viewBox="0 0 520 210" className={SVG} role="img" aria-label={`${pc.toFixed(1)} percent ionized`}>
        {Array.from({ length: 100 }, (_, k) => <circle key={k} cx={30 + (k % 20) * 16} cy={30 + Math.floor(k / 20) * 30} r="6.5" className={k < n ? 'fill-tint-7' : 'fill-tint-12'} opacity={k < n ? 1 : 0.45} />)}
        <text x="430" y="70" textAnchor="middle" className="fill-ink text-[24px] font-bold">{pc > 99.5 ? '100' : pc.toFixed(pc < 10 ? 1 : 0)}%</text><text x="430" y="92" textAnchor="middle" className={small}>has given its H⁺</text><text x="430" y="136" textAnchor="middle" className="fill-ink text-[24px] font-bold">pH {Math.max(0, pHof(id, c)).toFixed(1)}</text>
        <text x="182" y="188" textAnchor="middle" className={small}>100 molecules of {a.name}, red = split</text>
      </svg>
      <p className={note}>{id === 'hcl' ? 'A strong acid gives away everything at any concentration.' : 'Dilute a weak acid: a larger SHARE splits, but there is still less H⁺ in all, so the pH rises.'}</p>
    </div>
  )
}

export function SaltLab() {
  const [id, setId] = useState('NaCH₃COO')
  const s = SALTS.find((x) => x.id === id)!
  const t = phTint(s.pH)
  const tilt = s.acidStrong === s.baseStrong ? 0 : s.acidStrong ? -9 : 9
  const box = (x: number, name: string, strong: boolean, c: string) => <g><rect x={x - 66} y="66" width="132" height="58" rx="14" className={c} opacity={strong ? 1 : 0.6} /><text x={x} y="91" textAnchor="middle" className={mark}>{name}</text><text x={x} y="111" textAnchor="middle" className={mark}>{strong ? 'strong' : 'weak'}</text></g>
  return (
    <div className="space-y-3">
      <Chips label="Salt, 0.10 M" value={id} onChange={setId} options={SALTS.map((x) => ({ id: x.id, label: x.id, color: 5 }))} />
      <svg viewBox="0 0 520 240" className={SVG} role="img" aria-label={`${id}, pH ${s.pH.toFixed(1)}`}>
        <text x="150" y="28" textAnchor="middle" className={small}>acid parent</text><text x="370" y="28" textAnchor="middle" className={small}>base parent</text>
        <g style={{ transform: `rotate(${tilt}deg)`, transformOrigin: '260px 140px' }} className="learn-move"><path d="M70 130 H450" strokeWidth="9" strokeLinecap="round" className="stroke-ink" />{box(150, s.acid, s.acidStrong, 'fill-tint-7')}{box(370, s.base, s.baseStrong, 'fill-tint-1')}</g>
        <path d="M260 138 l-24 42 h48 Z" className="fill-tint-12" /><rect x="170" y="190" width="180" height="36" rx="18" className={SOFT[t]} /><text x="260" y="214" textAnchor="middle" className={label}>pH {s.pH.toFixed(1)}: {s.pH > 7.05 ? 'basic' : s.pH < 6.95 ? 'acidic' : 'neutral'}</text>
      </svg>
      <p className={note}>{s.acidStrong && s.baseStrong ? 'Both parents strong: both ions are only spectators.' : s.acidStrong ? 'The base was weak, so its ion NH₄⁺ still has a proton to give.' : `The acid was weak, so its ion ${id === 'NaF' ? 'F⁻' : 'CH₃COO⁻'} takes protons from water and leaves OH⁻.`}</p>
    </div>
  )
}

export function BufferSteps({ step }: { step: number }) {
  const say = ['a weak acid and its partner, side by side', 'H⁺ comes: the partner catches it', 'OH⁻ comes: the acid gives an H⁺', 'too much: the partner is used up'][step]
  const HA = [[110, 110], [180, 160], [120, 190], [220, 104]], AM = [[320, 110], [390, 160], [300, 184], [410, 100]]
  const caught = step === 1 ? 1 : step === 3 ? 4 : 0
  return (
    <Frame say={say} h={280}>
      <path d="M50 60 V210 Q50 240 80 240 H440 Q470 240 470 210 V60" className="fill-tint-1-soft stroke-line" strokeWidth="6" strokeLinecap="round" />
      {HA.map(([x, y], i) => step === 2 && i === 3 ? <Ball key={x} x={x} y={y} t="A⁻" c="fill-tint-1" /> : <Ball key={x} x={x} y={y} t="HA" c="fill-tint-5" />)}{AM.map(([x, y], i) => i < caught ? <Ball key={x} x={x} y={y} t="HA" c="fill-tint-5" /> : <Ball key={x} x={x} y={y} t="A⁻" c="fill-tint-1" />)}
      {(step === 0 || step === 1) && <g className="learn-in"><Ball x={step ? 322 : 260} y={step ? 32 : 24} r={14} t="H⁺" c="fill-tint-7" />{step === 1 && <Go d="M322 50 V80 m-8 -9 l8 10 l8 -10" c="stroke-tint-7" />}</g>}
      {step === 2 && <g className="learn-in"><Ball x={220} y={28} r={19} t="OH⁻" c="fill-tint-2" /><Go d="M246 80 Q272 60 266 40 m-10 9 l10 -11 l8 13" c="stroke-tint-7" /><text x="286" y="34" className={small}>becomes water</text></g>}
      {step === 3 && <g className="learn-in">{[[260, 90], [350, 220], [250, 216], [440, 200], [354, 70]].map(([x, y]) => <Ball key={x} x={x} y={y} r={14} t="H⁺" c="fill-tint-7" />)}</g>}
    </Frame>
  )
}

export function DropLab() {
  const [n, setN] = useState(0)
  const mol = n / 1000
  const [w, b] = [waterPH(mol), beaker(0.1, mol)]
  const Glass = ({ x, p, t }: { x: number; p: number; t: string }) => <g><path d={`M${x} 60 H${x + 180} V170 Q${x + 180} 196 ${x + 154} 196 H${x + 26} Q${x} 196 ${x} 170 Z`} className={FILL[phTint(p)]} opacity=".8" /><path d={`M${x} 34 V170 Q${x} 198 ${x + 28} 198 H${x + 152} Q${x + 180} 198 ${x + 180} 170 V34`} fill="none" strokeWidth="6" strokeLinecap="round" className="stroke-line" /><text x={x + 90} y="138" textAnchor="middle" className="fill-surface text-[26px] font-bold">pH {p.toFixed(1)}</text><text x={x + 90} y="224" textAnchor="middle" className={label}>{t}</text></g>
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 240" className={SVG} role="img" aria-label={`Water pH ${w.toFixed(1)}, buffer pH ${b.toFixed(1)}`}>{Glass({ x: 40, p: w, t: 'water' })}{Glass({ x: 300, p: b, t: 'acetate buffer' })}</svg>
      <Slider label="Strong acid (−) or base (+)" value={n} min={-150} max={150} step={5} unit="mmol" onChange={setN} color={n < 0 ? 7 : 1} hint="into 1 liter each" />
      <p className={note}>{n === 0 ? 'Add a little to both at the same time.' : Math.abs(n) >= 100 ? 'The buffer is broken: its 100 mmol of partner are used up.' : `Water moved by ${Math.abs(w - 7).toFixed(1)} steps, the buffer by only ${Math.abs(b - 4.76).toFixed(2)}.`} The buffer holds 0.10 mol acetic acid and 0.10 mol acetate.</p>
    </div>
  )
}

export function BloodLab() {
  const [h, setH] = useState(24)
  const [c, setC] = useState(40)
  const p = blood(h, c)
  const x = 40 + ((Math.max(6.9, Math.min(7.9, p)) - 6.9) / 1) * 440
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 200" className={SVG} role="img" aria-label={`Blood pH ${p.toFixed(2)}`}>
        <text x="260" y="34" textAnchor="middle" className="fill-ink text-[17px] font-semibold">CO₂ + H₂O ⇌ H₂CO₃ ⇌ H⁺ + HCO₃⁻</text><text x="150" y="58" textAnchor="middle" className={small}>lungs breathe it out</text><text x="392" y="58" textAnchor="middle" className={small}>kidneys keep it</text>
        <rect x="40" y="104" width="440" height="24" rx="12" className="fill-tint-7-soft" /><rect x={40 + 0.45 * 440} y="104" width={0.1 * 440} height="24" className="fill-tint-5" /><path d={`M${x} 98 l-11 -18 h22 Z`} className="learn-in fill-ink" /><text x={x} y="74" textAnchor="middle" className={label}>{p.toFixed(2)}</text>
        <text x="40" y="150" className={small}>6.9</text><text x="260" y="150" textAnchor="middle" className={small}>healthy 7.35 to 7.45</text><text x="480" y="150" textAnchor="end" className={small}>7.9</text><text x="260" y="182" textAnchor="middle" className={label}>HCO₃⁻ : CO₂ = {(h / (0.03 * c)).toFixed(0)} : 1</text>
      </svg>
      <Slider label="Bicarbonate" value={h} min={10} max={40} step={1} unit="mM" onChange={setH} color={1} />
      <Slider label="CO₂ pressure" value={c} min={15} max={80} step={5} unit="mm Hg" onChange={setC} color={7} hint="fast breathing lowers it" />
      <p className={note}>{p < 7.35 ? 'Too acidic (acidosis).' : p > 7.45 ? 'Too basic (alkalosis).' : 'Healthy: 20 to 1.'} pH = 6.1 + log([HCO₃⁻] ÷ (0.03 × pCO₂)).</p>
    </div>
  )
}

export function BeakerTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. pH of 1.0 L before and after 0.010 mol HCl. Calculated with pKa 4.76 at 25 °C.</figcaption>
      <table className="w-full text-xs text-ink sm:text-sm"><thead><tr className="border-b border-line text-left">{['Beaker', 'Contents', 'Before', 'After'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{BEAKERS.map((s) => <tr key={s.id} className="border-b border-line/60">{[s.id, s.what, s.before.toFixed(2), s.after.toFixed(2)].map((v, k) => <td key={k} className="px-1 py-1.5">{v}</td>)}</tr>)}</tbody></table>
    </figure>
  )
}
