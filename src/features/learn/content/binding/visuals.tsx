import { useState } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { cn } from '@/lib/cn'
import { atpFor, bound, ROUTES, seconds, timeText } from './models'

const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const pct = (f: number) => `${Math.round(f * 100)}%`

// ---------- Lesson 1 ----------

export function BindSteps({ step }: { step: number }) {
  return (
    <svg viewBox="0 0 520 216" className={SVG} role="img" aria-label={['A ligand near a protein with a pocket', 'The ligand sits in the pocket', 'The protein has closed around it'][step]}>
      <path d={step === 2 ? 'M250 40 C150 40 130 160 250 168 C350 172 370 120 330 114 C300 110 284 118 270 110 C262 104 268 92 284 92 C330 96 374 96 340 60 C320 42 290 40 250 40 Z' : 'M250 40 C150 40 130 160 250 168 C340 172 380 146 344 134 C300 124 282 122 270 110 C262 98 284 86 340 74 C384 60 320 42 250 40 Z'} className="fill-tint-5 learn-move" />
      <circle cx={step === 0 ? 440 : 288} cy="103" r="13" className="fill-tint-4 learn-move" />
      {step > 0 && <g className="learn-in"><text x="262" y="86" className="fill-surface text-[16px] font-bold">−</text><text x="280" y="140" className="fill-surface text-[16px] font-bold">+</text></g>}
      <text x="440" y="138" textAnchor="middle" className={small}>{step === 0 ? 'ligand' : ''}</text><text x="206" y="110" textAnchor="middle" className="fill-surface text-[15px] font-bold">protein</text>
      <text x="260" y="202" textAnchor="middle" className={label}>{['a pocket with the right shape and charges', 'many weak contacts hold the ligand', 'induced fit: the protein hugs it'][step]}</text>
    </svg>
  )
}

export function BindingLab() {
  const [L, setL] = useState(10)
  const [K, setK] = useState(10)
  const f = bound(L, K)
  return (
    <div className="space-y-3">
      <div className="flex justify-center gap-1.5 rounded-3xl bg-surface-2 p-3" role="img" aria-label={`${Math.round(f * 10)} of 10 sites filled`}>{Array.from({ length: 10 }, (_, i) => <span key={i} className={cn('size-7 rounded-full border-4 border-tint-5 transition', i < Math.round(f * 10) ? 'bg-tint-4' : 'bg-surface')} />)}</div>
      <Chart title="Share of filled sites against free ligand" x={[0, 100]} y={[0, 1]} xLabel="Free ligand (nM)" yLabel="Share filled" series={[{ id: 'f', label: 'Filled', points: sample((x) => bound(x, K), 0, 100, 140), tint: 5 }]} hLines={[{ at: 0.5, label: 'half full', tint: 4 }]} vLines={[{ at: K, label: `Kd ${K} nM`, tint: 7 }]} markers={[{ x: L, y: f, tint: 1, label: pct(f) }]} onDrag={(v) => setL(Math.round(Math.min(100, Math.max(0, v))))} />
      <Slider label="Free ligand" value={L} min={0} max={100} step={1} unit="nM" onChange={setL} color={1} />
      <Slider label="Kd" value={K} min={1} max={50} step={1} unit="nM" onChange={setK} color={7} />
      <p className={note}>{L === K ? 'Ligand = Kd: exactly half the sites are filled.' : `Ligand is ${(L / K).toFixed(1)} times Kd, so ${pct(f)} of the sites are filled.`}</p>
    </div>
  )
}

// ---------- Lesson 2 ----------

