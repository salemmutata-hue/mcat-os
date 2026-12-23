import { useState } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { cn } from '@/lib/cn'
import { ALPHA_EQ, alphaShare, DISACCHARIDES, flip, GLUCOSE, hexose, relation, rotation, type Side } from './models'

const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'

/** A Fischer projection at x. `lit` highlights one carbon, counted from the first chiral one. */
function Fischer({ x, top, rows, lit, ketone }: { x: number; top: string; rows: Side[]; lit?: number; ketone?: boolean }) {
  const y0 = ketone ? 70 : 42
  return (
    <g>
      <line x1={x} x2={x} y1="34" y2={y0 + rows.length * 32} className="stroke-ink" strokeWidth="4" />
      <text x={x} y="28" textAnchor="middle" className="fill-tint-7 text-[16px] font-bold">{top}</text>
      {ketone && <><path d={`M${x} 56 h30 M${x} 62 h30`} className="stroke-tint-7" strokeWidth="3" /><text x={x + 42} y="65" textAnchor="middle" className="fill-tint-7 text-[15px] font-bold">O</text></>}
      {rows.map((s, i) => { const y = y0 + 16 + i * 32; return <g key={i}><line x1={x - 28} x2={x + 28} y1={y} y2={y} className={lit === i ? 'stroke-tint-4' : 'stroke-ink'} strokeWidth={lit === i ? 7 : 4} /><text x={x - 44} y={y + 5} textAnchor="middle" className={s === 'L' ? 'fill-tint-1 text-[15px] font-bold' : small}>{s === 'L' ? 'HO' : 'H'}</text><text x={x + 44} y={y + 5} textAnchor="middle" className={s === 'R' ? 'fill-tint-1 text-[15px] font-bold' : small}>{s === 'R' ? 'OH' : 'H'}</text></g> })}
      <text x={x} y={y0 + rows.length * 32 + 17} textAnchor="middle" className="fill-ink text-[14px] font-bold">CH₂OH</text>
    </g>
  )
}

// ---------- Lesson 1 ----------

export function SugarNames({ step }: { step: number }) {
  const s = [{ t: 'aldose: C=O at the end (glucose)', a: true, k: false }, { t: 'ketose: C=O at carbon 2 (fructose)', a: false, k: true }, { t: 'count the carbons: 5, a pentose (ribose)', a: false, k: false }][step]
  return (
    <svg viewBox="0 0 520 236" className={SVG} role="img" aria-label={s.t}>
      <g key={step} className="learn-in">{step === 0 && <Fischer x={260} top="CHO" rows={GLUCOSE} />}{step === 1 && <Fischer x={260} top="CH₂OH" rows={['L', 'R', 'R']} ketone />}{step === 2 && <Fischer x={260} top="CHO" rows={['R', 'R', 'R']} />}</g>
      <text x="60" y="110" textAnchor="middle" className={label}>{['aldo-', 'keto-', 'aldo-'][step]}</text><text x="60" y="130" textAnchor="middle" className={label}>{['hexose', 'hexose', 'pentose'][step]}</text>
      <text x="260" y="228" textAnchor="middle" className={label}>{s.t}</text>
    </svg>
  )
}

// ---------- Lesson 2 ----------

