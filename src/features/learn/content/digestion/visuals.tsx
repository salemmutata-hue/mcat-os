import { useState, type ReactNode } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { SortLab } from '../../SortLab'
import { activity, area, ENZYMES, FOLDS, SIGNALS, STOMACH, surface, TUBES, WATER, WHO } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const mark = 'fill-surface text-[13px] font-bold'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Line = ({ d, c, w = 9 }: { d: string; c: string; w?: number }) => <path d={d} fill="none" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" className={c} />

export const StomachLab = () => <SortLab label="Stomach cell" cards={STOMACH} options={['Parietal cell', 'Chief cell', 'G cell', 'Mucous cell']} />
export const WhoLab = () => <SortLab label="Food" cards={WHO} options={['Pancreatic amylase', 'Lipase', 'Trypsin', 'Pepsin', 'Lactase']} />

export function TractSteps({ step }: { step: number }) {
  const say = ['mouth: chew, moisten, first starch', 'esophagus: only transport', 'stomach: acid bath, first protein', 'duodenum: everything comes together', 'jejunum and ileum: take it in', 'colon: water back', 'rectum: wait for the moment'][step]
  const [x, y] = [[168, 34], [190, 92], [262, 142], [196, 186], [252, 236], [156, 220], [256, 316]][step]
  return (
    <Frame say={say} h={370}>
      <path d="M150 20 Q194 8 204 34 Q200 50 176 50 Q150 48 150 20 Z" className="fill-tint-3-soft stroke-tint-3" strokeWidth="4" /><Line d="M190 46 V104 Q192 120 216 124" c="stroke-tint-3" w={13} />
      <path d="M208 116 Q236 92 280 104 Q312 122 296 160 Q276 190 232 176 L212 172 Q208 160 226 156 Q250 158 252 142 Q234 134 208 130 Z" className="fill-tint-7-soft stroke-tint-7" strokeWidth="5" />
      <path d="M96 98 Q150 84 206 106 Q196 142 140 152 Q92 150 96 98 Z" className="fill-tint-4" opacity=".85" /><text x="146" y="126" textAnchor="middle" className={mark}>liver</text><ellipse cx="166" cy="158" rx="10" ry="15" className="fill-tint-5" /><text x="90" y="172" className={small}>gallbladder</text>
      <path d="M212 192 Q260 176 330 186 Q340 198 326 202 Q264 206 216 208 Z" className="fill-tint-6" /><text x="352" y="200" className={small}>pancreas</text>
      <Line d="M214 166 Q190 172 192 194 Q194 216 226 216" c="stroke-tint-1" w={14} /><Line d="M226 216 H290 Q306 224 290 234 H214 Q200 242 214 252 H292 Q306 260 290 270 H222 Q200 274 184 268" c="stroke-tint-1" w={12} />
      <Line d="M160 288 V214 Q160 206 172 206 M160 288 Q158 268 184 268" c="stroke-tint-2" w={17} />
      <Line d="M160 214 Q162 226 164 222 M160 210 Q220 226 330 212 Q342 214 340 232 V276 Q336 292 300 292 Q262 292 258 304 V330" c="stroke-tint-2" w={17} />
      <text x="352" y="260" className={small}>colon</text><text x="274" y="334" className={small}>rectum</text>
      <circle r="16" fill="none" strokeWidth="6" style={{ transform: `translate(${x}px, ${y}px)` }} className="learn-move stroke-ink" />
    </Frame>
  )
}

