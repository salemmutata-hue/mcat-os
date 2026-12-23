import { useState, type ReactNode } from 'react'
import { Chips, Slider } from '@/features/lab/Controls'
import { bands, distillation, ENZYME, FLASK, focused, fold, ionized, left, MOLS, organicOnTop, PROTEINS, PURIFY, rf, run, SOLVENTS, specific, sticks, yieldOf, type Mode, type Wash } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const mark = 'fill-surface text-[13px] font-bold'
const q = 'text-sm font-semibold text-ink'
const Frame = ({ say, h = 280, children }: { say: string; h?: number; children: ReactNode }) => <svg viewBox={`0 0 520 ${h}`} className={SVG} role="img" aria-label={say}>{children}<text x="260" y={h - 12} textAnchor="middle" className={label}>{say}</text></svg>
const Line = ({ d, c, w = 9 }: { d: string; c: string; w?: number }) => <path d={d} fill="none" strokeWidth={w} strokeLinecap="round" strokeLinejoin="round" className={c} />
const FILL = ['fill-tint-7', 'fill-tint-4', 'fill-tint-1', 'fill-tint-12']
const PF: Record<number, string> = { 1: 'fill-tint-1', 3: 'fill-tint-3', 4: 'fill-tint-4', 5: 'fill-tint-5' }

export function FunnelLab() {
  const [w, setW] = useState<Wash>('water')
  const [s, setS] = useState<string>(SOLVENTS[0].id)
  const top = organicOnTop(SOLVENTS.find((x) => x.id === s)!.density)
  const moved = MOLS.filter((m) => ionized(m.kind, w))
  return (
    <div className="space-y-3">
      <div><p className={q}>Organic solvent</p><Chips label="Solvent" value={s} onChange={setS} options={SOLVENTS.map((x, i) => ({ id: x.id, label: `${x.id} (${x.density})`, color: [6, 5][i] }))} /></div>
      <div><p className={q}>Shake with</p><Chips label="Wash" value={w} onChange={(v) => setW(v as Wash)} options={(['water', 'NaHCO₃', 'NaOH', 'HCl'] as Wash[]).map((id, i) => ({ id, label: id, color: [1, 5, 2, 7][i] }))} /></div>
      <svg viewBox="0 0 520 262" className={SVG} role="img" aria-label={`in the water layer: ${moved.map((m) => m.id).join(', ') || 'none'}`}><defs><clipPath id="funnel"><path d="M130 24 H390 V120 Q390 170 280 226 H240 Q130 170 130 120 Z" /></clipPath></defs><g clipPath="url(#funnel)"><rect x="120" y="36" width="280" height="84" className={top ? 'fill-tint-6' : 'fill-tint-1'} opacity=".3" /><rect x="120" y="120" width="280" height="110" className={top ? 'fill-tint-1' : 'fill-tint-6'} opacity=".3" /></g><path d="M130 24 H390 V120 Q390 170 280 226 H240 Q130 170 130 120 Z M240 226 V250 M280 226 V250" fill="none" strokeWidth="6" strokeLinejoin="round" className="stroke-tint-12" /><text x="120" y="84" textAnchor="end" className={small}>{top ? 'organic' : 'water'}</text><text x="120" y="154" textAnchor="end" className={small}>{top ? 'water' : 'organic'}</text>{MOLS.map((m, i) => { const ion = ionized(m.kind, w), up = ion ? !top : top; return <g key={m.id} className="learn-move" style={{ transform: `translate(${up ? 166 + i * 62 : 190 + i * 46}px, ${up ? 78 : 150}px)` }}><circle r="19" className={FILL[i]} /><text y="5" textAnchor="middle" className={mark}>{ion ? (m.kind === 'amine' ? '+' : '−') : ''}</text></g> })}</svg>
      <ul className="grid grid-cols-2 gap-1.5 text-sm text-ink">{MOLS.map((m, i) => <li key={m.id} className="flex items-center gap-2"><svg viewBox="0 0 12 12" className="size-3 shrink-0" aria-hidden="true"><circle cx="6" cy="6" r="6" className={FILL[i]} /></svg>{m.id}</li>)}</ul>
      <p className={note}>{moved.length ? <>Now charged and in the water: <b>{moved.map((m) => m.id).join(' and ')}</b>.</> : 'Nothing becomes charged, so all four stay in the organic layer.'} {top ? 'This solvent is lighter than water and floats.' : 'This solvent is heavier than water and sinks.'}</p>
    </div>
  )
}

