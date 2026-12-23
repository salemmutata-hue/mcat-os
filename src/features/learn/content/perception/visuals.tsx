import { useState } from 'react'
import { Chips, Slider } from '@/features/lab/Controls'
import { useClock, wantsMotion } from '../../useClock'
import { judged, PHONES, phi, retinal, slide } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const q = 'text-sm font-semibold text-ink'

export function MiddleLab() {
  const [r, setR] = useState('row')
  const row = r === 'row'
  const Mid = <g><path d="M246 62 V118" strokeWidth="11" strokeLinecap="round" className="stroke-ink" /><path d="M268 64 C302 58 300 88 274 89 C306 90 306 122 268 116" fill="none" strokeWidth="11" strokeLinecap="round" strokeLinejoin="round" className="stroke-ink" /></g>
  return (
    <div className="space-y-3">
      <Chips label="Neighbors" value={r} onChange={setR} options={[{ id: 'row', label: 'read across', color: 1 }, { id: 'col', label: 'read down', color: 3 }]} />
      <svg viewBox="0 0 520 220" className={SVG} role="img" aria-label="the same sign between letters or between numbers">{Mid}{row ? <><text x="130" y="116" textAnchor="middle" className="fill-tint-1 text-[72px] font-bold">A</text><text x="400" y="116" textAnchor="middle" className="fill-tint-1 text-[72px] font-bold">C</text></> : <><text x="270" y="42" textAnchor="middle" className="fill-tint-3 text-[44px] font-bold">12</text><text x="270" y="176" textAnchor="middle" className="fill-tint-3 text-[44px] font-bold">14</text></>}<text x="260" y="208" textAnchor="middle" className={label}>{row ? 'A, B, C' : '12, 13, 14'}</text></svg>
      <p className={note}>The middle sign is exactly the SAME in both. {row ? 'Between letters it’s a B.' : 'Between numbers it’s a 13.'} The lines come from the eye (bottom-up). What you read comes from the neighbors (top-down).</p>
    </div>
  )
}

export function BlobLab() {
  const [s, setS] = useState(false)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 240" className={SVG} role="img" aria-label={s ? 'a dog in the spots' : 'some spots'}><g className="fill-ink"><path d="M112 96 q18 -26 44 -14 l-6 30 q-22 14 -38 -16 Z" /><path d="M104 74 q8 -16 18 -10 l-4 26 q-14 2 -14 -16 Z" /><path d="M196 92 q44 -14 62 2 q-14 24 -58 16 Z" /><path d="M286 88 q36 0 46 22 q-28 14 -48 -4 Z" /><path d="M176 132 q22 0 18 34 l-4 26 h-14 Z" /><path d="M306 134 q24 4 18 34 l2 24 h-14 Z" /><path d="M340 96 q28 -30 40 -46 q8 18 -26 58 Z" /><path d="M226 128 q30 -8 44 4 q-20 14 -44 -4 Z" /><path d="M56 190 q20 -12 40 0 q-18 12 -40 0 Z M400 182 q24 -8 40 6 q-26 10 -40 -6 Z M420 76 q14 -14 28 0 q-14 14 -28 0 Z M40 50 q12 -12 24 0 q-10 14 -24 0 Z M230 200 q22 -8 40 0 q-20 12 -40 0 Z" /></g>{s && <path d="M106 104 Q92 80 112 60 Q130 56 134 76 Q160 74 176 86 Q260 72 324 86 Q352 70 378 46 Q392 60 340 112 L328 194 H308 L300 140 Q250 150 200 140 L194 194 H172 L166 128 Q120 130 106 104 Z" fill="none" strokeWidth="5" strokeLinejoin="round" className="learn-in stroke-tint-7" />}</svg>
      <button type="button" onClick={() => setS(!s)} className="rounded-full bg-tint-7 px-5 py-2 font-semibold text-white dark:text-bg">{s ? 'Hide the outline' : 'Give me a hint'}</button>
      <p className={note}>{s ? 'A dog! Hide the outline again. Can you still see only spots? Your knowledge now steers your seeing: top-down.' : 'What is it? Without a hint, you build from the spots up: bottom-up.'}</p>
    </div>
  )
}

