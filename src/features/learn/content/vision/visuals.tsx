import { useState, type ReactNode } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { barCell, RODS, seen, sees, type Cut } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const mark = 'fill-surface text-[13px] font-bold'
const q = 'text-sm font-semibold text-ink'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Line = ({ d, c, w = 9 }: { d: string; c: string; w?: number }) => <path d={d} fill="none" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" className={c} />

const PARTS = [
  { id: 'cornea', d: 'The clear window. Bends the light the MOST, before the lens gets to it.' }, { id: 'iris', d: 'The colored ring of muscle. It sets the size of the pupil: small when bright, wide when dark.' }, { id: 'lens', d: 'Does the fine focus by changing its shape: accommodation.' },
  { id: 'retina', d: 'The light-sensitive layer at the back: rods and cones.' }, { id: 'fovea', d: 'The small pit for sharp sight. Packed with cones, no rods.' }, { id: 'blind spot', d: 'The optic nerve leaves here. No sensors, no picture.' }, { id: 'choroid', d: 'Dark layer full of blood vessels. Feeds the retina and swallows stray light.' }, { id: 'sclera', d: 'The tough white coat.' },
]
const Eye = ({ on, lens = 15, pupil = 26 }: { on?: string; lens?: number; pupil?: number }) => {
  const c = (id: string, base: string) => (on === id ? base.replace(/\d+$/, '7') : base)
  return <g><circle cx="280" cy="130" r="104" fill="none" strokeWidth="10" className={c('sclera', 'stroke-tint-12')} /><circle cx="280" cy="130" r="95" fill="none" strokeWidth="8" className={c('choroid', 'stroke-tint-4')} /><path d="M236 54 A88 88 0 1 1 236 206" fill="none" strokeWidth="8" className={c('retina', 'stroke-tint-6')} /><circle cx="280" cy="130" r="86" className="fill-tint-1-soft" /><path d="M192 74 Q138 130 192 186" strokeWidth="8" className={`fill-tint-1-soft ${c('cornea', 'stroke-tint-1')}`} /><path d={`M204 ${130 - pupil} V74 M204 ${130 + pupil} V186`} strokeWidth="10" strokeLinecap="round" className={`learn-move ${c('iris', 'stroke-tint-5')}`} /><ellipse cx="226" cy="130" rx={lens} ry="36" className={`learn-move ${c('lens', 'fill-tint-2')}`} /><circle cx="368" cy="130" r="8" className={c('fovea', 'fill-tint-3')} /><path d="M356 176 L440 218" strokeWidth="24" className="stroke-tint-6" /><circle cx="358" cy="174" r="11" className={c('blind spot', 'fill-tint-12')} /></g>
}
export function EyeLab() {
  const [p, setP] = useState('cornea')
  return (
    <div className="space-y-3">
      <Chips label="Part" value={p} onChange={setP} options={PARTS.map((x) => ({ id: x.id, label: x.id, color: 7 }))} />
      <svg viewBox="0 0 520 260" className={SVG} role="img" aria-label={`the eye, ${p} in red`}><Eye on={p} /><path d="M30 130 H120 m-14 -11 l14 11 l-14 11" fill="none" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" className="stroke-tint-6" /><text x="72" y="110" textAnchor="middle" className={small}>light</text><text x="452" y="246" textAnchor="middle" className={small}>optic nerve</text></svg>
      <p className={note}><strong>{p}:</strong> {PARTS.find((x) => x.id === p)!.d}</p>
    </div>
  )
}

export function FocusLab() {
  const [d, setD] = useState('far')
  const [l, setL] = useState('bright')
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-4"><div className="space-y-1.5"><p className={q}>You look at something</p><Chips label="Distance" value={d} onChange={setD} options={[{ id: 'far', label: 'far', color: 1 }, { id: 'near', label: 'near', color: 2 }]} /></div><div className="space-y-1.5"><p className={q}>The room is</p><Chips label="Light" value={l} onChange={setL} options={[{ id: 'bright', label: 'bright', color: 6 }, { id: 'dark', label: 'dark', color: 12 }]} /></div></div>
      <svg viewBox="0 0 520 260" className={SVG} role="img" aria-label="the eye adjusts"><Eye lens={d === 'near' ? 24 : 13} pupil={l === 'dark' ? 32 : 10} /></svg>
      <p className={note}>{d === 'near' ? 'Near: the ciliary muscle CONTRACTS, the ligaments go slack, the lens gets ROUND. That’s work, and tires you when reading.' : 'Far: the muscle rests, the ligaments pull, the lens is FLAT.'} {l === 'dark' ? 'Dark: wide pupil.' : 'Bright: small pupil.'}</p>
    </div>
  )
}

