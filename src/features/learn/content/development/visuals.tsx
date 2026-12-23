import { useState, type ReactNode } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { SortLab } from '../../SortLab'
import { amount, BEADS, CARDS, fate, GENES, POTENCY, REGROW, senescent, TALK, telomere } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const mark = 'fill-surface text-[13px] font-bold'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>

export const DecideLab = () => <SortLab label="How firm is the decision?" cards={CARDS} options={['Specified', 'Determined', 'Differentiated']} />
export const TalkLab = () => <SortLab label="Message" cards={TALK} options={['Autocrine', 'Paracrine', 'Juxtacrine', 'Endocrine']} />

export function HillSteps({ step }: { step: number }) {
  const say = ['at the top: everything’s open', 'specified: a direction, but it can still turn', 'determined: deep in its valley, there’s no way back', 'differentiated: arrived, looks and works like it'][step]
  const [x, y] = [[260, 44], [212, 104], [150, 164], [128, 222]][step]
  return (
    <Frame say={say} h={304}>
      <path d="M210 60 H310 L480 246 H40 Z" className="fill-tint-5-soft" />
      <path d="M252 62 Q250 100 206 118 Q150 150 128 240 M268 62 Q272 100 314 118 Q370 150 392 240 M230 116 Q262 170 260 240" fill="none" strokeWidth="26" strokeLinecap="round" className="stroke-tint-5" opacity=".4" />
      {[[128, 'nerve'], [260, 'muscle'], [392, 'blood']].map(([a, t]) => <text key={t} x={a} y="262" textAnchor="middle" className={small}>{t}</text>)}
      <circle r="18" style={{ transform: `translate(${x}px, ${y}px)` }} className={`learn-move ${step === 3 ? 'fill-tint-2' : 'fill-tint-4'}`} />
      {step === 3 && <path d="M112 214 L88 200 M144 214 L168 200 M112 230 L90 240 M144 230 L166 240" strokeWidth="5" strokeLinecap="round" className="learn-in stroke-tint-2" />}
    </Frame>
  )
}

export function GeneLab() {
  const [id, setId] = useState<string>(GENES[0].id)
  const g = GENES.find((x) => x.id === id)!, all = ['housekeeping', 'neurofilament', 'globin', 'insulin']
  return (
    <div className="space-y-3">
      <Chips label="Cell" value={id} onChange={setId} options={GENES.map((x, i) => ({ id: x.id, label: x.id, color: [2, 7, 5][i] }))} />
      <svg viewBox="0 0 520 170" className={SVG} role="img" aria-label={`on: ${g.on.join(', ')}`}><path d="M20 92 H500" strokeWidth="8" className="stroke-tint-12" />{all.map((n, i) => { const on = (g.on as readonly string[]).includes(n); return <g key={n}><rect x={30 + i * 118} y="70" width="106" height="44" rx="10" className={`learn-move ${on ? 'fill-tint-5' : 'fill-tint-12'}`} opacity={on ? 1 : 0.6} /><text x={83 + i * 118} y="96" textAnchor="middle" className={mark}>{n}</text><text x={83 + i * 118} y="52" textAnchor="middle" style={{ fontSize: 24 }}>{on ? '💡' : '🔒'}</text><text x={83 + i * 118} y="142" textAnchor="middle" className={small}>{on ? 'on' : 'locked'}</text></g> })}</svg>
      <p className={note}>The <b>same</b> DNA in all three. Transcription factors and closed chromatin decide what’s read.</p>
    </div>
  )
}

