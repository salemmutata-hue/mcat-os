import { useState, type ReactNode } from 'react'
import { Chips, Slider } from '@/features/lab/Controls'
import { critical, EYES, focus, image, PEOPLE, refract, TANKS } from './models'

const R = Math.PI / 180
const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Line = ({ d, c, w = 9 }: { d: string; c: string; w?: number }) => <path d={d} fill="none" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" className={c} />

export function BounceLab() {
  const [a, setA] = useState(40)
  const x = 150 * Math.sin(a * R), y = 150 * Math.cos(a * R)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 210" className={SVG} role="img" aria-label={`in ${a} degrees, out ${a} degrees`}><rect x="60" y="176" width="400" height="14" rx="4" className="fill-tint-12" /><path d="M260 176 V14" strokeWidth="3" strokeDasharray="7 7" className="stroke-tint-12" /><Line d={`M${260 - x} ${176 - y} L260 174`} c="stroke-tint-6" w={7} /><Line d={`M260 174 L${260 + x} ${176 - y}`} c="stroke-tint-4" w={7} /><text x="268" y="26" className={small}>normal</text><text x={260 - 112 * Math.sin((a * R) / 2)} y={176 - 112 * Math.cos((a * R) / 2)} textAnchor="middle" className={label}>{a}°</text><text x={260 + 112 * Math.sin((a * R) / 2)} y={176 - 112 * Math.cos((a * R) / 2)} textAnchor="middle" className={label}>{a}°</text></svg>
      <Slider label="Angle from the normal" value={a} min={0} max={80} step={5} unit="°" onChange={setA} color={6} />
      <p className={note}>In = out. Always measured from the <b>normal</b>, the line standing upright on the mirror{a > 0 && a !== 45 ? `, not from the surface (that would be ${90 - a}°)` : ''}.</p>
    </div>
  )
}

export function SnellLab() {
  const [top, setTop] = useState('water')
  const [low, setLow] = useState('air')
  const [a, setA] = useState(30)
  const n = (id: string) => TANKS.find((t) => t.id === id)!.n
  const b = refract(n(top), n(low), a), c = critical(n(top), n(low))
  const O = TANKS.map((t) => ({ id: t.id, label: `${t.id} ${t.n}`, color: 1 }))
  return (
    <div className="space-y-3">
      <p className="text-sm font-semibold text-ink">Light comes from (above)</p>
      <Chips label="Light comes from" value={top} onChange={setTop} options={O} />
      <p className="text-sm font-semibold text-ink">and goes into (below)</p>
      <Chips label="Light goes into" value={low} onChange={setLow} options={O} />
      <svg viewBox="0 0 520 230" className={SVG} role="img" aria-label={b === null ? 'total internal reflection' : `leaves at ${b.toFixed(0)} degrees`}><rect width="520" height="115" className="fill-tint-1" opacity={(n(top) - 1) * 0.3} /><rect y="115" width="520" height="115" className="fill-tint-1" opacity={(n(low) - 1) * 0.3} /><path d="M0 115 H520" strokeWidth="3" className="stroke-tint-12" /><path d="M260 10 V220" strokeWidth="3" strokeDasharray="7 7" className="stroke-tint-12" /><Line d={`M${260 - 104 * Math.sin(a * R)} ${115 - 104 * Math.cos(a * R)} L260 115`} c="stroke-tint-6" w={7} />{b === null ? <Line d={`M260 115 L${260 + 104 * Math.sin(a * R)} ${115 - 104 * Math.cos(a * R)}`} c="stroke-tint-7" w={7} /> : <Line d={`M260 115 L${260 + 104 * Math.sin(b * R)} ${115 + 104 * Math.cos(b * R)}`} c="stroke-tint-4" w={7} />}</svg>
      <Slider label="Angle from the normal" value={a} min={0} max={85} step={1} unit="°" onChange={setA} color={6} />
      <p className={note}>{b === null ? <><b>Total internal reflection.</b> Everything stays inside.</> : <>Goes on at <b>{b.toFixed(0)}°</b>: {Math.abs(b - a) < 0.5 ? 'no bend.' : b < a ? 'toward the normal, because n rises.' : 'away from the normal, because n falls.'}</>} {c ? `Critical angle: ${c.toFixed(0)}°.` : 'No critical angle in this direction.'}</p>
    </div>
  )
}

