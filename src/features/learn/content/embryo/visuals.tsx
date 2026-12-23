import { useState, type ReactNode } from 'react'
import { Slider } from '@/features/lab/Controls'
import { SortLab } from '../../SortLab'
import { atRisk, cells, GRAFTS, LAYERS, radius, twins, WINDOWS } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>

export const LayerLab = () => <SortLab label="Which layer?" cards={LAYERS} options={['Ectoderm', 'Mesoderm', 'Endoderm']} />

export function CleavageLab() {
  const [k, setK] = useState(0)
  const n = cells(k), r = [92, 64, 50, 40, 32][k], P = n === 1 ? [[0, 0]] : n === 2 ? [[-34, 0], [34, 0]] : n === 4 ? [[-38, -36], [38, -36], [-38, 36], [38, 36]] : [...Array.from({ length: n === 8 ? 7 : 10 }, (_, i) => { const a = (i * 2 * Math.PI) / (n === 8 ? 7 : 10), R = n === 8 ? 54 : 62; return [R * Math.cos(a), R * Math.sin(a)] }), ...(n === 8 ? [[0, 0]] : Array.from({ length: 6 }, (_, i) => (i === 5 ? [0, 0] : [28 * Math.cos(i * 1.257), 28 * Math.sin(i * 1.257)])))]
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 240" className={SVG} role="img" aria-label={`${n} cells`}><circle cx="160" cy="120" r="104" strokeWidth="9" className="fill-surface stroke-tint-2" opacity=".6" />{P.map(([x, y], i) => <circle key={`${k}-${i}`} cx={160 + x} cy={120 + y} r={n === 1 ? r : n === 2 ? 58 : n === 4 ? 46 : n === 8 ? 34 : 26} strokeWidth="4" className="learn-in fill-tint-1-soft stroke-tint-1" opacity=".92" />)}<text x="310" y="76" className="fill-ink text-[26px] font-bold">{n} {n > 1 ? 'cells' : 'cell'}</text><text x="310" y="112" className={label}>total volume: 1.0 × zygote</text><text x="310" y="140" className={label}>each cell: 1/{n}</text><text x="310" y="168" className={label}>surface per volume: {(1 / radius(k)).toFixed(1)} ×</text></svg>
      <Slider label="Rounds of cleavage" value={k} min={0} max={4} step={1} onChange={setK} color={1} />
      <p className={note}>{k === 0 ? 'The zygote: one of the largest cells of the body.' : k < 4 ? 'More cells, same size overall. No growth between divisions.' : '16 cells: a morula, a solid “mulberry”.'} Smaller cells have more surface for their volume.</p>
    </div>
  )
}

export function BlastSteps({ step }: { step: number }) {
  const say = ['morula: solid ball', 'fluid comes in: a hollow forms', 'blastocyst: two groups of cells', 'it slips out of its coat', 'it burrows into the lining'][step]
  const y = step === 4 ? 150 : 116
  const ring = Array.from({ length: 18 }, (_, i) => (i * Math.PI) / 9)
  return (
    <Frame say={say} h={280}>
      {step === 4 && <path d="M0 190 H168 Q176 236 260 238 Q344 236 352 190 H520 V256 H0 Z" className="learn-in fill-tint-3-soft" />}
      {step < 3 && <circle cx="260" cy="116" r="104" fill="none" strokeWidth="8" className="stroke-tint-2" opacity=".6" />}
      {step === 0 ? [...ring.filter((_, i) => i % 2 === 0).map((a) => [62 * Math.cos(a), 62 * Math.sin(a)]), ...[0, 1, 2, 3, 4].map((i) => [28 * Math.cos(i * 1.257), 28 * Math.sin(i * 1.257)])].map(([x, d], i) => <circle key={i} cx={260 + x} cy={116 + d} r="25" strokeWidth="4" className="fill-tint-1-soft stroke-tint-1" />)
        : <g className="learn-move" style={{ transform: `translate(260px, ${y}px)` }}>{ring.map((a) => <ellipse key={a} cx={82 * Math.cos(a)} cy={82 * Math.sin(a)} rx="14" ry="11" transform={`rotate(${(a * 180) / Math.PI + 90} ${82 * Math.cos(a)} ${82 * Math.sin(a)})`} strokeWidth="3" className={step === 1 ? 'fill-tint-1-soft stroke-tint-1' : 'fill-tint-4-soft stroke-tint-4'} />)}{[[-34, 44], [-10, 54], [16, 54], [38, 40], [-20, 28], [6, 32], [24, 22]].map(([x, d]) => <circle key={x} cx={x} cy={d} r="14" strokeWidth="3" className="fill-tint-1-soft stroke-tint-1" />)}</g>}
      {step >= 2 && step < 4 && <><text x="396" y="60" className={label}>trophoblast</text><text x="396" y="78" className={small}>placenta</text><path d="M390 62 L346 78 M390 172 L292 164" strokeWidth="2.5" className="stroke-tint-12" /><text x="396" y="170" className={label}>inner mass</text><text x="396" y="188" className={small}>the baby</text></>}
    </Frame>
  )
}

