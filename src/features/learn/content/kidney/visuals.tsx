import { useState, type ReactNode } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { SortLab } from '../../SortLab'
import { BACK, CLEAR, conc, excreted, filtered, glom, HORM, liters, lost, MAX, net, TAPS } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Line = ({ d, c, w = 9 }: { d: string; c: string; w?: number }) => <path d={d} fill="none" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" className={c} />

export const BackLab = () => <SortLab label="Substance" cards={BACK} options={['All back', 'Mostly back', 'Never filtered', 'Extra pushed in']} />
export const HormoneLab = () => <SortLab label="Situation" cards={HORM} options={['ADH', 'Aldosterone', 'ANP', 'EPO', 'Renin']} />

/** The nephron; `on` lights one part. */
function Nephron({ on }: { on?: string }) {
  const dim = (k: string) => (on && on !== k ? 'opacity-30' : '')
  return (
    <>
      <rect width="520" height="130" className="fill-tint-7-soft" opacity=".6" /><rect y="130" width="520" height="150" className="fill-tint-4-soft" /><text x="508" y="20" textAnchor="end" className={small}>cortex</text><text x="508" y="150" textAnchor="end" className={small}>medulla (salty)</text>
      <g className={dim('glom')}><path d="M0 44 H48 Q60 46 62 60 M62 96 Q58 112 46 114 H0" fill="none" strokeWidth="9" className="stroke-tint-7" /><path d="M108 46 A38 38 0 1 0 108 108" fill="none" strokeWidth="6" className="stroke-tint-6" /><path d="M62 60 q26 -14 26 6 t-20 12 q24 -8 24 10 t-30 8" fill="none" strokeWidth="7" className="stroke-tint-7" /></g>
      <Line d="M108 62 H130 Q142 62 140 48 Q138 32 154 34 Q168 36 164 60 Q162 82 178 82 Q194 82 190 58 Q190 40 204 42 Q216 44 216 66 V130" c={`stroke-tint-6 ${dim('prox')}`} w={11} />
      <Line d="M216 130 V232 Q216 254 236 254" c={`stroke-tint-1 ${dim('desc')}`} w={8} /><Line d="M236 254 Q258 254 258 232 V108" c={`stroke-tint-2 ${dim('asc')}`} w={11} />
      <Line d="M258 108 V66 Q258 44 274 46 Q290 48 286 72 Q284 92 300 92 Q316 92 314 68 Q314 46 330 46 Q346 46 346 66 H386" c={`stroke-tint-5 ${dim('dist')}`} w={11} /><Line d="M390 40 V268" c={`stroke-tint-3 ${dim('coll')}`} w={15} />
    </>
  )
}

export function NephronSteps({ step }: { step: number }) {
  const [on, say, tag, x, y] = ([[undefined, 'one nephron of about a million', '', 0, 0], ['glom', 'glomerulus and Bowman’s capsule: press through', 'filter', 108, 124], ['prox', 'proximal tubule: most comes back', '≈ 70% back', 104, 116], ['desc', 'descending limb: water out', 'H₂O', 162, 206], ['asc', 'ascending limb: salt out, no water', 'NaCl', 276, 210], ['dist', 'distal tubule: fine tuning', 'Na⁺, K⁺, H⁺', 278, 122], ['coll', 'collecting duct: ADH decides about water', 'H₂O?', 410, 220]] as const)[step]
  return <Frame say={say} h={310}><Nephron on={on} />{tag && <text key={tag} x={x} y={y} className="learn-in fill-ink text-[17px] font-bold">{tag}</text>}</Frame>
}

