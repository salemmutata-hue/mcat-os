import { useState } from 'react'
import { Chart } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { tint } from '@/features/lab/tints'
import { cn } from '@/lib/cn'
import { CHAINS, HALOGENS, HYDRIDES, PENTANES, pick, SAME_MASS, stateAt, strongest, SUBSTANCES, waterWithout, type Force } from './models'

const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'
const deg = (n: number) => `${n < 0 ? '−' : ''}${Math.abs(n)} °C`

// ---------- Lesson 1 ----------

const LADDER: { force: Force; name: string; eg: string; tint: number }[] = [
  { force: 'ion–ion', name: 'ion–ion', eg: 'salt crystal, salt bridge in a protein', tint: 7 },
  { force: 'ion–dipole', name: 'ion–dipole', eg: 'Na⁺ in water', tint: 4 },
  { force: 'hydrogen bond', name: 'hydrogen bond', eg: 'water, DNA base pairs', tint: 1 },
  { force: 'dipole–dipole', name: 'dipole–dipole', eg: 'acetone with acetone', tint: 5 },
  { force: 'London', name: 'London dispersion', eg: 'everything; alone in hexane', tint: 12 },
]
export function StrengthLadder({ step }: { step: number }) {
  return (
    <svg viewBox="0 0 520 258" className={SVG} role="img" aria-label={`Ladder of forces: ${LADDER.slice(4 - step).map((l) => l.name).join(', ')}`}>
      {LADDER.map((l, i) => i >= 4 - step && (
        <g key={l.name} className="learn-in">
          <rect x="16" y={12 + i * 48} width={478 - i * 54} height="40" rx="14" className={tint(l.tint).fill} opacity="0.95" />
          <text x="32" y={30 + i * 48} className="fill-surface text-[15px] font-bold">{l.name}</text>
          <text x="32" y={46 + i * 48} className="fill-surface text-[12px]">{l.eg}</text>
        </g>
      ))}
    </svg>
  )
}

export function DipoleDance({ step }: { step: number }) {
  // Angles of nine polar molecules: scattered, then mostly head to tail.
  const messy = [20, 130, 250, 300, 75, 190, 160, 340, 95]
  return (
    <svg viewBox="0 0 520 226" className={SVG} role="img" aria-label={['Two polar molecules, plus end to minus end', 'In a liquid they mostly line up', 'Heat scatters them'][step]}>
      {step === 0 ? [150, 370].map((x) => <Dipole key={x} x={x} y={104} a={0} big />) : messy.map((m, i) => <Dipole key={i} x={100 + (i % 3) * 160} y={48 + Math.floor(i / 3) * 56} a={step === 1 ? (m % 24) - 12 + (Math.floor(i / 3) === 1 ? 180 : 0) : m} />)}
      {step === 0 && <path d="M232 104 H288" className="stroke-tint-4 learn-in" strokeWidth="5" strokeDasharray="3 9" strokeLinecap="round" />}
      <text x="260" y="214" textAnchor="middle" className={label}>{['the + end meets the − end', 'cool: many good contacts', 'hot: too restless to hold on'][step]}</text>
    </svg>
  )
}
function Dipole({ x, y, a, big }: { x: number; y: number; a: number; big?: boolean }) {
  const r = big ? 1.7 : 1
  return <g transform={`translate(${x} ${y}) rotate(${a}) scale(${r})`} className="learn-move"><rect x="-36" y="-15" width="36" height="30" rx="14" className="fill-tint-1" /><rect x="0" y="-15" width="36" height="30" rx="14" className="fill-tint-7" /><rect x="-10" y="-15" width="10" height="30" className="fill-tint-1" /><rect x="0" y="-15" width="10" height="30" className="fill-tint-7" /><text x="-20" y="5" textAnchor="middle" className="fill-surface text-[14px] font-bold">δ+</text><text x="20" y="5" textAnchor="middle" className="fill-surface text-[14px] font-bold">δ−</text></g>
}

