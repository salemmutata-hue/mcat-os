import { useState, type ReactNode } from 'react'
import { Chips, Slider } from '@/features/lab/Controls'
import { earDelay, EARS, pitchAt, placeOf } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const mark = 'fill-surface text-[13px] font-bold'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>

export function EarSteps({ step }: { step: number }) {
  const say = ['outer ear: collects', 'the eardrum trembles', 'three little bones hand it on', 'the oval window pushes the fluid', 'hair cells turn it into signals'][step]
  const on = (i: number, c: string) => (step === i ? c : 'fill-tint-12')
  return <Frame say={say} h={280}><path d="M112 58 C64 18 20 68 34 122 C42 152 62 160 64 190 C66 218 104 216 108 188 C110 170 120 164 120 152 V112 C118 92 122 68 112 58 Z" className={step === 0 ? 'fill-tint-4' : 'fill-tint-4-soft'} /><path d="M118 114 H222 V150 H118 Z" className={step === 0 ? 'fill-tint-4' : 'fill-tint-4-soft'} />{step === 0 && [0, 1, 2].map((i) => <path key={i} d={`M${16 + i * 12} 102 q12 28 0 56`} fill="none" strokeWidth="5" strokeLinecap="round" className="learn-in stroke-tint-1" />)}<path d="M226 102 Q238 132 226 162" fill="none" strokeWidth="8" strokeLinecap="round" className={step === 1 ? 'stroke-tint-7' : 'stroke-tint-12'} /><path d="M238 130 L262 104 L268 146" fill="none" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" className={step === 2 ? 'stroke-tint-2' : 'stroke-tint-12'} /><path d="M270 128 L292 122 L292 142" fill="none" strokeWidth="10" strokeLinecap="round" strokeLinejoin="round" className={step === 2 ? 'stroke-tint-2' : 'stroke-tint-12'} /><path d="M296 142 L322 132 L322 154 Z" fill="none" strokeWidth="6" strokeLinejoin="round" className={step === 2 ? 'stroke-tint-2' : 'stroke-tint-12'} />{step === 2 && <text x="280" y="82" textAnchor="middle" className={small}>hammer, anvil, stirrup</text>}<ellipse cx="332" cy="143" rx="6" ry="17" className={on(3, 'fill-tint-7')} /><path d="M338 132 C420 118 470 160 440 198 C414 226 360 210 370 176 C380 150 424 156 420 180 C416 194 396 190 398 180" fill="none" strokeWidth="17" strokeLinecap="round" className={step >= 3 ? 'stroke-tint-1' : 'stroke-tint-12'} />{step === 4 && <path d="M338 132 C420 118 470 160 440 198 C414 226 360 210 370 176 C380 150 424 156 420 180" fill="none" strokeWidth="5" strokeDasharray="2 7" className="learn-in stroke-tint-6" />}<text x="410" y="106" textAnchor="middle" className={small}>cochlea</text>{step === 1 && <text x="228" y="88" textAnchor="middle" className={small}>eardrum</text>}</Frame>
}

export function HairSteps({ step }: { step: number }) {
  const say = ['at rest: the hairs stand still', 'the membrane swings, the hairs bend', 'K⁺ flows IN: depolarized', 'Ca²⁺ in, transmitter out, nerve fires'][step]
  const lean = step >= 1 ? 16 : 0
  return <Frame say={say} h={290}><rect x="40" y="24" width="440" height="66" rx="12" className="fill-tint-4-soft" /><text x="104" y="44" textAnchor="middle" className={small}>fluid rich in K⁺</text>{[0, 1, 2, 3].map((i) => <circle key={i} cx={step >= 2 ? 228 + i * 18 : 130 + i * 74} cy={step >= 2 ? 118 + (i % 2) * 18 : 66} r="9" className="learn-move fill-tint-4" />)}<rect x="196" y="98" width="120" height="122" rx="34" className={step >= 2 ? 'fill-tint-7' : 'fill-tint-12'} opacity=".55" />{[0, 1, 2].map((i) => <path key={i} d={`M${226 + i * 30} 102 L${226 + i * 30 + lean} ${74 - i * 10}`} strokeWidth="8" strokeLinecap="round" className="stroke-tint-2" />)}<path d={`M${226 + lean} 74 L${256 + lean * 0.8} 74 M${256 + lean} 64 L${286 + lean * 0.8} 64`} strokeWidth="2.5" className="stroke-ink" />{step >= 1 && <text x="388" y="44" className={small}>tip links pull</text>}<path d="M256 226 V246" strokeWidth="14" strokeLinecap="round" className={step === 3 ? 'stroke-tint-5' : 'stroke-tint-12'} /><path d="M256 246 Q300 262 420 246" fill="none" strokeWidth="7" strokeLinecap="round" className={step === 3 ? 'stroke-tint-5' : 'stroke-tint-12'} />{step === 3 && <g className="learn-in">{[236, 256, 276].map((x) => <circle key={x} cx={x} cy="230" r="5" className="fill-tint-6" />)}<text x="424" y="232" textAnchor="middle" className={small}>auditory nerve</text><text x="152" y="196" textAnchor="middle" className={label}>Ca²⁺ in</text></g>}</Frame>
}