export function FilterLab() {
  const [i, setI] = useState('0')
  const t = TAPS[+i], g = Math.round(glom(t.aff, t.eff)), n = net(g, t.cap, t.prot), w = (v: number) => v * 3.4
  return (
    <div className="space-y-3">
      <Chips label="Change" value={i} onChange={setI} options={TAPS.map((x, k) => ({ id: String(k), label: x.id, color: [5, 7, 3, 4, 6][k] }))} />
      <svg viewBox="0 0 520 250" className={SVG} role="img" aria-label={`net pressure ${n}`}>
        <Line d="M20 60 H130" c="stroke-tint-7" w={+i === 1 ? 10 : 24} /><Line d="M250 60 H360" c="stroke-tint-7" w={+i === 2 ? 8 : 20} /><circle cx="190" cy="60" r="46" className="fill-tint-7-soft stroke-tint-6" strokeWidth="6" /><path d="M150 60 q18 -34 34 0 t32 0 q8 -16 16 0" fill="none" strokeWidth="10" className="stroke-tint-7" /><text x="20" y="28" className={small}>afferent (in)</text><text x="272" y="28" className={small}>efferent (out)</text>
        {([['blood pushes out', g, 'fill-tint-7'], ['capsule pushes back', t.cap, 'fill-tint-6'], ['proteins pull back', t.prot, 'fill-tint-1']] as const).map(([a, v, c], k) => <g key={a}><text x="176" y={144 + k * 28} textAnchor="end" className={small}>{a}</text><rect x="184" y={130 + k * 28} width={w(v)} height="18" rx="5" className={`learn-move ${c}`} /><text x={192 + w(v)} y={145 + k * 28} className={label}>{v}</text></g>)}
        <text x="260" y="236" textAnchor="middle" className="fill-ink text-[18px] font-bold">left to filter: {n} mm Hg</text>
      </svg>
      <p className={note}>{t.say} <span className="text-muted">Typical values. The real kidney dampens such changes.</span></p>
    </div>
  )
}

export function SugarLab() {
  const [g, setG] = useState(100)
  return (
    <div className="space-y-3">
      <Chart title="Glucose in the kidney" xLabel="blood glucose (mg/dL)" yLabel="mg per minute" x={[0, 600]} y={[0, 800]} vLines={[{ at: g }]} series={[{ id: 'f', label: 'filtered', tint: 6, points: sample(filtered, 0, 600, 60) }, { id: 'b', label: 'taken back', tint: 5, points: sample((x) => Math.min(MAX, filtered(x)), 0, 600, 60) }, { id: 'u', label: 'in the urine', tint: 7, points: sample(lost, 0, 600, 60) }]} />
      <Slider label="Blood glucose" value={g} min={60} max={600} step={20} unit=" mg/dL" onChange={setG} color={6} />
      <p className={note}>{lost(g) === 0 ? 'All of it is brought back. The carriers still have seats free.' : <><b>{Math.round(lost(g))} mg a minute</b> miss the bus: all carriers are full. The sugar holds on to water, so a lot of urine and thirst. That’s untreated diabetes.</>} <span className="text-muted">Simplified: in reality the first sugar shows up from about 180 to 200, since not all nephrons are alike.</span></p>
    </div>
  )
}

export function BalanceSumLab() {
  const [f, setF] = useState(100), [r, setR] = useState(60), [s, setS] = useState(10)
  const b = Math.min(r, f), e = excreted(f, b, s)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 170" className={SVG} role="img" aria-label={`${e} leaves`}><rect y="18" width="520" height="38" className="fill-tint-7-soft" /><text x="14" y="42" className={label}>blood</text><rect y="98" width="520" height="38" className="fill-tint-6-soft" /><text x="14" y="122" className={label}>tubule</text>
        {([[130, f, true, 'stroke-tint-4'], [250, b, false, 'stroke-tint-5'], [370, s, true, 'stroke-tint-2']] as const).map(([x, v, down, c]) => v > 0 && <path key={x} d={down ? `M${x} 50 V104 m-9 -10 l9 10 l9 -10` : `M${x} 104 V50 m-9 10 l9 -10 l9 10`} fill="none" strokeWidth={3 + v / 14} className={c} />)}
        <text x="146" y="82" className={label}>{f}</text><text x="266" y="82" className={label}>{b}</text><text x="386" y="82" className={label}>{s}</text><text x="506" y="122" textAnchor="end" className={label}>out: {e}</text><text x="260" y="160" textAnchor="middle" className={label}>{f} − {b} + {s} = {e}</text></svg>
      <Slider label="Filtered" value={f} min={0} max={120} step={10} onChange={setF} color={4} /><Slider label="Reabsorbed" value={r} min={0} max={120} step={10} onChange={setR} color={5} /><Slider label="Secreted" value={s} min={0} max={60} step={10} onChange={setS} color={2} />
      <p className={note}>{e === 0 ? 'Nothing leaves: like glucose in healthy people.' : e > f ? 'More leaves than was filtered! Only secretion can do that.' : 'You can’t take back more than was filtered.'}</p>
    </div>
  )
}