const WHY: Record<Force, string> = {
  'ion–ion': 'Full charges. These two are both positive, so they push each other away. A + and a − would hold on very tightly.',
  'ion–dipole': 'A full charge grabs the opposite end of the polar molecule. Many such contacts are why salt dissolves.',
  'hydrogen bond': 'One side has an H on N, O or F, and the other a lone pair on N, O or F.',
  'dipole–dipole': 'Both are polar, but no H sits on N, O or F with a matching partner.',
  'dipole–induced dipole': 'The polar one distorts the cloud of the nonpolar one a little. A weak attraction, so they mix badly.',
  'ion–induced dipole': 'The ion distorts the cloud of the nonpolar one. Too weak to pull ions out of water or a crystal.',
  London: 'Neither is polar. Only the flickering of the electron clouds is left.',
}
export function ForceFinder() {
  const [a, setA] = useState('water')
  const [b, setB] = useState('acetone')
  const x = pick(a)
  const y = pick(b)
  const f = strongest(x, y)
  const card = (s: typeof x, t: string) => (
    <div className={cn('flex-1 rounded-3xl p-3 text-center', t)}>
      <p className="text-4xl" aria-hidden>{s.emoji}</p><p className="font-bold text-ink">{s.formula}</p>
      <p className="mt-1 text-xs text-muted">{s.ion ? 'an ion' : s.polar ? 'polar' : 'nonpolar'}</p>
      <p className="text-xs text-muted">{s.ion ? 'full + charge' : `${s.donor ? 'gives H' : 'no H to give'}, ${s.acceptor ? 'takes H' : 'can’t take H'}`}</p>
    </div>
  )
  return (
    <div className="space-y-3">
      <div className="flex items-stretch gap-2">{card(x, 'bg-tint-1-soft')}{card(y, 'bg-tint-4-soft')}</div>
      <p role="status" className="rounded-2xl bg-surface-2 p-3 text-center"><span className="text-xs text-muted">strongest contact</span><br /><strong className="text-xl text-tint-4">{f}</strong></p>
      <Chips label="First" value={a} onChange={setA} options={SUBSTANCES.map((s) => ({ id: s.id, label: s.name, color: 1 }))} />
      <Chips label="Second" value={b} onChange={setB} options={SUBSTANCES.map((s) => ({ id: s.id, label: s.name, color: 4 }))} />
      <p className={note}>{WHY[f]}{f !== 'London' ? ' London forces come on top, as always.' : ''}</p>
    </div>
  )
}

// ---------- Lesson 2 ----------

export function LondonSteps({ step }: { step: number }) {
  const cloud = (cx: number, lean: number) => (
    <g>
      <circle cx={cx} cy="100" r="62" className="fill-tint-1" opacity="0.18" />
      {Array.from({ length: 10 }, (_, i) => { const a = i * 2.4; const r = 14 + ((i * 17) % 38); return <circle key={i} cx={cx + r * Math.cos(a) * 0.9 + lean * (i % 3 ? 26 : 8)} cy={100 + r * Math.sin(a)} r="5" className="fill-tint-7 learn-move" /> })}
      <circle cx={cx} cy="100" r="9" className="fill-tint-4" />
      {lean !== 0 && <g className="learn-in"><text x={cx + 74 * lean} y="50" textAnchor="middle" className="fill-tint-7 text-[17px] font-bold">δ−</text><text x={cx - 74 * lean} y="50" textAnchor="middle" className="fill-tint-1 text-[17px] font-bold">δ+</text></g>}
    </g>
  )
  return (
    <svg viewBox="0 0 520 210" className={SVG} role="img" aria-label={['Two atoms with even clouds', 'By chance one cloud leans', 'The neighbor leans too', 'A moment later they lean the other way'][step]}>
      {cloud(160, [0, 1, 1, -1][step])}{cloud(360, [0, 0, 1, -1][step])}
      {step >= 2 && <path d="M236 100 H284" className="stroke-tint-4 learn-in" strokeWidth="5" strokeDasharray="3 9" strokeLinecap="round" />}
      <text x="260" y="198" textAnchor="middle" className={label}>{['evenly spread: no charge anywhere', 'by chance, one cloud leans', 'the neighbor’s electrons are pushed aside', 'it flips all the time, but in step'][step]}</text>
    </svg>
  )
}