export function WaveSteps({ step }: { step: number }) {
  const x = [70, 170, 280, 400][step]
  return (
    <Frame say={['a bite stretches the tube', 'ring muscle tightens BEHIND it', 'the ring travels along', 'the sphincter opens'][step]} h={200}>
      <path d={`M0 56 H${x - 90} Q${x - 56} ${step ? 86 : 56} ${x - 34} ${step ? 86 : 56} Q${x - 10} 36 ${x + 30} 44 Q${x + 60} 56 ${x + 90} 60 H${step === 3 ? 520 : 470} ${step === 3 ? '' : 'Q492 62 500 86'} M0 128 H${x - 90} Q${x - 56} ${step ? 100 : 128} ${x - 34} ${step ? 100 : 128} Q${x - 10} 148 ${x + 30} 140 Q${x + 60} 130 ${x + 90} 124 H${step === 3 ? 520 : 470} ${step === 3 ? '' : 'Q492 122 500 100'}`} fill="none" strokeWidth="13" strokeLinecap="round" className="stroke-tint-3" />
      <ellipse rx="34" ry="28" style={{ transform: `translate(${x + 8}px, 92px)` }} className="learn-move fill-tint-4" />{step > 0 && <><path d={`M${x - 46} 66 v-22 M${x - 46} 120 v22`} strokeWidth="6" className="learn-in stroke-tint-7" /><text x={x - 46} y="32" textAnchor="middle" className={small}>squeeze</text></>}
    </Frame>
  )
}

export function PhLab() {
  const [p, setP] = useState(2)
  return (
    <div className="space-y-3">
      <Chart title="Who works at which pH?" xLabel="pH" yLabel="activity (%)" x={[0, 11]} y={[0, 110]} vLines={[{ at: p }]} series={ENZYMES.map((e) => ({ id: e.id, label: e.id, tint: e.tint, points: sample((x) => activity(x, e.best, e.wide), 0, 11, 110) }))} />
      <Slider label="pH" value={p} min={1} max={9} step={0.5} onChange={setP} color={7} />
      <p className={note}>{p <= 3.5 ? 'Stomach: pepsin loves it. Amylase from saliva stops, and it unfolds itself.' : p < 6 ? 'In between: hardly anyone likes it.' : p <= 7 ? 'Mouth: amylase starts on starch.' : 'Small intestine: trypsin works, pepsin is out for good. The pancreas’s bicarbonate made it so.'} <span className="text-muted">Curves are typical shapes.</span></p>
    </div>
  )
}

export function BileLab() {
  const [k, setK] = useState(0)
  const n = 8 ** k, r = 62 / 2 ** k, side = 2 ** k
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 190" className={SVG} role="img" aria-label={`${n} drops`}>{Array.from({ length: side * side }, (_, i) => <circle key={`${k}-${i}`} cx={90 + ((i % side) - (side - 1) / 2) * (r * 2.25)} cy={92 + (Math.floor(i / side) - (side - 1) / 2) * (r * 2.25)} r={r} className="learn-in fill-tint-6 stroke-tint-5" strokeWidth={k ? 3 : 0} />)}<text x="90" y="182" textAnchor="middle" className={small}>front layer drawn</text><text x="250" y="52" className="fill-ink text-[20px] font-bold">{n} {n === 1 ? 'drop' : 'drops'}</text><text x="250" y="84" className={small}>surface for lipase</text><rect x="250" y="94" width="240" height="18" rx="9" className="fill-tint-12-soft" /><rect x="250" y="94" width={30 * surface(n)} height="18" rx="9" className="learn-move fill-tint-5" /><text x="250" y="138" className={label}>{k ? `${surface(n)} times as much, same fat` : 'one big drop'}</text></svg>
      <Slider label="Bile at work" value={k} min={0} max={3} step={1} onChange={setK} color={5} />
      <p className={note}>Bile salts have a side that likes fat and one that likes water, like dish soap. They <b>split up</b> the drops (<b>emulsify</b>). No bond is cut: that’s <b>mechanical</b>. Only then does <b>lipase</b> cut chemically.</p>
    </div>
  )
}

