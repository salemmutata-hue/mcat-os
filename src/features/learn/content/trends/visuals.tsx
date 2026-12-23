import { useState } from 'react'
import { Chart } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { cn } from '@/lib/cn'
import { beforeJump, bondOf, ELEMENTS, find, LADDERS, TEN, type Element } from './models'

const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'

type Prop = 'radius' | 'ie' | 'ea' | 'en'
const PROP: Record<Prop, { unit: string; name: string; fill: string; max: number; none: string }> = {
  radius: { unit: 'pm', name: 'Atomic radius', fill: 'fill-tint-5', max: 220, none: '' },
  ie: { unit: 'kJ/mol', name: 'First ionization energy', fill: 'fill-tint-7', max: 2372, none: '' },
  ea: { unit: 'kJ/mol released', name: 'Electron affinity', fill: 'fill-tint-2', max: 349, none: 'about zero: an extra electron isn’t held' },
  en: { unit: '', name: 'Electronegativity', fill: 'fill-tint-4', max: 3.98, none: 'not usually listed: it hardly bonds' },
}

/** The representative elements, drawn so that the circle or its strength shows the value. */
export function TrendTable({ prop }: { prop: Prop }) {
  const [pick, setPick] = useState('Na')
  const p = PROP[prop]
  const el = find(pick)
  const v = el[prop]
  const at = (x: Element) => ({ x: 34 + (x.col - 1) * 64, y: 32 + (x.row - 1) * 54 })
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 286" className={SVG} role="img" aria-label={`${p.name} of ${pick}: ${v ?? 'none listed'} ${p.unit}`}>
        {ELEMENTS.map((x) => {
          const { x: cx, y: cy } = at(x)
          const value = x[prop] ?? 0
          const on = x.symbol === pick
          return (
            <g key={x.symbol} onClick={() => setPick(x.symbol)} className="cursor-pointer">
              <rect x={cx - 31} y={cy - 26} width="62" height="52" rx="10" className={on ? 'fill-tint-6-soft stroke-ink' : 'fill-surface stroke-line'} strokeWidth={on ? 2.5 : 1} />
              <circle cx={cx} cy={cy} r={prop === 'radius' ? 4 + (value / p.max) * 21 : 6 + Math.sqrt(value / p.max) * 17} className={p.fill} opacity={prop === 'radius' ? 0.45 : 0.15 + (value / p.max) * 0.6} />
              <text x={cx} y={cy + 5} textAnchor="middle" className="pointer-events-none fill-ink text-[15px] font-bold">{x.symbol}</text>
            </g>
          )
        })}
        <text x="258" y="28" textAnchor="middle" className={label}>{p.name}</text>
        <text x="258" y="46" textAnchor="middle" className={small}>bigger circle = larger value</text>
      </svg>
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-surface-2 p-3">
        <span className="text-sm text-ink"><strong className="text-lg">{pick}</strong> · {v === null || (prop === 'ea' && v === 0) ? p.none : prop === 'ea' && v < 6 ? `${v} ${p.unit}, close to zero` : `${v} ${p.unit}`}</span>
        <span className="text-xs text-muted">Tap another element. The d block is left out.</span>
      </div>
    </div>
  )
}

// ---------- Lesson 1: size ----------

function Atom({ x, y, shells, protons, scale = 1, name }: { x: number; y: number; shells: number; protons: number; scale?: number; name: string }) {
  return (
    <g>
      {Array.from({ length: shells }, (_, i) => <circle key={i} cx={x} cy={y} r={(20 + (i + 1) * 17) * scale} className="fill-tint-5 stroke-tint-5 transition-all duration-500" fillOpacity="0.12" strokeWidth="2" />)}
      <circle cx={x} cy={y} r="19" className="fill-tint-7" />
      <text x={x} y={y + 5} textAnchor="middle" className="fill-surface text-[14px] font-bold">{protons}+</text>
      <text x={x} y="222" textAnchor="middle" className={label}>{name}</text>
    </g>
  )
}