export function TeamSteps({ step }: { step: number }) {
  const filled = [0, 1, 4][step]
  return (
    <svg viewBox="0 0 520 226" className={SVG} role="img" aria-label={['Tense hemoglobin without oxygen', 'One oxygen binds and the neighbors change', 'All four sites are filled, relaxed form'][step]}>
      {([[212, 60], [308, 60], [212, 136], [308, 136]] as const).map(([x, y], i) => { const round = step === 2 || (step === 1 && i === 0); return <g key={i}><rect x={x - 42} y={y - 34} width="84" height="68" rx={round ? 34 : 7} className={cn('learn-move', round ? 'fill-tint-7' : 'fill-tint-1')} opacity={step === 1 && i > 0 ? 0.7 : 1} /><circle cx={x} cy={y} r="12" className="fill-surface" />{i < filled && <text x={x} y={y + 5} textAnchor="middle" className="fill-tint-7 text-[13px] font-bold learn-in">O₂</text>}</g> })}
      <text x="60" y="104" textAnchor="middle" className={label}>{['T form', 'changing', 'R form'][step]}</text><text x="60" y="124" textAnchor="middle" className={small}>{['tense', '', 'relaxed'][step]}</text>
      <text x="260" y="208" textAnchor="middle" className={label}>{['holds O₂ weakly', 'the first O₂ is the hardest to bind', 'holds O₂ tightly'][step]}</text>
    </svg>
  )
}

// ---------- Lesson 3 ----------

export function AntibodySteps({ step }: { step: number }) {
  const on = (s: number) => (step >= s ? 1 : 0.2)
  return (
    <svg viewBox="0 0 520 246" className={SVG} role="img" aria-label={['Two heavy chains', 'Two light chains', 'Variable tips', 'Both arms hold an antigen'][step]}>
      <g className="stroke-tint-1" strokeWidth="17" strokeLinecap="round" fill="none"><path d="M250 206 V124 L186 52" /><path d="M272 206 V124 L336 52" /></g>
      <g className="stroke-tint-5 learn-move" strokeWidth="15" strokeLinecap="round" fill="none" opacity={on(1)}><path d="M208 118 L164 68" /><path d="M314 118 L358 68" /></g>
      <g className="stroke-tint-6 learn-move" strokeWidth="3.5" opacity={on(1)}><path d="M250 142 H272 M250 156 H272 M218 104 L230 96 M304 104 L292 96" /></g>
      <g className="stroke-tint-4 learn-move" strokeWidth="17" strokeLinecap="round" opacity={on(2)}><path d="M201 69 L186 52 M179 85 L164 68 M321 69 L336 52 M343 85 L358 68" /></g>
      {step === 3 && <g className="learn-in"><circle cx="156" cy="40" r="20" className="fill-tint-7" /><circle cx="366" cy="40" r="20" className="fill-tint-7" /><text x="100" y="44" textAnchor="middle" className={small}>antigen</text></g>}
      <text x="292" y="190" className={small}>{step === 0 ? 'heavy chains' : step === 3 ? 'stem (Fc): calls for help' : ''}</text>
      {step === 1 && <text x="380" y="112" className={small}>light chains</text>}{step === 1 && <text x="292" y="156" className={small}>yellow: S–S</text>}
      {step === 2 && <text x="380" y="58" className={small}>variable tips</text>}
      <text x="260" y="236" textAnchor="middle" className={label}>{['two equal heavy chains', 'two equal light chains, tied by S–S', 'orange: the variable tips (paratopes)', 'one antibody, two grips'][step]}</text>
    </svg>
  )
}

// ---------- Lesson 4 ----------