export function PortionLab() {
  const [K, setK] = useState(4)
  const [n, setN] = useState(1)
  const l = left(K, 100, 100, n)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 190" className={SVG} role="img" aria-label={`${Math.round(l * 100)} percent left`}>{Array.from({ length: n }, (_, i) => { const got = left(K, 100, 100 , n) ** (i / n) * (1 - l ** (1 / n)); return <g key={i} className="learn-in"><rect x={40 + i * 66} y="30" width="54" height="110" rx="10" className="fill-tint-6-soft stroke-tint-6" strokeWidth="4" /><rect x={42 + i * 66} y={138 - got * 106} width="50" height={got * 106} rx="7" className="fill-tint-7" /><text x={67 + i * 66} y="160" textAnchor="middle" className={small}>{Math.round(got * 100)}%</text></g> })}<rect x="420" y="30" width="60" height="110" rx="10" className="fill-tint-1-soft stroke-tint-1" strokeWidth="4" /><rect x="422" y={138 - l * 106} width="56" height={Math.max(1, l * 106)} rx="7" className="fill-tint-7" /><text x="450" y="160" textAnchor="middle" className={label}>{(l * 100).toFixed(l < 0.1 ? 1 : 0)}%</text><text x="450" y="180" textAnchor="middle" className={small}>left in water</text></svg>
      <Slider label="Portions (100 mL in all)" value={n} min={1} max={5} step={1} onChange={setN} color={6} />
      <Slider label="Prefers the organic layer, times" value={K} min={1} max={10} step={1} onChange={setK} color={7} />
      <p className={note}>{n === 1 ? 'One big gulp. Now split the same amount into several.' : <>Same total volume, {n} portions of {Math.round(100 / n)} mL: only <b>{(l * 100).toFixed(1)}%</b> left behind.</>}</p>
    </div>
  )
}

export function DistillLab() {
  const [a, setA] = useState(78)
  const [b, setB] = useState(100)
  const m = distillation(a, b)
  const text = { simple: 'Far enough apart: a plain flask and a cooler are enough.', fractional: 'Too close: it takes a column. On its surface the vapor condenses and boils again, many times.', vacuum: 'So hot that molecules could break. Less pressure lets it boil at a lower temperature.' }[m]
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 240" className={SVG} role="img" aria-label={`${m} distillation`}><circle cx="140" cy="178" r="38" className="fill-tint-1-soft stroke-tint-12" strokeWidth="5" /><path d="M104 184 a37 37 0 0 0 72 0 Z" className="fill-tint-2" opacity=".6" /><rect x="128" y={m === 'fractional' ? 52 : 98} width="24" height={m === 'fractional' ? 92 : 46} className="learn-move fill-surface-2 stroke-tint-12" strokeWidth="5" />{m === 'fractional' && [66, 82, 98, 114, 130].map((y) => <path key={y} d={`M132 ${y} l16 6`} strokeWidth="4" className="stroke-tint-4" />)}<path d={m === 'fractional' ? 'M152 62 L380 150' : 'M152 108 L380 150'} strokeWidth="14" strokeLinecap="round" className="learn-move stroke-tint-1" /><path d="M362 160 h40 v44 q0 12 -12 12 h-16 q-12 0 -12 -12 Z" className="fill-surface-2 stroke-tint-12" strokeWidth="5" /><rect x="366" y="192" width="32" height="18" rx="5" className={a <= b ? 'fill-tint-7' : 'fill-tint-5'} /><path d="M118 234 q8 -18 16 -4 q6 -14 14 2 q10 -10 12 2" fill="none" strokeWidth="5" strokeLinecap="round" className="stroke-tint-4" />{m === 'vacuum' && <g className="learn-in"><path d="M404 176 h46" strokeWidth="7" className="stroke-tint-2" /><text x="466" y="166" textAnchor="middle" className={small}>pump</text></g>}<text x="420" y="60" textAnchor="middle" className={label}>{m}</text><text x="382" y="234" textAnchor="middle" className={small}>first: {Math.min(a, b)}°</text></svg>
      <Slider label="Boiling point of the red one" value={a} min={40} max={240} step={2} unit="°C" onChange={setA} color={7} />
      <Slider label="Boiling point of the green one" value={b} min={40} max={240} step={2} unit="°C" onChange={setB} color={5} />
      <p className={note}><b>{m[0].toUpperCase() + m.slice(1)} distillation.</b> {text} {m === 'vacuum' && Math.abs(a - b) < 25 && 'They’re also close together, so it takes a column under vacuum.'} {Math.abs(a - b) < 4 && 'This close it hardly works at all.'}</p>
    </div>
  )
}

