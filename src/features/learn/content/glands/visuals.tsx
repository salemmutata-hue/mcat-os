import { useState, type ReactNode } from 'react'
import { Chips, Slider } from '@/features/lab/Controls'
import { calcitonin, GLANDS, pth, URINE, WATER } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const mark = 'fill-surface text-[14px] font-bold'
const Frame = ({ say, h = 310, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Dots = ({ at, c }: { at: [number, number][]; c: string }) => <g className="learn-in">{at.map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="6" className={c} />)}</g>

export function GlandMap() {
  const [id, setId] = useState('hyp')
  const g = GLANDS.find((x) => x.id === id)!
  const pick = (k: string) => ({ onClick: () => setId(k), opacity: k === id ? 1 : 0.55, className: 'cursor-pointer' })
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 430" className={SVG} role="img" aria-label={`Body with the ${g.name.toLowerCase()} highlighted`}>
        <path d="M260 8 q58 0 58 62 q0 36 -24 54 v24 q10 14 70 24 q40 10 46 60 l10 190 H100 l10 -190 q6 -50 46 -60 q60 -10 70 -24 v-24 q-24 -18 -24 -54 q0 -62 58 -62 Z" className="fill-tint-4-soft" />
        <path d="M216 62 q2 -38 46 -38 q42 0 44 36 q-2 26 -32 24 h-20 q-36 2 -38 -22 Z" className="fill-tint-12-soft" />
        <g {...pick('hyp')}><ellipse cx="260" cy="64" rx="17" ry="12" className="fill-tint-2" /></g>
        <g {...pick('pit')}><path d="M260 76 v9" strokeWidth="5" className="stroke-tint-7" /><circle cx="260" cy="92" r="9" className="fill-tint-7" /></g>
        <g {...pick('thy')}><path d="M260 142 q-6 -10 -20 -16 q-14 8 -8 28 q12 14 28 0 q16 14 28 0 q6 -20 -8 -28 q-14 6 -20 16 Z" className="fill-tint-5" /></g>
        <g {...pick('para')}>{[[238, 138], [238, 152], [282, 138], [282, 152]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="5.5" className="fill-tint-6 stroke-ink" strokeWidth="1.5" />)}</g>
        {[196, 324].map((x) => <ellipse key={x} cx={x} cy="296" rx="22" ry="34" className="fill-tint-12" opacity=".35" />)}
        <g {...pick('adr')}>{[196, 324].map((x) => <path key={x} d={`M${x - 22} 272 q22 -34 44 0 q-22 -14 -44 0 Z`} className="fill-tint-4" strokeWidth="3" />)}</g>
        <g {...pick('pan')}><path d="M226 262 q4 -20 26 -14 q32 8 58 -10 q12 2 8 14 q-26 24 -62 20 q-22 6 -30 -10 Z" className="fill-tint-1" /></g>
        <g {...pick('gon')}><circle cx="226" cy="370" r="13" className="fill-tint-3" /><circle cx="294" cy="370" r="13" className="fill-tint-3" /></g>
      </svg>
      <Chips label="Gland" value={id} onChange={setId} options={GLANDS.map((x) => ({ id: x.id, label: x.name, color: x.tint }))} />
      <div className={note}><p><strong>{g.name}.</strong> {g.job}</p><p className="mt-1"><strong>Makes or releases:</strong> {g.hormones}</p></div>
    </div>
  )
}

