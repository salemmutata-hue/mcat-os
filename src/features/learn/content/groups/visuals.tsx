import { useState } from 'react'
import { Chips, Slider } from '@/features/lab/Controls'
import { Chart } from '@/features/lab/Chart'
import { tint } from '@/features/lab/tints'
import { cn } from '@/lib/cn'
import { blockOf, displaces, GIVERS, HALOGENS, isMetal, isRepresentative, KIND_NAME, kindOf, NOBLES, placeOf, stateAt, symbol, usualCharge, valence, type Kind } from './models'

const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'

const ALL = Array.from({ length: 86 }, (_, i) => i + 1).filter((z) => placeOf(z))
const KIND_TINT: Record<Kind, number> = { alkali: 7, alkaline: 4, transition: 1, metal: 9, metalloid: 5, nonmetal: 8, halogen: 3, noble: 2 }
const sign = (q: number) => (q === 0 ? '0' : `${Math.abs(q)}${q > 0 ? '+' : '−'}`)

/** The table, first six rows. `color` returns a tint, or null to fade the cell. */
function Table({ color, chosen, onPick }: { color: (z: number) => number | null; chosen?: number; onPick?: (z: number) => void }) {
  return (
    <>
      {ALL.map((z) => {
        const { period, group } = placeOf(z)!
        const c = color(z)
        const x = 10 + (group - 1) * 27.9
        const y = 14 + (period - 1) * 32
        return (
          <g key={z} onClick={onPick && (() => onPick(z))} className={onPick && 'cursor-pointer'}>
            <rect x={x} y={y} width="25.5" height="29" rx="5" className={cn('transition-all duration-500', c === null ? 'fill-tint-12' : tint(c).fill, z === chosen && 'stroke-ink')} opacity={c === null ? 0.2 : 1} strokeWidth="3" />
            <text x={x + 12.75} y={y + 19} textAnchor="middle" className={cn('pointer-events-none text-[12px] font-bold', c === null ? 'fill-muted' : 'fill-surface')}>{symbol(z)}</text>
          </g>
        )
      })}
    </>
  )
}

// ---------- Lesson 1: the map ----------

export function MapSteps({ step }: { step: number }) {
  const color = (z: number): number | null => {
    const k = kindOf(z)!
    const g = placeOf(z)!.group
    if (step === 0) return g === 1 ? 7 : placeOf(z)!.period === 3 ? 1 : null
    if (step === 1) return { s: 7, p: 6, d: 1, f: 12 }[blockOf(z)]
    if (step === 2) return isRepresentative(g) ? 8 : null
    return k === 'metalloid' ? 5 : isMetal(k) ? 1 : 3
  }
  const caption = ['down: a group · across: a period', 's block, d block, p block', 'representative elements', 'metals, metalloids, nonmetals'][step]
  return (
    <svg viewBox="0 0 520 240" className={SVG} role="img" aria-label={`Periodic table showing ${caption}`}>
      <Table color={color} />
      <text x="260" y="228" textAnchor="middle" className={label}>{caption}</text>
    </svg>
  )
}

/** Tap any element and read what its address tells you. */
export function TableExplorer() {
  const [z, setZ] = useState(17)
  const k = kindOf(z)!
  const p = placeOf(z)!
  const v = valence(z)
  const q = usualCharge(z)
  const T = tint(KIND_TINT[k])
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 214" className={SVG} role="img" aria-label={`Periodic table with ${symbol(z)} chosen`}>
        <Table color={(x) => (kindOf(x) === k ? KIND_TINT[k] : null)} chosen={z} onPick={setZ} />
      </svg>
      <div className={cn('flex items-center gap-4 rounded-3xl p-4', T.soft)}>
        <div className={cn('grid size-20 shrink-0 place-items-center rounded-2xl text-white dark:text-bg', T.bg)}>
          <span className="text-center"><span className="block text-xs font-semibold">{z}</span><span className="block text-3xl font-bold leading-none">{symbol(z)}</span></span>
        </div>
        <div className="text-sm text-ink">
          <p className="text-base font-bold">{z === 84 ? 'metal or metalloid (books disagree)' : z === 85 ? 'halogen, sometimes called a metalloid' : KIND_NAME[k]}</p>
          <p>Group {p.group}, period {p.period}, {blockOf(z)} block</p>
          <p>{v === null ? 'Uses s and d electrons, often in several charges' : `${v} valence electron${v > 1 ? 's' : ''}`}{q === null ? '' : q === 0 ? ', forms almost no ions' : `, usual ion ${sign(q)}`}</p>
        </div>
      </div>
      <Slider label="Or slide through the elements" value={ALL.indexOf(z) + 1} min={1} max={ALL.length} step={1} onChange={(i) => setZ(ALL[i - 1])} color={KIND_TINT[k]} hint="The number is the place in this picture. The f row is left out." />
    </div>
  )
}

