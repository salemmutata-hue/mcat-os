import { useState } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { SortLab } from '../../SortLab'
import { DRUGS, effect, INFO, lag, LEVELS, melatonin, net, NIGHT, nightAt, NIGHTS, STUDY, WAVES } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const Person = ({ x, y, c, s = 1, o = 1 }: { x: number; y: number; c: string; s?: number; o?: number }) => <g className="learn-move" style={{ transform: `translate(${x}px, ${y}px) scale(${s})` }} opacity={o}><circle cy="-34" r="15" className={c} /><path d="M-22 22 Q-22 -14 0 -14 Q22 -14 22 22 Z" className={c} /></g>

export const NightsLab = () => <SortLab label="Night" cards={NIGHTS} options={['Insomnia', 'Narcolepsy', 'Sleep apnea', 'Sleepwalking', 'Night terror']} />
export const DrugLab = () => <SortLab label="Substance" cards={DRUGS} options={['Depressant', 'Stimulant', 'Opioid', 'Hallucinogen']} />

/** One second is 130 units wide. */
const wave = (i: number, y: number, x0 = 40, w = 440) => { const { hz, amp } = WAVES[i]; return Array.from({ length: w + 1 }, (_, k) => { const s = k / 130, wob = 1 + 0.35 * Math.sin(k / 17) + 0.2 * Math.sin(k / 7.3); let v = Math.sin(2 * Math.PI * hz * s) * amp * wob; if (i === 3) { if (k > 90 && k < 170) v = Math.sin(2 * Math.PI * 14 * s) * 30 * Math.sin(((k - 90) / 80) * Math.PI); if (k > 280 && k < 340) v = k < 300 ? -62 * Math.sin(((k - 280) / 20) * Math.PI) : 50 * Math.sin(((k - 300) / 40) * Math.PI) } return `${k ? 'L' : 'M'}${x0 + k} ${(y + v).toFixed(1)}` }).join(' ') }
const TINT = ['stroke-tint-1', 'stroke-tint-5', 'stroke-tint-6', 'stroke-tint-4', 'stroke-tint-2', 'stroke-tint-7']

export function WaveSteps({ step }: { step: number }) {
  const w = WAVES[step]
  return (
    <svg viewBox="0 0 520 220" className={SVG} role="img" aria-label={`${w.who}: ${w.id}`}>
      <text x="260" y="28" textAnchor="middle" className="fill-ink text-[20px] font-bold">{w.who}</text><text x="260" y="50" textAnchor="middle" className={small}>{w.id}</text>
      <path key={step} d={wave(step, 126)} fill="none" strokeWidth="2.5" strokeLinejoin="round" className={`learn-in ${TINT[step]}`} />
      {step === 3 && <><text x="170" y="86" textAnchor="middle" className={small}>spindle</text><text x="350" y="194" textAnchor="middle" className={small}>K-complex</text></>}
      <path d="M40 206 H170" strokeWidth="3" className="stroke-tint-12" /><text x="180" y="211" className={small}>1 second</text>
    </svg>
  )
}

const Y: Record<string, number> = { awake: 26, REM: 54, N1: 82, N2: 110, N3: 138 }
export function NightLab() {
  const [m, setM] = useState(40)
  const { stage, cycle } = nightAt(m), X = (t: number) => 70 + t * 0.95
  let t = 0
  const bars = NIGHT.map(([l, d]) => { const x = t; t += d; return { l, x, d } })
  const wi = { awake: 0, REM: 5, N1: 2, N2: 3, N3: 4 }[stage]
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 300" className={SVG} role="img" aria-label={`${stage}, cycle ${cycle}`}>
        {LEVELS.map((l) => <g key={l}><text x="60" y={Y[l] + 5} textAnchor="end" className={small}>{l}</text><path d={`M70 ${Y[l]} H498`} strokeWidth="1" className="stroke-tint-12" opacity=".4" /></g>)}
        {bars.map((b, i) => <g key={i}>{i > 0 && <path d={`M${X(b.x)} ${Y[bars[i - 1].l]} V${Y[b.l]}`} strokeWidth="2" className="stroke-tint-12" />}<path d={`M${X(b.x)} ${Y[b.l]} H${X(b.x + b.d)}`} strokeWidth="11" className={b.l === 'REM' ? 'stroke-tint-7' : b.l === 'N3' ? 'stroke-tint-2' : 'stroke-tint-1'} /></g>)}
        <path d={`M${X(m)} 14 V150`} strokeWidth="4" className="learn-move stroke-ink" />
        <text x="70" y="172" className={small}>falling asleep</text><text x="498" y="172" textAnchor="end" className={small}>7.5 hours</text>
        <path d={wave(wi, 236, 40, 300)} fill="none" strokeWidth="2.5" className={TINT[wi]} /><text x="430" y="226" textAnchor="middle" style={{ fontSize: 30 }}>{stage === 'REM' ? '💭' : stage === 'awake' ? '☀️' : '😴'}</text><text x="430" y="258" textAnchor="middle" className={label}>{stage}</text>
      </svg>
      <Slider label="Minutes after falling asleep" value={m} min={0} max={450} step={5} unit=" min" onChange={setM} color={2} />
      <p className={note}><b>{stage}, cycle {cycle}.</b> {INFO[stage].line} <span className="text-muted">A typical night. Yours looks a little different every time.</span></p>
    </div>
  )
}