export function FischerLab() {
  const [c, setC] = useState<Side[]>(GLUCOSE)
  const r = relation(GLUCOSE, c)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 206" className={SVG} role="img" aria-label={`Fischer projection of ${hexose(c)}`}>
        <Fischer x={130} top="CHO" rows={GLUCOSE} /><Fischer x={390} top="CHO" rows={c} lit={3} />
        <text x="260" y="96" textAnchor="middle" className={label}>your sugar →</text><text x="260" y="116" textAnchor="middle" className={small}>← D-glucose</text>
      </svg>
      <div className="grid grid-cols-4 gap-2">{c.map((s, i) => <button key={i} type="button" onClick={() => setC(c.map((x, j) => (j === i ? flip(x) : x)))} className={cn('min-h-11 rounded-2xl text-sm font-semibold text-ink', i === 3 ? 'bg-tint-4-soft' : 'bg-tint-1-soft')}>Flip C{i + 2}<span className="block text-xs text-muted">OH {s === 'R' ? 'right' : 'left'}</span></button>)}</div>
      <button type="button" onClick={() => setC(c.map(flip))} className="min-h-11 w-full rounded-2xl bg-tint-2-soft text-sm font-semibold text-ink">Flip all four (mirror image)</button>
      <p className={note}>You have <strong>{hexose(c)}</strong>. Compared with D-glucose: <strong>{r}</strong>{r === 'epimers' ? `, different only at C${c.findIndex((x, i) => x !== GLUCOSE[i]) + 2}` : ''}.</p>
    </div>
  )
}

// ---------- Lesson 3 ----------

const RING = [[330, 100], [295, 142], [225, 142], [190, 100], [225, 62], [295, 62]] as const // C1 C2 C3 C4 C5 O
export function RingSteps({ step }: { step: number }) {
  const up = step === 3
  const oh = (x: number, y: number, u: boolean, t = 'OH', c = 'fill-tint-1') => <g key={`${x}${t}${u}`} className="learn-in"><line x1={x} x2={x} y1={y} y2={y + (u ? -30 : 30)} className="stroke-ink" strokeWidth="4" /><text x={x} y={y + (u ? -35 : 45)} textAnchor="middle" className={cn(c, 'text-[15px] font-bold')}>{t}</text></g>
  return (
    <svg viewBox="0 0 520 240" className={SVG} role="img" aria-label={['The open chain bends', 'The OH of carbon 5 attacks carbon 1', 'Alpha: the new OH points down', 'Beta: the new OH points up'][step]}>
      <polyline points={[RING[0], RING[1], RING[2], RING[3], RING[4]].map((p) => p.join(',')).join(' ')} fill="none" className="stroke-ink" strokeWidth="5" strokeLinejoin="round" />
      <path d="M225 142 H295" className="stroke-ink" strokeWidth="9" strokeLinecap="round" />
      {step === 0 && <line x1="225" y1="62" x2="272" y2="62" className="stroke-ink" strokeWidth="5" />}{step > 0 && <path d="M225 62 H295 L330 100" fill="none" className="stroke-tint-7 learn-in" strokeWidth="5" strokeLinejoin="round" />}
      <text x="295" y="58" textAnchor="middle" className="fill-tint-7 text-[17px] font-bold" dy="-6">{step === 0 ? 'OH' : 'O'}</text>
      {step === 0 && <><path d="M332 97 L372 80 M335 104 L375 87" className="stroke-tint-7" strokeWidth="3.5" /><text x="388" y="86" textAnchor="middle" className="fill-tint-7 text-[17px] font-bold">O</text></>}
      {step === 1 && <><path d="M330 100 H366" className="stroke-tint-4" strokeWidth="4" strokeDasharray="4 5" /><text x="384" y="106" textAnchor="middle" className="fill-tint-4 text-[16px] font-bold">OH</text><text x="412" y="106" className={small}>up or down?</text></>}
      {step > 1 && oh(330, 100, up, 'OH', 'fill-tint-4')}
      {oh(295, 142, false)}{oh(225, 142, true)}{oh(190, 100, false)}{oh(225, 62, true, 'CH₂OH', 'fill-ink')}
      <text x="344" y="122" className={small}>{step === 2 ? '' : 'C1'}</text><text x="206" y="74" textAnchor="end" className={small}>C5</text>
      <text x="260" y="228" textAnchor="middle" className={label}>{['the OH of C5 comes close to the C=O of C1', 'a ring: C1 is now the anomeric carbon', 'α: OH down, opposite to CH₂OH', 'β: OH up, same side as CH₂OH'][step]}</text>
    </svg>
  )
}