export function LoopSteps({ step }: { step: number }) {
  const say = ['the filtrate arrives as salty as blood: 300', 'down: water leaves, it gets saltier', 'at the bottom: 1200', 'up: salt goes out, water can’t follow', 'on top it’s thinner than blood: 100', 'the salty medulla waits for the collecting duct'][step]
  const n = [300, 700, 1200, 500, 100, 1200][step], [x, y] = [[150, 52], [150, 140], [205, 246], [260, 150], [260, 52], [400, 250]][step]
  return (
    <Frame say={say} h={330}>
      {[0, 1, 2, 3].map((i) => <rect key={i} y={70 + i * 56} width="520" height={i === 3 ? 60 : 56} className="fill-tint-4" opacity={0.08 + i * 0.1} />)}{[300, 600, 900, 1200].map((v, i) => <text key={v} x="508" y={104 + i * 56} textAnchor="end" className={small}>{v}</text>)}<text x="508" y="54" textAnchor="end" className={small}>outside</text>
      <Line d="M150 20 V230 Q150 262 180 262 H190" c="stroke-tint-1" w={12} /><Line d="M190 262 H230 Q260 262 260 230 V20" c="stroke-tint-2" w={18} /><Line d="M400 20 V286" c="stroke-tint-3" w={18} />
      {step >= 1 && [100, 150, 200].map((v) => <g key={v} className="learn-in"><path d={`M140 ${v} H96 m9 -7 l-9 7 l9 7`} fill="none" strokeWidth="4" className="stroke-tint-1" />{v === 150 && <text x="88" y="155" textAnchor="end" className={label}>H₂O</text>}</g>)}
      {step >= 3 && [100, 150, 200].map((v) => <g key={v} className="learn-in"><path d={`M272 ${v} H306 m-9 -7 l9 7 l-9 7`} fill="none" strokeWidth="4" className="stroke-tint-2" />{v === 150 && <text x="312" y="155" className={label}>NaCl</text>}</g>)}
      {step === 5 && <g className="learn-in"><path className="stroke-tint-1" d="M388 200 H354 m9 -7 l-9 7 l9 7" fill="none" strokeWidth="4" /><text x="372" y="188" textAnchor="middle" className={label}>H₂O</text></g>}
      <g className="learn-move" style={{ transform: `translate(${x}px, ${y}px)` }}><rect x="-28" y="-15" width="56" height="30" rx="15" className="fill-ink" /><text y="6" textAnchor="middle" className="fill-surface text-[15px] font-bold">{n}</text></g>
    </Frame>
  )
}

