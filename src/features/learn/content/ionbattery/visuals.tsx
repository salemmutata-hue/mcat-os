import { useState, type ReactNode } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { balance, CHANNEL, IONS, mix } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const mV = (x: number) => `${x > 0.5 ? '+' : ''}${x.toFixed(0).replace('-', '−').replace('−0', '0')} mV`
const Frame = ({ say, h = 270, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>

export function LeakSteps({ step }: { step: number }) {
  const say = ['much K⁺ inside, all doors shut: 0 mV', 'only K⁺ may pass: a few leave', 'a minus is left behind and pulls them back', 'pull and push are equal: about −90 mV'][step]
  const K = ({ x, y }: { x: number; y: number }) => <g><circle cx={x} cy={y} r="13" className="fill-tint-2" /><text x={x} y={y + 5} textAnchor="middle" className="fill-surface text-[13px] font-bold">K⁺</text></g>
  return (
    <Frame say={say}>
      <rect x="0" y="96" width="520" height="30" className="fill-tint-12-soft" /><path d="M0 96 H520 M0 126 H520" strokeWidth="4" className="stroke-tint-12" />
      <rect x="236" y="84" width="16" height="54" rx="7" className="fill-tint-1" /><rect x="268" y="84" width="16" height="54" rx="7" className="fill-tint-1" />{step === 0 && <rect x="250" y="104" width="20" height="13" className="fill-ink" />}
      <text x="12" y="26" className={small}>outside</text><text x="12" y="224" className={small}>inside</text>
      <K x={90} y={50} />{[[60, 170], [130, 200], [180, 160], [350, 200], [400, 166], [460, 200], [300, 206]].map(([x, y]) => <K key={x} x={x} y={y} />)}
      {step >= 1 && <g className="learn-in"><K x={330} y={46} /><K x={400} y={60} /><path d="M260 170 V66 m-10 13 l10 -14 l10 14" fill="none" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" className="stroke-tint-2" /></g>}
      {step >= 2 && <g className="learn-in">{[210, 312, 352].map((x) => <text key={x} x={x} y="146" textAnchor="middle" className="fill-tint-7 text-[24px] font-bold">−</text>)}{[210, 312, 352].map((x) => <text key={x} x={x} y="90" textAnchor="middle" className="fill-tint-4 text-[20px] font-bold">+</text>)}</g>}
      {step === 3 && <path d="M228 66 V170 m-10 -13 l10 14 l10 -14" fill="none" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" className="learn-in stroke-tint-7" />}
    </Frame>
  )
}

export function IonLab() {
  const [id, setId] = useState('K')
  const ion = IONS.find((x) => x.id === id)!
  const [f, setF] = useState(0)
  const out = ion.out * 2 ** f
  const e = balance(ion.z, out, ion.inn)
  const X = (v: number) => 260 + v * 1.45
  return (
    <div className="space-y-3">
      <Chips label="Ion" value={id} onChange={(x) => { setId(x); setF(0) }} options={IONS.map((x) => ({ id: x.id, label: x.name, color: x.tint }))} />
      <svg viewBox="0 0 520 190" className={SVG} role="img" aria-label={`Balance voltage ${mV(e)}`}>
        <path d={`M${X(-150)} 90 H${X(160)}`} strokeWidth="8" strokeLinecap="round" className="stroke-line" />{[-100, -50, 0, 50, 100, 150].map((v) => <g key={v}><path d={`M${X(v)} 80 V100`} strokeWidth="3" className="stroke-muted" /><text x={X(v)} y="122" textAnchor="middle" className={small}>{String(v).replace('-', '−')}</text></g>)}
        <g transform={`translate(${X(Math.max(-150, Math.min(160, e)))} 90)`} className="learn-move"><path d="M0 -10 l-14 -22 h28 Z" className={['', '', 'fill-tint-2', '', 'fill-tint-4', 'fill-tint-5', '', 'fill-tint-7'][ion.tint]} /><text y="-42" textAnchor="middle" className="fill-ink text-[19px] font-bold">{mV(e)}</text></g>
        <text x="260" y="160" textAnchor="middle" className={label}>{ion.name}: outside {Number(out.toPrecision(3))} mM, inside {ion.inn} mM</text>
      </svg>
      <Slider label="Concentration outside" value={f} min={-3} max={3} step={1} onChange={setF} color={ion.tint} hint={f === 0 ? 'normal' : f > 0 ? `${2 ** f} times normal` : `1/${2 ** -f} of normal`} />
      <p className={note}>{{ K: 'More K⁺ outside means less push to leave. The balance moves toward zero. This is why too much K⁺ in the blood is so dangerous for the heart.', Na: 'Na⁺ wants in. Only a positive inside could stop it.', Cl: 'More Cl⁻ outside, as with Na⁺, but it carries a MINUS. So the sign flips.', Ca: 'Ten thousand times more outside! But the charge is 2, so each factor of ten counts only half.' }[id]} One doubling moves it by {(18.5 / Math.abs(ion.z)).toFixed(1)} mV.</p>
    </div>
  )
}

export function MixLab() {
  const [p, setP] = useState(-1.4)
  const na = 10 ** p
  const v = mix(na)
  return (
    <div className="space-y-3">
      <Chart title="Voltage of the cell" x={[-2, 1.5]} y={[-110, 80]} xLabel="doors for Na⁺, compared with K⁺ (powers of ten)" yLabel="voltage (mV)" series={[{ id: 'v', label: 'inside', points: sample((x) => mix(10 ** x), -2, 1.5), tint: 1 }]} hLines={[{ at: balance(1, 4, 140), label: 'K⁺ alone', tint: 2 }, { at: balance(1, 145, 12), label: 'Na⁺ alone', tint: 4 }]} markers={[{ x: p, y: v, tint: 7, label: mV(v) }]} />
      <Slider label="Open more doors for Na⁺" value={p} min={-2} max={1.5} step={0.1} onChange={setP} color={4} hint={`${na < 1 ? na.toFixed(2) : na.toFixed(0)} times as leaky as for K⁺`} />
      <p className={note}>{v < -60 ? 'This is a cell at rest: it listens almost only to K⁺.' : v > 20 ? 'This is the peak of a spike: now Na⁺ has the say.' : 'In between, both pull.'} The concentrations haven’t changed at all, only the doors.</p>
    </div>
  )
}

export function ChannelTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Voltage at which no current flows. Inside: K⁺ 140, Na⁺ 12, Cl⁻ 10 mM. Practice data made for this passage.</figcaption>
      <table className="w-full text-xs text-ink sm:text-sm"><thead><tr className="border-b border-line text-left">{['Bath outside', 'K⁺ (mM)', 'Na⁺ (mM)', 'Cl⁻ (mM)', 'Voltage (mV)'].map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{CHANNEL.map((s) => <tr key={s.id} className="border-b border-line/60">{[s.id, s.K, s.Na, s.Cl, String(s.mV).replace('-', '−')].map((v, k) => <td key={k} className="px-1 py-1.5">{v}</td>)}</tr>)}</tbody></table>
    </figure>
  )
}