export function SpotLab() {
  const [e, setE] = useState('right')
  const X = e === 'right' ? [70, 380] : [450, 140]
  return (
    <div className="space-y-3">
      <div className="space-y-1.5"><p className={q}>I leave open my</p><Chips label="Eye" value={e} onChange={setE} options={[{ id: 'right', label: 'right eye', color: 1 }, { id: 'left', label: 'left eye', color: 3 }]} /></div>
      <svg viewBox="0 0 520 130" className={SVG} role="img" aria-label="a cross and a dot for the blind spot test"><path d={`M${X[0] - 14} 65 h28 M${X[0]} 51 v28`} strokeWidth="6" strokeLinecap="round" className="stroke-ink" /><circle cx={X[1]} cy="65" r="17" className="fill-tint-7" /></svg>
      <p className={note}>Close the {e === 'right' ? 'left' : 'right'} eye. Look ONLY at the cross. Move slowly toward the screen and away from it (on a phone about 6 to 10 inches). At one point the dot disappears! Your brain simply fills in the background.</p>
    </div>
  )
}

export function StarLab() {
  const [b, setB] = useState('dark')
  const [d, setD] = useState('direct')
  const dark = b === 'dark', dir = d === 'direct', s = seen(!dark, dir), show = s !== 'nothing'
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-4"><Chips label="Light" value={b} onChange={setB} options={[{ id: 'dark', label: 'night', color: 12 }, { id: 'day', label: 'day', color: 6 }]} /><div className="space-y-1.5"><Chips label="Gaze" value={d} onChange={setD} options={[{ id: 'direct', label: 'look right at it', color: 3 }, { id: 'beside', label: 'look just beside it', color: 1 }]} /></div></div>
      <svg viewBox="0 0 520 170" className={SVG} role="img" aria-label={s}><rect x="60" y="20" width="400" height="120" rx="16" className={dark ? 'fill-black' : 'fill-white'} />{show && <path d="M260 44 l10 24 h26 l-21 16 l8 26 l-23 -15 l-23 15 l8 -26 l-21 -16 h26 Z" className={`learn-in ${dark ? 'fill-tint-12' : 'fill-tint-4'}`} opacity={dir ? 1 : dark ? 0.55 : 0.5} />}<text x="260" y="162" textAnchor="middle" className={label}>{s}</text></svg>
      <p className={note}>{dark ? (dir ? 'You put the faint star on the fovea. Only cones there, and they need much light.' : 'Now it falls beside the fovea, where the RODS are. They can do with very little light, but know no color.') : dir ? 'Cones in the fovea: sharp and colorful.' : 'At the edge there are few cones. You notice movement, not detail.'}</p>
    </div>
  )
}

export function RodSteps({ step }: { step: number }) {
  const say = ['dark: cGMP holds the gates open', 'light straightens retinal', 'transducin wakes phosphodiesterase', 'cGMP is cut: the gates close', 'the rod goes quiet, and the next cell wakes'][step]
  const open = step < 3
  return <Frame say={say} h={280}><rect x="40" y="70" width="300" height="100" rx="22" className="fill-tint-2-soft" /><path d="M96 88 V152 M116 88 V152 M136 88 V152" strokeWidth="9" strokeLinecap="round" className="stroke-tint-2" /><path d={step === 0 ? 'M88 108 h20 l12 14' : 'M84 108 h44'} fill="none" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" className="stroke-tint-7" />{step >= 1 && <path d="M20 26 L84 96 m-3 -17 l3 17 l-17 -3" fill="none" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" className="learn-in stroke-tint-6" />}{step >= 2 && <g className="learn-in"><circle cx="172" cy="104" r="14" className="fill-tint-5" /><text x="172" y="109" textAnchor="middle" className={mark}>T</text><circle cx="206" cy="124" r="17" className="fill-tint-4" /><text x="206" y="129" textAnchor="middle" className={mark}>PDE</text></g>}{step < 4 && [0, 1, 2, 3, 4].slice(0, open ? 5 : 1).map((i) => <circle key={i} cx={236 + (i % 3) * 20} cy={96 + Math.floor(i / 3) * 26} r="7" className="fill-tint-6" />)}<text x="258" y="158" textAnchor="middle" className={small}>cGMP</text><path d={open ? 'M290 70 l-12 -18 M314 70 l12 -18' : 'M288 66 H316'} strokeWidth="8" strokeLinecap="round" className="stroke-tint-12" />{open && [0, 1, 2].map((i) => <circle key={i} cx={302} cy={34 + i * 26} r="7" className="fill-tint-1" />)}<text x="302" y="20" textAnchor="middle" className={small}>Na⁺</text><path d="M340 120 H384" strokeWidth="16" className="stroke-tint-2-soft" />{open && [0, 1, 2, 3].map((i) => <circle key={i} cx={396 + (i % 2) * 14} cy={106 + Math.floor(i / 2) * 22} r="5" className="fill-tint-7" />)}<circle cx="450" cy="120" r="30" className={step === 4 ? 'fill-tint-5' : 'fill-tint-12'} /><text x="450" y="172" textAnchor="middle" className={small}>ON bipolar cell</text><text x="190" y="206" textAnchor="middle" className={label}>{open ? 'about −40 mV, glutamate flows' : 'about −65 mV, hardly any glutamate'}</text></Frame>
}