export function ClockLab() {
  const [d, setD] = useState(0)
  const L = lag(d)
  return (
    <div className="space-y-3">
      <Chart title="Melatonin after a flight 6 hours east" xLabel="local time (hour)" yLabel="% of the peak" x={[0, 24]} y={[0, 110]} vLines={[{ at: 22, label: 'bed' }, { at: 7, label: 'alarm' }]} series={[{ id: 'g', label: 'fits the new place', tint: 5, points: sample((x) => melatonin(x, 0), 0, 24, 48), dashed: true, faded: true }, { id: 'y', label: 'you', tint: 2, points: sample((x) => melatonin(x, L), 0, 24, 48) }]} />
      <Slider label="Days after landing" value={d} min={0} max={6} step={1} onChange={setD} color={2} />
      <p className={note}>{L > 3 ? 'At bedtime your body thinks it’s late afternoon. When the alarm rings, it’s the middle of your night.' : L > 0 ? 'Morning light pulls the clock forward, about an hour a day.' : 'You’ve arrived.'} Flying <b>east</b> is usually harder: falling asleep earlier is more difficult than staying up.</p>
    </div>
  )
}

export function LightSteps({ step }: { step: number }) {
  const N = [['eye: retina', 90, 'fill-tint-1'], ['SCN', 215, 'fill-tint-4'], ['pineal gland', 340, 'fill-tint-2'], ['blood', 455, 'fill-tint-7']] as const
  const dark = step >= 3
  return (
    <svg viewBox="0 0 520 220" className={SVG} role="img" aria-label={['light', 'clock', 'brake', 'dark'][step]}>
      <rect width="520" height="220" rx="24" className={`learn-move ${dark ? 'fill-tint-2-soft' : 'fill-tint-6-soft'}`} />
      <text x="40" y="58" textAnchor="middle" style={{ fontSize: 36 }}>{dark ? '🌙' : '☀️'}</text>
      <path d="M120 120 H176 M254 120 H306 M374 120 H421" strokeWidth="5" className="stroke-tint-12" />
      {N.map(([t, x, f], i) => <g key={t} opacity={i <= step ? 1 : 0.25}><circle cx={x} cy="120" r={i === 1 ? 38 : 32} strokeWidth="4" className={`${f} stroke-surface`} /><text x={x} y="182" textAnchor="middle" className={label}>{t}</text></g>)}
      <text x="215" y="129" textAnchor="middle" style={{ fontSize: 28 }}>🕰️</text>
      {step === 2 && <text x="340" y="128" textAnchor="middle" className="learn-in fill-surface text-[22px] font-bold">✕</text>}
      {dark && [[330, 112], [348, 122], [336, 134], [446, 108], [462, 120], [450, 134], [404, 112], [412, 126]].map(([x, y]) => <circle key={`${x}${y}`} cx={x} cy={y} r="5" className="learn-in fill-tint-6" />)}
      <text x="280" y="52" textAnchor="middle" className="fill-ink text-[17px] font-bold">{['bluish light reaches special cells', 'the clock in the hypothalamus', 'light: no melatonin', 'dark: melatonin rises, you get sleepy'][step]}</text>
    </svg>
  )
}

export function ToleranceLab() {
  const [w, setW] = useState(0)
  const [d, setD] = useState(5)
  const e = Math.round(effect(d, w))
  return (
    <div className="space-y-3">
      <Chart title="The same drug, some weeks later" xLabel="dose (made-up units)" yLabel="effect (%)" x={[0, 20]} y={[0, 110]} vLines={[{ at: d }]} series={[{ id: '0', label: 'first time', tint: 12, points: sample((x) => effect(x, 0), 0, 20, 60), dashed: true, faded: true }, { id: 'n', label: 'now', tint: 7, points: sample((x) => effect(x, w), 0, 20, 60) }]} />
      <Slider label="Weeks of daily use" value={w} min={0} max={8} step={1} onChange={setW} color={7} />
      <Slider label="Dose" value={d} min={1} max={20} step={1} onChange={setD} color={1} />
      <p className={note}>Effect now: <b>{e}%</b>, the first time it would have been {Math.round(effect(d, 0))}%. That’s <b>tolerance</b>: receptors are pulled back, enzymes break it down faster. Curve to the right. Without the drug the counter-regulation remains: <b>withdrawal</b>, mostly the <b>opposite</b> of the effect. <span className="text-muted">A model.</span></p>
    </div>
  )
}