const SPOTS = [{ name: 'an alkane', p: 0.1, c: 'fill-tint-4' }, { name: 'a ketone', p: 0.45, c: 'fill-tint-5' }, { name: 'an alcohol', p: 0.65, c: 'fill-tint-2' }]
export function TlcLab() {
  const [s, setS] = useState(0.2)
  const r = SPOTS.map((x) => rf(x.p, s))
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 260" className={SVG} role="img" aria-label={SPOTS.map((x, i) => `${x.name} Rf ${r[i].toFixed(2)}`).join(', ')}><rect x="110" y="16" width="220" height="228" rx="8" className="fill-white stroke-tint-12" strokeWidth="4" /><rect x="112" y="30" width="216" height="212" className="fill-tint-1" opacity=".12" /><path d="M112 30 H328" strokeWidth="3" strokeDasharray="7 6" className="stroke-tint-1" /><path d="M112 222 H328" strokeWidth="2" className="stroke-tint-12" />{SPOTS.map((x, i) => <circle key={x.name} cx={150 + i * 70} cy={222 - r[i] * 192} r="11" className={`learn-move ${x.c}`} />)}<text x="346" y="35" className={small}>solvent front</text><text x="346" y="227" className={small}>start</text>{SPOTS.map((x, i) => <text key={x.name} x="346" y={92 + i * 30} className={label}>{x.name}: {r[i].toFixed(2)}</text>)}{SPOTS.map((x, i) => <circle key={x.c} cx="478" cy={87 + i * 30} r="6" className={x.c} />)}</svg>
      <Slider label="Polarity of the solvent" value={s} min={0} max={1} step={0.05} onChange={setS} color={1} />
      <p className={note}>{r[0] - r[2] < 0.45 && r[2] > 0.6 ? 'All of them ran to the top together. Take a less polar solvent.' : r[2] < 0.1 ? 'The polar ones cling to the bottom. Take a more polar solvent.' : 'Nicely apart. Such a solvent is what you look for.'} The numbers are <b>Rf</b> values. <span className="text-muted">A simple model.</span></p>
    </div>
  )
}

