import { useState, type ReactNode } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { answer, COURSE, effect, free, KINDS, THYROID } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const mark = 'fill-surface text-[14px] font-bold'
const Frame = ({ say, h = 300, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Go = ({ d, c = 'stroke-ink' }: { d: string; c?: string }) => <path d={d} fill="none" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" className={`learn-in ${c}`} />
const FILL: Record<number, string> = { 1: 'fill-tint-1', 4: 'fill-tint-4', 5: 'fill-tint-5', 7: 'fill-tint-7' }

export function KindLab() {
  const [id, setId] = useState('peptide')
  const k = KINDS.find((x) => x.id === id)!
  const inside = k.receptor === 'inside the cell'
  const c = FILL[k.tint]
  return (
    <div className="space-y-3">
      <Chips label="Hormone" value={id} onChange={setId} options={KINDS.map((x) => ({ id: x.id, label: x.name, color: x.tint }))} />
      <svg viewBox="0 0 520 250" className={SVG} role="img" aria-label={`${k.name}: receptor ${k.receptor}`}>
        <rect x="0" y="0" width="150" height="250" className="fill-tint-7-soft" /><text x="14" y="238" className={small}>blood</text>
        <path d="M206 24 H520 M206 24 Q180 24 180 50 V200 Q180 226 206 226 H520" fill="none" strokeWidth="7" className="stroke-tint-12" /><circle cx="400" cy="126" r="68" className="fill-tint-2-soft stroke-tint-2" strokeWidth="4" /><path d="M362 126 q12 -16 24 0 t24 0 t24 0" fill="none" strokeWidth="5" strokeLinecap="round" className="stroke-tint-2" /><text x="400" y="178" textAnchor="middle" className={small}>genes</text>
        {[[50, 60], [90, 120], [46, 180]].map(([x, y]) => <g key={y}>{inside && <path d={`M${x - 20} ${y + 4} q20 34 40 0 q6 26 -20 28 q-26 -2 -20 -28 Z`} className="fill-tint-12" />}<circle cx={x} cy={y} r="11" className={c} /></g>)}
        {inside ? <g key={id} className="learn-in"><Go d="M116 122 H316 m-13 -9 l14 9 l-14 9" /><path d="M334 96 q26 -14 50 0 v12 q-26 -8 -50 0 Z" className="fill-tint-12" /><circle cx="358" cy="92" r="11" className={c} /></g> : <g key={id} className="learn-in"><path d="M164 106 h32 v36 h-32 q12 -18 0 -36 Z" className="fill-tint-12" /><circle cx="154" cy="124" r="11" className={c} /><Go d="M206 124 H262 m-13 -9 l14 9 l-14 9" />{[[286, 100], [300, 128], [282, 152], [314, 156], [312, 96]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="6" className="fill-tint-6" />)}<text x="298" y="82" textAnchor="middle" className={small}>messengers</text></g>}
      </svg>
      <div className={`${note} grid grid-cols-2 gap-x-3 gap-y-1`}>{[['Made from', k.from], ['Stored', k.store], ['In blood', k.blood], ['Receptor', k.receptor], ['Works through', k.works], ['For example', k.eg]].map(([a, b]) => <p key={a}><strong>{a}:</strong> {b}</p>)}</div>
    </div>
  )
}

export function SteroidRoad({ step }: { step: number }) {
  const say = ['the carrier lets go of the hormone', 'it slips through the membrane', 'it binds its receptor inside', 'together they sit down on the DNA', 'new mRNA, new protein: hours later'][step]
  const at = [[120, 70], [200, 110], [262, 140], [386, 134], [386, 134]][step]
  return (
    <Frame say={say}>
      <rect x="0" y="0" width="150" height="300" className="fill-tint-7-soft" /><path d="M206 20 H520 M206 20 Q180 20 180 46 V230 Q180 254 206 254 H520" fill="none" strokeWidth="7" className="stroke-tint-12" /><circle cx="410" cy="136" r="88" className="fill-tint-2-soft stroke-tint-2" strokeWidth="4" strokeDasharray="42 9" />
      <path d="M346 160 q14 -18 28 0 t28 0 t28 0 t28 0" fill="none" strokeWidth="6" strokeLinecap="round" className="stroke-tint-2" />
      <path d="M36 66 q24 40 52 0 q8 34 -26 36 q-34 -2 -26 -36 Z" className="fill-tint-12" /><text x="62" y="126" textAnchor="middle" className={small}>carrier</text>
      <g transform={`translate(${at[0]} ${at[1]})`} className="learn-move">{step >= 2 && <path d="M-24 4 q24 24 48 0 v16 q-24 12 -48 0 Z" className="learn-in fill-tint-5" />}<circle r="11" className="fill-tint-4" /></g>{step < 2 && <path d="M238 144 q24 24 48 0 v16 q-24 12 -48 0 Z" className="fill-tint-5" />}
      {step === 4 && <g className="learn-in"><path d="M420 134 q4 -34 24 -34 t22 -26" fill="none" strokeWidth="4" strokeLinecap="round" className="stroke-tint-7" /><text x="410" y="84" textAnchor="end" className={small}>mRNA</text><Go d="M352 210 Q320 232 288 226 m13 -9 l-14 9 l12 11" /><path d="M262 214 q-12 -12 -22 0 t-20 4 t14 16 t24 -4" fill="none" strokeWidth="7" strokeLinecap="round" className="stroke-tint-6" /><text x="240" y="204" textAnchor="middle" className={small}>protein</text></g>}
    </Frame>
  )
}

export function CourseLab() {
  const ids = Object.keys(COURSE) as (keyof typeof COURSE)[]
  const [t, setT] = useState(0)
  const m = 10 ** t
  const words = m < 1 ? `${(m * 60).toFixed(0)} seconds` : m < 100 ? `${m.toFixed(0)} minute${m.toFixed(0) === '1' ? '' : 's'}` : m < 2880 ? `${(m / 60).toFixed(0)} hours` : `${(m / 1440).toFixed(0)} days`
  const name = { epi: 'epinephrine', peptide: 'peptide', steroid: 'steroid', thyroid: 'thyroid hormone' }
  const tint = { epi: 7, peptide: 1, steroid: 4, thyroid: 5 }
  return (
    <div className="space-y-3">
      <Chart title="Effect after one dose" x={[-1, 4.6]} y={[0, 1.1]} xLabel="time (powers of ten, in minutes)" yLabel="effect" series={ids.map((i) => ({ id: i, label: name[i], points: sample((x) => effect(i, 10 ** x), -1, 4.6), tint: tint[i] }))} vLines={[{ at: t, label: words, tint: 12 }]} />
      <Slider label="Time after the dose (power of ten)" value={t} min={-1} max={4.6} step={0.1} onChange={setT} color={12} hint={words} />
      <p className={note}>After {words}, {(() => { const b = ids.reduce((a, c) => (effect(c, m) > effect(a, m) ? c : a)); return <strong>{name[b]}</strong> })()} is strongest compared with its own peak. (Example curves, to show the order.)</p>
    </div>
  )
}

export function ListenLab() {
  const [total, setTotal] = useState(100)
  const [carrier, setCarrier] = useState(80)
  const [rec, setRec] = useState(100)
  const f = free(total, carrier)
  const a = answer(f, rec)
  const bar = (y: number, t: string, v: number, txt: string, c: string) => <g><text x="14" y={y + 20} className={small}>{t}</text><rect x="150" y={y} width="270" height="30" rx="8" className="fill-surface" /><rect x="150" y={y} width={Math.max(2, v * 270)} height="30" rx="8" className={`learn-move ${c}`} /><text x="430" y={y + 21} className={label}>{txt}</text></g>
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 170" className={SVG} role="img" aria-label={`Answer of the cell ${Math.round(a * 100)} percent`}>{bar(16, 'bound to carrier', (total - f) / 200, `${(total - f).toFixed(0)} nM`, 'fill-tint-12')}{bar(66, 'free', f / 200, `${f.toFixed(0)} nM`, 'fill-tint-4')}{bar(116, 'answer of the cell', a, `${(a * 100).toFixed(0)}%`, 'fill-tint-5')}</svg>
      <Slider label="Hormone in all" value={total} min={0} max={200} step={10} unit="nM" onChange={setTotal} color={4} />
      <Slider label="Carrier protein" value={carrier} min={0} max={200} step={10} unit="nM" onChange={setCarrier} color={12} />
      <Slider label="Receptors of the cell" value={rec} min={0} max={100} step={10} unit="%" onChange={setRec} color={5} />
      <p className={note}>{rec === 0 ? 'No receptor, no answer, however much hormone there is.' : 'Only the free hormone gets out of the blood and acts. The bound part is a store.'} (Example numbers.)</p>
    </div>
  )
}

export function LaborSteps({ step }: { step: number }) {
  const neg = step === 0
  const say = ['negative: the product turns the start down', 'positive: the product turns the start UP', 'and it needs an end: the birth'][step]
  const box = (x: number, y: number, t: string, c: string) => <g><rect x={x - 78} y={y - 22} width="156" height="44" rx="14" className={c} /><text x={x} y={y + 5} textAnchor="middle" className={mark}>{t}</text></g>
  return (
    <Frame say={say} h={270}>
      {box(130, 64, neg ? 'pituitary: ACTH' : 'oxytocin', 'fill-tint-2')}{box(390, 64, neg ? 'cortisol' : 'uterus squeezes', 'fill-tint-4')}{!neg && box(260, 184, 'head presses', 'fill-tint-1')}
      <Go d="M214 64 H302 m-13 -9 l14 9 l-14 9" />
      {neg ? <><Go d="M390 92 Q390 176 260 176 Q130 176 130 96 M116 96 h28" c="stroke-tint-7" /><circle cx="260" cy="176" r="18" className="fill-tint-7" /><path d="M250 176 h20" strokeWidth="5" className="stroke-surface" /></> : <><Go d="M384 92 Q380 150 344 172 m3 -15 l-4 16 l16 2" c="stroke-tint-5" />{step === 1 ? <Go d="M176 176 Q140 156 134 94 m-9 12 l9 -13 l10 12" c="stroke-tint-5" /> : <><path d="M176 176 Q140 156 134 94" fill="none" strokeWidth="5" strokeDasharray="4 10" className="stroke-muted" /><path d="M136 128 l28 28 M164 128 l-28 28" strokeWidth="6" strokeLinecap="round" className="learn-in stroke-tint-7" /><text x="260" y="228" textAnchor="middle" className={small}>the baby is out, nothing presses any more</text></>}</>}
    </Frame>
  )
}

export function ThyroidTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Thyroid values. Practice data made for this passage.</figcaption>
      <table className="w-full text-xs text-ink sm:text-sm"><thead><tr className="border-b border-line text-left">{['Person', 'T₄ (nmol/L)', 'TSH (mU/L)', 'TSH after TRH (mU/L)'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{THYROID.map((s) => <tr key={s.id} className="border-b border-line/60">{[s.id, s.t4, s.tsh, s.after].map((v, k) => <td key={k} className="px-1 py-1.5">{v}</td>)}</tr>)}</tbody></table>
    </figure>
  )
}