export function PotencyLab() {
  const [i, setI] = useState(0)
  const p = POTENCY[i], ALL = [['placenta', '🩸'], ['nerve', '🧠'], ['blood', '🔴'], ['gut', '🌀'], ['sperm', '🏊']] as const
  const can = (t: string) => (p.can as readonly string[]).includes(t) || (t === 'sperm' && i < 2)
  return (
    <div className="space-y-3">
      <Chips label="Potency" value={String(i)} onChange={(v) => setI(+v)} options={POTENCY.map((x, k) => ({ id: String(k), label: x.id, color: [2, 1, 7, 12][k] }))} />
      <svg viewBox="0 0 520 220" className={SVG} role="img" aria-label={p.line}>{ALL.map(([t, e], k) => { const x = 60 + k * 100, on = can(t); return <g key={t} opacity={on ? 1 : 0.22}><path d={`M260 66 L${x} 128`} strokeWidth="5" className={on ? 'stroke-tint-5' : 'stroke-tint-12'} /><circle cx={x} cy="152" r="28" strokeWidth="4" className={on ? 'fill-tint-5-soft stroke-tint-5' : 'fill-surface stroke-tint-12'} /><text x={x} y="161" textAnchor="middle" style={{ fontSize: 24 }}>{e}</text><text x={x} y="204" textAnchor="middle" className={small}>{t}</text></g> })}<circle cx="260" cy="44" r="28" className="fill-tint-4" /></svg>
      <p className={note}><b>{p.line}</b> Who: {p.who}.</p>
    </div>
  )
}

const FC = { A: 'fill-tint-7', B: 'fill-tint-6', C: 'fill-tint-1' } as const
export function GradientLab() {
  const [s, setS] = useState(1)
  const [x, setX] = useState(60)
  const f = fate(amount(x, s))
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 150" className={SVG} role="img" aria-label={`at ${x} micrometers: fate ${f}`}><circle cx="24" cy="60" r="16" className="fill-tint-4" />{Array.from({ length: 17 }, (_, i) => { const d = i * 10, k = fate(amount(d, s)) as 'A' | 'B' | 'C'; return <circle key={i} cx={62 + i * 26.5} cy="60" r="12" strokeWidth="5" className={`learn-move ${FC[k]} ${d === x ? 'stroke-ink' : 'stroke-surface'}`} /> })}<text x="24" y="100" textAnchor="middle" className={small}>source</text><text x={62 + (x / 10) * 26.5} y="100" textAnchor="middle" className={label}>{f}</text><text x="260" y="136" textAnchor="middle" className={small}>red: much, fate A. yellow: medium, B. blue: little, C.</text></svg>
      <Slider label="Place of the cell" value={x} min={0} max={160} step={10} unit=" µm" onChange={setX} color={6} />
      <Slider label="Strength of the source" value={s} min={1} max={4} step={1} unit=" ×" onChange={setS} color={4} />
      <p className={note}>The cell measures <b>{(amount(x, s) * 100).toFixed(0)}</b> (source at strength 1 = 100) and becomes <b>{f}</b>. Same molecule, different amount, different fate. <span className="text-muted">Made-up tissue.</span></p>
    </div>
  )
}

export function LensSteps({ step }: { step: number }) {
  const say = ['the optic vesicle grows toward the skin', 'it signals: “become a lens!”', 'the skin folds in, the vesicle becomes a cup', 'lens and eye cup, made for each other'][step]
  return (
    <Frame say={say} h={260}>
      <path d={step < 2 ? 'M380 20 V228' : step === 2 ? 'M380 20 V84 Q300 124 380 164 V228' : 'M380 20 V228'} fill="none" strokeWidth="15" strokeLinejoin="round" className="stroke-tint-1" /><text x="400" y="40" className={small}>skin</text>
      <path d={step < 2 ? 'M20 100 H150 Q220 30 316 62 Q352 124 316 186 Q220 218 150 148 H20' : 'M20 100 H150 Q220 24 340 52 Q236 124 340 196 Q220 224 150 148 H20'} fill="none" strokeWidth="15" strokeLinecap="round" strokeLinejoin="round" className="stroke-tint-2" /><text x="30" y="88" className={small}>brain</text>
      {step === 1 && [96, 124, 152].map((y) => <path key={y} d={`M344 ${y} h20 m-8 -7 l8 7 l-8 7`} fill="none" strokeWidth="4" strokeLinecap="round" className="learn-in stroke-tint-7" />)}
      {step === 2 && <path d="M330 124 h-34 m8 -7 l-8 7 l8 7" fill="none" strokeWidth="4" strokeLinecap="round" className="learn-in stroke-tint-7" />}
      {step === 3 && <ellipse cx="338" cy="124" rx="22" ry="36" strokeWidth="6" className="learn-in fill-tint-1-soft stroke-tint-1" />}
    </Frame>
  )
}