export function HplcLab() {
  const [m, setM] = useState('normal')
  const peaks = m === 'normal' ? [['nonpolar', 130, 'stroke-tint-4'], ['medium', 250, 'stroke-tint-5'], ['polar', 380, 'stroke-tint-2']] as const : [['polar', 130, 'stroke-tint-2'], ['medium', 250, 'stroke-tint-5'], ['nonpolar', 380, 'stroke-tint-4']] as const
  return (
    <div className="space-y-3">
      <Chips label="Column" value={m} onChange={setM} options={[{ id: 'normal', label: 'normal phase', color: 1 }, { id: 'reversed', label: 'reversed phase', color: 4 }]} />
      <svg viewBox="0 0 520 210" className={SVG} role="img" aria-label={`order: ${peaks.map((p) => p[0]).join(', ')}`}><path d="M40 20 V160 H490" fill="none" strokeWidth="3" className="stroke-ink" />{peaks.map(([n, x, c]) => <g key={n} className="learn-in"><path d={`M${x - 40} 158 C${x - 14} 158 ${x - 14} 50 ${x} 50 C${x + 14} 50 ${x + 14} 158 ${x + 40} 158`} fill="none" strokeWidth="5" className={c} /><text x={x} y="38" textAnchor="middle" className={label}>{n}</text></g>)}<text x="265" y="190" textAnchor="middle" className={small}>time until it comes out</text></svg>
      <dl className="grid grid-cols-2 gap-2 text-sm text-ink"><div className="rounded-2xl bg-tint-1-soft p-3"><dt className="text-xs font-semibold text-muted">Column</dt><dd className="font-semibold">{m === 'normal' ? 'polar (silica)' : 'nonpolar (C18 chains)'}</dd></div><div className="rounded-2xl bg-tint-4-soft p-3"><dt className="text-xs font-semibold text-muted">Solvent</dt><dd className="font-semibold">{m === 'normal' ? 'rather nonpolar' : 'polar (water, acetonitrile)'}</dd></div></dl>
      <p className={note}>Like clings to like: the <b>{m === 'normal' ? 'polar' : 'nonpolar'}</b> one stays on the column longest and comes out last.</p>
    </div>
  )
}

export function ProteinColumnLab() {
  const [mode, setMode] = useState<Mode>('size')
  const [t, setT] = useState(3)
  const [freed, setFreed] = useState<number | null>(null)
  const out = freed !== null
  const pH = 7
  const way = (p: (typeof PROTEINS)[number]) => (mode === 'size' ? (11 + Math.log10(p.kDa / 20) * 9) * t : sticks(p, mode, pH) ? (freed === null ? 0 : 40 * Math.max(0, t - freed)) : 24 * t)
  const rel = { size: '', cation: 'Add salt', anion: 'Add salt', affinity: 'Add free ligand' }[mode]
  const stuck = PROTEINS.filter((p) => sticks(p, mode, pH)).map((p) => p.id)
  return (
    <div className="space-y-3">
      <Chips label="Column" value={mode} onChange={(v) => { setMode(v as Mode); setFreed(null) }} options={[{ id: 'size', label: 'size exclusion', color: 5 }, { id: 'cation', label: 'cation exchanger', color: 7 }, { id: 'anion', label: 'anion exchanger', color: 1 }, { id: 'affinity', label: 'affinity', color: 3 }]} />
      <svg viewBox="0 0 520 250" className={SVG} role="img" aria-label={mode === 'size' ? 'large proteins run ahead' : `held: ${stuck.join(' and ')}`}><rect x="110" y="16" width="100" height="186" rx="12" className="fill-surface stroke-tint-12" strokeWidth="5" />{Array.from({ length: 28 }, (_, i) => <g key={i}><circle cx={126 + (i % 4) * 23 + (Math.floor(i / 4) % 2) * 4} cy={34 + Math.floor(i / 4) * 25} r="9" className="fill-tint-12-soft stroke-tint-12" strokeWidth="1.5" /><text x={126 + (i % 4) * 23 + (Math.floor(i / 4) % 2) * 4} y={39 + Math.floor(i / 4) * 25} textAnchor="middle" className={small}>{mode === 'cation' ? '−' : mode === 'anion' ? '+' : mode === 'affinity' ? '⌣' : '·'}</text></g>)}{PROTEINS.map((p, i) => { const y = 24 + way(p), gone = y > 202; return <g key={p.id} className="learn-move" style={{ transform: `translate(${gone ? 160 : 129 + i * 21}px, ${Math.min(y, 232)}px)` }} opacity={gone ? 0 : 0.95}><circle r={7 + Math.cbrt(p.kDa) * 1.1} className={PF[p.tint]} /><text y="4" textAnchor="middle" className={mark}>{p.id}</text></g> })}<path d="M150 204 v18 h20 v-18" className="fill-tint-12" /><text x="246" y="38" className={small}>kDa and charge at pH 7</text>{PROTEINS.map((p, i) => <g key={p.id}><circle cx="256" cy={62 + i * 36} r={5 + Math.cbrt(p.kDa)} className={PF[p.tint]} /><text x="280" y={67 + i * 36} className={label}>{p.id}: {p.kDa}, {p.pI > pH ? 'positive' : 'negative'}{p.tag ? ', His tag' : ''}</text><text x="500" y={67 + i * 36} textAnchor="end" className={small}>{24 + way(p) > 202 ? 'out' : sticks(p, mode, pH) && (freed === null || t <= freed) ? 'held' : ''}</text></g>)}</svg>
      <Slider label="Time" value={t} min={0} max={18} step={0.5} onChange={setT} color={5} />
      {rel && <button type="button" aria-pressed={out} disabled={!out && t < 7.5} onClick={() => setFreed(out ? null : t)} className="disabled:opacity-40 min-h-11 rounded-full bg-tint-4 px-5 text-sm font-semibold text-white dark:text-bg">{out ? 'Take it away again' : rel}</button>}
      <p className={note}>{mode === 'size' ? 'Large ones don’t fit into the pores and take the direct way. Small ones get lost in the beads and come out last.' : out ? 'Now what was held comes loose, too. Let time run on.' : <><b>{stuck.join(' and ')}</b> {stuck.length > 1 ? 'are' : 'is'} held. The rest runs through. {t < 7.5 ? 'Let time run until it’s out.' : 'Now you can release what’s held.'}</>}</p>
    </div>
  )
}