export function AdhLab() {
  const [a, setA] = useState(50)
  const c = conc(a), l = liters(a)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 220" className={SVG} role="img" aria-label={`${l.toFixed(1)} liters a day`}>
        <rect width="250" height="220" className="fill-tint-4-soft" /><path d="M96 14 V196 M154 14 V196" strokeWidth="9" className="stroke-tint-3" />{Array.from({ length: Math.round(a / 20) }, (_, i) => <g key={i} className="learn-in"><rect x="146" y={34 + i * 32} width="16" height="16" rx="4" className="fill-tint-1" /><path d={`M128 ${42 + i * 32} H196 m-9 -7 l9 7 l-9 7`} fill="none" strokeWidth="4" className="stroke-tint-1" /></g>)}<text x="125" y="213" textAnchor="middle" className={small}>collecting duct</text><text x="200" y="24" className={small}>salty</text>
        <path d="M300 30 V180 Q300 194 314 194 H386 Q400 194 400 180 V30" fill="none" strokeWidth="6" className="stroke-tint-12" /><rect x="304" y={190 - l * 15} width="92" height={l * 15} className="learn-move fill-tint-6" opacity={0.25 + (c / 1200) * 0.75} /><text x="414" y="100" className="fill-ink text-[20px] font-bold">{l.toFixed(1)} L</text><text x="414" y="122" className={small}>urine a day</text><text x="414" y="152" className={label}>{Math.round(c)}</text><text x="414" y="170" className={small}>mOsm/L</text>
      </svg>
      <Slider label="ADH" value={a} min={0} max={100} step={10} unit="%" onChange={setA} color={1} />
      <p className={note}>{a < 20 ? 'Hardly any channels: water stays in the tube. Lots of pale urine. After three glasses of water, after alcohol, or with no ADH at all (diabetes insipidus).' : a > 70 ? 'Many channels (aquaporins): the salty medulla sucks water out. Little, dark urine. In the desert.' : 'An ordinary day.'} <span className="text-muted">Model: 600 mOsm of waste a day has to leave.</span></p>
    </div>
  )
}

export function RaasSteps({ step }: { step: number }) {
  const B: [number, number, string, string, string][] = [[20, 20, 'pressure drops', 'fill-tint-7', 'the kidney senses it'], [280, 20, 'renin', 'fill-tint-6', 'from the kidney'], [280, 106, 'angiotensin I', 'fill-tint-4', 'from angiotensinogen'], [20, 106, 'angiotensin II', 'fill-tint-3', 'by ACE, in the lung'], [20, 192, 'vessels narrow', 'fill-tint-2', 'at once'], [280, 192, 'aldosterone', 'fill-tint-5', 'Na⁺ and water back']]
  const say = ['a pressure drop, say after losing blood', 'the kidney releases renin', 'renin cuts angiotensinogen from the liver', 'ACE makes it sharp', 'first effect: narrow vessels', 'second effect: keep salt and water'][step]
  const A = ['M226 48 H272 m-9 -7 l9 7 l-9 7', 'M382 80 V100 m-7 -8 l7 8 l7 -8', 'M276 134 H230 m9 -7 l-9 7 l9 7', 'M122 166 V186 m-7 -8 l7 8 l7 -8', 'M226 152 L276 198 m-12 -1 l12 1 l-1 -12']
  return <Frame say={say} h={300}>{B.slice(0, step + 1).map(([x, y, t, c, s]) => <g key={t} className="learn-in"><rect x={x} y={y} width="204" height="56" rx="16" className={c} /><text x={x + 102} y={y + 25} textAnchor="middle" className="fill-surface text-[16px] font-bold">{t}</text><text x={x + 102} y={y + 44} textAnchor="middle" className="fill-surface text-[13px] font-semibold">{s}</text></g>)}{A.slice(0, step).map((d) => <path key={d} d={d} fill="none" strokeWidth="5" className="learn-in stroke-ink" />)}</Frame>
}