export function PropertySort() {
  const [side, setSide] = useState<'metal' | 'nonmetal' | 'metalloid'>('metal')
  const info = {
    metal: { emoji: '🥄', tint: 1, lines: ['Shiny, and bends without breaking', 'Conducts heat and electricity', 'Loses electrons and becomes a cation', 'Low ionization energy, low electronegativity'], eg: 'a copper wire, an iron pan' },
    nonmetal: { emoji: '🎈', tint: 3, lines: ['Dull, or a gas; solids are brittle', 'Poor conductor (graphite is an exception)', 'Gains or shares electrons', 'High ionization energy, high electronegativity'], eg: 'oxygen, sulfur, chlorine' },
    metalloid: { emoji: '💻', tint: 5, lines: ['Looks like a metal, breaks like a nonmetal', 'Conducts a little: a semiconductor', 'Behaves either way, depending on its partner', 'In-between values'], eg: 'silicon in a computer chip' },
  }[side]
  return (
    <div className="space-y-3">
      <div className="flex justify-center"><Chips label="Kind of element" value={side} onChange={setSide} options={[{ id: 'metal', label: 'Metals', color: 1 }, { id: 'metalloid', label: 'Metalloids', color: 5 }, { id: 'nonmetal', label: 'Nonmetals', color: 3 }]} /></div>
      <svg viewBox="0 0 520 206" className={SVG} role="img" aria-label={`Periodic table with ${side}s lit`}>
        <Table color={(z) => { const k = kindOf(z)!; const s = k === 'metalloid' ? 'metalloid' : isMetal(k) ? 'metal' : 'nonmetal'; return s === side ? info.tint : null }} />
      </svg>
      <div className={cn('rounded-3xl p-4', tint(info.tint).soft)}>
        <p className="text-base font-bold text-ink"><span aria-hidden>{info.emoji}</span> For example {info.eg}</p>
        <ul className="mt-2 list-disc space-y-1 pl-5 text-sm text-ink">{info.lines.map((l) => <li key={l}>{l}</li>)}</ul>
      </div>
    </div>
  )
}

// ---------- Lesson 2: groups 1 and 2 ----------

export function SodiumSteps({ step }: { step: number }) {
  return (
    <svg viewBox="0 0 520 250" className={SVG} role="img" aria-label={['Sodium floats on water', 'Sodium gives one electron to water', 'Hydrogen gas bubbles off', 'Sodium hydroxide is left in the water'][step]}>
      <path d="M70 90 V205 a22 22 0 0 0 22 22 H428 a22 22 0 0 0 22 -22 V90" fill="none" className="stroke-ink" strokeWidth="4" strokeLinecap="round" />
      <path d="M74 122 H446 V203 a20 20 0 0 1 -20 20 H94 a20 20 0 0 1 -20 -20Z" className={cn('transition-all duration-700', step === 3 ? 'fill-tint-3' : 'fill-tint-1')} opacity="0.28" />
      <g className="learn-move" style={{ transform: `translateX(${[0, 40, 90, 130][step]}px)` }} opacity={step === 3 ? 0.15 : 1}>
        <circle cx="160" cy="114" r={[24, 22, 16, 8][step]} className="fill-tint-12 stroke-ink" strokeWidth="2" />
        {step < 3 && <text x="160" y="119" textAnchor="middle" className="fill-surface text-[14px] font-bold">Na</text>}
      </g>
      {step === 1 && <g className="learn-in"><circle cx="236" cy="156" r="10" className="fill-tint-6" /><text x="236" y="160" textAnchor="middle" className="fill-surface text-[13px] font-bold">−</text><text x="260" y="196" textAnchor="middle" className={label}>one electron moves to water</text></g>}
      {step >= 2 && [0, 1, 2, 3, 4].map((i) => <circle key={i} cx={215 + i * 18} cy={[92, 66, 84, 50, 74][i]} r={[6, 9, 5, 7, 8][i]} fill="none" className="stroke-tint-5 learn-in" strokeWidth="2.5" />)}
      {step === 2 && <text x="320" y="68" className={cn(label, 'learn-in')}>H₂ gas</text>}
      {step === 3 && <g className="learn-in"><text x="260" y="170" textAnchor="middle" className={label}>Na⁺ and OH⁻</text><text x="260" y="192" textAnchor="middle" className={small}>the indicator turns pink: a base</text></g>}
      <text x="260" y="28" textAnchor="middle" className="fill-ink text-[16px] font-bold">2 Na + 2 H₂O → 2 NaOH + H₂</text>
    </svg>
  )
}