export function DialysisSteps({ step }: { step: number }) {
  const say = ['protein (large) and salt (small) in the bag', 'into lots of water: salt slips through the pores', 'fresh water, once more', 'protein left, salt almost gone'][step]
  const inside = [16, 8, 3, 1][step]
  return <Frame say={say} h={250}><path d="M90 40 V196 Q90 212 106 212 H414 Q430 212 430 196 V40" className="fill-tint-1-soft stroke-tint-12" strokeWidth="6" /><rect x="205" y="54" width="110" height="136" rx="44" className="fill-surface stroke-tint-6" strokeWidth="6" strokeDasharray="9 6" />{[[238, 96], [282, 110], [246, 140], [284, 160]].map(([x, y]) => <circle key={x} cx={x} cy={y} r="13" className="fill-tint-3" />)}{Array.from({ length: 16 }, (_, i) => { const a = i < inside; const x = a ? 226 + (i * 29) % 70 : 112 + ((i * 53) % 78) + (i % 2) * 222, y = a ? 78 + (i * 17) % 96 : 70 + (i * 37) % 126; return <circle key={i} className="learn-move fill-tint-4" r="4.5" style={{ transform: `translate(${x}px, ${y}px)` }} opacity={!a && step === 3 ? 0.25 : 1} /> })}</Frame>
}

export function GelLab() {
  const [g, setG] = useState('native')
  const b = bands(g !== 'native', g === 'red')
  const Y = (k: number) => 34 + run(k) * 180
  return (
    <div className="space-y-3">
      <Chips label="Gel" value={g} onChange={setG} options={[{ id: 'native', label: 'native', color: 5 }, { id: 'sds', label: 'with SDS', color: 6 }, { id: 'red', label: 'SDS + reducing agent', color: 7 }]} />
      <svg viewBox="0 0 520 262" className={SVG} role="img" aria-label={`bands at ${b.join(' and ')} kilodaltons`}><rect x="90" y="18" width="180" height="226" rx="8" className="fill-tint-1-soft stroke-tint-12" strokeWidth="4" />{[250, 150, 100, 50, 25].map((k) => <g key={k}><rect x="104" y={Y(k) - 3} width="58" height="6" rx="3" className="fill-tint-12" /><text x="82" y={Y(k) + 4} textAnchor="end" className={small}>{k}</text></g>)}{b.map((k) => <rect key={k} x="188" y={Y(k) - 6} width="66" height="12" rx="6" className="learn-in fill-tint-7" />)}<text x="290" y="34" className={small}>− top</text><text x="290" y="244" className={small}>+ bottom</text>{g === 'native' ? <g><circle cx="404" cy="112" r="34" className="fill-tint-5" /><circle cx="452" cy="112" r="34" className="fill-tint-5" /><circle cx="428" cy="158" r="22" className="fill-tint-3" /><path d="M420 112 h16" strokeWidth="6" className="stroke-tint-6" /></g> : <g className="learn-in"><Line d="M350 92 q14 -16 28 0 t28 0 t28 0 t28 0" c="stroke-tint-5" w={7} /><Line d="M350 128 q14 -16 28 0 t28 0 t28 0 t28 0" c="stroke-tint-5" w={7} /><Line d="M372 176 q14 -16 28 0 t28 0" c="stroke-tint-3" w={7} />{g === 'sds' && <Line d="M406 94 V126" c="stroke-tint-6" w={5} />}</g>}</svg>
      <p className={note}>{g === 'native' ? 'Folded and complete: about 250 kDa. Only an estimate, because shape and charge count here, too. You don’t see what it’s built of.' : g === 'sds' ? 'SDS unfolds and separates everything that isn’t firmly bonded: 200 and 50.' : 'Now the disulfide bridge is cut, too: the 200 was two times 100.'}</p>
    </div>
  )
}