export function PituitarySteps({ step }: { step: number }) {
  const say = ['the pituitary hangs below the hypothalamus', 'front: messages by blood, on a private road', 'the front lobe makes its own hormones', 'back: nerve endings of the hypothalamus'][step]
  return (
    <Frame say={say}>
      <path d="M100 20 H420 Q410 90 292 104 H228 Q110 90 100 20 Z" className="fill-tint-2-soft stroke-tint-2" strokeWidth="4" /><text x="260" y="44" textAnchor="middle" className={label}>hypothalamus</text>
      <path d="M240 104 V150 Q120 146 126 214 Q140 270 238 258 V150" className="fill-tint-7-soft stroke-tint-7" strokeWidth="4" strokeLinejoin="round" /><path d="M280 104 V150 Q384 146 382 206 Q370 268 282 258 Q262 262 262 230 V104" className="fill-tint-1-soft stroke-tint-1" strokeWidth="4" strokeLinejoin="round" />
      <text x="116" y="170" textAnchor="end" className="fill-tint-7 text-[14px] font-semibold">front lobe</text><text x="396" y="170" className="fill-tint-1 text-[14px] font-semibold">back lobe</text>
      {(step === 1 || step === 2) && <g className="learn-in"><path d="M206 74 Q206 110 226 124 Q230 150 200 174 M206 74 q-16 -8 -30 0 M206 74 q10 -14 26 -8" fill="none" strokeWidth="8" strokeLinecap="round" className="stroke-tint-7" /><Dots at={[[182, 72], [206, 92], [222, 118], [222, 142]]} c="fill-tint-6" /><text x="96" y="120" textAnchor="end" className={small}>portal vessels</text></g>}
      {step === 2 && <><Dots at={[[160, 190], [186, 206], [164, 226], [204, 232], [150, 210], [184, 240]]} c="fill-tint-7" /><path d="M126 226 H74 m12 -8 l-13 8 l13 8" fill="none" strokeWidth="5" strokeLinecap="round" className="learn-in stroke-tint-7" /><text x="20" y="250" className={small}>into the blood</text></>}
      {step === 3 && <g className="learn-in">{[300, 330, 360].map((x, i) => <g key={x}><circle cx={x} cy={72 - i * 6} r="10" className="fill-tint-1" /><path d={`M${x} ${80 - i * 6} Q${268 + i * 3} 104 ${270 + i * 4} 150 Q${280 + i * 14} 190 ${290 + i * 26} 214`} fill="none" strokeWidth="4" className="stroke-tint-1" /></g>)}<Dots at={[[288, 226], [318, 230], [346, 222], [300, 242], [334, 244]]} c="fill-tint-4" /><path d="M378 230 H436 m-12 -8 l13 8 l-13 8" fill="none" strokeWidth="5" strokeLinecap="round" className="stroke-tint-4" /><text x="506" y="258" textAnchor="end" className={small}>ADH and oxytocin</text></g>}
    </Frame>
  )
}

export function WaterLab() {
  const [id, setId] = useState<keyof typeof WATER>('sweat')
  const w = WATER[id]
  const lamp = (x: number, on: boolean, t: string, sub: string) => <g><circle cx={x} cy="176" r="34" className={on ? 'fill-tint-6' : 'fill-tint-12-soft'} /><text x={x} y="182" textAnchor="middle" className={on ? mark : label}>{t}</text><text x={x} y="230" textAnchor="middle" className={small}>{on ? sub : 'low'}</text></g>
  const lvl = (x: number, v: number, t: string) => <g><rect x={x - 90} y="34" width="180" height="16" rx="8" className="fill-tint-1-soft" /><path d={`M${x} 28 V56`} strokeWidth="3" className="stroke-muted" /><circle cx={x + v * 66} cy="42" r="13" className="learn-move fill-tint-1" /><text x={x} y="82" textAnchor="middle" className={label}>{t}: {v > 0 ? 'high' : v < 0 ? 'low' : 'normal'}</text></g>
  return (
    <div className="space-y-3">
      <Chips label="What happened?" value={id} onChange={(x) => setId(x as keyof typeof WATER)} options={Object.entries(WATER).map(([k, v], i) => ({ id: k, label: v.name, color: [7, 4, 7, 1][i] }))} />
      <svg viewBox="0 0 520 250" className={SVG} role="img" aria-label={w.name}>{lvl(140, w.osm, 'saltiness')}{lvl(380, w.vol, 'blood volume')}<path d="M260 100 V124 m-10 -10 l10 12 l10 -12" fill="none" strokeWidth="5" strokeLinecap="round" className="stroke-ink" />{lamp(140, w.adh, 'ADH', 'kidney keeps water')}{lamp(380, w.aldo, 'Aldo', 'kidney keeps Na⁺ and water')}</svg>
      <p className={note}>{{ sweat: 'Both alarms ring: too salty and too little.', salt: 'Only the saltiness is wrong. ADH keeps water and makes you thirsty. Extra Na⁺ is the last thing you need.', blood: 'Nothing is too salty, but volume is missing. Aldosterone rises, and with a large loss so does ADH.', drink: 'Everything off: the kidney lets the water go.' }[id]}</p>
    </div>
  )
}