export function SizeSteps({ step }: { step: number }) {
  return (
    <svg viewBox="0 0 520 240" className={SVG} role="img" aria-label={['Sodium with three shells', 'Sodium and chlorine have three shells, but chlorine is smaller', 'Lithium, sodium and potassium gain a shell each time', 'Arrow: size grows down and to the left'][step]}>
      {step === 0 && <Atom x={260} y={110} shells={3} protons={11} scale={1.2} name="Na, 3 shells" />}
      {step === 1 && <g className="learn-in"><Atom x={150} y={110} shells={3} protons={11} scale={1.2} name="Na: 166 pm" /><Atom x={370} y={110} shells={3} protons={17} scale={0.74} name="Cl: 102 pm" /><text x="260" y="30" textAnchor="middle" className={small}>same shells, more pull</text></g>}
      {step === 2 && <g className="learn-in"><Atom x={82} y={110} shells={2} protons={3} scale={0.95} name="Li: 128 pm" /><Atom x={232} y={110} shells={3} protons={11} scale={0.95} name="Na: 166 pm" /><Atom x={412} y={110} shells={4} protons={19} scale={0.98} name="K: 203 pm" /></g>}
      {step === 3 && (
        <g className="learn-in">
          <rect x="120" y="36" width="280" height="150" rx="16" className="fill-surface stroke-line" strokeWidth="2" />
          <circle cx="156" cy="152" r="30" className="fill-tint-5" opacity="0.6" /><circle cx="374" cy="60" r="9" className="fill-tint-5" opacity="0.6" />
          <path d="M352 70 L198 138 m18 1 l-18 -1 l10 -15" fill="none" className="stroke-tint-4" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
          <text x="260" y="222" textAnchor="middle" className={label}>bigger: down and to the left</text>
        </g>
      )}
    </svg>
  )
}

// ---------- Lesson 2: ions ----------

export function IonSteps({ step }: { step: number }) {
  const [a, b] = ([[['Na', 11, 11, 83], ['Na⁺', 11, 10, 51]], [['Cl', 17, 17, 51], ['Cl⁻', 17, 18, 90]], [['Na⁺', 11, 10, 51], ['F⁻', 9, 10, 66]]] as [string, number, number, number][][])[step]
  const draw = ([name, p, e, r]: [string, number, number, number], x: number) => (
    <g key={name}>
      <circle cx={x} cy="108" r={r} className={cn(p > e ? 'fill-tint-7' : p < e ? 'fill-tint-1' : 'fill-tint-12', 'transition-all duration-500')} opacity="0.4" />
      <circle cx={x} cy="108" r="9" className="fill-ink" />
      <text x={x} y="216" textAnchor="middle" className={label}>{name}: {p} p, {e} e⁻</text>
    </g>
  )
  return (
    <svg viewBox="0 0 520 234" className={SVG} role="img" aria-label={['Sodium shrinks when it loses an electron', 'Chlorine grows when it gains an electron', 'Sodium and fluoride ions both have ten electrons, and sodium is smaller'][step]}>
      {draw(a, 150)}{draw(b, 370)}
      {step < 2 ? <path d={`M${step ? 216 : 246} 108 H${step ? 264 : 304} m-11 -9 l11 9 l-11 9`} fill="none" className="stroke-ink" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" /> : <text x="260" y="113" textAnchor="middle" className={label}>vs.</text>}
    </svg>
  )
}

/** Same ten electrons, different numbers of protons. */
export function IsoExplorer() {
  const [i, setI] = useState(2)
  const x = TEN[i]
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 220" className={SVG} role="img" aria-label={`${x.name}: ${x.z} protons, 10 electrons, radius ${x.pm} picometers`}>
        <circle cx="150" cy="110" r={TEN[0].pm * 0.66} fill="none" className="stroke-tint-12" strokeWidth="2" strokeDasharray="4 5" />
        <circle cx="150" cy="110" r={x.pm * 0.66} className="fill-tint-2 transition-all duration-500" opacity="0.4" />
        <circle cx="150" cy="110" r="17" className="fill-tint-7" /><text x="150" y="115" textAnchor="middle" className="fill-surface text-[13px] font-bold">{x.z}+</text>
        <text x="300" y="72" className="fill-ink text-[32px] font-bold">{x.name}</text>
        <text x="300" y="106" className={label}>{x.z} protons, 10 electrons</text>
        <text x="300" y="130" className={label}>radius {x.pm} pm</text>
        <text x="300" y="154" className={small}>dashed ring: N³⁻</text>
      </svg>
      <div className="flex justify-center"><Chips label="Ion with ten electrons" value={String(i)} onChange={(v) => setI(Number(v))} options={TEN.map((t, k) => ({ id: String(k), label: t.name, color: 2 }))} /></div>
      <p className={note}>The electrons never change here. Only the pull does. More protons on the same ten electrons means a smaller ion.</p>
    </div>
  )
}