export function CompetenceLab() {
  const [sig, setSig] = useState('yes')
  const [rec, setRec] = useState('yes')
  const ok = sig === 'yes' && rec === 'yes', o = [{ id: 'yes', label: 'yes', color: 5 }, { id: 'no', label: 'no', color: 7 }]
  return (
    <div className="space-y-3">
      <p className="text-sm font-semibold text-ink">Is the inducer sending its signal?</p><Chips label="Signal" value={sig} onChange={setSig} options={o} />
      <p className="text-sm font-semibold text-ink">Does the skin cell have the receptor?</p><Chips label="Receptor" value={rec} onChange={setRec} options={o} />
      <svg viewBox="0 0 520 150" className={SVG} role="img" aria-label={ok ? 'lens' : 'stays skin'}><circle cx="100" cy="74" r="42" className="fill-tint-2" /><text x="100" y="79" textAnchor="middle" className={mark}>inducer</text>{sig === 'yes' && [166, 194, 222].map((x) => <circle key={x} cx={x} cy="74" r="8" className="learn-in fill-tint-7" />)}{rec === 'yes' && <path d="M300 56 h-22 v36 h22" fill="none" strokeWidth="8" strokeLinejoin="round" className="learn-in stroke-tint-4" />}<circle cx="352" cy="74" r="48" strokeWidth="5" className={ok ? 'learn-move fill-tint-1 stroke-tint-1' : 'learn-move fill-tint-12-soft stroke-tint-12'} /><text x="352" y="79" textAnchor="middle" className={ok ? mark : small}>{ok ? 'lens' : 'stays skin'}</text></svg>
      <p className={note}>{ok ? 'Signal and receptor: induction works.' : rec === 'no' ? 'Without a receptor the cell isn’t competent. It doesn’t hear a thing.' : 'Nobody calls, so nothing happens.'}</p>
    </div>
  )
}

export function HandSteps({ step }: { step: number }) {
  const say = ['week 6: a paddle', 'signals mark the cells between the rays', 'apoptosis: they die in an orderly way', 'week 8: five free fingers'][step]
  const F = [-56, -28, 0, 28, 56]
  return (
    <Frame say={say} h={260}>
      <path d="M212 226 V170 Q168 130 178 84 Q206 26 260 24 Q314 26 342 84 Q352 130 308 170 V226 Z" className={`learn-move fill-tint-3`} opacity={step === 3 ? 0 : step === 2 ? 0.35 : 1} />
      {step > 1 && <path d="M212 226 V170 Q200 158 200 142 H320 Q320 158 308 170 V226 Z" className="learn-in fill-tint-3" />}
      {F.map((a) => <path key={a} d={`M${260 + a * 0.8} 150 L${260 + a * 1.4} ${46 + Math.abs(a) * 0.45}`} strokeWidth={step > 1 ? 21 : 9} strokeLinecap="round" className={`learn-move ${step > 1 ? 'stroke-tint-3' : 'stroke-surface'}`} />)}
      {(step === 1 || step === 2) && [-46, -15, 15, 46].flatMap((a) => [60, 84, 108].map((y) => <text key={`${a}${y}`} x={260 + a * (1.45 - y * 0.004)} y={y + 6} textAnchor="middle" className="learn-in fill-ink text-[17px] font-bold">{step === 1 ? '•' : '✕'}</text>))}
    </Frame>
  )
}