export function CalciumLab() {
  const [ca, setCa] = useState(2.4)
  const c = ca
  const [p, k] = [pth(c), calcitonin(c)]
  const row = (y: number, t: string, text: string) => <g><rect x="230" y={y} width="104" height="40" rx="12" className="fill-tint-12-soft" /><text x="282" y={y + 25} textAnchor="middle" className={label}>{t}</text>{p > 0.05 && <path d={`M342 ${y + 20} H${404} m-13 -9 l14 9 l-14 9`} fill="none" strokeWidth={2 + p * 7} strokeLinecap="round" strokeLinejoin="round" className="stroke-tint-6" />}<text x="230" y={y + 56} className="fill-muted text-[12px]">{p > 0.05 ? text : 'quiet'}</text></g>
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 260" className={SVG} role="img" aria-label={`Calcium ${c.toFixed(1)}, PTH ${Math.round(p * 100)} percent`}>
        {[['PTH', p, 'fill-tint-6', 40], ['calcitonin', k, 'fill-tint-5', 120]].map(([t, v, col, x]) => <g key={t as string}><rect x={x as number} y="30" width="46" height="170" rx="8" className="fill-surface" /><rect x={x as number} y={200 - (v as number) * 170} width="46" height={(v as number) * 170} rx="8" className={`learn-move ${col}`} /><text x={(x as number) + 23} y="222" textAnchor="middle" className={small}>{t as string}</text></g>)}
        {row(24, 'bone', 'is dissolved')}{row(100, 'kidney', 'keeps Ca²⁺, dumps phosphate')}{row(176, 'gut', 'takes up more, with vitamin D')}
        <rect x="424" y="24" width="72" height="192" rx="18" className="fill-tint-7-soft stroke-tint-7" strokeWidth="4" /><text x="460" y="112" textAnchor="middle" className={label}>blood</text><text x="460" y="134" textAnchor="middle" className="fill-ink text-[17px] font-bold">{c.toFixed(1)}</text>
      </svg>
      <Slider label="Calcium in the blood" value={ca} min={1.8} max={3} step={0.1} unit="mmol/L" onChange={setCa} color={7} hint="Normal is about 2.2 to 2.6" />
      <p className={note}>{c < 2.2 ? 'Too low: PTH opens three taps at once.' : c > 2.6 ? 'Too high: PTH is off. Calcitonin holds the osteoclasts back and lets the kidney give more calcium away, but in adults its role is small.' : 'Normal: a little PTH all the time.'} (The curves show the direction, not measured values.)</p>
    </div>
  )
}

export function SugarSteps({ step }: { step: number }) {
  const say = ['after a meal: sugar high, insulin', 'at night: sugar falling, glucagon', 'alarm: epinephrine and cortisol help'][step]
  const box = (x: number, y: number, t: string, c: string, w = 124) => <g><rect x={x - w / 2} y={y - 20} width={w} height="40" rx="13" className={c} /><text x={x} y={y + 5} textAnchor="middle" className={mark}>{t}</text></g>
  const ar = (d: string, c: string) => <path d={d} fill="none" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" className={`learn-in ${c}`} />
  return (
    <Frame say={say} h={290}>
      <rect x="30" y="104" width="460" height="54" rx="27" className="fill-tint-7-soft stroke-tint-7" strokeWidth="4" /><text x="60" y="136" className={small}>blood</text>
      {Array.from({ length: [16, 6, 14][step] }, (_, i) => <path key={i} d={`M${122 + i * 22} ${118 + (i % 3) * 9} l7 4 v8 l-7 4 l-7 -4 v-8 Z`} className="learn-in fill-tint-4" />)}
      {box(260, 44, step === 0 ? 'insulin (β)' : step === 1 ? 'glucagon (α)' : 'adrenal gland', step === 0 ? 'fill-tint-1' : step === 1 ? 'fill-tint-5' : 'fill-tint-2', 140)}
      {box(110, 214, 'liver', 'fill-tint-12')}{box(260, 214, 'muscle', 'fill-tint-12')}{box(410, 214, 'fat', 'fill-tint-12')}
      {step === 0 ? [110, 260, 410].map((x) => <g key={x}>{ar(`M${x} 160 V188 m-9 -11 l9 11 l9 -11`, 'stroke-tint-1')}</g>) : <>{ar('M110 192 V164 m-9 11 l9 -12 l9 12', step === 1 ? 'stroke-tint-5' : 'stroke-tint-2')}{step === 2 && ar('M410 192 V164 m-9 11 l9 -12 l9 12', 'stroke-tint-2')}</>}
      <text x="110" y="252" textAnchor="middle" className={small}>{step === 0 ? 'builds glycogen' : 'gives out glucose'}</text>{step === 0 && <text x="260" y="252" textAnchor="middle" className={small}>opens GLUT4</text>}<text x="410" y="252" textAnchor="middle" className={small}>{step === 0 ? 'stores fat' : step === 2 ? 'gives fatty acids' : ''}</text>
    </Frame>
  )
}

export function UrineTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Concentration of the urine (mOsm/kg). Practice data made for this passage.</figcaption>
      <table className="w-full text-xs text-ink sm:text-sm"><thead><tr className="border-b border-line text-left">{['Person', 'Start', '8 hours without water', 'After an injection of ADH'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{URINE.map((s) => <tr key={s.id} className="border-b border-line/60">{[s.id, s.before, s.dry, s.shot].map((v, k) => <td key={k} className="px-1 py-1.5">{v}</td>)}</tr>)}</tbody></table>
    </figure>
  )
}