export function PrismSteps({ step }: { step: number }) {
  const say = ['white light meets a prism', 'going in, it bends toward the normal', 'violet bends most, red least', 'going out, the fan opens wider'][step]
  const C = ['stroke-tint-7', 'stroke-tint-4', 'stroke-tint-6', 'stroke-tint-5', 'stroke-tint-1', 'stroke-tint-2']
  const P = [225, 112]
  const inside = (k: number) => [298 + k * 3, 116 + k * 5]
  return <Frame say={say} h={260}><path d="M260 30 L350 200 H170 Z" className="fill-tint-1" opacity=".25" /><path d="M260 30 L350 200 H170 Z" fill="none" strokeWidth="5" strokeLinejoin="round" className="stroke-tint-1" /><Line d={`M40 160 L${P[0] - 9} ${P[1] + 3}`} c="stroke-tint-12" w={8} />{step === 1 && <Line d={`M${P[0] - 7} ${P[1]} L298 110`} c="stroke-tint-12" w={7} />}{step >= 2 && C.map((c, k) => { const [x, y] = inside(k); return <g key={c}><Line d={`M${P[0] - 7} ${P[1]} L${x} ${y}`} c={c} w={3} />{step === 3 && <Line d={`M${x} ${y} L480 ${142 + k * 13}`} c={c} w={5} />}</g> })}</Frame>
}

/** One lens or one curved mirror with live rays. 60 px = one focal length. */
export function ImageLab({ mirror = false }: { mirror?: boolean }) {
  const [kind, setKind] = useState('con')
  const [o, setO] = useState(2.6)
  const conv = kind === 'con', F = 60, f = conv ? F : -F, od = o * F, h = 38, X0 = mirror ? 330 : 260, Y = 112
  const im = image(f, od)
  const side = mirror ? -1 : 1
  const hi = im ? im.m * h : 0, head = Math.min(9, Math.abs(hi) * 0.5)
  const heights = [h, 0, ...(conv && Math.abs(o - 1) < 0.15 ? [] : [h - (h * od) / (od - f)])].filter((y) => Math.abs(y) < 92)
  const out = (y0: number, x: number) => y0 + ((y0 - h) / od - y0 / f) * x
  const end = mirror ? 320 : 255
  const C = ['stroke-tint-6', 'stroke-tint-5', 'stroke-tint-1']
  const word = !im ? 'No image: the rays leave parallel.' : `${im.real ? 'Real' : 'Virtual'}, ${im.m > 0 ? 'upright' : 'upside down'}, ${Math.abs(Math.abs(im.m) - 1) < 0.03 ? 'same size' : Math.abs(im.m) > 1 ? 'bigger' : 'smaller'}.`
  const id = mirror ? 'clip-mirror' : 'clip-lens'
  return (
    <div className="space-y-3">
      <Chips label={mirror ? 'Mirror' : 'Lens'} value={kind} onChange={setKind} options={mirror ? [{ id: 'con', label: 'concave mirror (converges)', color: 5 }, { id: 'div', label: 'convex mirror (diverges)', color: 7 }] : [{ id: 'con', label: 'convex lens (converges)', color: 5 }, { id: 'div', label: 'concave lens (diverges)', color: 7 }]} />
      <svg viewBox="0 0 520 224" className={SVG} role="img" aria-label={word}><defs><clipPath id={id}><rect width="520" height="224" rx="24" /></clipPath></defs><g clipPath={`url(#${id})`}>
        <path d={`M0 ${Y} H520`} strokeWidth="2" className="stroke-tint-12" />
        {[-2, -1, 1, 2].map((k) => <g key={k}><circle cx={X0 + k * F} cy={Y} r="4" className="fill-ink" /><text x={X0 + k * F} y={Y + 20} textAnchor="middle" className={small}>{Math.abs(k) === 1 ? 'f' : '2f'}</text></g>)}
        {mirror ? <path d={conv ? `M${X0 - 24} 14 Q${X0 + 24} ${Y} ${X0 - 24} 210` : `M${X0 + 24} 14 Q${X0 - 24} ${Y} ${X0 + 24} 210`} fill="none" strokeWidth="8" className="stroke-tint-12" /> : <path d={conv ? `M${X0} 14 Q${X0 + 26} ${Y} ${X0} 210 Q${X0 - 26} ${Y} ${X0} 14` : `M${X0 - 14} 14 H${X0 + 14} Q${X0 - 6} ${Y} ${X0 + 14} 210 H${X0 - 14} Q${X0 + 6} ${Y} ${X0 - 14} 14`} className="fill-tint-1" opacity=".45" />}
        {heights.map((y0, k) => <g key={k}><path d={`M${X0 - od} ${Y - h} L${X0} ${Y - y0} L${X0 + side * end} ${Y - out(y0, end)}`} fill="none" strokeWidth="3.5" className={C[k]} />{im && !im.real && <path d={`M${X0} ${Y - y0} L${X0 + side * im.i} ${Y - hi}`} strokeWidth="2.5" strokeDasharray="5 6" className={C[k]} />}</g>)}
        <Line d={`M${X0 - od} ${Y} v${-h} m-8 11 l8 -11 l8 11`} c="stroke-tint-4" w={7} />
        {im && Math.abs(im.i) < 900 && <g opacity={im.real ? 1 : 0.6}><Line d={`M${X0 + side * im.i} ${Y} v${-hi} m${-head} ${hi > 0 ? head : -head} l${head} ${hi > 0 ? -head : head} l${head} ${hi > 0 ? head : -head}`} c="stroke-tint-7" w={7} /></g>}
      </g></svg>
      <Slider label="Object distance ÷ f" value={o} min={0.3} max={mirror ? 4.6 : 3.8} step={0.1} onChange={setO} color={4} />
      <p className={note}><b>{word}</b> {im && <>i = {(im.i / F).toFixed(1)} f, m = {im.m.toFixed(1)}. </>}<span className="text-muted">Orange: object. Red: image.{im && (Math.abs(X0 + side * im.i - 260) > 250 || Math.abs(hi) > 105) ? ' It lies outside the picture.' : ''}</span></p>
    </div>
  )
}