export function TwinLab() {
  const [d, setD] = useState(2)
  const t = twins(d), one = d > 3, sac = d > 8, joined = d > 12
  const baby = (x: number) => <g><circle cx={x} cy="96" r="17" className="fill-tint-3" /><ellipse cx={x} cy="132" rx="16" ry="24" className="fill-tint-3" /></g>
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 220" className={SVG} role="img" aria-label={t}>{sac ? <ellipse cx="260" cy="116" rx="128" ry="80" strokeWidth="5" className="fill-tint-1-soft stroke-tint-1" /> : [178, 342].map((x) => <ellipse key={x} cx={x} cy="116" rx="76" ry="78" strokeWidth="5" className="fill-tint-1-soft stroke-tint-1" />)}{one ? <rect x="190" y="20" width="140" height="20" rx="10" className="fill-tint-7" /> : [142, 306].map((x) => <rect key={x} x={x} y="20" width="72" height="20" rx="10" className="fill-tint-7" />)}{joined ? <><path d="M248 126 H272" strokeWidth="24" className="stroke-tint-3" />{baby(242)}{baby(278)}</> : <>{baby(sac ? 214 : 178)}{baby(sac ? 306 : 342)}</>}<text x="260" y="212" textAnchor="middle" className={label}>{t}</text></svg>
      <Slider label="Split on day" value={d} min={1} max={14} step={1} onChange={setD} color={3} />
      <p className={note}>The later the split, the more the twins <b>share</b>. All of these are identical twins from one egg. Fraternal twins come from two eggs. <span className="text-muted">Days are approximate.</span></p>
    </div>
  )
}

export function GastruSteps({ step }: { step: number }) {
  const say = ['a sheet of cells (epiblast)', 'a groove appears: the primitive streak', 'cells dive in: endoderm at the bottom', 'the next ones stay between: mesoderm', 'three layers: a sandwich'][step]
  const xs = Array.from({ length: 13 }, (_, i) => 60 + i * 33.3)
  const row = (y: number, c: string, key: string) => xs.map((x) => <rect key={key + x} x={x - 14} y={y} width="28" height="34" rx="9" strokeWidth="3" className={`learn-in ${c}`} />)
  const EC = 'fill-tint-1-soft stroke-tint-1', ME = 'fill-tint-7-soft stroke-tint-7', EN = 'fill-tint-6-soft stroke-tint-6'
  return (
    <Frame say={say} h={250}>
      {xs.map((x, i) => <rect key={i} x={x - 14} y={52 + (step > 0 && step < 4 ? Math.max(0, 22 - Math.abs(i - 6) * 11) : 0)} width="28" height="34" rx="9" strokeWidth="3" className={`learn-move ${EC}`} />)}
      {step >= 2 && row(166, EN, 'n')}{step >= 3 && row(116, ME, 'm')}
      {(step === 2 || step === 3) && <path d={step === 2 ? 'M260 112 V156 M250 156 q-34 -4 -60 0 M270 156 q34 -4 60 0' : 'M250 106 q-50 -8 -90 0 M270 106 q50 -8 90 0'} fill="none" strokeWidth="5" strokeLinecap="round" className="learn-in stroke-ink" />}
      {step === 4 && <>{[['ectoderm', 34], ['mesoderm', 0], ['endoderm', 0]].map(([t], i) => <g key={t} className="learn-in"><rect x="206" y={[55, 119, 169][i]} width="108" height="28" rx="9" className="fill-surface-2" /><text x="260" y={[74, 138, 188][i]} textAnchor="middle" className="fill-ink text-[15px] font-bold">{t}</text></g>)}</>}
    </Frame>
  )
}