const CHAIR = { C4: [0, 0], C5: [82, 30], O: [175, 3], C1: [226, 81], C2: [144, 51], C3: [51, 78] } as const
export function ChairPicture() {
  const g = (from: keyof typeof CHAIR, dx: number, dy: number, t: string, c = 'fill-tint-1') => { const [x, y] = CHAIR[from]; return <g key={from}><line x1={x} y1={y} x2={x + dx} y2={y + dy} className="stroke-tint-4" strokeWidth="4.5" strokeLinecap="round" /><text x={x + dx * 1.4 + (t === 'CH₂OH' ? -14 : 0)} y={y + dy * 1.4 + 5} textAnchor="middle" className={cn(c, 'text-[16px] font-bold')}>{t}</text></g> }
  return (
    <svg viewBox="0 0 520 246" className={SVG} role="img" aria-label="Beta-D-glucose as a chair with every large group equatorial">
      <g transform="translate(142 66)"><polygon points={Object.values(CHAIR).map((p) => p.join(',')).join(' ')} fill="none" className="stroke-ink" strokeWidth="5" strokeLinejoin="round" />{g('C1', 42, -12, 'OH', 'fill-tint-4')}{g('C2', 24, 37, 'OH')}{g('C3', -41, -15, 'HO')}{g('C4', -42, 12, 'HO')}{g('C5', -24, -37, 'CH₂OH', 'fill-ink')}<circle cx="175" cy="3" r="13" className="fill-surface-2" /><text x="175" y="9" textAnchor="middle" className="fill-tint-7 text-[17px] font-bold">O</text></g>
      <text x="260" y="222" textAnchor="middle" className={label}>β-D-glucose: every large group is equatorial</text><text x="260" y="240" textAnchor="middle" className={small}>orange bonds point outward, where there is room</text>
    </svg>
  )
}

export function MutaLab() {
  const [start, setStart] = useState('a')
  const [t, setT] = useState(0)
  const s = start === 'a' ? 1 : 0
  const a = alphaShare(s, t)
  return (
    <div className="space-y-3">
      <Chips label="Start with" value={start} onChange={(v) => { setStart(v); setT(0) }} options={[{ id: 'a', label: 'Pure α-D-glucose', color: 4 }, { id: 'b', label: 'Pure β-D-glucose', color: 1 }]} />
      <div className="flex h-9 overflow-hidden rounded-full text-sm font-bold text-white dark:text-bg"><span className="grid place-items-center bg-tint-4 transition-all" style={{ width: `${a * 100}%` }}>{a > 0.12 ? `α ${Math.round(a * 100)}%` : ''}</span><span className="grid flex-1 place-items-center bg-tint-1">{a < 0.88 ? `β ${Math.round((1 - a) * 100)}%` : ''}</span></div>
      <Chart title="Optical rotation against time" x={[0, 240]} y={[0, 120]} xLabel="Time (minutes)" yLabel="Rotation (°)" series={[{ id: 'r', label: 'Rotation', points: sample((x) => rotation(alphaShare(s, x)), 0, 240, 120), tint: 5 }]} hLines={[{ at: rotation(ALPHA_EQ), label: '+52.7°', tint: 3 }]} markers={[{ x: t, y: rotation(a), tint: 7, label: `+${rotation(a).toFixed(0)}°` }]} onDrag={(x) => setT(Math.round(Math.min(240, Math.max(0, x))))} />
      <Slider label="Time in water" value={t} min={0} max={240} step={5} unit="min" onChange={setT} color={7} />
      <p className={note}>From both sides you end at the same mix: about 36% α and 64% β. The speed here is an example. Acid, base and warmth make it faster.</p>
    </div>
  )
}

// ---------- Lesson 4 ----------