export function IefLab() {
  const [t, setT] = useState(0)
  const P = [{ pI: 4.5, c: 'fill-tint-7' }, { pI: 6.5, c: 'fill-tint-5' }, { pI: 9, c: 'fill-tint-1' }]
  const X = (pH: number) => 40 + ((pH - 3) / 8) * 440
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 210" className={SVG} role="img" aria-label={P.map((p) => `pI ${p.pI} at pH ${focused(p.pI, t).toFixed(1)}`).join(', ')}><rect x="40" y="30" width="440" height="130" rx="10" className="fill-tint-6-soft stroke-tint-12" strokeWidth="4" />{[3, 5, 7, 9, 11].map((n) => <text key={n} x={X(n)} y="180" textAnchor="middle" className={small}>{n}</text>)}<text x="20" y="100" textAnchor="middle" className={label}>+</text><text x="500" y="100" textAnchor="middle" className={label}>−</text><text x="260" y="202" textAnchor="middle" className={small}>pH in the gel</text>{P.map((p, i) => { const x = focused(p.pI, t), charge = Math.abs(x - p.pI) < 0.1 ? '0' : p.pI > x ? '+' : '−'; return <g key={p.pI}><path d={`M${X(p.pI)} 36 V154`} strokeWidth="2" strokeDasharray="4 6" className="stroke-tint-12" /><circle cx={X(x)} cy={56 + i * 40} r="17" className={p.c} /><text x={X(x)} y={61 + i * 40} textAnchor="middle" className={mark}>{charge}</text></g> })}</svg>
      <Slider label="Time" value={t} min={0} max={10} step={0.5} onChange={setT} color={2} />
      <p className={note}>{t === 0 ? 'All start at pH 7. The dashed lines are their pI values.' : t < 7 ? 'Positive ones move to the minus pole, negative ones to the plus pole.' : 'Where pH = pI the charge is zero. No charge, no pull: they stop.'}</p>
    </div>
  )
}