// ---------- Lesson 3: ionization energy ----------

const ROW2 = ELEMENTS.filter((x) => x.row === 2)

export function DipSteps({ step }: { step: number }) {
  const marks = [[], ['Be', 'B'], ['N', 'O'], ['Li', 'Ne']][step]
  const h = (v: number) => (v / 2081) * 160
  return (
    <svg viewBox="0 0 520 250" className={SVG} role="img" aria-label="First ionization energies of the second period, with small dips at boron and oxygen">
      {ROW2.map((x, i) => {
        const on = !marks.length || marks.includes(x.symbol)
        return (
          <g key={x.symbol}>
            <rect x={24 + i * 60} y={206 - h(x.ie)} width="46" height={h(x.ie)} rx="6" className={cn('transition-all duration-500', marks.includes(x.symbol) ? 'fill-tint-4' : 'fill-tint-7')} opacity={on ? 0.9 : 0.3} />
            <text x={47 + i * 60} y={199 - h(x.ie)} textAnchor="middle" className="fill-ink text-[13px] font-semibold">{x.ie}</text>
            <text x={47 + i * 60} y="228" textAnchor="middle" className={label}>{x.symbol}</text>
          </g>
        )
      })}
      <text x="24" y="26" className={small}>first ionization energy, kJ/mol</text>
    </svg>
  )
}

export function LadderExplorer() {
  const [id, setId] = useState('Mg')
  const l = LADDERS[id]
  const n = beforeJump(l)
  const h = (v: number) => (v / 16091) * 158
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 240" className={SVG} role="img" aria-label={`${id}: ionization energies ${l.join(', ')}; the big jump comes after ${n}`}>
        {l.map((v, i) => (
          <g key={i}>
            <rect x={40 + i * 92} y={204 - h(v)} width="60" height={h(v)} rx="6" className={cn('transition-all duration-500', i < n ? 'fill-tint-5' : 'fill-tint-7')} />
            <text x={70 + i * 92} y={197 - h(v)} textAnchor="middle" className="fill-ink text-[14px] font-semibold">{v.toLocaleString('en-US')}</text>
            <text x={70 + i * 92} y="225" textAnchor="middle" className={small}>{['1st', '2nd', '3rd', '4th', '5th'][i]}</text>
          </g>
        ))}
        <text x="40" y="24" className={label}>{id}, kJ/mol</text>
      </svg>
      <div className="flex justify-center"><Chips label="Element" value={id} onChange={setId} options={Object.keys(LADDERS).map((k) => ({ id: k, label: k, color: 5 }))} /></div>
      <p className={note}>The big jump comes after {n} electron{n > 1 ? 's' : ''}, so {id} has {n} valence electron{n > 1 ? 's' : ''}. The red bars are inner-shell electrons{n > 3 ? '' : `, and the usual ion is ${id}${['', '⁺', '²⁺', '³⁺'][n]}`}.</p>
    </div>
  )
}

// ---------- Lesson 4: electron affinity ----------