/** Compare the pay-to-leave prices of groups 1 and 2, and what they do in water. */
export function GiverExplorer() {
  const [z, setZ] = useState(11)
  const g = GIVERS.find((x) => x.z === z)!
  const group = placeOf(z)!.group
  const h = (v: number) => Math.min(150, (v / 7298) * 150)
  const s = symbol(z)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 230" className={SVG} role="img" aria-label={`${s}: first ionization energy ${g.ie[0]}, second ${g.ie[1]} kilojoules per mole`}>
        <line x1="40" x2="300" y1="190" y2="190" className="stroke-muted" />
        {g.ie.map((v, i) => (
          <g key={i}>
            <rect x={80 + i * 110} y={190 - h(v)} width="64" height={h(v)} rx="6" className={cn('transition-all duration-500', i ? 'fill-tint-7' : 'fill-tint-5')} />
            <text x={112 + i * 110} y={182 - h(v)} textAnchor="middle" className={label}>{v}</text>
            <text x={112 + i * 110} y="210" textAnchor="middle" className={small}>{i ? '2nd electron' : '1st electron'}</text>
          </g>
        ))}
        <text x="330" y="66" className="fill-ink text-[34px] font-bold">{s}</text>
        <text x="330" y="98" className={label}>becomes {s}{group === 1 ? '⁺' : '²⁺'}</text>
        <text x="330" y="122" className={small}>{group === 1 ? '1 valence electron' : '2 valence electrons'}</text>
        <text x="330" y="144" className={small}>bars in kJ/mol</text>
      </svg>
      <Chips label="Group 1 metal" value={String(z)} onChange={(v) => setZ(Number(v))} options={GIVERS.slice(0, 5).map((x) => ({ id: String(x.z), label: symbol(x.z), color: 7 }))} />
      <Chips label="Group 2 metal" value={String(z)} onChange={(v) => setZ(Number(v))} options={GIVERS.slice(5).map((x) => ({ id: String(x.z), label: symbol(x.z), color: 4 }))} />
      <p className={note}>💧 In water, {s} {g.show}. {group === 1 ? 'The second electron would have to come from a full inner shell, so its price jumps hugely. That is why the ion is 1+.' : 'The second electron comes from the same outer shell, so it costs only about twice as much. That is why the ion is 2+.'}</p>
    </div>
  )
}

// ---------- Lesson 3: groups 16 and 17 ----------

/** Scattered places for the particles of a gas. */
const GAS: [number, number][] = [[24, 16], [46, 12], [66, 22], [34, 30], [56, 36], [22, 44], [70, 48], [42, 50], [28, 64], [58, 60], [48, 70], [68, 68]]

export function StateExplorer() {
  const [t, setT] = useState(25)
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-2 gap-2 sm:grid-cols-4">
        {HALOGENS.map((h) => {
          const s = stateAt(h, t)
          return (
            <div key={h.z} className={cn('rounded-2xl p-3 text-center', tint(h.tint).soft)}>
              <svg viewBox="0 0 90 84" className="mx-auto h-20" role="img" aria-label={`${h.name} is a ${s}`}>
                <path d="M12 6 V68 a10 10 0 0 0 10 10 H68 a10 10 0 0 0 10 -10 V6" fill="none" className="stroke-ink" strokeWidth="2.5" strokeLinecap="round" />
                {Array.from({ length: 12 }, (_, i) => {
                  const [x, y] = s === 'gas' ? GAS[i] : s === 'liquid' ? [20 + (i % 6) * 10, 60 + Math.floor(i / 6) * 9 + (i % 2) * 2] : [27 + (i % 4) * 12, 48 + Math.floor(i / 4) * 11]
                  return <circle key={i} cx={x} cy={y} r="4.5" className={cn(tint(h.tint).fill, 'transition-all duration-500')} />
                })}
              </svg>
              <p className="text-sm font-bold text-ink">{symbol(h.z)}₂: {s}</p>
              <p className="text-xs text-muted">{h.look}</p>
            </div>
          )
        })}
      </div>
      <Slider label="Temperature" value={t} min={-240} max={200} step={5} unit="°C" onChange={setT} color={7} hint="At 1 atm. Room temperature is about 25 °C." />
      <p className={note}>Bigger molecules have more electrons, so their clouds are easier to distort and stick together better (stronger London dispersion forces). That is why the boiling point rises down the group.</p>
    </div>
  )
}