const CUTS: { id: Cut; label: string; at?: string; say: string }[] = [
  { id: 'none', label: 'no cut', say: 'Each half of the world goes to the opposite half of the brain, from BOTH eyes.' }, { id: 'nerveL', label: 'left optic nerve', at: 'M138 116 h78', say: 'Before the crossing: the left eye is blind. The right one sees all.' },
  { id: 'chiasm', label: 'middle of the crossing', at: 'M260 128 v50', say: 'Only the crossing fibers are lost, those from the nose sides. They see the OUTER fields, so both outer sides are gone. Typical of a pituitary tumor.' }, { id: 'tractL', label: 'left tract', at: 'M140 214 h60', say: 'After the crossing: BOTH eyes lose the RIGHT field.' }, { id: 'tractR', label: 'right tract', at: 'M320 214 h60', say: 'Both eyes lose the LEFT field.' },
]
export function CrossLab() {
  const [c, setC] = useState<Cut>('none')
  const x = CUTS.find((i) => i.id === c)!, s = sees(c)
  const line = (d: string, col: string, ok: boolean) => <path d={d} fill="none" strokeWidth="7" strokeLinecap="round" className={col} opacity={ok ? 1 : 0.2} />
  const View = ({ cx, v, n }: { cx: number; v: { left: boolean; right: boolean }; n: string }) => <g><path d={`M${cx} 40 A32 32 0 0 0 ${cx} 104 Z`} className={v.left ? 'fill-tint-1' : 'fill-tint-12'} opacity={v.left ? 1 : 0.35} /><path d={`M${cx} 40 A32 32 0 0 1 ${cx} 104 Z`} className={v.right ? 'fill-tint-4' : 'fill-tint-12'} opacity={v.right ? 1 : 0.35} /><text x={cx} y="124" textAnchor="middle" className={small}>{n}</text></g>
  return (
    <div className="space-y-3">
      <div className="space-y-1.5"><p className={q}>Cut</p><Chips label="Cut" value={c} onChange={(v) => setC(v as Cut)} options={CUTS.map((i) => ({ id: i.id, label: i.label, color: i.id === 'none' ? 12 : 7 }))} /></div>
      <svg viewBox="0 0 520 300" className={SVG} role="img" aria-label={x.say}>{line('M152 74 C150 150 164 200 168 256', 'stroke-tint-4', s.L.right)}{line('M182 74 C200 140 250 144 270 158 C330 190 352 214 356 256', 'stroke-tint-1', s.L.left)}{line('M338 74 C320 140 270 144 250 158 C190 190 168 214 164 256', 'stroke-tint-4', s.R.right)}{line('M368 74 C370 150 356 200 352 256', 'stroke-tint-1', s.R.left)}<circle cx="167" cy="58" r="24" className="fill-white" /><circle cx="167" cy="50" r="10" className="fill-tint-12" /><circle cx="353" cy="58" r="24" className="fill-white" /><circle cx="353" cy="50" r="10" className="fill-tint-12" /><text x="167" y="24" textAnchor="middle" className={small}>left eye</text><text x="353" y="24" textAnchor="middle" className={small}>right eye</text><rect x="120" y="256" width="92" height="28" rx="12" className="fill-tint-4" /><rect x="308" y="256" width="92" height="28" rx="12" className="fill-tint-1" /><text x="166" y="275" textAnchor="middle" className={mark}>left brain</text><text x="354" y="275" textAnchor="middle" className={mark}>right brain</text>{x.at && <path d={x.at} strokeWidth="7" strokeLinecap="round" className="learn-in stroke-tint-7" />}</svg>
      <svg viewBox="0 0 520 134" className={SVG} role="img" aria-label="what each eye still sees"><text x="260" y="22" textAnchor="middle" className={label}>What each eye still sees</text><View cx={170} v={s.L} n="left eye" /><View cx={350} v={s.R} n="right eye" /></svg>
      <p className={note}>{x.say} <span className="text-muted">Blue: left field. Orange: right field.</span></p>
    </div>
  )
}