export function DoorSteps({ step }: { step: number }) {
  const names = ['Channel', 'Carrier', 'Pump', 'Receptor']
  return (
    <svg viewBox="0 0 520 226" className={SVG} role="img" aria-label={names[step]}>
      <rect x="0" y="84" width="520" height="58" className="fill-tint-6-soft" />{Array.from({ length: 26 }, (_, i) => <g key={i} className="fill-tint-6"><circle cx={10 + i * 20} cy="86" r="8" /><circle cx={10 + i * 20} cy="140" r="8" /></g>)}
      <g key={step} className="learn-in">
        {step === 0 && <><rect x="212" y="70" width="34" height="86" rx="14" className="fill-tint-1" /><rect x="274" y="70" width="34" height="86" rx="14" className="fill-tint-1" />{[34, 62, 92, 122, 152, 176].map((y) => <circle key={y} cx="260" cy={y} r="8" className="fill-tint-4" />)}</>}
        {step === 1 && <><path d="M206 68 L246 68 L254 150 L206 158 Z M314 68 L274 68 L266 150 L314 158 Z" className="fill-tint-5" /><circle cx="260" cy="102" r="11" className="fill-tint-4" />{[214, 260, 306].map((x) => <circle key={x} cx={x} cy="40" r="11" className="fill-tint-4" />)}<circle cx="260" cy="178" r="11" className="fill-tint-4" /></>}
        {step === 2 && <><path d="M206 68 L254 76 L246 158 L206 158 Z M314 68 L266 76 L274 158 L314 158 Z" className="fill-tint-2" /><circle cx="260" cy="118" r="10" className="fill-tint-4" />{[196, 230, 260, 292, 326].map((x) => <circle key={x} cx={x} cy="38" r="10" className="fill-tint-4" />)}<circle cx="260" cy="178" r="10" className="fill-tint-4" /><path d="M260 170 V44 m-9 12 l9 -12 l9 12" fill="none" className="stroke-ink" strokeWidth="3.5" strokeLinecap="round" strokeLinejoin="round" /><text x="346" y="42" className={small}>already crowded</text><rect x="334" y="148" width="58" height="28" rx="14" className="fill-tint-3" /><text x="363" y="167" textAnchor="middle" className="fill-surface text-[14px] font-bold">ATP</text></>}
        {step === 3 && <><path d="M226 60 Q260 96 294 60 L286 160 H234 Z" className="fill-tint-7" /><circle cx="260" cy="58" r="14" className="fill-tint-4" /><path d="M260 164 V186 m-8 -8 l8 8 l8 -8" fill="none" className="stroke-tint-7" strokeWidth="5" strokeLinecap="round" /><text x="306" y="180" className={small}>message goes in</text></>}
      </g>
      <text x="20" y="34" className={small}>outside</text><text x="20" y="180" className={small}>inside</text>
      <text x="260" y="214" textAnchor="middle" className={label}>{['channel: an open tunnel, very fast', 'carrier: grabs, turns, lets go', 'pump: uphill, paid with ATP', 'receptor: only the message passes'][step]}</text>
    </svg>
  )
}

// ---------- Lesson 5 ----------

export function MyosinSteps({ step }: { step: number }) {
  const s = [{ x: 0, a: 26, up: 0, t: 'rigor: stuck to actin, nothing bound' }, { x: 0, a: 26, up: 26, t: 'ATP binds: myosin lets go' }, { x: 0, a: -26, up: 26, t: 'ATP is split: the head cocks' }, { x: 0, a: -26, up: 0, t: 'it grabs actin farther along' }, { x: 52, a: 26, up: 0, t: 'Pi, then ADP leave: the power stroke' }][step]
  const tag = ['', 'ATP', 'ADP + Pi', 'ADP + Pi', ''][step]
  const hx = 250 + s.a * 1.0
  return (
    <svg viewBox="0 0 520 226" className={SVG} role="img" aria-label={s.t}>
      <g className="learn-move" style={{ transform: `translateX(${s.x}px)` }}>{Array.from({ length: 17 }, (_, i) => <circle key={i} cx={-30 + i * 36} cy="50" r="16" className={i === 7 ? 'fill-tint-2' : 'fill-tint-5'} />)}</g>
      <line x1="40" x2="480" y1="178" y2="178" className="stroke-tint-7" strokeWidth="14" strokeLinecap="round" />
      <line x1="250" y1="176" x2={hx} y2={92 + s.up} className="stroke-tint-7 learn-move" strokeWidth="9" strokeLinecap="round" /><ellipse cx={hx} cy={84 + s.up} rx="23" ry="17" className="fill-tint-7 learn-move" />
      {tag && <g className="learn-in"><rect x={hx + 32} y={s.up + 72} width={tag.length > 3 ? 86 : 50} height="26" rx="13" className="fill-tint-3" /><text x={hx + 32 + (tag.length > 3 ? 43 : 25)} y={s.up + 90} textAnchor="middle" className="fill-surface text-[14px] font-bold">{tag}</text></g>}
      <text x="16" y="88" className={small}>actin</text><text x="40" y="162" className={small}>myosin</text>
      <text x="260" y="214" textAnchor="middle" className={label}>{s.t}</text>
    </svg>
  )
}