export function AffinityExplorer() {
  const [row, setRow] = useState<'2' | '3'>('3')
  const [sign, setSign] = useState<'released' | 'change'>('released')
  const list = ELEMENTS.filter((x) => String(x.row) === row)
  const flip = sign === 'change'
  const base = flip ? 44 : 204
  const h = (v: number) => (v / 349) * 150
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 246" className={SVG} role="img" aria-label={`Electron affinity across period ${row}; the halogen is largest`}>
        <line x1="16" x2="504" y1={base} y2={base} className="stroke-ink" strokeWidth="2" />
        {list.map((x, i) => (
          <g key={x.symbol}>
            <rect x={24 + i * 60} y={flip ? base : base - h(x.ea)} width="46" height={Math.max(2, h(x.ea))} rx="5" className={x.col === 7 ? 'fill-tint-4' : 'fill-tint-2'} />
            <text x={47 + i * 60} y={flip ? base + h(x.ea) + 17 : base - h(x.ea) - 7} textAnchor="middle" className="fill-ink text-[13px] font-semibold">{x.ea ? `${flip ? '−' : ''}${x.ea}` : '≈ 0'}</text>
            <text x={47 + i * 60} y={flip ? 34 : 226} textAnchor="middle" className={label}>{x.symbol}</text>
          </g>
        ))}
      </svg>
      <Chips label="Period" value={row} onChange={setRow} options={[{ id: '2', label: 'Period 2', color: 2 }, { id: '3', label: 'Period 3', color: 2 }]} />
      <Chips label="Way of writing it" value={sign} onChange={setSign} options={[{ id: 'released', label: 'Energy released (+)', color: 4 }, { id: 'change', label: 'Energy change, ΔE (−)', color: 4 }]} />
      <p className={note}>{flip ? 'Written as an energy change, releasing energy is negative. The most negative bar is the hungriest atom.' : 'Written as energy released, the tallest bar is the hungriest atom.'} Same facts, two ways of writing them. Values in kJ/mol.</p>
    </div>
  )
}

// ---------- Lesson 5: electronegativity ----------

const PULLERS = ['F', 'O', 'N', 'Cl', 'C', 'H', 'Na']

export function TugOfWar() {
  const [a, setA] = useState('H')
  const [b, setB] = useState('Cl')
  const x = find(a).en!
  const y = find(b).en!
  const d = y - x
  const kind = bondOf(x, y, a === 'Na' || b === 'Na')
  const metals = a === 'Na' && b === 'Na'
  const shift = Math.max(-70, Math.min(70, d * 26))
  const charge = (mine: number) => (kind === 'nonpolar covalent' ? '' : kind === 'ionic' ? (mine > 0 ? '−' : '+') : mine > 0 ? 'δ−' : 'δ+')
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 200" className={SVG} role="img" aria-label={`${a} against ${b}: difference ${Math.abs(d).toFixed(2)}`}>
        <line x1="150" x2="370" y1="96" y2="96" className="stroke-tint-6" strokeWidth="7" strokeLinecap="round" />
        <ellipse cx={260 + shift} cy="96" rx="92" ry="40" className="fill-tint-1 transition-all duration-500" opacity="0.28" />
        {([[a, x, 120, -d], [b, y, 400, d]] as [string, number, number, number][]).map(([s, en, cx, mine], i) => (
          <g key={i}>
            <circle cx={cx} cy="96" r="38" className={i ? 'fill-tint-3' : 'fill-tint-5'} />
            <text x={cx} y="104" textAnchor="middle" className="fill-surface text-[23px] font-bold">{s}</text>
            <text x={cx} y="160" textAnchor="middle" className={label}>{en.toFixed(2)}</text>
            <text x={cx} y="44" textAnchor="middle" className="fill-tint-4 text-[20px] font-bold">{metals ? '' : charge(mine)}</text>
          </g>
        ))}
        <text x="260" y="186" textAnchor="middle" className={label}>difference {Math.abs(d).toFixed(2)}: {metals ? 'metallic' : kind}</text>
      </svg>
      <div className="grid gap-3 sm:grid-cols-2">
        <div><p className="mb-1 text-sm font-medium text-ink">Left team</p><Chips label="Left team" value={a} onChange={setA} options={PULLERS.map((s) => ({ id: s, label: s, color: 5 }))} /></div>
        <div><p className="mb-1 text-sm font-medium text-ink">Right team</p><Chips label="Right team" value={b} onChange={setB} options={PULLERS.map((s) => ({ id: s, label: s, color: 3 }))} /></div>
      </div>
      <p className={note}>The blue cloud is where the shared electrons spend most of their time. Cutoffs used here: below 0.5 nonpolar, up to 1.7 polar, above that ionic if one partner is a metal. They are a guide, not a law. HF crosses 1.7, yet two nonmetals share, so it is a very polar covalent molecule.</p>
    </div>
  )
}