export function DisplacementLab() {
  const [free, setFree] = useState('17')
  const [ion, setIon] = useState('35')
  const a = Number(free)
  const b = Number(ion)
  const A = symbol(a)
  const B = symbol(b)
  const yes = displaces(a, b)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 170" className={SVG} role="img" aria-label={yes ? `${A} takes electrons from ${B} ions` : `${A} cannot take electrons from ${B} ions`}>
        <circle cx="130" cy="80" r="40" className={tint(HALOGENS.find((h) => h.z === a)!.tint).fill} /><text x="130" y="87" textAnchor="middle" className="fill-surface text-[20px] font-bold">{A}₂</text>
        <circle cx="390" cy="80" r="40" className={tint(HALOGENS.find((h) => h.z === b)!.tint).fill} /><text x="390" y="87" textAnchor="middle" className="fill-surface text-[20px] font-bold">{B}⁻</text>
        {yes ? <g key={free + ion} className="learn-in"><path d="M336 80 H190 m14 -10 l-14 10 l14 10" fill="none" className="stroke-tint-6" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" /><text x="262" y="66" textAnchor="middle" className={label}>electrons</text></g> : <text x="260" y="87" textAnchor="middle" className={label}>no reaction</text>}
        <text x="260" y="152" textAnchor="middle" className="fill-ink text-[16px] font-bold">{yes ? `${A}₂ + 2 ${B}⁻ → 2 ${A}⁻ + ${B}₂` : a === b ? 'same element on both sides' : `${B} already holds its electron more tightly`}</text>
      </svg>
      <div className="grid gap-3 sm:grid-cols-2">
        <div><p className="mb-1 text-sm font-medium text-ink">Halogen added</p><Chips label="Halogen added" value={free} onChange={setFree} options={HALOGENS.map((h) => ({ id: String(h.z), label: `${symbol(h.z)}₂`, color: 3 }))} /></div>
        <div><p className="mb-1 text-sm font-medium text-ink">Ion in the solution</p><Chips label="Ion in the solution" value={ion} onChange={setIon} options={HALOGENS.map((h) => ({ id: String(h.z), label: `${symbol(h.z)}⁻`, color: 1 }))} /></div>
      </div>
      <p className={note}>The rule: a halogen can take electrons only from ions of a halogen below it.{a === 9 ? ' In real water, F₂ is so reactive that it attacks the water itself.' : ''}</p>
    </div>
  )
}

// ---------- Lesson 4: group 18 ----------

export function OctetSteps({ step }: { step: number }) {
  const [name, outer] = ([['Ne', 8], ['Na', 1], ['Cl', 7], ['Na⁺ and Cl⁻', 8]] as const)[step]
  const pair = step === 3
  const atom = (x: number, r: number, n: number, text: string, c: string) => (
    <g key={text}>
      <circle cx={x} cy="116" r={r} fill="none" className={n === 8 ? 'stroke-tint-8' : 'stroke-tint-12'} strokeWidth={n === 8 ? 5 : 3} />
      <circle cx={x} cy="116" r="32" className={c} /><text x={x} y="122" textAnchor="middle" className="fill-surface text-[17px] font-bold">{text}</text>
      {Array.from({ length: n }, (_, i) => { const a = (i / 8) * Math.PI * 2 - Math.PI / 2; return <circle key={i} cx={x + Math.cos(a) * r} cy={116 + Math.sin(a) * r} r="8" className="fill-tint-6 stroke-surface" strokeWidth="2" /> })}
    </g>
  )
  return (
    <svg viewBox="0 0 520 240" className={SVG} role="img" aria-label={`${name}: ${outer} electrons in the outer shell`}>
      {pair ? [atom(150, 66, 8, 'Na⁺', 'fill-tint-7'), atom(360, 76, 8, 'Cl⁻', 'fill-tint-3')] : atom(260, 78, outer, name, ['fill-tint-2', 'fill-tint-7', 'fill-tint-3'][step])}
      <text x="260" y="228" textAnchor="middle" className={label}>{['full outer shell: 8 electrons', 'one extra: give it away', 'one missing: take it', 'now both look like a noble gas'][step]}</text>
    </svg>
  )
}

