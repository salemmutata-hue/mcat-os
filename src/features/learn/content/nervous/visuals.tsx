import { useState, type ReactNode } from 'react'
import { Chips } from '@/features/lab/Controls'
import { useClock, wantsMotion } from '../../useClock'
import { along, CUTS, HEART, MODES, PLACES } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const Frame = ({ say, h = 300, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Playing = ({ on, flip }: { on: boolean; flip: () => void }) => <button type="button" onClick={flip} className="min-h-11 rounded-full bg-tint-1 px-5 text-sm font-semibold text-white dark:text-bg">{on ? 'Pause' : 'Play'}</button>
const line = (p: [number, number][]) => p.map(([x, y], i) => `${i ? 'L' : 'M'}${x} ${y}`).join(' ')

// ---------- Lesson 1 ----------

export function BodyMap() {
  const [id, setId] = useState('brain')
  const p = PLACES.find((x) => x.id === id)!
  const pick = (k: string) => ({ onClick: () => setId(k), opacity: k === id ? 1 : 0.3, className: 'cursor-pointer' })
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 380" className={SVG} role="img" aria-label={`Body with the ${p.name.toLowerCase()} highlighted`}>
        <circle cx="260" cy="58" r="44" className="fill-tint-4-soft" /><path d="M236 100 h48 l4 14 q56 4 62 40 l22 86 l-22 6 l-26 -74 v64 l8 134 h-34 l-16 -110 h-4 l-16 110 h-34 l8 -134 v-64 l-26 74 l-22 -6 l22 -86 q6 -36 62 -40 Z" className="fill-tint-4-soft" />
        <g {...pick('brain')}><path d="M228 60 q-4 -32 28 -34 q34 -4 38 26 q4 24 -18 26 h-14 q-30 4 -34 -18 Z" className="fill-tint-2" /><path d="M240 50 q10 -10 20 0 t20 -2 M244 64 q10 -8 20 0 t18 -2" fill="none" strokeWidth="3" className="stroke-surface" /></g>
        <g {...pick('cord')}><path d="M262 80 V238" strokeWidth="11" strokeLinecap="round" className="stroke-tint-5" /></g>
        <g {...pick('sense')}><path d="M168 236 Q186 160 258 132 M222 350 Q234 250 258 222" fill="none" strokeWidth="6" strokeLinecap="round" className="stroke-tint-1" /><path d="M208 160 l14 -4 l-8 13 M232 262 l8 -12 l3 15" fill="none" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" className="stroke-tint-1" /></g>
        <g {...pick('motor')}><path d="M266 132 Q338 160 352 236 M266 222 Q290 250 302 350" fill="none" strokeWidth="6" strokeLinecap="round" className="stroke-tint-7" /><path d="M343 224 l9 14 l7 -15 M293 340 l9 12 l7 -14" fill="none" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" className="stroke-tint-7" /></g>
        <text x="20" y="40" className={small}>news in</text><text x="500" y="40" textAnchor="end" className={small}>orders out</text>
      </svg>
      <Chips label="Part" value={id} onChange={setId} options={PLACES.map((x) => ({ id: x.id, label: x.name, color: x.tint }))} />
      <p className={note}><strong>{p.name}:</strong> {p.more} (In real life every nerve holds both kinds of fibers.)</p>
    </div>
  )
}

/** Cross-section of the spinal cord, back side up. */
const Cord = ({ names = true }: { names?: boolean }) => <g><ellipse cx="190" cy="138" rx="128" ry="92" className="fill-tint-12-soft stroke-tint-12" strokeWidth="4" /><path d="M176 128 Q150 124 134 78 Q124 66 116 80 Q122 122 134 140 Q108 160 112 196 Q130 214 148 190 Q160 160 176 152 H204 Q220 160 232 190 Q250 214 268 196 Q272 160 246 140 Q258 122 264 80 Q256 66 246 78 Q230 124 204 128 Z" className="fill-tint-2-soft stroke-tint-2" strokeWidth="4" strokeLinejoin="round" /><circle cx="190" cy="140" r="4" className="fill-tint-2" />{names && <><text x="190" y="38" textAnchor="middle" className={small}>back (dorsal)</text><text x="190" y="248" textAnchor="middle" className={small}>front (ventral)</text></>}</g>
const IN: [number, number][] = [[482, 62], [400, 62], [350, 72], [300, 82], [256, 92]]
const OUT: [number, number][] = [[256, 186], [310, 206], [380, 216], [474, 216]]
const Roots = ({ cut }: { cut?: string }) => <g><path d={line(IN)} fill="none" strokeWidth="5" strokeLinejoin="round" className="stroke-tint-1" /><ellipse cx="350" cy="72" rx="22" ry="15" className="fill-tint-1" /><path d={line(OUT)} fill="none" strokeWidth="5" strokeLinejoin="round" className="stroke-tint-7" /><circle cx="256" cy="186" r="9" className="fill-tint-7" /><path d="M474 196 q24 20 0 40 q-22 -20 0 -40" className="fill-tint-7" /><rect x="478" y="44" width="24" height="34" rx="6" className="fill-tint-4" />{cut && <path d={cut === 'sense' ? 'M306 62 l18 34 M324 62 l-18 34' : 'M310 190 l18 34 M328 190 l-18 34'} strokeWidth="6" strokeLinecap="round" className="stroke-ink" />}</g>

export function CordSteps({ step }: { step: number }) {
  const say = ['gray butterfly inside, white cables outside', 'news comes in at the back', 'orders go out at the front', 'both join to one spinal nerve'][step]
  return (
    <Frame say={say}>
      <Cord />
      {step === 0 && <g className="learn-in"><text x="340" y="110" className="fill-tint-2 text-[15px] font-semibold">gray: cell bodies</text><path d="M334 106 L262 112" strokeWidth="3" className="stroke-tint-2" /><text x="340" y="170" className={label}>white: wrapped axons</text><path d="M334 166 L300 160" strokeWidth="3" className="stroke-tint-12" /></g>}
      {step >= 1 && <g className={step === 1 ? 'learn-in' : ''}><path d={line(IN)} fill="none" strokeWidth="5" className="stroke-tint-1" /><ellipse cx="350" cy="72" rx="22" ry="15" className="fill-tint-1" /><text x="330" y="44" className={small}>dorsal root ganglion</text><rect x="478" y="44" width="24" height="34" rx="6" className="fill-tint-4" /><text x="506" y="96" textAnchor="end" className={small}>skin</text></g>}
      {step >= 2 && <g className={step === 2 ? 'learn-in' : ''}><path d={line(OUT)} fill="none" strokeWidth="5" className="stroke-tint-7" /><circle cx="256" cy="186" r="9" className="fill-tint-7" /><path d="M474 196 q24 20 0 40 q-22 -20 0 -40" className="fill-tint-7" /><text x="506" y="256" textAnchor="end" className={small}>muscle</text></g>}
      {step === 3 && <ellipse cx="420" cy="139" rx="20" ry="108" fill="none" strokeWidth="4" strokeDasharray="7 6" className="learn-in stroke-tint-5" />}
    </Frame>
  )
}

// ---------- Lesson 2 ----------

export function GasLab() {
  const [id, setId] = useState<keyof typeof MODES>('even')
  const [on, setOn] = useState(wantsMotion)
  const t = useClock(on)
  const m = MODES[id]
  const beat = 1 + 0.14 * Math.max(0, Math.sin((2 * Math.PI * t * m.bpm) / 60)) ** 2
  const wave = (x: number) => 252 + 7 * Math.sin(x / 13 - t * 3 * m.gut)
  const gut = Array.from({ length: 45 }, (_, i) => `${i ? 'L' : 'M'}${290 + i * 4} ${wave(i * 4)}`).join(' ')
  return (
    <div className="space-y-3">
      <Chips label="Who is stronger?" value={id} onChange={(x) => setId(x as keyof typeof MODES)} options={[{ id: 'calm', label: 'Brake: parasympathetic', color: 5 }, { id: 'even', label: 'Balance', color: 12 }, { id: 'alarm', label: 'Gas: sympathetic', color: 7 }]} />
      <svg viewBox="0 0 520 310" className={SVG} role="img" aria-label={`Heart rate ${m.bpm}`}>
        <path d="M50 78 Q130 8 210 78 Q130 148 50 78 Z" className="fill-surface stroke-ink" strokeWidth="4" /><circle cx="130" cy="78" r="32" className="fill-tint-5" /><circle cx="130" cy="78" r={m.pupil * 1.7} className="fill-ink" /><text x="130" y="142" textAnchor="middle" className={small}>pupil</text>
        <g transform={`translate(380 74) scale(${beat})`}><path d="M0 44 Q-58 4 -42 -28 Q-22 -52 0 -22 Q22 -52 42 -28 Q58 4 0 44 Z" className="fill-tint-7" /></g><text x="380" y="142" textAnchor="middle" className={small}>about {m.bpm} beats a minute</text>
        <path d="M130 170 V214 M130 210 L84 254 M130 210 L176 254" fill="none" strokeWidth={m.air + 8} strokeLinecap="round" className="stroke-tint-1" /><path d="M130 170 V214 M130 210 L84 254 M130 210 L176 254" fill="none" strokeWidth={m.air} strokeLinecap="round" className="stroke-tint-1-soft" /><text x="130" y="298" textAnchor="middle" className={small}>airways</text>
        <path d={gut} fill="none" strokeWidth="26" strokeLinecap="round" className="stroke-tint-4-soft" /><path d={gut} fill="none" strokeWidth="5" className="stroke-tint-4" /><text x="380" y="298" textAnchor="middle" className={small}>gut</text>
      </svg>
      <Playing on={on} flip={() => setOn((x) => !x)} />
      <p className={note}>{{ calm: 'Rest and digest: slow heart, small pupils, narrower airways, busy gut, lots of saliva.', even: 'At rest both are active all the time. The body turns the two knobs against each other.', alarm: 'Fight or flight: fast heart, wide pupils, wide airways, still gut. Sugar and blood go to the muscles.' }[id]} (The numbers are examples.)</p>
    </div>
  )
}

export function WireSteps({ step }: { step: number }) {
  const say = ['to a skeletal muscle: ONE neuron', 'parasympathetic: long first, short second', 'sympathetic: short first, long second', 'the adrenal medulla: no second neuron'][step]
  const w = (x0: number, x1: number, y: number, c: string) => <g><path d={`M${x0} ${y} H${x1 - 14}`} strokeWidth="5" className={c.replace('fill', 'stroke')} /><circle cx={x0} cy={y} r="13" className={c} /><path d={`M${x1 - 14} ${y - 12} l10 12 l-10 12`} fill="none" strokeWidth="5" className={c.replace('fill', 'stroke')} /></g>
  return (
    <Frame say={say} h={250}>
      <rect x="20" y="30" width="80" height="180" rx="16" className="fill-tint-2-soft stroke-tint-2" strokeWidth="4" /><text x="60" y="52" textAnchor="middle" className={small}>CNS</text>
      <g className="learn-in">
        {step === 0 && <>{w(70, 420, 120, 'fill-tint-1')}<text x="250" y="100" textAnchor="middle" className="fill-tint-1 text-[15px] font-semibold">acetylcholine at the end</text><path d="M424 90 q50 30 0 60 q-10 -30 0 -60" className="fill-tint-7" /><text x="450" y="176" textAnchor="middle" className={small}>muscle</text></>}
        {step === 1 && <>{w(70, 340, 120, 'fill-tint-1')}{w(362, 432, 120, 'fill-tint-5')}<text x="210" y="98" textAnchor="middle" className={small}>acetylcholine</text><text x="404" y="98" textAnchor="middle" className="fill-tint-5 text-[13px] font-semibold">acetylcholine</text></>}
        {step === 2 && <>{w(70, 180, 120, 'fill-tint-1')}{w(202, 432, 120, 'fill-tint-7')}<text x="150" y="92" textAnchor="middle" className={small}>acetylcholine</text><text x="330" y="98" textAnchor="middle" className="fill-tint-7 text-[13px] font-semibold">norepinephrine</text></>}
        {(step === 1 || step === 2) && <><circle cx="464" cy="120" r="28" className="fill-tint-4" /><text x="464" y="168" textAnchor="middle" className={small}>organ</text><text x={step === 1 ? 362 : 202} y="152" textAnchor="middle" className={small}>ganglion</text></>}
        {step === 3 && <>{w(70, 340, 120, 'fill-tint-1')}<path d="M352 150 Q344 92 388 84 Q430 92 424 150 Z" className="fill-tint-6" /><text x="388" y="172" textAnchor="middle" className={small}>adrenal medulla</text>{[[446, 96], [462, 116], [450, 136], [482, 104], [486, 130]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="6" className="fill-tint-7" />)}<text x="506" y="66" textAnchor="end" className="fill-tint-7 text-[13px] font-semibold">epinephrine into the blood</text><text x="200" y="98" textAnchor="middle" className={small}>acetylcholine</text></>}
      </g>
    </Frame>
  )
}

export function HeartTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Mean heart rate of resting volunteers. Practice data made for this passage.</figcaption>
      <table className="w-full text-xs text-ink sm:text-sm"><thead><tr className="border-b border-line text-left">{['Drug', 'Beats per minute'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{HEART.map((s) => <tr key={s.id} className="border-b border-line/60"><td className="px-1 py-1.5">{s.id}</td><td className="px-1 py-1.5">{s.bpm}</td></tr>)}</tbody></table>
    </figure>
  )
}

// ---------- Lesson 3 ----------

const MID: [number, number][] = [[256, 92], [236, 140], [256, 186]]
export function ArcLab() {
  const [id, setId] = useState('knee')
  const [on, setOn] = useState(wantsMotion)
  const t = useClock(on)
  const slow = id === 'nail'
  const inner: [number, number][] = slow ? [[256, 92], [214, 116], [210, 158], [256, 186]] : MID
  const path = [...IN, ...inner.slice(1), ...OUT.slice(1)]
  const f = (t / (slow ? 3.4 : 2.6)) % 1.25
  const [x, y] = along(path, f)
  return (
    <div className="space-y-3">
      <Chips label="Which reflex?" value={id} onChange={setId} options={[{ id: 'knee', label: 'Knee jerk', color: 1 }, { id: 'nail', label: 'Foot on a nail', color: 7 }]} />
      <svg viewBox="0 0 520 262" className={SVG} role="img" aria-label="A signal runs through a reflex arc">
        <Cord /><Roots /><path d={line(inner)} fill="none" strokeWidth="5" strokeDasharray={slow ? '0' : undefined} strokeLinejoin="round" className={slow ? 'stroke-tint-5' : 'stroke-tint-1'} />{slow && <circle cx="212" cy="137" r="11" className="fill-tint-5" />}
        <path d={slow ? 'M210 137 Q160 136 160 226' : 'M256 92 Q206 80 206 46'} fill="none" strokeWidth="3" strokeDasharray="5 5" className="stroke-muted" />
        {f <= 1 && <circle cx={x} cy={y} r="11" className="fill-tint-6 stroke-ink" strokeWidth="3" />}
        <text x="506" y="36" textAnchor="end" className={small}>{slow ? 'pain sensor in the skin' : 'stretch sensor in the thigh'}</text><text x="506" y="254" textAnchor="end" className={small}>{slow ? 'leg muscles pull the foot up' : 'the same thigh muscle'}</text>
      </svg>
      <Playing on={on} flip={() => setOn((v) => !v)} />
      <p className={note}>{slow ? <><strong>Polysynaptic:</strong> at least one interneuron (teal) sits in between. It can also reach other muscles: the other leg goes stiff, so that you don’t fall.</> : <><strong>Monosynaptic:</strong> one synapse only, sensory straight to motor. Fast and simple.</>} The dashed line tells the brain, but the leg doesn’t wait for the answer. (Slowed down a lot.)</p>
    </div>
  )
}

export function CutLab() {
  const [id, setId] = useState('none')
  const c = CUTS.find((x) => x.id === id)!
  return (
    <div className="space-y-3">
      <Chips label="Where is the damage?" value={id} onChange={setId} options={CUTS.map((x, i) => ({ id: x.id, label: x.name, color: [12, 1, 7, 5][i] }))} />
      <svg viewBox="0 0 520 262" className={SVG} role="img" aria-label={c.name}>
        <Cord names={false} /><Roots cut={id === 'sense' || id === 'motor' ? id : undefined} /><path d={line(MID)} fill="none" strokeWidth="5" className="stroke-tint-1" />
        <path d="M170 126 V16 M150 126 V16" strokeWidth="5" className="stroke-tint-5" /><path d="M162 26 l8 -12 l8 12 M142 114 l8 12 l8 -12" fill="none" strokeWidth="5" strokeLinecap="round" className="stroke-tint-5" /><text x="186" y="22" className={small}>brain</text>{id === 'cord' && <path d="M136 22 l50 18 M186 22 l-50 18" strokeWidth="6" strokeLinecap="round" className="stroke-ink" />}
      </svg>
      <div className="grid grid-cols-3 gap-2 text-center text-sm font-semibold">{([['Reflex', c.reflex], ['Feels it', c.feel], ['Moves on purpose', c.move]] as const).map(([t, ok]) => <div key={t} className={`rounded-2xl p-2 ${ok ? 'bg-tint-5-soft' : 'bg-tint-7-soft'} text-ink`}>{t}<br />{ok ? '✓ yes' : '✗ no'}</div>)}</div>
      <p className={note}>{{ none: 'All three roads are open.', sense: 'No news gets in. The muscle still obeys the brain.', motor: 'The person feels the hammer, but the muscle gets no orders, neither from the cord nor from the brain.', cord: 'The arc below is whole, so the reflex works (it can be gone at first, right after an injury). It is often even stronger, because the brain no longer dampens it.' }[id]}</p>
    </div>
  )
}

// ---------- Lesson 4 ----------

export function StressSteps({ step }: { step: number }) {
  const say = ['a dog barks: the hypothalamus decides', 'by nerve, in seconds: epinephrine', 'by hormones, in minutes: cortisol', 'cortisol itself turns the tap off'][step]
  const box = (x: number, y: number, t: string, c: string, w = 130) => <g><rect x={x - w / 2} y={y - 18} width={w} height="36" rx="10" className={c} /><text x={x} y={y + 5} textAnchor="middle" className="fill-surface text-[14px] font-bold">{t}</text></g>
  const ar = (d: string, c: string) => <path d={d} fill="none" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" className={c} />
  return (
    <Frame say={say} h={310}>
      {box(260, 36, 'hypothalamus', 'fill-tint-2')}
      {step >= 1 && <g className={step === 1 ? 'learn-in' : ''}>{ar('M196 44 Q110 70 110 176 m-9 -11 l9 12 l9 -12', 'stroke-tint-1')}<text x="28" y="100" className="fill-tint-1 text-[14px] font-semibold">nerve</text>{box(110, 200, 'adrenal medulla', 'fill-tint-7', 146)}<text x="110" y="242" textAnchor="middle" className={small}>epinephrine</text></g>}
      {step >= 2 && <g className={step === 2 ? 'learn-in' : ''}>{ar('M300 58 V92 m-9 -10 l9 11 l9 -11', 'stroke-tint-5')}<text x="314" y="80" className={small}>CRH</text>{box(320, 116, 'anterior pituitary', 'fill-tint-5', 160)}{ar('M300 138 V174 m-9 -10 l9 11 l9 -11', 'stroke-tint-5')}<text x="314" y="162" className={small}>ACTH</text>{box(320, 200, 'adrenal cortex', 'fill-tint-4', 160)}<text x="320" y="242" textAnchor="middle" className={small}>cortisol</text></g>}
      {step === 3 && <g className="learn-in">{ar('M404 200 Q492 180 484 110 Q476 36 336 36 m12 -9 l-13 9 l13 9', 'stroke-tint-7')}{ar('M482 116 H410 m11 -9 l-12 9 l12 9', 'stroke-tint-7')}<circle cx="484" cy="80" r="15" className="fill-tint-7" /><path d="M476 80 h16" strokeWidth="5" className="stroke-surface" /></g>}
    </Frame>
  )
}