export function CompassSteps({ step }: { step: number }) {
  const up = step >= 1
  return (
    <svg viewBox="0 0 520 250" className={SVG} role="img" aria-label={['Atomic radius grows toward the lower left', 'Ionization energy, electron affinity and electronegativity grow toward the upper right', 'Metals lie lower left, nonmetals upper right'][step]}>
      <path d="M70 40 H120 V76 H400 V40 H450 V210 H70 Z" className="fill-surface stroke-line" strokeWidth="2" strokeLinejoin="round" />
      {step === 2 && <g className="learn-in"><text x="112" y="199" textAnchor="middle" className="fill-tint-5 text-[18px] font-bold">metals</text><text x="376" y="106" textAnchor="middle" className="fill-tint-3 text-[18px] font-bold">nonmetals</text></g>}
      <path d="M330 118 L128 164 m17 7 l-17 -7 l12 -14" fill="none" className="stroke-tint-5" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" opacity={step === 1 ? 0.3 : 1} />
      {up && <path d="M182 192 L396 142 m-17 -7 l17 7 l-12 14" fill="none" className="stroke-tint-4 learn-in" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round" />}
      <text x="70" y="26" className="fill-tint-5 text-[15px] font-bold">← ↓ size</text>
      {up && <text x="450" y="26" textAnchor="end" className="fill-tint-4 text-[15px] font-bold learn-in">→ ↑ ionization, affinity, electronegativity</text>}
      <text x="260" y="236" textAnchor="middle" className={small}>{['loose atoms are big', 'tight atoms hold on and pull hard', 'givers on the left, takers on the right'][step]}</text>
    </svg>
  )
}

// ---------- Passage figure ----------

const IONS = [['Li⁺', '76', '−519', 'below 0.01'], ['Na⁺', '102', '−409', '0.01'], ['K⁺', '138', '−322', '1.00'], ['Rb⁺', '152', '−293', '0.85']]

export function ChannelTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Ion radius, energy of surrounding one mole of ions with water, and how easily each ion passes the channel compared with K⁺. Radii and energies are rounded reference values; the last column is practice data made for this passage.</figcaption>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-ink">
          <thead><tr className="border-b border-line text-left">{['Ion', 'Radius (pm)', 'Hydration (kJ/mol)', 'Relative passage'].map((x) => <th key={x} className="px-2 py-1.5 font-semibold">{x}</th>)}</tr></thead>
          <tbody>{IONS.map((r) => <tr key={r[0]} className="border-b border-line/60">{r.map((c, i) => <td key={i} className={cn('px-2 py-1.5 tabular-nums', i === 0 && 'font-bold')}>{c}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </figure>
  )
}

/** Radius against atomic number, so the saw-tooth pattern shows. */
export function RadiusSaw() {
  const [i, setI] = useState(10)
  const main = ELEMENTS.filter((x) => x.z <= 20)
  const x = main[i]
  return (
    <div className="space-y-3">
      <Chart title="Atomic radius against atomic number: a jump at each new shell, then a slide down" x={[0, 21]} y={[0, 220]} xLabel="Atomic number" yLabel="Radius (pm)" series={[{ id: 'r', label: 'Radius', points: main.map((m) => [m.z, m.radius]), tint: 5 }]} markers={[{ x: x.z, y: x.radius, tint: 4, label: `${x.symbol}: ${x.radius}` }]} onDrag={(v) => setI(Math.min(main.length - 1, Math.max(0, Math.round(v) - 1)))} />
      <Slider label="Atomic number" value={x.z} min={1} max={20} step={1} onChange={(v) => setI(v - 1)} color={5} hint={x.col === 1 && x.row > 1 ? `${x.symbol} opens a new shell, so the size jumps.` : `${x.symbol} is in period ${x.row}.`} />
    </div>
  )
}