export function PurifyLab() {
  const [i, setI] = useState(0)
  const s = PURIFY[i], n = Math.max(1, Math.round((60 * specific(s)) / 15000))
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 200" className={SVG} role="img" aria-label={`${fold(i).toFixed(1)} fold, ${Math.round(yieldOf(i))} percent yield`}>{Array.from({ length: 60 }, (_, k) => <circle key={k} cx={34 + (k % 10) * 24} cy={34 + Math.floor(k / 10) * 26} r="9" className={(k * 7) % 60 < n ? 'fill-tint-7' : 'fill-tint-12'} opacity={(k * 7) % 60 < n ? 1 : 0.35} />)}<text x="142" y="193" textAnchor="middle" className={small}>red: your enzyme (best step = 60)</text><text x="310" y="46" className={small}>yield</text><rect x="310" y="54" width="180" height="18" rx="9" className="fill-tint-12-soft" /><rect x="310" y="54" width={1.8 * yieldOf(i)} height="18" rx="9" className="learn-move fill-tint-5" /><text x="310" y="100" className={label}>{Math.round(yieldOf(i))}% of the units</text><text x="310" y="136" className={label}>{Math.round(specific(s)).toLocaleString('en-US')} units per mg</text><text x="310" y="166" className={label}>{fold(i).toFixed(i ? 1 : 0)} × as pure as at first</text></svg>
      <Slider label="Step" value={i + 1} min={1} max={5} step={1} onChange={(v) => setI(v - 1)} color={7} />
      <p className={note}><b>{s.step}:</b> {s.mg.toLocaleString('en-US')} mg protein, {s.units.toLocaleString('en-US')} units. {i === 4 ? 'The biggest jump: ten times purer in one step.' : i === 0 ? 'Everything the cell had.' : 'Each step costs some enzyme, sometimes a lot, and throws out more junk.'}</p>
    </div>
  )
}

export function ResolveSteps({ step }: { step: number }) {
  const say = ['left and right hands: same in every method', 'give each ONE kind of glove: right ones', 'good fit and bad fit: now they differ', 'separate them, take off the gloves'][step]
  const Hand = ({ x, y, left: l }: { x: number; y: number; left?: boolean }) => <g className="learn-move" style={{ transform: `translate(${x}px, ${y}px)` }}><g transform={l ? 'scale(-1 1)' : undefined}><rect x="-15" y="-10" width="30" height="32" rx="9" className={l ? 'fill-tint-1' : 'fill-tint-4'} />{[-11, -3.6, 3.8, 11.2].map((d, i) => <rect key={d} x={d - 3} y={[-26, -32, -32, -27][i]} width="6.4" height="24" rx="3" className={l ? 'fill-tint-1' : 'fill-tint-4'} />)}<rect x="-30" y="-4" width="20" height="8" rx="4" transform="rotate(38 -14 0)" className={l ? 'fill-tint-1' : 'fill-tint-4'} /></g>{(step === 1 || step === 2) && <path d="M-20 -36 H20 V26 H-20 Z" fill="none" strokeWidth="4" strokeDasharray={l ? '5 6' : undefined} strokeLinejoin="round" className="stroke-tint-2" />}</g>
  const at = (i: number, l: boolean): [number, number] => (step < 2 ? [100 + i * 64, 105 + (i % 2) * 24] : [l ? 80 + Math.floor(i / 2) * 64 : 320 + Math.floor(i / 2) * 64, 115])
  return <Frame say={say} h={240}>{Array.from({ length: 6 }, (_, i) => { const l = i % 2 === 0, [x, y] = at(i, l); return <Hand key={i} x={x} y={y} left={l} /> })}{step >= 2 && <path d="M260 40 V190" strokeWidth="4" strokeDasharray="8 8" className="stroke-tint-12" />}</Frame>
}

const Table = ({ cap, head, rows }: { cap: string; head: string[]; rows: (string | number)[][] }) => <figure><figcaption className="mb-2 text-xs font-semibold text-muted">{cap}</figcaption><div className="overflow-x-auto"><table className="w-full text-sm text-ink"><thead><tr className="border-b border-line text-left">{head.map((x) => <th key={x} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead><tbody>{rows.map((r) => <tr key={r[0]} className="border-b border-line/60">{r.map((v, i) => <td key={i} className="px-1 py-1.5">{v}</td>)}</tr>)}</tbody></table></div></figure>
export const FlaskTable = () => <Table cap="Table 1. Where each substance goes when the ether solution is shaken with a watery solution. Practice data made for this passage." head={['', 'NaHCO₃', 'NaOH', 'HCl']} rows={FLASK.map((f) => [f.mol, f.nahco3, f.naoh, f.hcl])} />
export const EnzymeTable = () => <Table cap="Table 2. Purifying an enzyme. Practice data made for this passage." head={['Step', 'Protein (mg)', 'Activity (units)']} rows={ENZYME.map((f) => [f.step, f.mg, f.units.toLocaleString('en-US')])} />