export function HalogenExplorer() {
  const [t, setT] = useState(25)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 204" className={SVG} role="img" aria-label={HALOGENS.map((h) => `${h.name} is a ${stateAt(h, t)}`).join(', ')}>
        {HALOGENS.map((h, i) => {
          const s = stateAt(h, t)
          const cx = 74 + i * 124
          const r = 4 + i * 1.6
          return (
            <g key={h.id}>
              <path d={`M${cx - 44} 30 V128 a10 10 0 0 0 10 10 H${cx + 34} a10 10 0 0 0 10 -10 V30`} fill="none" className="stroke-ink" strokeWidth="3" strokeLinecap="round" />
              {Array.from({ length: 12 }, (_, k) => {
                const x = s === 'gas' ? cx - 30 + ((k * 29) % 62) : s === 'liquid' ? cx - 32 + ((k * 13) % 64) : cx - 28 + (k % 4) * 19
                const y = s === 'gas' ? 38 + ((k * 37) % 88) : s === 'liquid' ? 128 - Math.floor(k / 5) * 14 - (k % 2) * 4 : 128 - Math.floor(k / 4) * 17
                return <g key={k} className="learn-move"><circle cx={x - r * 0.7} cy={y} r={r} className={['fill-tint-8', 'fill-tint-5', 'fill-tint-4', 'fill-tint-2'][i]} /><circle cx={x + r * 0.7} cy={y} r={r} className={['fill-tint-8', 'fill-tint-5', 'fill-tint-4', 'fill-tint-2'][i]} /></g>
              })}
              <text x={cx} y="162" textAnchor="middle" className={label}>{h.name}</text><text x={cx} y="180" textAnchor="middle" className={small}>{h.electrons} electrons</text><text x={cx} y="197" textAnchor="middle" className="fill-tint-4 text-[14px] font-bold">{s}</text>
            </g>
          )
        })}
      </svg>
      <Slider label="Temperature" value={t} min={-230} max={200} step={5} unit="°C" onChange={setT} color={7} />
      <p className={note}>All four are nonpolar, so only London forces hold them. More electrons in a bigger, softer cloud means a stronger grip.</p>
    </div>
  )
}

export function PentaneShapes() {
  const [id, setId] = useState('n')
  const p = PENTANES.find((x) => x.id === id)!
  const draw: Record<string, [number, number][]> = { n: [[-80, 8], [-40, -8], [0, 8], [40, -8], [80, 8]], iso: [[-60, 8], [-20, -8], [20, 8], [60, -8], [-20, -44]], neo: [[0, 0], [-34, -20], [34, -20], [-34, 20], [34, 20]] }
  const links: Record<string, [number, number][]> = { n: [[0, 1], [1, 2], [2, 3], [3, 4]], iso: [[0, 1], [1, 2], [2, 3], [1, 4]], neo: [[0, 1], [0, 2], [0, 3], [0, 4]] }
  const one = (cy: number, k: string) => <g key={k}>{links[id].map(([a, b]) => <line key={`${a}${b}`} x1={190 + draw[id][a][0]} y1={cy + draw[id][a][1]} x2={190 + draw[id][b][0]} y2={cy + draw[id][b][1]} className="stroke-ink" strokeWidth="5" />)}{draw[id].map(([x, y], i) => <circle key={i} cx={190 + x} cy={cy + y} r="15" className={k === 'a' ? 'fill-tint-5' : 'fill-tint-3'} />)}</g>
  const touch = { n: 4, iso: 3, neo: 1 }[id]!
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 214" className={SVG} role="img" aria-label={`${p.name} is ${p.shape} and boils at ${p.boil} degrees`}>
        {one(id === 'neo' ? 62 : 70, 'a')}{one(id === 'n' ? 116 : id === 'iso' ? 152 : 136, 'b')}
        <rect x="380" y={190 - p.boil * 3.6} width="46" height={p.boil * 3.6} rx="8" className="fill-tint-7 transition-all duration-500" /><text x="403" y={180 - p.boil * 3.6} textAnchor="middle" className={label}>{deg(p.boil)}</text>
        <text x="190" y="202" textAnchor="middle" className={small}>{p.shape}: {touch === 4 ? 'touches all along' : touch === 3 ? 'touches less' : 'touches at one spot'}</text>
      </svg>
      <Chips label="Isomer of C₅H₁₂" value={id} onChange={setId} options={PENTANES.map((x) => ({ id: x.id, label: x.name, color: 5 }))} />
      <p className={note}>Same formula, same number of electrons. Only the contact surface changes, and the boiling point falls with it.</p>
    </div>
  )
}