export function VilliLab() {
  const [l, setL] = useState('0')
  const n = +l, a = area(n)
  const edge = n === 0 ? 'M40 120 H480' : n === 1 ? 'M40 120 Q70 40 100 120 T160 120 Q190 40 220 120 T280 120 Q310 40 340 120 T400 120 Q430 40 480 120' : `M40 130 ${Array.from({ length: 14 }, (_, i) => `H${46 + i * 31} V60 q8 -16 16 0 V130`).join(' ')} H480`
  return (
    <div className="space-y-3">
      <Chips label="Look closer" value={l} onChange={setL} options={FOLDS.map((f, i) => ({ id: String(i), label: i ? `+ ${f.id}` : f.id, color: [12, 4, 1, 5][i] }))} />
      <svg viewBox="0 0 520 200" className={SVG} role="img" aria-label={`${a.toFixed(0)} square meters`}><path d={edge} fill="none" strokeWidth={n === 3 ? 4 : 7} strokeLinejoin="round" className="learn-in stroke-tint-3" />{n === 3 && <path d={edge} fill="none" strokeWidth="14" strokeDasharray="2 4" className="learn-in stroke-tint-5" />}{n >= 2 && Array.from({ length: 14 }, (_, i) => <path key={i} d={`M${54 + i * 31} 128 V72`} strokeWidth="3" className="stroke-tint-6" />)}<text x="260" y="178" textAnchor="middle" className="fill-ink text-[20px] font-bold">about {a < 10 ? a.toFixed(1) : Math.round(a)} m²</text></svg>
      <p className={note}>{['A plain hose would have the area of a small table.', 'Folds: times 3.', 'Finger-shaped villi: times 10. In each one there are capillaries and a lacteal (yellow).', 'Microvilli on every cell, the brush border: times 20. In all 600 times.'][n]} <span className="text-muted">Classic textbook numbers; newer measurements give less.</span></p>
    </div>
  )
}

export function AbsorbSteps({ step }: { step: number }) {
  const say = ['the last cut on the brush border', 'glucose and amino acids: in with Na⁺', 'out below: to the capillary, then the liver', 'fats: slip in and are rebuilt', 'packed as chylomicrons: into the lacteal'][step]
  const sug = [[96, 52], [122, 40], [146, 58]], y = step === 0 ? 0 : step === 1 ? 84 : 168
  return (
    <Frame say={say} h={290}>
      <text x="14" y="22" className={small}>inside the gut</text><rect x="40" y="86" width="440" height="110" rx="10" className="fill-tint-3-soft stroke-tint-3" strokeWidth="5" /><path d="M260 86 V196" strokeWidth="5" className="stroke-tint-3" /><path d="M44 80 H476" strokeWidth="14" strokeDasharray="4 5" className="stroke-tint-3" />
      <Line d="M40 232 H230" c="stroke-tint-7" w={26} /><Line d="M300 232 H480" c="stroke-tint-5" w={26} /><text x="196" y="237" textAnchor="middle" className={mark}>capillary</text><text x="342" y="237" textAnchor="middle" className={mark}>lacteal</text>
      {step === 0 && <path d="M96 52 L122 40 L146 58" fill="none" strokeWidth="4" className="stroke-tint-6" />}{sug.map(([a, b]) => <path key={a} d="M0 -9 l8 5 v8 l-8 5 l-8 -5 v-8 Z" style={{ transform: `translate(${a}px, ${b + y}px)` }} className="learn-move fill-tint-6 stroke-surface" strokeWidth="2" />)}
      {step === 1 && <g className="learn-in"><circle cx="180" cy="66" r="13" className="fill-tint-1" /><text x="180" y="71" textAnchor="middle" className={mark}>Na⁺</text><path d="M180 82 V120 m-8 -9 l8 9 l8 -9" fill="none" strokeWidth="5" className="stroke-tint-1" /></g>}
      {step === 3 && <g className="learn-in">{[330, 370, 410].map((x) => <path key={x} d={`M${x} 40 q6 8 0 16 q-6 8 0 16`} fill="none" strokeWidth="5" className="stroke-tint-4" />)}<path d="M370 98 V128 m-8 -9 l8 9 l8 -9" fill="none" strokeWidth="5" className="stroke-tint-4" /><path d="M344 146 H396 M352 146 v20 M370 146 v20 M388 146 v20" strokeWidth="5" className="stroke-tint-4" /></g>}
      {step === 4 && [[340, 150], [388, 160], [420, 222]].map(([x, b]) => <g key={x} className="learn-in"><circle cx={x} cy={b} r="16" className="fill-tint-4 stroke-surface" strokeWidth="3" /></g>)}{step === 4 && <path d="M364 176 V214 m-8 -9 l8 9 l8 -9" fill="none" strokeWidth="5" className="stroke-ink" />}
    </Frame>
  )
}