export function MigrateSteps({ step }: { step: number }) {
  const say = ['a crest cell lets go of its neighbors', 'it feels its way along the path (matrix)', 'attractants call, repellents block', 'arrived: a pigment cell in the skin'][step]
  const x = [110, 220, 320, 420][step]
  return (
    <Frame say={say} h={220}>
      <path d="M20 150 H500" strokeWidth="7" strokeDasharray="4 11" strokeLinecap="round" className="stroke-tint-6" />{[34, 66].map((a) => <circle key={a} cx={a} cy="122" r="17" strokeWidth="4" className="fill-tint-4-soft stroke-tint-4" />)}
      {step >= 2 && <><g className="learn-in">{[[446, 92], [470, 74], [482, 104], [456, 58], [420, 72]].map(([a, b]) => <circle key={a} cx={a} cy={b} r="5" className="fill-tint-5" />)}</g><g className="learn-in">{[230, 262, 294].map((a) => <path key={a} d={`M${a} 34 l14 14 m0 -14 l-14 14`} strokeWidth="5" strokeLinecap="round" className="stroke-tint-7" />)}</g></>}
      <g className="learn-move" style={{ transform: `translate(${x}px, 122px)` }}>{step === 3 ? <path d="M-30 10 L-8 -4 L-24 -26 L0 -10 L22 -28 L10 -4 L32 8 L8 12 L0 24 L-8 12 Z" className="fill-ink" /> : <path d="M-22 12 Q-24 -18 0 -18 Q22 -18 44 12 Z" className="fill-tint-4" />}</g>
    </Frame>
  )
}

export function RegrowLab() {
  const [i, setI] = useState(1)
  const r = REGROW[i]
  return (
    <div className="space-y-3">
      <Chips label="Who?" value={String(i)} onChange={(v) => setI(+v)} options={REGROW.map((x, k) => ({ id: String(k), label: x.id, color: [5, 5, 4, 6, 3, 7][k] }))} />
      <svg viewBox="0 0 520 130" className={SVG} role="img" aria-label={r.line}><text x="80" y="86" textAnchor="middle" style={{ fontSize: 58 }}>{r.id === 'liver' ? '🟤' : r.icon}</text><rect x="160" y="54" width="320" height="24" rx="12" className="fill-tint-12-soft" /><rect x="160" y="54" width={3.2 * r.pct} height="24" rx="12" className={`learn-move ${r.pct > 60 ? 'fill-tint-5' : r.pct > 10 ? 'fill-tint-6' : 'fill-tint-7'}`} /><text x="160" y="40" className={small}>power to regrow (rough picture)</text><text x="160" y="104" className={small}>hardly</text><text x="480" y="104" textAnchor="end" className={small}>completely</text></svg>
      <p className={note}>{r.line}</p>
    </div>
  )
}

export function TelomereLab() {
  const [n, setN] = useState(20)
  const [t, setT] = useState('off')
  const on = t === 'on', old = senescent(n, on)
  return (
    <div className="space-y-3">
      <Chips label="Telomerase" value={t} onChange={setT} options={[{ id: 'off', label: 'telomerase off', color: 12 }, { id: 'on', label: 'telomerase on', color: 5 }]} />
      <Chart title="Telomere length" xLabel="divisions" yLabel="thousand base pairs" x={[0, 80]} y={[0, 12]} vLines={[{ at: n }]} hLines={[{ at: 5, label: 'stop' }]} series={[{ id: 't', label: on ? 'with telomerase' : 'without telomerase', tint: on ? 5 : 7, points: sample((x) => telomere(x, on), 0, 80, 80) }]} />
      <Slider label="Divisions" value={n} min={0} max={80} step={5} onChange={setN} color={7} />
      <p className={note}>{on ? 'Germ cells, embryonic cells and most tumors: the ends are refilled. No limit.' : old ? 'Critically short. The cell stops for good: senescence. Alive, but no longer dividing.' : 'With each copy a bit of the end is lost.'} <span className="text-muted">Numbers simplified.</span></p>
    </div>
  )
}

export function BeadTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. How far from the bead each fate reaches. Made up for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line">{['Trial', 'Morphogen in the bead', 'Fate A up to (µm)', 'Fate B up to (µm)'].map((t) => <th key={t} scope="col" className="px-1 py-1.5 text-left align-top">{t}</th>)}</tr></thead><tbody>{BEADS.map((b) => <tr key={b.id} className="border-b border-line/60"><th scope="row" className="px-1 py-1.5 text-left">{b.id}</th><td className="px-1 py-1.5">{b.src} ×</td><td className="px-1 py-1.5">{b.a || 'none'}</td><td className="px-1 py-1.5">{b.b || 'none'}</td></tr>)}</tbody></table>
    </figure>
  )
}