export function PhKidneyLab() {
  const [p, setP] = useState('0')
  const acid = p === '0'
  return (
    <div className="space-y-3">
      <p className="text-sm font-semibold text-ink">The blood is</p>
      <Chips label="Blood" value={p} onChange={setP} options={[{ id: '0', label: 'too acidic', color: 7 }, { id: '1', label: 'too basic', color: 1 }]} />
      <svg viewBox="0 0 520 200" className={SVG} role="img" aria-label={acid ? 'acid out, bicarbonate back' : 'bicarbonate out'}>
        <rect width="130" height="200" className="fill-tint-7-soft" /><rect x="390" width="130" height="200" className="fill-tint-6-soft" /><rect x="150" y="16" width="220" height="168" rx="16" className="fill-tint-3-soft stroke-tint-3" strokeWidth="5" /><text x="65" y="190" textAnchor="middle" className={small}>blood</text><text x="455" y="190" textAnchor="middle" className={small}>urine</text>
        <text x="260" y="48" textAnchor="middle" className={label}>CO₂ + H₂O</text><path d="M260 56 V76 m-7 -8 l7 8 l7 -8" fill="none" strokeWidth="4" className="stroke-ink" /><text x="274" y="70" className={small}>enzyme*</text><text x="260" y="98" textAnchor="middle" className={label}>HCO₃⁻ + H⁺</text>
        <g key={p} className="learn-in"><path d={acid ? 'M300 122 H430 m-10 -8 l10 8 l-10 8' : 'M220 122 H90 m10 -8 l-10 8 l10 8'} fill="none" strokeWidth="6" className="stroke-tint-7" /><text x={acid ? 455 : 65} y="128" textAnchor="middle" className={label}>H⁺</text><path d={acid ? 'M220 154 H90 m10 -8 l-10 8 l10 8' : 'M300 154 H430 m-10 -8 l10 8 l-10 8'} fill="none" strokeWidth="6" className="stroke-tint-1" /><text x={acid ? 60 : 462} y="160" textAnchor="middle" className={label}>HCO₃⁻</text></g>
      </svg>
      <p className={note}>{acid ? 'Acid into the urine, bicarbonate into the blood. The urine turns sour.' : 'The other way round: bicarbonate leaves.'} Lungs react in <b>minutes</b> (CO₂), kidneys take <b>hours to days</b>, but they’re thorough. <span className="text-muted">*carbonic anhydrase</span></p>
    </div>
  )
}

export function BladderSteps({ step }: { step: number }) {
  const r = [44, 70, 60, 46][step], inner = step >= 2, outer = step === 3
  return (
    <Frame say={['ureters bring urine, drop by drop', 'full: stretch receptors call', 'reflex: the detrusor squeezes, the inner gate opens', 'your decision: the outer gate opens'][step]} h={310}>
      <Line d="M130 14 Q140 80 250 130 M390 14 Q380 80 270 130" c="stroke-tint-4" w={9} /><ellipse cx="260" cy={192 - r} rx={r * 1.25} ry={r} className={`learn-move ${step === 2 ? 'stroke-tint-7' : 'stroke-tint-3'} fill-tint-6`} strokeWidth={step === 2 ? 14 : 8} />
      <path d="M244 194 V272 M276 194 V272" strokeWidth="6" className="stroke-tint-3" />{outer && <path className="learn-in stroke-tint-6" d="M260 184 V276" strokeWidth="14" />}
      {([[210, inner, 'inner gate: smooth, reflex', 'stroke-tint-2'], [250, outer, 'outer gate: skeletal, yours', 'stroke-tint-1']] as const).map(([y, o, t, c]) => <g key={y}><path d={o ? `M222 ${y} H246 M274 ${y} H298` : `M222 ${y} H298`} strokeWidth="13" className={c} /><text x="312" y={y + 5} className={small}>{t}</text></g>)}
    </Frame>
  )
}

export function ClearTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Urine flow: 1 mL/min. Made up for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line">{['Substance', 'Plasma (mg/mL)', 'Urine (mg/mL)'].map((t) => <th key={t} scope="col" className="px-1 py-1.5 text-left">{t}</th>)}</tr></thead><tbody>{CLEAR.map((t) => <tr key={t.id} className="border-b border-line/60"><th scope="row" className="px-1 py-1.5 text-left">{t.id}</th><td className="px-1 py-1.5">{t.p}</td><td className="px-1 py-1.5">{t.u}</td></tr>)}</tbody></table>
    </figure>
  )
}