// ---------- Lesson 3 ----------

function Water({ x, y, a = 0, s = 1 }: { x: number; y: number; a?: number; s?: number }) {
  return <g transform={`translate(${x} ${y}) rotate(${a}) scale(${s})`}><circle cx="-24" cy="19" r="12" className="fill-tint-1" /><circle cx="24" cy="19" r="12" className="fill-tint-1" /><circle r="21" className="fill-tint-7" /><circle cx="-9" cy="-28" r="3" className="fill-tint-4" /><circle cx="-16" cy="-24" r="3" className="fill-tint-4" /><circle cx="9" cy="-28" r="3" className="fill-tint-4" /><circle cx="16" cy="-24" r="3" className="fill-tint-4" /></g>
}
export function HBondSteps({ step }: { step: number }) {
  // H of the left molecule points at a lone pair of the right one.
  return (
    <svg viewBox="0 0 520 226" className={SVG} role="img" aria-label={['One water molecule', 'A hydrogen bond between two water molecules', 'One water molecule can hold four neighbors'][step]}>
      {step < 2 ? (
        <>
          <Water x={step ? 160 : 260} y={100} a={step ? -38 : 0} s={1.5} />
          {step === 1 && <><g className="learn-in"><Water x={340} y={96} a={-58} s={1.5} /></g><path d="M224 99 H292" className="stroke-tint-4 learn-in" strokeWidth="5" strokeDasharray="3 9" strokeLinecap="round" /><text x="150" y="36" textAnchor="middle" className={label}>donor</text><text x="356" y="36" textAnchor="middle" className={label}>acceptor</text></>}
          {step === 0 && <><text x="330" y="150" className={small}>H, almost bare: δ+</text><text x="300" y="52" className={small}>two lone pairs</text></>}
        </>
      ) : (
        <>
          <Water x={260} y={100} s={1.1} />
          {([[150, 40, -10], [370, 40, 10], [160, 160, 60], [360, 160, -60]] as const).map(([x, y, a]) => <g key={x + y} className="learn-in"><path d={`M${260 + (x - 260) * 0.36} ${100 + (y - 100) * 0.42} L${260 + (x - 260) * 0.68} ${100 + (y - 100) * 0.72}`} className="stroke-tint-4" strokeWidth="4" strokeDasharray="3 8" strokeLinecap="round" /><Water x={x} y={y} a={a} s={0.9} /></g>)}
        </>
      )}
      <text x="260" y="216" textAnchor="middle" className={label}>{['oxygen hogs the electrons', 'a hydrogen bond, dashed, not solid', '2 given + 2 taken = up to 4'][step]}</text>
    </svg>
  )
}

export function HydrideChart() {
  const [i, setI] = useState(2)
  const g = HYDRIDES[i]
  return (
    <div className="space-y-3">
      <Chart title="Boiling points of hydrides by period" x={[1.7, 5.3]} y={[-180, 120]} xLabel="Period of the central atom" yLabel="Boiling point (°C)" series={HYDRIDES.map((h) => ({ id: String(h.group), label: `Group ${h.group}`, points: h.boil.map((b, k) => [k + 2, b] as [number, number]), tint: h.tint, faded: h.group !== g.group }))} markers={[{ x: 2, y: g.boil[0], tint: g.tint, label: `${g.names[0]} ${g.boil[0]}` }]} hLines={[{ at: 25, label: 'room temperature' }]} />
      <Chips label="Group" value={String(i)} onChange={(v) => setI(Number(v))} options={HYDRIDES.map((h, k) => ({ id: String(k), label: `${h.names[0]} and family`, color: h.tint }))} />
      <p className={note}>{g.group === 14 ? 'No hydrogen bonds here. The line simply climbs as the molecules get larger: London forces.' : `${g.names[0]} jumps out of its line, because it is the only one of the family with hydrogen bonds.${g.group === 16 ? ` Following the line, water would boil near ${deg(waterWithout())}. Your blood would be a gas.` : ' With one lone pair for three hydrogens, it gains less than water does.'}`}</p>
    </div>
  )
}