export function BarLab() {
  const [t, setT] = useState(60)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 150" className={SVG} role="img" aria-label={`bar tilted ${t} degrees`}><circle cx="140" cy="75" r="60" className="fill-black" /><g style={{ transform: `translate(140px, 75px) rotate(${t}deg)` }}><rect x="-7" y="-46" width="14" height="92" rx="4" className="fill-white" /></g>{Array.from({ length: 20 }, (_, i) => <path key={i} d={`M${250 + i * 12} 96 V54`} strokeWidth="4" strokeLinecap="round" className="stroke-tint-7" opacity={i < barCell(t) / 5 ? 1 : 0.12} />)}<text x="364" y="126" textAnchor="middle" className={small}>signals of ONE cell in the visual cortex</text></svg>
      <Slider label="Tilt of the bar" value={t} min={-90} max={90} step={5} unit="°" onChange={setT} color={2} />
      <Chart title="What this cell likes" x={[-90, 90]} y={[0, 110]} xLabel="tilt (degrees)" yLabel="firing (%)" series={[{ id: 'b', label: 'firing', points: sample(barCell, -90, 90), tint: 7 }]} markers={[{ x: t, y: barCell(t), tint: 2, label: `${barCell(t).toFixed(0)}%` }]} />
      <p className={note}>This cell only wants UPRIGHT bars. Its neighbor likes tilted ones. Together they put together an edge, then a shape. <span className="text-muted">Example curve.</span></p>
    </div>
  )
}

export function StreamSteps({ step }: { step: number }) {
  const say = ['a red ball flies toward you', 'below: WHAT is it? Shape and color', 'above: WHERE is it? Motion and depth', 'both at the same time: catch!'][step]
  return <Frame say={say} h={270}><path d="M130 130 C120 60 200 24 290 30 C380 36 430 90 410 150 C396 190 330 188 300 196 L290 232 H256 L250 196 C190 200 140 180 130 130 Z" className="fill-tint-3-soft" /><circle cx="388" cy="130" r="18" className="fill-tint-6" /><text x="452" y="136" textAnchor="middle" className={small}>V1</text>{(step === 1 || step === 3) && <g className="learn-in"><Line d="M372 146 Q300 178 214 158 m14 -12 l-14 12 l17 9" c="stroke-tint-7" w={7} /><text x="76" y="180" textAnchor="middle" className={label}>what?</text><circle cx="180" cy="152" r="14" className="fill-tint-7" /></g>}{(step === 2 || step === 3) && <g className="learn-in"><Line d="M376 116 Q340 66 262 66 m13 -12 l-13 12 l15 10" c="stroke-tint-1" w={7} /><text x="76" y="60" textAnchor="middle" className={label}>where?</text><path d="M206 66 h28 m-9 -8 l9 8 l-9 8" fill="none" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" className="stroke-tint-1" /></g>}</Frame>
}

export function AfterLab() {
  const [blank, setBlank] = useState(false)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 220" className={SVG} role="img" aria-label={blank ? 'a white field with a dot' : 'a colored flag with a dot'}><rect x="110" y="20" width="300" height="180" className="fill-white" />{!blank && <><rect x="110" y="20" width="150" height="180" className="fill-tint-7" /><rect x="260" y="20" width="150" height="180" className="fill-tint-5" /></>}<circle cx="260" cy="110" r="5" className="fill-black" /></svg>
      <button type="button" onClick={() => setBlank(!blank)} className="rounded-full bg-tint-2 px-5 py-2 font-semibold text-white dark:text-bg">{blank ? 'Show the colors' : 'Now show white'}</button>
      <p className={note}>{blank ? 'Keep looking at the dot. Many now see pale colors, swapped: greenish on the left, reddish on the right. An afterimage.' : 'Look at the dot for 20 seconds without moving your eyes. Then tap.'}</p>
    </div>
  )
}

export function RodTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Single rods. Practice data made for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line text-left">{['Condition', 'Voltage', 'Glutamate released'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{RODS.map((s) => <tr key={s.id} className="border-b border-line/60"><td className="px-1 py-1.5">{s.id}</td><td className="px-1 py-1.5">−{-s.mv} mV</td><td className="px-1 py-1.5">{s.glu}%</td></tr>)}</tbody></table>
    </figure>
  )
}