export function NeuruSteps({ step }: { step: number }) {
  const say = ['the notochord signals: “become nerve!”', 'the neural plate forms a groove', 'the folds rise and lean together', 'closed: the neural tube, skin above it', 'neural crest cells wander off'][step]
  const skin = ['M40 74 H480', 'M40 74 H196 Q260 150 324 74 H480', 'M40 86 H176 Q220 30 238 60 Q214 146 260 148 Q306 146 282 60 Q300 30 344 86 H480', 'M40 62 H480', 'M40 62 H480'][step]
  return (
    <Frame say={say} h={280}>
      <path d={skin} fill="none" strokeWidth="16" strokeLinecap="round" strokeLinejoin="round" className="stroke-tint-1" />
      {step === 0 && <path d="M200 74 H320" strokeWidth="16" className="learn-in stroke-tint-2" />}
      {step === 1 && <path d="M196 74 Q260 150 324 74" fill="none" strokeWidth="16" className="learn-in stroke-tint-2" />}
      {step === 2 && <path d="M238 60 Q214 146 260 148 Q306 146 282 60" fill="none" strokeWidth="16" className="learn-in stroke-tint-2" />}
      {step >= 3 && <ellipse cx="260" cy="124" rx="34" ry="38" fill="none" strokeWidth="16" className="learn-in stroke-tint-2" />}
      {step === 1 && [196, 324].map((x) => <circle key={x} cx={x} cy="76" r="9" className="fill-tint-4" />)}
      {step === 2 && [230, 290].map((x) => <circle key={x} cx={x} cy="50" r="10" className="fill-tint-4" />)}
      {step >= 3 && [[-26, -52], [0, -50], [26, -52], [-14, -44], [14, -44]].map(([x, y], i) => <circle key={i} r="8" style={{ transform: `translate(${260 + (step === 4 ? [-150, -92, 160, 98, -126][i] : x)}px, ${(step === 4 ? [96, 176, 100, 180, 88][i] : 132 + y)}px)` }} className="learn-move fill-tint-4" />)}
      {step === 4 && <><text x="110" y="126" textAnchor="middle" className={small}>pigment cells</text><text x="150" y="206" textAnchor="middle" className={small}>nerves, Schwann cells</text><text x="420" y="130" textAnchor="middle" className={small}>face</text><text x="372" y="210" textAnchor="middle" className={small}>adrenal medulla</text></>}
      <circle cx="260" cy="208" r="20" className="fill-tint-7" /><text x="290" y="238" className={small}>notochord</text>
      {step === 0 && <path d="M260 180 V98 m-10 12 l10 -12 l10 12" fill="none" strokeWidth="5" strokeLinecap="round" className="learn-in stroke-tint-7" />}
    </Frame>
  )
}

const WF = { 2: 'fill-tint-2', 7: 'fill-tint-7', 4: 'fill-tint-4', 1: 'fill-tint-1', 3: 'fill-tint-3' } as const
export function RiskLab() {
  const [w, setW] = useState(5)
  const X = (k: number) => 84 + k * 25, a = atRisk(w)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 220" className={SVG} role="img" aria-label={`week ${w}: ${a.join(', ') || 'none'}`}>{WINDOWS.map((o, i) => <g key={o.id} opacity={a.includes(o.id) ? 1 : 0.35}><text x="74" y={38 + i * 32} textAnchor="end" className={label}>{o.id}</text><rect x={X(o.from)} y={24 + i * 32} width={(o.to - o.from + 1) * 25} height="20" rx="10" className={WF[o.tint]} /></g>)}<path d={`M${X(w) + 12} 12 V188`} strokeWidth="4" strokeDasharray="7 6" className="stroke-ink" />{[1, 4, 8, 12, 16].map((k) => <text key={k} x={X(k) + 12} y="206" textAnchor="middle" className={small}>{k}</text>)}</svg>
      <Slider label="Week after fertilization" value={w} min={1} max={16} step={1} onChange={setW} color={7} />
      <p className={note}>{w < 3 ? 'All or nothing: the damage ends the pregnancy, or the other cells make up for it.' : w <= 8 ? <>The organs are forming now: <b>{a.join(', ')}</b>. This is the most sensitive time, and many people don’t yet know they’re pregnant.</> : 'Most organs are laid out. The brain stays sensitive for a long time.'} <span className="text-muted">Weeks are approximate.</span></p>
    </div>
  )
}

export function GraftTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Four groups of 50 embryos. Made up for this passage.</figcaption>
      <table className="w-full text-sm text-ink"><thead><tr className="border-b border-line">{['', 'Change', 'Neural plate on the back', 'Second plate on the belly'].map((t) => <th key={t} scope="col" className="px-1 py-1.5 text-left align-top">{t}</th>)}</tr></thead><tbody>{GRAFTS.map((g) => <tr key={g.id} className="border-b border-line/60"><th scope="row" className="px-1 py-1.5 text-left align-top">{g.id}</th><td className="px-1 py-1.5">{g.what}</td><td className="px-1 py-1.5 align-top">{g.plates}</td><td className="px-1 py-1.5 align-top">{g.second}</td></tr>)}</tbody></table>
    </figure>
  )
}