const hexagon = (x: number, y: number, r = 40) => [0, 1, 2, 3, 4, 5].map((i) => `${x + r * Math.cos((i * Math.PI) / 3)},${y + r * 0.78 * Math.sin((i * Math.PI) / 3)}`).join(' ')
const TINT: Record<string, string> = { glucose: 'fill-tint-1', galactose: 'fill-tint-6', fructose: 'fill-tint-2' }
export function DiLab() {
  const [id, setId] = useState('maltose')
  const d = DISACCHARIDES.find((x) => x.id === id)!
  return (
    <div className="space-y-3">
      <Chips label="Sugar" value={id} onChange={setId} options={DISACCHARIDES.map((x, i) => ({ id: x.id, label: x.name, color: [4, 6, 2, 5, 8][i] }))} />
      <svg viewBox="0 0 520 176" className={SVG} role="img" aria-label={`${d.name}: ${d.units.join(' and ')}, ${d.bond}`}>
        <g key={id} className="learn-in"><path d={d.beta ? 'M210 80 L236 40 L284 124 L310 80' : 'M210 80 L236 128 H284 L310 80'} fill="none" className="stroke-tint-4" strokeWidth="6" strokeLinejoin="round" /><circle cx="260" cy={d.beta ? 82 : 128} r="14" className="fill-tint-7" /><text x="260" y={d.beta ? 88 : 134} textAnchor="middle" className="fill-surface text-[15px] font-bold">O</text>
          {d.units.map((u, i) => <g key={i}><polygon points={u === 'fructose' ? '310,80 344,38 402,52 402,108 344,122' : hexagon(i ? 362 : 158, 80, 52)} className={TINT[u]} /><text x={i ? 362 : 158} y="85" textAnchor="middle" className="fill-surface text-[14px] font-bold">{u}</text></g>)}
          {d.reducing && <><line x1="414" x2="446" y1="80" y2="80" className="stroke-tint-3" strokeWidth="5" /><text x="464" y="86" textAnchor="middle" className="fill-tint-3 text-[16px] font-bold">OH</text></>}</g>
        <text x="260" y="168" textAnchor="middle" className={label}>{d.bond}{d.reducing ? ': one free anomeric OH (pink)' : ': both anomeric carbons are taken'}</text>
      </svg>
      <div className="grid grid-cols-2 gap-2 text-sm"><div className="rounded-2xl bg-tint-5-soft p-3 text-ink"><strong>{d.reducing ? 'Reducing' : 'Not reducing'}</strong><br />{d.reducing ? 'It can open and mutarotate.' : 'It can’t open.'}</div><div className="rounded-2xl bg-tint-4-soft p-3 text-ink"><strong>Cut by: {d.enzyme}</strong><br />Found in {d.from}.</div></div>
    </div>
  )
}

export function PolySteps({ step }: { step: number }) {
  const bead = (x: number, y: number, k: string, c = 'fill-tint-1') => <polygon key={k} points={hexagon(x, y, 13)} className={c} />
  return (
    <svg viewBox="0 0 520 226" className={SVG} role="img" aria-label={['Amylose, a spiral', 'Glycogen, many branches', 'Cellulose, straight chains side by side'][step]}>
      <g key={step} className="learn-in">
        {step === 0 && <><polyline points={Array.from({ length: 120 }, (_, i) => `${50 + i * 3.5},${98 + 46 * Math.sin(i / 5.2)}`).join(' ')} fill="none" className="stroke-tint-4" strokeWidth="3" />{Array.from({ length: 24 }, (_, k) => k * 5).map((i) => bead(50 + i * 3.5, 98 + 46 * Math.sin(i / 5.2), `a${i}`))}</>}
        {step === 1 && ([[260, 104, 0], [260, 104, 60], [260, 104, 120], [260, 104, 180], [260, 104, 240], [260, 104, 300]] as const).map(([x, y, a]) => { const r = (a * Math.PI) / 180; const px = (d: number, o = 0) => x + d * 1.5 * Math.cos(r + o); const py = (d: number, o = 0) => y + d * 0.8 * Math.sin(r + o); return <g key={a}><path d={`M${px(0)} ${py(0)} L${px(64)} ${py(64)} L${px(106, -0.3)} ${py(106, -0.3)} M${px(64)} ${py(64)} L${px(106, 0.3)} ${py(106, 0.3)}`} fill="none" className="stroke-ink" strokeWidth="3" />{[24, 44, 64].map((d) => bead(px(d), py(d), `g${a}${d}`))}{[-0.3, 0.3].flatMap((o) => [84, 106].map((d) => bead(px(d, o), py(d, o), `b${a}${o}${d}`, 'fill-tint-4')))}</g> })}{step === 1 && <circle cx="260" cy="104" r="14" className="fill-tint-7" />}
        {step === 2 && [44, 96, 148].map((y, r) => <g key={y}><line x1="56" x2="464" y1={y} y2={y} className="stroke-tint-4" strokeWidth="3" />{Array.from({ length: 14 }, (_, i) => bead(62 + i * 30.5, y, `c${r}${i}`, 'fill-tint-2'))}{r < 2 && [92, 153, 214, 275, 336, 397].map((x) => <line key={x} x1={x + 15} x2={x + 15} y1={y + 12} y2={y + 40} className="stroke-tint-5" strokeWidth="4" strokeDasharray="3 7" strokeLinecap="round" />)}</g>)}
      </g>
      <text x="260" y="216" textAnchor="middle" className={label}>{['starch (amylose): α-1,4, a loose spiral', 'glycogen: α-1,4 with many α-1,6 branches', 'cellulose: β-1,4, straight ropes'][step]}</text>
    </svg>
  )
}