export function NobleChart() {
  const [i, setI] = useState(0)
  const g = NOBLES[i]
  const use = ['Liquid helium cools MRI magnets. Divers breathe it mixed with oxygen, because it dissolves less in tissue than nitrogen.', 'Neon gives the classic red-orange glow of signs.', 'Argon is almost 1% of the air. Welders use it to keep oxygen away from hot metal.', 'Krypton is used in some lamps and in window glass, where it slows heat loss.', 'Xenon is used in bright lamps and can even work as an anesthetic. With fluorine it forms real compounds, such as XeF₂.'][i]
  return (
    <div className="space-y-3">
      <Chart title="Noble gas boiling points rise from helium to xenon" x={[0, 60]} y={[-300, 0]} xLabel="Atomic number" yLabel="Boiling point (°C)" series={[{ id: 'b', label: 'Boiling point', points: NOBLES.map((n) => [n.z, n.boil]), tint: 2 }]} markers={[{ x: g.z, y: g.boil, tint: 3, label: `${symbol(g.z)}: ${String(g.boil).replace('-', '−')} °C` }]} />
      <div className="flex justify-center"><Chips label="Noble gas" value={String(i)} onChange={(v) => setI(Number(v))} options={NOBLES.map((n, k) => ({ id: String(k), label: symbol(n.z), color: 2 }))} /></div>
      <p className={note}>{use}</p>
    </div>
  )
}

// ---------- Lesson 5: transition metals ----------

export function ColorSteps({ step }: { step: number }) {
  const split = step >= 1
  const up = step >= 2
  const y = (i: number) => (split ? (i < 2 ? 66 : 156) : 112)
  return (
    <svg viewBox="0 0 520 230" className={SVG} role="img" aria-label={['Five d orbitals at the same energy', 'Water molecules split them into two sets', 'Light lifts an electron across the gap', 'The colors left over are what you see'][step]}>
      {[0, 1, 2, 3, 4].map((i) => (
        <g key={i} className="learn-move" style={{ transform: `translateY(${y(i) - 112}px)` }}>
          <line x1={split ? (i < 2 ? 80 + i * 62 : 50 + (i - 2) * 62) : 24 + i * 56} x2={split ? (i < 2 ? 126 + i * 62 : 96 + (i - 2) * 62) : 68 + i * 56} y1="112" y2="112" className={i < 2 ? 'stroke-tint-4' : 'stroke-tint-5'} strokeWidth="6" strokeLinecap="round" />
        </g>
      ))}
      <g className="learn-move" style={{ transform: up ? 'translate(103px, 52px)' : split ? 'translate(73px, 142px)' : 'translate(46px, 98px)' }}><circle r="10" className="fill-tint-6 stroke-surface" strokeWidth="2" /><text y="4" textAnchor="middle" className="fill-surface text-[13px] font-bold">−</text></g>
      {up && <path d="M232 146 q8 -11 16 0 q8 11 16 0 q8 -11 16 0 q8 11 16 0" fill="none" className="stroke-tint-4 learn-in" strokeWidth="4" strokeLinecap="round" />}
      <text x="300" y="76" className={label}>{['free ion', 'ion in water', 'orange light in', 'orange is gone'][step]}</text>
      <text x="300" y="98" className={small}>{['five equal d orbitals', 'a small gap appears', 'exactly the size of the gap', 'your eye sees the opposite'][step]}</text>
      {step === 3 && <g className="learn-in"><rect x="300" y="120" width="180" height="62" rx="14" className="fill-tint-1" /><text x="390" y="157" textAnchor="middle" className="fill-surface text-[17px] font-bold">looks blue</text></g>}
    </svg>
  )
}