const CUES = [{ id: 'overlap', t: 'What covers something else is nearer.' }, { id: 'size', t: 'The same thing, smaller: farther away.' }, { id: 'height', t: 'Higher in the picture (below the horizon): farther.' }, { id: 'lines', t: 'Parallel lines run together in the distance.' }, { id: 'shading', t: 'Light and shadow make it round.' }]
export function DepthLab() {
  const [on, setOn] = useState<string[]>([])
  const h = (c: string) => on.includes(c), last = CUES.find((c) => c.id === on[on.length - 1])
  const T = ({ x, y, s, c }: { x: number; y: number; s: number; c: string }) => <g className="learn-move" style={{ transform: `translate(${x}px, ${y}px) scale(${s})` }}><rect x="-7" y="-26" width="14" height="28" className="fill-tint-4" /><circle cy="-52" r="32" className={c} />{h('shading') && <><path d="M-10 -82 A32 32 0 0 1 -10 -22 A44 44 0 0 0 -10 -82 Z" className="fill-black" opacity="0" /><path d="M4 -84 A32 32 0 0 1 4 -20 A52 52 0 0 0 4 -84 Z" className="fill-black" opacity=".3" /><ellipse cx="18" cy="4" rx="38" ry="6" className="fill-black" opacity=".25" /></>}</g>
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-2">{CUES.map((c) => <button key={c.id} type="button" aria-pressed={h(c.id)} onClick={() => setOn(h(c.id) ? on.filter((i) => i !== c.id) : [...on, c.id])} className={`rounded-full border border-line px-3 py-1.5 text-sm font-semibold ${h(c.id) ? 'bg-tint-5 text-white dark:text-bg' : 'bg-surface text-ink'}`}>{c.id}</button>)}</div>
      <svg viewBox="0 0 520 240" className={SVG} role="img" aria-label={`${on.length} depth cues`}>{h('lines') && <g className="learn-in"><path d="M0 78 H520" strokeWidth="3" className="stroke-tint-12" /><path d="M70 240 L252 78 L268 78 L450 240 Z" className="fill-tint-12" opacity=".35" /></g>}<T x={h('overlap') ? 214 : 270} y={h('height') ? 118 : 206} s={h('size') ? 0.45 : 1} c="fill-tint-2" /><T x={h('overlap') ? 250 : 400} y={h('height') ? 160 : 206} s={h('size') ? 0.75 : 1} c="fill-tint-1" /><T x={h('overlap') ? 180 : 130} y={h('height') ? 222 : 206} s={h('size') ? 1.25 : 1} c="fill-tint-5" /></svg>
      <p className={note}>{last ? last.t : 'Three trees, flat as paper. Switch on the cues one by one.'} {on.length >= 3 && 'And there’s depth, on a flat screen!'} ONE eye is enough for all of these.</p>
    </div>
  )
}

export function GiantLab() {
  const [d, setD] = useState(3)
  const [c, setC] = useState('yes')
  const r = retinal(6, d), j = judged(r, c === 'yes' ? d : 3)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 190" className={SVG} role="img" aria-label={`on the retina ${(r * 50).toFixed(0)} percent, felt as ${j.toFixed(1)} feet`}><rect x="50" y="20" width="180" height="140" rx="16" className="fill-tint-1-soft" /><rect x="290" y="20" width="180" height="140" rx="16" className="fill-tint-5-soft" />{[[140, 0.62 * r * 0.55, 'fill-tint-1'], [380, 0.62 * (j / 3) * 0.55, 'fill-tint-5']].map(([x, s, f]) => <g key={x as number} className="learn-move" style={{ transform: `translate(${x}px, 152px) scale(${(s as number) * 3.4})` }}><circle cy="-46" r="9" className={f as string} /><path d="M-13 0 Q-13 -34 0 -34 Q13 -34 13 0 Z" className={f as string} /></g>)}<text x="140" y="180" textAnchor="middle" className={small}>on your retina</text><text x="380" y="180" textAnchor="middle" className={small}>felt: {j.toFixed(1)} feet tall</text></svg>
      <Slider label="Distance of your friend" value={d} min={3} max={12} step={1} unit=" yd" onChange={setD} color={1} />
      <div className="space-y-1.5"><p className={q}>Depth cues</p><Chips label="Depth cues" value={c} onChange={setC} options={[{ id: 'yes', label: 'normal', color: 5 }, { id: 'no', label: 'hidden (trick room)', color: 7 }]} /></div>
      <p className={note}>{c === 'yes' ? 'The picture in your eye shrinks, yet your friend stays 6 feet tall. The brain takes the distance into account: SIZE CONSTANCY.' : 'If the room hides the distance, the brain calculates with the wrong one. Your friend seems to SHRINK. So works the Ames room.'}</p>
    </div>
  )
}

export function LampLab() {
  const [g, setG] = useState(120)
  const [on, setOn] = useState(false)
  // Each lamp stays below three flashes a second, so nobody is bothered by flicker.
  const t = useClock(on), at = t % ((2 * (g + 100)) / 1000), second = (g + 100) / 1000
  const L = !on || at < 0.1, Rr = !on || (at >= second && at < second + 0.1)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 130" className={SVG} role="img" aria-label="two lamps"><circle cx="180" cy="64" r="28" className="fill-tint-6" opacity={L ? 1 : 0.08} /><circle cx="340" cy="64" r="28" className="fill-tint-6" opacity={Rr ? 1 : 0.08} /></svg>
      <Slider label="Time between the lamps" value={g} min={80} max={600} step={20} unit=" ms" onChange={setG} color={6} />
      <button type="button" onClick={() => setOn(!on)} className="rounded-full bg-tint-6 px-5 py-2 font-semibold text-white dark:text-bg">{on ? 'Stop' : 'Start'}</button>
      <p className={note}>Usually seen as: {phi(g)}. {g <= 200 ? 'Yet nothing moves! PHI PHENOMENON. Running lights on a sign live from it, and films from something close to it.' : 'Slowly, the illusion falls apart.'}</p>
    </div>
  )
}