// ---------- Lesson 4 ----------

export function ChainExplorer() {
  const [n, setN] = useState(2)
  const s = CHAINS.soluble[n - 1]
  const xs = [1, 2, 3, 4, 5, 6]
  return (
    <div className="space-y-3">
      <Chart title="Boiling points of alkanes and alcohols by number of carbons" x={[0.6, 6.4]} y={[-180, 180]} xLabel="Carbons in the chain" yLabel="Boiling point (°C)" series={[{ id: 'ol', label: 'Alcohol (with O–H)', points: xs.map((c) => [c, CHAINS.alcohol[c - 1]]), tint: 1 }, { id: 'an', label: 'Alkane', points: xs.map((c) => [c, CHAINS.alkane[c - 1]]), tint: 4 }]} markers={[{ x: n, y: CHAINS.alcohol[n - 1], tint: 1 }, { x: n, y: CHAINS.alkane[n - 1], tint: 4 }]} />
      <Slider label="Carbons" value={n} min={1} max={6} step={1} onChange={setN} color={5} />
      <div className="grid grid-cols-2 gap-2 text-center text-sm">
        <div className="rounded-2xl bg-tint-4-soft p-2"><strong className="text-ink">{CHAINS.names[n - 1]}e</strong><p className="text-muted">{deg(CHAINS.alkane[n - 1])}, hardly dissolves</p></div>
        <div className="rounded-2xl bg-tint-1-soft p-2"><strong className="text-ink">{CHAINS.names[n - 1]}ol</strong><p className="text-muted">{deg(CHAINS.alcohol[n - 1])}, {s === null ? 'mixes with water in any amount' : `${s} g in 100 mL of water`}</p></div>
      </div>
      <p className={note}>The O–H adds {CHAINS.alcohol[n - 1] - CHAINS.alkane[n - 1]} °C here. The longer the chain, the less one O–H matters, both for boiling and for dissolving.</p>
    </div>
  )
}

export function SameMassBars() {
  return (
    <svg viewBox="0 0 520 234" className={SVG} role="img" aria-label={SAME_MASS.map((s) => `${s.name} boils at ${s.boil} degrees`).join(', ')}>
      {SAME_MASS.map((s, i) => <g key={s.name}><text x="16" y={36 + i * 48} className="fill-ink text-[14px] font-semibold">{s.name}</text><text x="16" y={53 + i * 48} className={small}>{s.group}</text><rect x="180" y={24 + i * 48} width={s.boil * 2.6} height="28" rx="10" className={['fill-tint-7', 'fill-tint-2', 'fill-tint-1', 'fill-tint-12'][i]} /><text x={190 + s.boil * 2.6} y={44 + i * 48} className={label}>{deg(s.boil)}</text></g>)}
      <text x="260" y="226" textAnchor="middle" className={small}>all four weigh 59 or 60 g/mol</text>
    </svg>
  )
}

const ROWS = [['Glass, dry air', 'water spreads out', '10.1 ± 0.6'], ['Glass coated with fluorocarbon', 'water beads up', '4.0 ± 0.5'], ['Silicon, dry air', 'water beads up', '9.8 ± 0.7'], ['Glass, foot pressed on without sliding', 'water spreads out', '1.2 ± 0.4']]
export function GeckoTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Holding force of one foot (mean ± SD, newtons). Practice data made for this passage.</figcaption>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-ink">
          <thead><tr className="border-b border-line text-left">{['Surface', 'A drop of water', 'Force (N)'].map((x) => <th key={x} className="px-2 py-1.5 font-semibold">{x}</th>)}</tr></thead>
          <tbody>{ROWS.map((r) => <tr key={r[0]} className="border-b border-line/60">{r.map((c, i) => <td key={i} className={cn('px-2 py-1.5', i === 0 && 'font-semibold')}>{c}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </figure>
  )
}