export function RewardLab() {
  const [id, setId] = useState('normal')
  const R = { normal: [6, 'A piece of cake: dopamine is released, acts briefly, and is pumped back.'], cocaine: [18, 'The pump is blocked. Dopamine stays in the gap.'], amphetamine: [22, 'The pump runs backward: more comes out, and less goes back in.'], nicotine: [12, 'It excites the VTA cells themselves. They fire more often.'], opioid: [14, 'It holds back the inhibiting GABA cells in the VTA. With the brake off, dopamine rises.'] } as Record<string, [number, string]>
  const [n, t] = R[id], pump = id === 'cocaine' ? 'fill-tint-12' : 'fill-tint-5'
  return (
    <div className="space-y-3">
      <Chips label="What acts?" value={id} onChange={setId} options={Object.keys(R).map((k, i) => ({ id: k, label: k === 'normal' ? 'cake' : k, color: [5, 7, 4, 1, 2][i] }))} />
      <svg viewBox="0 0 520 240" className={SVG} role="img" aria-label={t}>
        <path d="M0 40 H150 Q176 20 210 20 H310 Q344 20 344 60 Q344 92 310 92 H210 Q176 92 150 72 H0 Z" className="fill-tint-1-soft stroke-tint-1" strokeWidth="4" /><text x="12" y="62" className={small}>from the VTA</text>
        {[[214, 48], [246, 66], [278, 46], [306, 66]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="13" className="fill-surface stroke-tint-6" strokeWidth="3" />)}
        <rect x="316" y="80" width="30" height="24" rx="6" className={pump} /><text x="356" y="98" className={small}>{id === 'cocaine' ? 'pump blocked' : id === 'amphetamine' ? 'pump in reverse' : 'reuptake pump'}</text>
        {Array.from({ length: n }, (_, i) => <circle key={i} cx={206 + ((i * 37) % 130)} cy={112 + ((i * 17) % 34)} r="5" className="learn-in fill-tint-6" />)}
        <path d="M150 240 V190 Q150 166 180 166 H350 Q380 166 380 190 V240 Z" className="fill-tint-7-soft stroke-tint-7" strokeWidth="4" />{[200, 240, 280, 320].map((x) => <path key={x} d={`M${x - 9} 154 v12 q9 9 18 0 v-12`} fill="none" strokeWidth="5" className="stroke-tint-7" />)}
        <text x="265" y="212" textAnchor="middle" className={label}>nucleus accumbens</text><text x="70" y="136" textAnchor="middle" className={small}>dopamine in</text><text x="70" y="154" textAnchor="middle" className={small}>the gap: {n}</text>
      </svg>
      <p className={note}>{t} <span className="text-muted">Dot counts only show more or less.</span></p>
    </div>
  )
}

export function PlaceLab() {
  const [p, setP] = useState('usual')
  const u = p === 'usual', e = net(9, u)
  return (
    <div className="space-y-3">
      <Chips label="Place" value={p} onChange={setP} options={[{ id: 'usual', label: 'the usual room', color: 5 }, { id: 'new', label: 'a strange place', color: 7 }]} />
      <svg viewBox="0 0 520 190" className={SVG} role="img" aria-label={`effect ${e}`}>
        <text x="60" y="48" textAnchor="middle" style={{ fontSize: 34 }}>{u ? '🛋️' : '🚉'}</text><Person x={60} y={126} c="fill-tint-4" />
        {[['dose', 9, 'fill-tint-7'], ['body braces beforehand', u ? 4 : 0, 'fill-tint-1'], ['effect', e, e > 7 ? 'fill-tint-7' : 'fill-tint-5']].map(([t, v, f], i) => <g key={t as string}><text x="130" y={34 + i * 52} className={small}>{t}</text><rect x="130" y={42 + i * 52} width="330" height="18" rx="9" className="fill-tint-12-soft" /><rect x="130" y={42 + i * 52} width={(v as number) * 36} height="18" rx="9" className={`learn-move ${f}`} /><text x="472" y={57 + i * 52} className={label}>{v}</text></g>)}
      </svg>
      <p className={note}>{u ? 'Room, people and ritual have become signals. The body steers against it BEFORE the drug arrives.' : 'The signals are missing, so the body doesn’t brace. The same dose can now stop someone’s breathing.'} That’s classical conditioning (<b>7C.2</b>).</p>
    </div>
  )
}

export function StudyTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. The next morning. Made up for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line">{['Night', 'Words recalled (of 40)', 'Finger task: faster by (s)'].map((t) => <th key={t} scope="col" className="px-1 py-1.5 text-left">{t}</th>)}</tr></thead><tbody>{STUDY.map((d) => <tr key={d.id} className="border-b border-line/60"><th scope="row" className="px-1 py-1.5 text-left">{d.id}</th><td className="px-1 py-1.5">{d.words}</td><td className="px-1 py-1.5">{d.finger}</td></tr>)}</tbody></table>
    </figure>
  )
}