const LAWS = [
  { id: 'proximity', t: 'Near together belongs together. You see three pairs, not six lines.' }, { id: 'similarity', t: 'Alike belongs together: you see rows of color.' }, { id: 'continuity', t: 'You see two smooth curves that cross, not two pointed ones that meet.' },
  { id: 'closure', t: 'A circle! Though it has gaps. The brain completes the whole.' }, { id: 'figure-ground', t: 'A vase or two faces? Never both at the same moment: one is figure, the other background.' }, { id: 'subjective contours', t: 'A bright triangle with sharp edges. Nobody drew any.' }, { id: 'common fate', t: 'What moves together belongs together, like a flock of birds.' },
]
export function GestaltLab() {
  const [l, setL] = useState('proximity')
  const move = l === 'common fate', t = useClock(move && wantsMotion())
  return (
    <div className="space-y-3">
      <Chips label="Principle" value={l} onChange={setL} options={LAWS.map((x) => ({ id: x.id, label: x.id, color: 2 }))} />
      <svg viewBox="0 0 520 210" className={SVG} role="img" aria-label={l}>
        {l === 'proximity' && [120, 146, 246, 272, 372, 398].map((x) => <path key={x} d={`M${x} 44 V166`} strokeWidth="9" strokeLinecap="round" className="stroke-tint-1" />)}
        {l === 'similarity' && Array.from({ length: 28 }, (_, i) => <circle key={i} cx={134 + (i % 7) * 42} cy={42 + Math.floor(i / 7) * 42} r="14" className={Math.floor(i / 7) % 2 ? 'fill-tint-4' : 'fill-tint-5'} />)}
        {l === 'continuity' && <path d="M100 40 C220 40 300 170 420 170 M100 170 C220 170 300 40 420 40" fill="none" strokeWidth="8" strokeLinecap="round" className="stroke-tint-2" />}
        {l === 'closure' && <circle cx="260" cy="105" r="72" fill="none" strokeWidth="11" strokeDasharray="58 32" className="stroke-tint-7" />}
        {l === 'figure-ground' && <><rect x="130" y="20" width="260" height="170" className="fill-tint-12" /><path d="M196 20 Q206 48 214 62 Q212 72 218 78 L244 106 Q246 113 228 113 Q240 120 232 127 Q242 134 226 142 Q240 160 222 168 Q206 170 202 190 L318 190 Q314 170 298 168 Q280 160 294 142 Q278 134 288 127 Q280 120 292 113 Q274 113 276 106 L302 78 Q308 72 306 62 Q314 48 324 20 Z" className="fill-tint-6" /></>}
        {l === 'subjective contours' && <><circle cx="260" cy="48" r="32" className="fill-ink" /><circle cx="180" cy="166" r="32" className="fill-ink" /><circle cx="340" cy="166" r="32" className="fill-ink" /><path d="M260 48 L340 166 H180 Z" className="fill-surface-2" /></>}
        {move && Array.from({ length: 24 }, (_, i) => { const g = i % 3 === 0; return <circle key={i} cx={90 + ((i * 71) % 340) + (g ? 34 * Math.sin(t * 2) : 0)} cy={34 + ((i * 47) % 140)} r="9" className="fill-tint-1" /> })}
      </svg>
      <p className={note}><strong>{l}:</strong> {LAWS.find((x) => x.id === l)!.t}{move && !wantsMotion() && ' (Your device asks for less motion, so the dots stand still here.)'}</p>
    </div>
  )
}

export function TrainLab() {
  const [m, setM] = useState(0)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 200" className={SVG} role="img" aria-label="view from a train"><circle cx={430 - slide(m, 100)} cy="40" r="20" className="fill-tint-6" /><path d={`M${150 - slide(m, 6)} 130 l60 -70 l70 70 Z M${300 - slide(m, 6)} 130 l50 -54 l60 54 Z`} className="fill-tint-2" /><g className="fill-tint-5">{[0, 1, 2, 3, 4, 5].map((i) => <circle key={i} cx={60 + i * 110 - slide(m, 2)} cy="128" r="16" />)}</g><g className="stroke-tint-4">{[0, 1, 2, 3, 4, 5, 6, 7, 8].map((i) => <path key={i} d={`M${40 + i * 120 - slide(m, 0.7)} 190 V104`} strokeWidth="11" strokeLinecap="round" />)}</g></svg>
      <Slider label="The train rolls" value={m} min={0} max={250} step={5} onChange={setM} color={4} />
      <p className={note}>The posts by the track fly past, the trees amble, the mountains hardly move, and the moon rides along. MOTION PARALLAX: the faster it passes, the nearer it is.</p>
    </div>
  )
}

export function PhoneTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Said “I hear a tone”. Practice data made for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line text-left">{['Picture on the screen', 'Only noise', 'Noise and soft tone'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{PHONES.map((s) => <tr key={s.id} className="border-b border-line/60">{[s.id, `${s.none}%`, `${s.soft}%`].map((v, i) => <td key={i} className="px-1 py-1.5">{v}</td>)}</tr>)}</tbody></table>
    </figure>
  )
}