export function WaterLab() {
  const [d, setD] = useState('0')
  const ill = d === '1', W = ill ? [9, 4, 2.5] : WATER.map((w) => w.l)
  return (
    <div className="space-y-3">
      <Chips label="Day" value={d} onChange={setD} options={[{ id: '0', label: 'a normal day', color: 1 }, { id: '1', label: 'a stomach bug', color: 7 }]} />
      <svg viewBox="0 0 520 190" className={SVG} role="img" aria-label={`${W[2]} liters leave`}>{WATER.map((w, i) => <g key={w.id}><text x="30" y={32 + i * 56} className={small}>{w.id}</text><rect x="30" y={40 + i * 56} width={W[i] * 44} height="22" rx="8" className="learn-move fill-tint-1" /><text x={40 + W[i] * 44} y={57 + i * 56} className={label}>{W[i]} L</text></g>)}</svg>
      <p className={note}>{ill ? 'Too little is taken back, or too much is pressed out: diarrhea. Danger lies in lost water and salts. A drink with salt AND sugar helps, because Na⁺ and glucose enter together and water follows.' : 'You drink about 2 liters, 7 more come as juices. The small intestine takes most of it back, the colon the rest.'} <span className="text-muted">Typical values; those for the stomach bug are an example.</span></p>
    </div>
  )
}

export function SignalLab() {
  const [i, setI] = useState('0')
  const s = SIGNALS[+i]
  return (
    <div className="space-y-3">
      <p className="text-sm font-semibold text-ink">What’s happening?</p>
      <Chips label="What happens" value={i} onChange={setI} options={SIGNALS.map((x, k) => ({ id: String(k), label: x.id, color: [4, 7, 6, 12, 5][k] }))} />
      <svg viewBox="0 0 520 200" className={SVG} role="img" aria-label={`${s.h}: ${s.to.join(', ')}`}><rect x="24" y="74" width="140" height="52" rx="26" className="fill-tint-2" /><text x="94" y="106" textAnchor="middle" className="fill-surface text-[18px] font-bold">{s.h}</text>{s.to.map((t, k) => { const y = 100 + (k - (s.to.length - 1) / 2) * 46; return <g key={t} className="learn-in"><path d={`M168 100 L250 ${y}`} strokeWidth="4" className="stroke-tint-2" /><rect x="252" y={y - 18} width="244" height="36" rx="12" className="fill-surface stroke-tint-2" strokeWidth="3" /><text x="374" y={y + 5} textAnchor="middle" className={label}>{t}</text></g> })}</svg>
      <p className={note}>All of these travel by <b>blood</b>. CCK answers fat (and protein), secretin answers acid.</p>
    </div>
  )
}

export function TubeTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. 20 g of fat, 37 °C, pH 8, two hours. Made up for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line">{['Tube', 'Added', 'Fat left (g)'].map((t) => <th key={t} scope="col" className="px-1 py-1.5 text-left">{t}</th>)}</tr></thead><tbody>{TUBES.map((t) => <tr key={t.id} className="border-b border-line/60"><th scope="row" className="px-1 py-1.5 text-left">{t.id}</th><td className="px-1 py-1.5">{t.add}</td><td className="px-1 py-1.5">{t.left}</td></tr>)}</tbody></table>
    </figure>
  )
}