const IONS = [
  { id: 'sc', name: 'Sc³⁺', d: 0, look: 'colorless', tint: 12, why: 'No d electrons, so there is nothing to lift.' },
  { id: 'mn', name: 'Mn²⁺', d: 5, look: 'very pale pink', tint: 3, why: 'One electron in each d orbital. A jump would have to flip a spin, so very little light is absorbed.' },
  { id: 'fe', name: 'Fe²⁺', d: 6, look: 'pale green', tint: 8, why: 'Partly filled d orbitals, so an electron can jump the gap.' },
  { id: 'co', name: 'Co²⁺', d: 7, look: 'pink', tint: 3, why: 'It absorbs green light, and pink is what is left.' },
  { id: 'ni', name: 'Ni²⁺', d: 8, look: 'green', tint: 8, why: 'It absorbs red and violet and lets green through.' },
  { id: 'cu', name: 'Cu²⁺', d: 9, look: 'blue', tint: 1, why: 'It absorbs at the red end, so the solution looks blue.' },
  { id: 'zn', name: 'Zn²⁺', d: 10, look: 'colorless', tint: 12, why: 'The d orbitals are completely full, so there is no empty place to jump to.' },
]

export function IonColors() {
  const [id, setId] = useState('cu')
  const n = IONS.find((x) => x.id === id)!
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 200" className={SVG} role="img" aria-label={`${n.name} in water is ${n.look}`}>
        <path d="M66 80 H194 V160 a16 16 0 0 1 -16 16 H82 a16 16 0 0 1 -16 -16Z" className={cn(tint(n.tint).fill, 'transition-all duration-500')} opacity={n.look === 'colorless' ? 0.12 : n.look.includes('pale') ? 0.35 : 0.75} />
        <path d="M66 30 V160 a16 16 0 0 0 16 16 H178 a16 16 0 0 0 16 -16 V30" fill="none" className="stroke-ink" strokeWidth="4" strokeLinecap="round" />
        <text x="240" y="66" className="fill-ink text-[30px] font-bold">{n.name}</text>
        <text x="240" y="94" className={label}>{n.look} in water</text>
        {[0, 1, 2, 3, 4].map((i) => {
          const e = (i < n.d ? 1 : 0) + (i < n.d - 5 ? 1 : 0)
          return <g key={i}><rect x={240 + i * 48} y="118" width="42" height="38" rx="7" className="fill-surface stroke-line" strokeWidth="2" />{e > 0 && <path d={`M${254 + i * 48} 148 V126 m-5 6 l5 -6 l5 6`} fill="none" className="stroke-tint-7" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />}{e > 1 && <path d={`M${269 + i * 48} 126 V148 m-5 -6 l5 6 l5 -6`} fill="none" className="stroke-tint-1" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />}</g>
        })}
        <text x="240" y="178" className={small}>{n.d} electron{n.d === 1 ? '' : 's'} in the 3d orbitals</text>
      </svg>
      <div className="flex flex-wrap justify-center"><Chips label="Ion" value={id} onChange={setId} options={IONS.map((x) => ({ id: x.id, label: x.name, color: 1 }))} /></div>
      <p className={note}>{n.why}</p>
    </div>
  )
}

// ---------- Passage figure ----------

const ROWS = [['A', '496', '4,562', '6,910', 'colorless'], ['B', '738', '1,451', '7,733', 'colorless'], ['C', '1,251', '2,298', '3,822', 'not tested'], ['D', '762', '1,562', '2,957', 'green or yellow']]

export function UnknownsTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Ionization energies (kJ/mol, rounded real values) and the color of the dissolved chloride.</figcaption>
      <div className="overflow-x-auto">
        <table className="w-full text-sm text-ink">
          <thead><tr className="border-b border-line text-left">{['Element', '1st', '2nd', '3rd', 'Color'].map((x) => <th key={x} className="px-2 py-1.5 font-semibold">{x}</th>)}</tr></thead>
          <tbody>{ROWS.map((r) => <tr key={r[0]} className="border-b border-line/60">{r.map((c, i) => <td key={i} className={cn('px-2 py-1.5 tabular-nums', i === 0 && 'font-bold')}>{c}</td>)}</tr>)}</tbody>
        </table>
      </div>
    </figure>
  )
}