export function PianoLab() {
  const [v, setV] = useState(50)
  const hz = 20 * 1000 ** (v / 100), x = Math.max(0, Math.min(1, placeOf(hz))), X = 460 - x * 400
  const f = hz >= 1000 ? `${(hz / 1000).toFixed(1)} kHz` : `${hz.toFixed(0)} Hz`
  const pts = Array.from({ length: 81 }, (_, i) => { const px = 60 + i * 5, u = (460 - px) / 400, a = 34 * Math.exp(-((u - x) ** 2) / 0.006); return `${i ? 'L' : 'M'}${px} ${100 - a * Math.cos((px - X) / 7)}` }).join(' ')
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 190" className={SVG} role="img" aria-label={`${f} on the rolled-out cochlea`}><path d="M60 70 L460 40 V160 L60 130 Z" className="fill-tint-1-soft" /><path d={pts} fill="none" strokeWidth="5" className="stroke-tint-7" /><text x={Math.max(90, Math.min(430, X))} y="30" textAnchor="middle" className={label}>{f}</text><text x="60" y="180" className={small}>base: oval window, stiff</text><text x="460" y="180" textAnchor="end" className={small}>apex: wide, floppy</text></svg>
      <Slider label="Pitch (low to high)" value={v} min={0} max={100} step={2} onChange={setV} color={7} />
      <p className={note}>{hz < 200 ? 'A deep hum: only the far end swings, and widely. For low tones the nerve can also simply keep pace with the wave.' : hz > 8000 ? 'High chirping: right at the entrance. These cells wear out first, so the highest tones go first with age.' : 'Speech lies here, in the middle.'} Halfway along it’s about {(pitchAt(0.5) / 1000).toFixed(1)} kHz.</p>
    </div>
  )
}

export function OwlLab() {
  const [a, setA] = useState(40)
  const r = (a * Math.PI) / 180, d = earDelay(a)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 230" className={SVG} role="img" aria-label={`sound from ${a} degrees`}><circle cx="260" cy="176" r="34" className="fill-tint-4" /><path d="M250 146 L260 130 L270 146 Z" className="fill-tint-4" /><circle cx="224" cy="176" r="9" className={a < -4 ? 'fill-tint-7' : 'fill-tint-12'} /><circle cx="296" cy="176" r="9" className={a > 4 ? 'fill-tint-7' : 'fill-tint-12'} /><text x={260 + 142 * Math.sin(r)} y={186 - 142 * Math.cos(r)} textAnchor="middle" className="text-[30px]">🔔</text><text x="80" y="210" textAnchor="middle" className={small}>left ear</text><text x="440" y="210" textAnchor="middle" className={small}>right ear</text></svg>
      <Slider label="Where it rings" value={a} min={-90} max={90} step={5} unit="°" onChange={setA} color={7} />
      <p className={note}>{Math.abs(a) < 5 ? 'Straight ahead (or right behind!): both ears hear the same. That’s why one easily confuses front and back.' : `The ${a > 0 ? 'right' : 'left'} ear hears it ${d.toFixed(0)} millionths of a second sooner, and louder. Your brainstem calculates the direction from that.`}</p>
    </div>
  )
}

export function LossLab() {
  const [w, setW] = useState('wax')
  const d = { wax: { n: 'Conductive loss', t: 'The sound gets stuck on the way: wax, fluid, stiff bones. The hair cells are healthy.', h: 'What helps: remove the block, or a hearing aid. Sound through BONE still works.', c: 1 }, noise: { n: 'Sensorineural loss', t: 'Hair cells are broken by noise, age or some drugs. They don’t grow back in humans.', h: 'What helps: a hearing aid while enough cells are left. Otherwise a cochlear implant.', c: 2 }, nerve: { n: 'Sensorineural loss', t: 'The auditory nerve itself is damaged.', h: 'A cochlear implant doesn’t help here: it needs this nerve.', c: 3 } }[w]!
  return (
    <div className="space-y-3">
      <Chips label="Cause" value={w} onChange={setW} options={[{ id: 'wax', label: 'plug of wax', color: 4 }, { id: 'noise', label: 'years of loud music', color: 7 }, { id: 'nerve', label: 'nerve damaged', color: 2 }]} />
      <svg viewBox="0 0 520 110" className={SVG} role="img" aria-label={d.n}>{['the way in', 'hair cells', 'nerve', 'brain'].map((n, i) => <g key={n}><rect x={22 + i * 124} y="34" width="106" height="42" rx="12" className={i + 1 === d.c ? 'fill-tint-7' : i + 1 < d.c ? 'fill-tint-5' : 'fill-tint-12'} opacity={i + 1 > d.c ? 0.4 : 1} /><text x={75 + i * 124} y="60" textAnchor="middle" className={mark}>{n}</text>{i < 3 && <path d={`M${130 + i * 124} 55 h14`} strokeWidth="4" className="stroke-tint-12" />}</g>)}</svg>
      <p className={note}><strong>{d.n}.</strong> {d.t} {d.h}</p>
    </div>
  )
}

export function EarTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Softest tone heard, in dB (smaller is better). Practice data made for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line text-left">{['Person', 'Air, low', 'Air, high', 'Bone, low', 'Bone, high'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{EARS.map((s) => <tr key={s.id} className="border-b border-line/60">{[s.id, s.airLow, s.airHigh, s.boneLow, s.boneHigh].map((v, i) => <td key={i} className="px-1 py-1.5">{v}</td>)}</tr>)}</tbody></table>
    </figure>
  )
}