export function KinesinTrip() {
  const [id, setId] = useState('cell')
  const [p, setP] = useState(0)
  const r = ROUTES.find((x) => x.id === id)!
  const x = 90 + p * 26
  const left = p % 2 === 0
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 206" className={SVG} role="img" aria-label="Kinesin carries a vesicle along a microtubule toward the plus end">
        {Array.from({ length: 22 }, (_, i) => <g key={i}><circle cx={18 + i * 23} cy="172" r="11" className="fill-tint-5" /><circle cx={18 + i * 23} cy="190" r="11" className="fill-tint-1" /></g>)}
        <text x="14" y="150" className={label}>−</text><text x="494" y="150" className={label}>+</text>
        <circle cx={x} cy="52" r="34" className="fill-tint-6 learn-move" /><text x={x} y="57" textAnchor="middle" className="fill-surface text-[13px] font-bold">cargo</text>
        <line x1={x} x2={x} y1="86" y2="126" className="stroke-tint-2 learn-move" strokeWidth="7" />
        <line x1={x} y1="124" x2={x + (left ? -13 : 13)} y2="156" className="stroke-tint-2 learn-move" strokeWidth="7" strokeLinecap="round" /><line x1={x} y1="124" x2={x + (left ? 13 : -13)} y2="156" className="stroke-tint-4 learn-move" strokeWidth="7" strokeLinecap="round" />
      </svg>
      <div className="flex flex-wrap items-center gap-3"><button type="button" onClick={() => setP(p >= 13 ? 0 : p + 1)} className="min-h-11 rounded-full bg-tint-3 px-5 font-semibold text-white dark:text-bg">{p >= 13 ? 'Walk back to the start' : 'Give it one ATP'}</button><span className="text-sm font-semibold text-ink">{p} ATP used, {p * 8} nm walked</span></div>
      <Chips label="Route" value={id} onChange={setId} options={ROUTES.map((q, i) => ({ id: q.id, label: q.label, color: [5, 2, 4][i] }))} />
      <p className={note}>{r.note}: <strong>{atpFor(r.um).toLocaleString('en-US')}</strong> steps, one ATP each. Without a break at 0.8 µm per second this takes <strong>{timeText(seconds(r.um))}</strong>.</p>
    </div>
  )
}

const ROWS = [['Whole antibody', 'Native venom, 0.15 M NaCl', '2'], ['Fab (one arm)', 'Native venom, 0.15 M NaCl', '20'], ['Fab (one arm)', 'Native venom, 1 M NaCl', '200'], ['Whole antibody', 'Boiled venom', 'no binding']]
export function VenomTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Apparent Kd. Practice data made for this passage.</figcaption>
      <table className="w-full text-sm text-ink">
        <thead><tr className="border-b border-line text-left">{['Binder', 'Conditions', 'Kd (nM)'].map((x) => <th key={x} className="px-2 py-1.5 font-semibold">{x}</th>)}</tr></thead>
        <tbody>{ROWS.map((r) => <tr key={r.join()} className="border-b border-line/60">{r.map((c, i) => <td key={i} className={cn('px-2 py-1.5', i === 0 && 'font-semibold')}>{c}</td>)}</tr>)}</tbody>
      </table>
    </figure>
  )
}