// ---------- Lesson 5 ----------

export function EnediolSteps({ step }: { step: number }) {
  const s = [['CHO', 'H–C–OH', 'aldose (glucose)'], ['CHOH', 'C–OH', 'enediol: C=C with two OH'], ['CH₂OH', 'C=O', 'ketose (fructose)']][step]
  return (
    <svg viewBox="0 0 520 206" className={SVG} role="img" aria-label={s[2]}>
      <g key={step} className="learn-in"><rect x="190" y="18" width="140" height="42" rx="18" className="fill-tint-7" /><text x="260" y="46" textAnchor="middle" className="fill-surface text-[18px] font-bold">{s[0]}</text>
        {step === 1 ? <path d="M254 60 V86 M266 60 V86" className="stroke-tint-4" strokeWidth="5" /> : <path d="M260 60 V86" className="stroke-ink" strokeWidth="5" />}
        <rect x="190" y="86" width="140" height="42" rx="18" className="fill-tint-5" /><text x="260" y="114" textAnchor="middle" className="fill-surface text-[18px] font-bold">{s[1]}</text><path d="M260 128 V160" className="stroke-ink" strokeWidth="5" strokeDasharray="5 6" /></g>
      <text x="150" y="46" textAnchor="middle" className={small}>C1</text><text x="150" y="114" textAnchor="middle" className={small}>C2</text><text x="272" y="154" className={small}>rest of the chain</text>
      <text x="260" y="192" textAnchor="middle" className={label}>{s[2]}</text>
    </svg>
  )
}

const ROWS = [['Benedict’s test', 'positive', 'negative', 'positive'], ['Rotation changes in water?', 'yes', 'no', 'yes'], ['Enzyme that works cuts', 'α-1,4 bonds between two glucoses', 'sucrose', 'β-galactosides'], ['Products', 'glucose', 'glucose, fructose', 'glucose, galactose']]
export function SugarTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Tests of three disaccharides. Practice data made for this passage.</figcaption>
      <table className="w-full text-sm text-ink">
        <thead><tr className="border-b border-line text-left">{['', 'Sugar 1', 'Sugar 2', 'Sugar 3'].map((x, i) => <th key={i} className="px-2 py-1.5 font-semibold">{x}</th>)}</tr></thead>
        <tbody>{ROWS.map((r) => <tr key={r[0]} className="border-b border-line/60">{r.map((c, i) => <td key={i} className={cn('px-2 py-1.5', i === 0 && 'font-semibold')}>{c}</td>)}</tr>)}</tbody>
      </table>
    </figure>
  )
}