export function EyeLab() {
  const [id, setId] = useState('nearsighted')
  const [g, setG] = useState(0)
  const e = EYES.find((x) => x.id === id)!, p = focus(e.extra, g), X = 230 + 190 * p, off = e.extra + g
  const H = 34 - g * 2
  return (
    <div className="space-y-3">
      <Chips label="Eye" value={id} onChange={setId} options={EYES.map((x) => ({ id: x.id, label: x.id, color: 4 }))} />
      <svg viewBox="0 0 520 210" className={SVG} role="img" aria-label={off === 0 ? 'sharp on the retina' : off > 0 ? 'focus in front of the retina' : 'focus behind the retina'}><ellipse cx="320" cy="105" rx="102" ry="88" className="fill-tint-12-soft" /><path d="M352 22 A102 88 0 0 1 352 188" fill="none" strokeWidth="8" className="stroke-tint-7" /><ellipse cx="236" cy="105" rx="12" ry="44" className="fill-tint-1" opacity=".6" />{g !== 0 && <path d={g < 0 ? 'M104 48 H132 Q112 105 132 162 H104 Q124 105 104 48' : 'M118 48 Q142 105 118 162 Q94 105 118 48'} className="learn-in fill-tint-5" opacity=".6" />}{[-1, 1].map((s) => <path key={s} d={`M10 ${105 + s * 34} H118 L230 ${105 + s * H} L420 ${105 + s * H * (1 - 190 / (X - 230))}`} fill="none" strokeWidth="5" strokeLinejoin="round" className="learn-move stroke-tint-6" />)}<text x="438" y="60" className={small}>retina</text><text x="306" y="176" textAnchor="middle" className={small}>{off === 0 ? 'sharp' : off > 0 ? 'meets too early' : 'would meet behind'}</text></svg>
      <Slider label="Glasses" value={g} min={-4} max={4} step={1} unit="D" onChange={setG} color={5} />
      <p className={note}>{off === 0 ? <><b>Sharp.</b> {id === 'normal' ? 'No glasses needed.' : `${g} D brings the light together right on the retina.`}</> : off > 0 ? 'The light meets in front of the retina: too strong. It needs minus, a diverging lens.' : 'The light would meet behind the retina: too weak. It needs plus, a converging lens.'} <span className="text-muted">Looking far away, strongly exaggerated.</span></p>
    </div>
  )
}

export function ScopeSteps({ step }: { step: number }) {
  const say = ['two lenses in a row', 'the first makes a real, bigger image', 'that image is the object for the second', 'the second works as a magnifying glass'][step]
  const lens = (x: number, r: number) => <path d={`M${x} ${104 - r} Q${x + 18} 104 ${x} ${104 + r} Q${x - 18} 104 ${x} ${104 - r}`} className="fill-tint-1" opacity=".6" />
  return <Frame say={say} h={276}><path d="M20 104 H500" strokeWidth="2" className="stroke-tint-12" /><Line d="M70 104 v-10 m-5 5 l5 -5 l5 5" c="stroke-tint-4" w={5} />{lens(120, 44)}{lens(390, 66)}<text x="120" y="172" textAnchor="middle" className={small}>objective</text><text x="390" y="190" textAnchor="middle" className={small}>eyepiece</text>{step >= 1 && <g className="learn-in"><path d="M70 94 L120 94 L330 146 M70 94 L330 146" fill="none" strokeWidth="3" className="stroke-tint-6" /><Line d="M330 104 v42 m-8 -10 l8 10 l8 -10" c="stroke-tint-7" w={6} /></g>}{step >= 2 && <path d="M330 146 L390 146 L480 104 M330 146 L390 104 L480 41" fill="none" strokeWidth="3" className="learn-in stroke-tint-5" />}{step === 3 && <g className="learn-in" opacity=".55"><Line d="M210 104 v126 m-9 -12 l9 12 l9 -12" c="stroke-tint-7" w={7} /></g>}</Frame>
}

export function EyeTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Where each person sees sharply without glasses. Practice data made for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line text-left">{['Person', 'Nearest point', 'Farthest point'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{PEOPLE.map((s) => <tr key={s.id} className="border-b border-line/60">{[s.id, s.near, s.far].map((v, i) => <td key={i} className="px-1 py-1.5">{v}</td>)}</tr>)}</tbody></table>
    </figure>
  )
}
