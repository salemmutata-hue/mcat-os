import { useState } from 'react'
import { Chart, sample } from '@/features/lab/Chart'
import { Chips, Slider } from '@/features/lab/Controls'
import { tint } from '@/features/lab/tints'
import { fmt } from '@/features/lab/types'
import { cn } from '@/lib/cn'
import { BALMER, bandOf, boxes, configuration, jump, levelEnergy, maxInShell, orbitalsIn, photoelectron, ROW3, shorthand, speedSpread, SUBS, SYMBOLS, thresholdWavelength, unpaired, wavelength, written, zeff, type Band } from './models'

const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'
const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'

/** The nearest study tint to each color of light. The two invisible bands are gray. */
const LIGHT: Record<Band, number> = { ultraviolet: 12, violet: 2, blue: 1, green: 8, yellow: 6, orange: 4, red: 7, infrared: 12 }

const wave = (x: number, y: number, n: number, len = 12) => `M${x} ${y}${Array.from({ length: n }, (_, i) => ` q${len / 2} ${i % 2 ? 9 : -9} ${len} 0`).join('')}`

function Electron({ x, y, className }: { x: number; y: number; className?: string }) {
  return (
    <g className={cn('learn-move', className)} style={{ transform: `translate(${x}px, ${y}px)` }}>
      <circle r="10" className="fill-tint-6 stroke-surface" strokeWidth="2" />
      <text y="4" textAnchor="middle" className="fill-surface text-[13px] font-bold">−</text>
    </g>
  )
}

// ---------- Lesson 1: the Bohr atom ----------

/** Rungs drawn to the hydrogen energy scale would crowd the top, so the picture spaces them for reading and prints the real numbers. */
const RUNG = [0, 210, 130, 84, 54]

export function BohrJump({ step }: { step: number }) {
  const at = step === 0 || step === 3 ? 1 : 3
  return (
    <svg viewBox="0 0 520 250" className={SVG} role="img" aria-label={`Hydrogen energy ladder with the electron on level ${at}`}>
      {[1, 2, 3, 4].map((n) => (
        <g key={n}>
          <line x1="150" x2="370" y1={RUNG[n]} y2={RUNG[n]} className={n === at ? 'stroke-tint-4' : 'stroke-tint-12'} strokeWidth={n === at ? 5 : 3} strokeLinecap="round" />
          <text x="140" y={RUNG[n] + 5} textAnchor="end" className={label}>n = {n}</text>
          <text x="382" y={RUNG[n] + 5} className={small}>−{fmt(-levelEnergy(n))} eV</text>
        </g>
      ))}
      <line x1="150" x2="370" y1="28" y2="28" className="stroke-tint-12" strokeWidth="2" strokeDasharray="4 5" />
      <text x="382" y="32" className={small}>0 eV: electron is free</text>
      {step === 1 && <g className="learn-in"><path d={wave(28, 150, 6)} fill="none" className="stroke-tint-2" strokeWidth="4" strokeLinecap="round" /><text x="24" y="180" className="fill-tint-2 text-[14px] font-bold">12.1 eV in</text></g>}
      {step === 3 && <g className="learn-in"><path d={wave(28, 150, 6)} fill="none" className="stroke-tint-4" strokeWidth="4" strokeLinecap="round" /><text x="24" y="180" className="fill-tint-4 text-[14px] font-bold">12.1 eV out</text></g>}
      <Electron x={260} y={RUNG[at] - 14} />
      <text x="260" y="240" textAnchor="middle" className={small}>rungs spaced for reading; energies are the real ones</text>
    </svg>
  )
}

/** Choose any jump in hydrogen and see the photon it needs or gives. */
export function JumpExplorer() {
  const [from, setFrom] = useState(3)
  const [to, setTo] = useState(2)
  const e = jump(from, to)
  const nm = from === to ? 0 : wavelength(e)
  const band = bandOf(nm)
  const y = (n: number) => 214 - (1 - 1 / (n * n)) * 176
  const T = tint(LIGHT[band])
  const a = y(from)
  const b = y(to)
  const dir = Math.sign(b - a)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 240" className={SVG} role="img" aria-label={from === to ? 'No jump' : `Jump from level ${from} to ${to}: ${fmt(Math.abs(e))} electron volts, ${Math.round(nm)} nanometers`}>
        {[1, 2, 3, 4, 5, 6].map((n) => (
          <g key={n}>
            <line x1="90" x2="300" y1={y(n)} y2={y(n)} className={n === from || n === to ? 'stroke-ink' : 'stroke-tint-12'} strokeWidth="2.5" />
            {n < 4 && <text x="80" y={y(n) + 5} textAnchor="end" className={label}>n = {n}</text>}
          </g>
        ))}
        <text x="80" y="30" textAnchor="end" className={small}>4, 5, 6</text>
        {from !== to && <path key={`${from}${to}`} d={`M195 ${a} V${b} m-7 ${-dir * 10} l7 ${dir * 10} l7 ${-dir * 10}`} fill="none" className={cn(T.stroke, 'learn-in')} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />}
        {from !== to && (
          <g key={`p${from}${to}`} className="learn-in">
            <path d={wave(330, 88, 12)} fill="none" className={T.stroke} strokeWidth="5" strokeLinecap="round" />
            <text x="402" y="130" textAnchor="middle" className={label}>{fmt(Math.abs(e))} eV</text>
            <text x="402" y="152" textAnchor="middle" className={label}>{Math.round(nm)} nm, {band}</text>
            <text x="402" y="60" textAnchor="middle" className={small}>{e > 0 ? 'photon absorbed' : 'photon emitted'}</text>
          </g>
        )}
      </svg>
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider label="Start level" value={from} min={1} max={6} step={1} onChange={setFrom} color={1} />
        <Slider label="End level" value={to} min={1} max={6} step={1} onChange={setTo} color={4} />
      </div>
      <p className={note}>{from === to ? 'Pick two different levels. No jump, no photon.' : e > 0 ? 'Going up costs energy, so the atom must absorb a photon of exactly this size.' : to === 2 && nm >= 400 && nm <= 700 ? 'A fall to n = 2 that you can see. This is one of hydrogen’s visible lines.' : to === 1 ? 'A fall to n = 1 is always a big drop, so the photon is ultraviolet.' : 'Going down releases energy as one photon.'}</p>
    </div>
  )
}

// ---------- Lesson 2: line spectra ----------

const NM = [380, 720] as const
const nmX = (nm: number) => 30 + ((nm - NM[0]) / (NM[1] - NM[0])) * 460
const BANDS: [number, number][] = [[380, 450], [450, 500], [500, 570], [570, 590], [590, 620], [620, 720]]

function Strip({ y, kind }: { y: number; kind: 'rainbow' | 'emission' | 'absorption' }) {
  return (
    <g>
      {kind === 'emission' ? (
        <rect x="30" y={y} width="460" height="46" rx="6" className="fill-ink dark:fill-bg" />
      ) : (
        BANDS.map(([a, b]) => <rect key={a} x={nmX(a)} y={y} width={nmX(b) - nmX(a) + 0.5} height="46" className={tint(LIGHT[bandOf((a + b) / 2)]).fill} opacity="0.75" />)
      )}
      {kind !== 'rainbow' && BALMER.map((l) => <rect key={l.n} x={nmX(l.nm) - 2.5} y={y} width="5" height="46" className={cn('learn-in', kind === 'emission' ? tint(LIGHT[bandOf(l.nm)]).fill : 'fill-ink dark:fill-bg')} />)}
    </g>
  )
}

export function SpectraSteps({ step }: { step: number }) {
  return (
    <svg viewBox="0 0 520 260" className={SVG} role="img" aria-label="Continuous, emission and absorption spectra of hydrogen, with the lines in the same places">
      <text x="30" y="26" className={label}>Hot bulb: every color</text>
      <Strip y={34} kind="rainbow" />
      {step >= 1 && <g className="learn-in"><text x="30" y="104" className={label}>Glowing hydrogen: emission lines</text><Strip y={112} kind="emission" /></g>}
      {step >= 2 && <g className="learn-in"><text x="30" y="182" className={label}>Bulb seen through cool hydrogen: absorption</text><Strip y={190} kind="absorption" /></g>}
      {step >= 3 && BALMER.slice(0, 2).map((l) => <line key={l.n} x1={nmX(l.nm)} x2={nmX(l.nm)} y1="108" y2="240" className="stroke-tint-3 learn-in" strokeWidth="2" strokeDasharray="4 4" />)}
      <text x="30" y="254" className={small}>400 nm, more energy</text>
      <text x="490" y="254" textAnchor="end" className={small}>700 nm, less energy</text>
    </svg>
  )
}

/** Tap a visible hydrogen line to see the fall that made it. */
export function BalmerExplorer() {
  const [i, setI] = useState(0)
  const l = BALMER[i]
  const T = tint(LIGHT[bandOf(l.nm)])
  const cx = 130
  const r = (n: number) => 14 + n * 15.5
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 260" className={SVG} role="img" aria-label={`Fall from level ${l.n} to level 2 gives ${Math.round(l.nm)} nanometers`}>
        {[1, 2, 3, 4, 5, 6].map((n) => <circle key={n} cx={cx} cy="130" r={r(n)} fill="none" className={n === l.n || n === 2 ? 'stroke-ink' : 'stroke-tint-12'} strokeWidth={n === l.n || n === 2 ? 2.5 : 1.2} opacity={n === l.n || n === 2 ? 1 : 0.6} />)}
        <circle cx={cx} cy="130" r="8" className="fill-tint-7" />
        <path d={`M${cx} ${130 - r(l.n)} V${130 - r(2)} m-6 -8 l6 8 l6 -8`} fill="none" className={T.stroke} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />
        <path d={wave(256, 72, 14, 14)} fill="none" className={T.stroke} strokeWidth="5" strokeLinecap="round" />
        <text x="354" y="112" textAnchor="middle" className="fill-ink text-[20px] font-bold">{Math.round(l.nm)} nm, {bandOf(l.nm)}</text>
        <text x="354" y="138" textAnchor="middle" className={label}>n = {l.n} falls to n = 2</text>
        <text x="354" y="160" textAnchor="middle" className={small}>energy {fmt(1240 / l.nm)} eV</text>
        <text x="354" y="200" textAnchor="middle" className={small}>rings are a counting picture, not real paths</text>
      </svg>
      <div className="flex flex-wrap justify-center"><Chips label="Hydrogen line" value={String(i)} onChange={(v) => setI(Number(v))} options={BALMER.map((x, k) => ({ id: String(k), label: `${Math.round(x.nm)} nm`, color: LIGHT[bandOf(x.nm)] }))} /></div>
    </div>
  )
}

// ---------- Lesson 3: orbitals ----------

/** Simplified outlines: sphere, dumbbell, clover, and an eight-lobed f. */
function OrbitalShape({ l, n, x, y, size = 80 }: { l: number; n: number; x: number; y: number; size?: number }) {
  if (l === 0)
    return (
      <g>
        {Array.from({ length: n }, (_, i) => n - i).map((k) => (
          <g key={k}>
            <circle cx={x} cy={y} r={(size * k) / n} className="fill-tint-1" opacity="0.32" />
            {k < n && <circle cx={x} cy={y} r={(size * k) / n} fill="none" className="stroke-surface" strokeWidth="4" />}
          </g>
        ))}
      </g>
    )
  const lobes = l * 2 + (l === 3 ? 2 : 0)
  const w = [0, 34, 26, 16][l]
  return (
    <g>
      {Array.from({ length: lobes }, (_, i) => (
        <ellipse key={i} cx={x} cy={y - size / 2 - 3} rx={(w * size) / 80} ry={size / 2} className={i % 2 ? 'fill-tint-4' : 'fill-tint-2'} opacity="0.7" transform={`rotate(${(360 / lobes) * i + (l === 1 ? 0 : 45)} ${x} ${y})`} />
      ))}
    </g>
  )
}

export function OrbitalExplorer() {
  const [n, setN] = useState(2)
  const [lRaw, setL] = useState(1)
  const l = Math.min(lRaw, n - 1)
  const count = orbitalsIn(l)
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 230" className={SVG} role="img" aria-label={`${n}${SUBS[l]}: ${count} orbitals holding up to ${count * 2} electrons`}>
        <OrbitalShape l={l} n={n} x={140} y={112} />
        <circle cx="140" cy="112" r="4" className="fill-tint-7" />
        <text x="140" y="218" textAnchor="middle" className={small}>simplified outline</text>
        <text x="280" y="62" className="fill-ink text-[38px] font-bold">{n}{SUBS[l]}</text>
        <text x="280" y="96" className={label}>{count} orbital{count > 1 ? 's' : ''}, up to {count * 2} electrons</text>
        <text x="280" y="120" className={small}>mₗ = {Array.from({ length: count }, (_, i) => { const m = i - l; return m > 0 ? `+${m}` : String(m).replace('-', '−') }).join(', ')}</text>
        {Array.from({ length: count }, (_, i) => <rect key={i} x={280 + i * 32} y="134" width="28" height="28" rx="6" className="fill-surface stroke-tint-1" strokeWidth="2" />)}
        <text x="280" y="190" className={small}>whole shell n = {n}: up to 2n² = {maxInShell(n)}</text>
      </svg>
      <Chips label="Shell" value={String(n)} onChange={(v) => setN(Number(v))} options={[1, 2, 3, 4].map((k) => ({ id: String(k), label: `n = ${k}`, color: 1 }))} />
      <Chips label="Subshell" value={String(l)} onChange={(v) => setL(Number(v))} options={Array.from({ length: n }, (_, k) => ({ id: String(k), label: `l = ${k} (${SUBS[k]})`, color: 4 }))} />
      <p className={note}>{n === 1 ? 'Shell 1 has only an s orbital. There is no 1p, because l can never reach n.' : `Shell ${n} has ${n} kinds of subshell, l = 0 to ${n - 1}. ${l === 0 ? `An s orbital is a sphere. ${n}s has ${n - 1} spherical gap${n > 2 ? 's' : ''} (node${n > 2 ? 's' : ''}) where the electron is never found.` : 'The two colors mark opposite signs of the wave, not charge.'}`}</p>
    </div>
  )
}

export function UncertaintyExplorer() {
  const [dx, setDx] = useState(0.5)
  const dv = speedSpread(dx)
  // Two normalized bell curves whose widths trade off exactly as 1/x.
  const g = (s: number) => sample((x) => Math.exp((-x * x) / (2 * s * s)), -3, 3)
  const s = dx
  return (
    <div className="space-y-3">
      <Slider label="Uncertainty in position (nm)" value={dx} min={0.1} max={1} step={0.05} onChange={setDx} color={1} hint={`The spread in speed is then at least about ${Math.round(dv / 1000)} km/s. Curves are in scaled units.`} />
      <div className="grid gap-3 sm:grid-cols-2">
        <div><p className="mb-1 text-center text-sm font-semibold text-tint-1">Where is it? (position)</p><Chart title="Spread of position" x={[-3, 3]} y={[0, 1.1]} xLabel="Position" yLabel="Chance" series={[{ id: 'x', label: 'Position', points: g(s), tint: 1 }]} /></div>
        <div><p className="mb-1 text-center text-sm font-semibold text-tint-4">How is it moving? (momentum)</p><Chart title="Spread of momentum" x={[-3, 3]} y={[0, 1.1]} xLabel="Momentum" yLabel="Chance" series={[{ id: 'p', label: 'Momentum', points: g(0.25 / s), tint: 4 }]} /></div>
      </div>
    </div>
  )
}

// ---------- Lesson 4: filling the orbitals ----------

function Box({ x, y, e, size = 44 }: { x: number; y: number; e: number; size?: number }) {
  const arrow = (cx: number, up: boolean) => {
    const a = y + (up ? size - 9 : 9)
    const b = y + (up ? 9 : size - 9)
    const d = up ? 7 : -7
    const w = size < 40 ? 3.5 : 5
    return <path d={`M${cx} ${a} V${b} m${-w} ${d} l${w} ${-d} l${w} ${d}`} fill="none" className={up ? 'stroke-tint-7' : 'stroke-tint-1'} strokeWidth={size < 40 ? 2.5 : 3} strokeLinecap="round" strokeLinejoin="round" />
  }
  return (
    <g>
      <rect x={x} y={y} width={size} height={size} rx="8" className="fill-surface stroke-line" strokeWidth="2" />
      {e >= 1 && arrow(x + size * 0.32, true)}
      {e >= 2 && arrow(x + size * 0.68, false)}
    </g>
  )
}

export function SeatSteps({ step }: { step: number }) {
  const z = [5, 6, 7, 8][step]
  return (
    <svg viewBox="0 0 520 220" className={SVG} role="img" aria-label={`Orbital boxes for ${SYMBOLS[z]}, ${unpaired(configuration(z))} unpaired`}>
      <text x="260" y="34" textAnchor="middle" className="fill-ink text-[18px] font-bold">{SYMBOLS[z]}: {written(configuration(z))}</text>
      {([[60, 0, 2, '1s'], [150, 0, 2, '2s'], [250, 1, z - 4, '2p']] as [number, number, number, string][]).map(([x, l, e, name]) => (
        <g key={name}>
          {boxes(l, e).map((b, i) => <Box key={i} x={x + i * 64} y={80} e={b} size={58} />)}
          <text x={x + (l ? 93 : 29)} y="164" textAnchor="middle" className={label}>{name}</text>
        </g>
      ))}
      <text x="260" y="202" textAnchor="middle" className={small}>{unpaired(configuration(z))} unpaired electron{unpaired(configuration(z)) === 1 ? '' : 's'}</text>
    </svg>
  )
}

/** Any atom from H to Kr: boxes, notation and magnet test. */
export function ConfigBuilder() {
  const [z, setZ] = useState(26)
  const [ion, setIon] = useState('0')
  // Offer only charges these metals really show: no Sc²⁺, and 3+ from scandium to cobalt.
  const charges = [z >= 20 && z <= 30 && z !== 21 ? '2' : '', z >= 21 && z <= 27 ? '3' : ''].filter(Boolean)
  const charge = charges.includes(ion) ? Number(ion) : 0
  const c = configuration(z, charge)
  const u = unpaired(c)
  const rows = [...c].sort((a, b) => a.n - b.n || a.l - b.l)
  const name = `${SYMBOLS[z]}${charge ? `${charge > 1 ? charge : ''}+` : ''}`
  return (
    <div className="space-y-3">
      <div className="rounded-3xl bg-surface-2 p-4">
        <p className="text-center text-2xl font-bold text-ink">{name}</p>
        <p className="mt-1 text-center font-mono text-sm text-ink">{written(c)}</p>
        <p className="text-center font-mono text-sm text-muted">{shorthand(z, charge)}</p>
        <div className="mt-3 flex flex-wrap justify-center gap-x-4 gap-y-3">
          {rows.map((s) => (
            <div key={`${s.n}${s.l}`} className="text-center">
              <svg viewBox={`0 0 ${orbitalsIn(s.l) * 34 + 2} 34`} className="mx-auto h-9" role="img" aria-label={`${s.n}${SUBS[s.l]}: ${s.e} electrons`}>
                {boxes(s.l, s.e).map((b, i) => <Box key={i} x={1 + i * 34} y={1} e={b} size={32} />)}
              </svg>
              <span className="text-xs font-semibold text-muted">{s.n}{SUBS[s.l]}</span>
            </div>
          ))}
        </div>
      </div>
      <Slider label="Atomic number (Z)" value={z} min={1} max={36} step={1} onChange={setZ} color={7} />
      {charges.length > 0 && <Chips label="Charge" value={String(charge)} onChange={setIon} options={[{ id: '0', label: 'neutral atom', color: 6 }, ...charges.map((c) => ({ id: c, label: `${c}+ ion`, color: 6 }))]} />}
      <p className={note}>
        {u ? `🧲 ${u} unpaired electron${u > 1 ? 's' : ''}: paramagnetic, pulled toward a magnet.` : '🙅 Every electron is paired: diamagnetic, very weakly pushed away.'}
        {charge === 0 && (z === 24 || z === 29) ? ` One 4s electron moves to 3d, because a ${z === 24 ? 'half-full' : 'full'} d subshell is extra stable.` : ''}
        {charge > 0 ? ' Notice that the 4s electrons left first.' : ''}
      </p>
    </div>
  )
}

export function MagnetSteps({ step }: { step: number }) {
  const drop = [0, 22, -10][step]
  const paired = step === 2
  return (
    <svg viewBox="0 0 520 250" className={SVG} role="img" aria-label={['A sample hangs above a magnet that is off', 'A sample with unpaired electrons is pulled down', 'A sample with only paired electrons is pushed up slightly'][step]}>
      <line x1="260" x2="260" y1="16" y2="56" className="stroke-ink" strokeWidth="3" />
      <g className="learn-move" style={{ transform: `translateY(${drop}px)` }}>
        <line x1="260" x2="260" y1="28" y2="80" className="stroke-ink" strokeWidth="3" />
        <rect x="205" y="78" width="110" height="60" rx="12" className={paired ? 'fill-tint-1-soft stroke-tint-1' : 'fill-tint-7-soft stroke-tint-7'} strokeWidth="2.5" />
        <Box x={216} y={90} e={paired ? 2 : 1} size={36} />
        <Box x={267} y={90} e={paired ? 2 : 1} size={36} />
      </g>
      <g opacity={step === 0 ? 0.35 : 1}>
        <rect x="190" y="196" width="70" height="40" rx="6" className="fill-tint-7" /><rect x="260" y="196" width="70" height="40" rx="6" className="fill-tint-1" />
        <text x="225" y="222" textAnchor="middle" className="fill-surface text-[18px] font-bold">N</text><text x="295" y="222" textAnchor="middle" className="fill-surface text-[18px] font-bold">S</text>
      </g>
      {step > 0 && <path className={cn('learn-in', paired ? 'stroke-tint-1' : 'stroke-tint-7')} d={paired ? 'M350 140 v-40 m-8 10 l8 -10 l8 10' : 'M350 100 v56 m-8 -10 l8 10 l8 -10'} fill="none" strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />}
      <text x="374" y="112" className={label}>{['magnet off', 'paramagnetic', 'diamagnetic'][step]}</text>
      <text x="374" y="132" className={small}>{['no force', 'pulled in', 'barely pushed'][step]}</text>
    </svg>
  )
}

// ---------- Lesson 5: effective nuclear charge ----------

export function ShieldSteps({ step }: { step: number }) {
  return (
    <svg viewBox="0 0 520 270" className={SVG} role="img" aria-label="Sodium: 11 protons, 10 inner electrons shielding, one outer electron that feels about plus one">
      {[44, 78, 114].map((r, i) => <circle key={r} cx="180" cy="135" r={r} fill="none" className={i < 2 && step >= 1 ? 'stroke-tint-1' : 'stroke-tint-12'} strokeWidth={i < 2 && step >= 1 ? 7 : 2} opacity={i < 2 && step >= 1 ? 0.5 : 1} />)}
      <circle cx="180" cy="135" r="24" className="fill-tint-7" /><text x="180" y="141" textAnchor="middle" className="fill-surface text-[16px] font-bold">11+</text>
      {[[2, 44], [8, 78], [1, 114]].flatMap(([n, r]) => Array.from({ length: n }, (_, i) => { const a = (i / n) * Math.PI * 2 + (n === 1 ? 0 : -Math.PI / 2); return <circle key={`${r}${i}`} cx={180 + Math.cos(a) * r} cy={135 + Math.sin(a) * r} r={n === 1 ? 10 : 6} className="fill-tint-6 stroke-surface" strokeWidth="1.5" /> }))}
      <text x="334" y="60" className={label}>{['Sodium: Z = 11', '10 inner electrons', 'Zeff ≈ 11 − 10 = +1'][Math.min(step, 2)]}</text>
      <text x="334" y="82" className={small}>{['one lonely outer electron', 'stand in the way', 'a weak, distant pull'][Math.min(step, 2)]}</text>
      {step >= 2 && <path d="M326 135 h-22 m9 -7 l-9 7 l9 7" fill="none" className="stroke-tint-7 learn-in" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />}
      {step >= 3 && <g className="learn-in"><text x="334" y="186" className="fill-tint-4 text-[15px] font-bold">Chlorine: 17 − 10 = +7</text><text x="334" y="206" className={small}>same shell, 7× the pull</text></g>}
    </svg>
  )
}

export function ZeffExplorer() {
  const [i, setI] = useState(0)
  const el = ROW3[i]
  const pull = zeff(el.z, 10)
  const r = el.pm * 0.6
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 230" className={SVG} role="img" aria-label={`${SYMBOLS[el.z]}: effective nuclear charge about plus ${pull}, radius ${el.pm} picometers`}>
        <circle cx="150" cy="115" r={ROW3[0].pm * 0.6} fill="none" className="stroke-tint-12" strokeWidth="2" strokeDasharray="4 5" />
        <circle cx="150" cy="115" r={r} className="fill-tint-5 transition-all duration-500" opacity="0.4" />
        <circle cx="150" cy="115" r={9 + pull} className="fill-tint-7 transition-all duration-500" />
        <text x="150" y="120" textAnchor="middle" className="fill-surface text-[13px] font-bold">+{pull}</text>
        <text x="300" y="70" className="fill-ink text-[34px] font-bold">{SYMBOLS[el.z]}</text>
        <text x="300" y="104" className={label}>Zeff ≈ {el.z} − 10 = +{pull}</text>
        <text x="300" y="130" className={label}>radius {el.pm} pm</text>
        <text x="300" y="154" className={small}>dashed ring: sodium’s size</text>
      </svg>
      <div className="flex flex-wrap justify-center"><Chips label="Row 3 element" value={String(i)} onChange={(v) => setI(Number(v))} options={ROW3.map((x, k) => ({ id: String(k), label: SYMBOLS[x.z], color: 5 }))} /></div>
      <p className={note}>{el.z === 18 ? 'Argon breaks the pattern slightly. It hardly bonds, so its covalent radius is measured differently.' : i === 0 ? 'Walk to the right. Each step adds one proton, but the inner shield stays at 10 electrons.' : 'More pull, same shell: the electrons are drawn in closer, and it gets harder to steal one.'}</p>
    </div>
  )
}

// ---------- Lesson 6: the photoelectric effect ----------

export function PhotoSteps({ step }: { step: number }) {
  const T = tint([7, 7, 1, 2][step])
  const photons = step === 1 ? 4 : 1
  const out = step >= 2
  return (
    <svg viewBox="0 0 520 240" className={SVG} role="img" aria-label={['One red photon hits metal and nothing leaves', 'Many red photons hit metal and still nothing leaves', 'One blue photon knocks an electron out', 'A violet photon knocks an electron out faster'][step]}>
      <rect x="40" y="170" width="440" height="50" rx="12" className="fill-tint-12" opacity="0.45" />
      <text x="260" y="202" textAnchor="middle" className={label}>metal</text>
      {Array.from({ length: photons }, (_, i) => <g key={`${step}${i}`} className="learn-in" transform={`translate(${50 + i * 46} ${46 - i * 4}) rotate(38)`}><path d={wave(0, 0, [8, 8, 14, 20][step], [18, 18, 10, 7][step])} fill="none" className={T.stroke} strokeWidth="4" strokeLinecap="round" /></g>)}
      {[110, 200, 330, 420].map((x) => <circle key={x} cx={x} cy="182" r="7" className="fill-tint-6" opacity="0.6" />)}
      {out && <g className="learn-in"><circle cx={step === 3 ? 380 : 320} cy={step === 3 ? 62 : 100} r="11" className="fill-tint-6 stroke-surface" strokeWidth="2" /><text x={step === 3 ? 380 : 320} y={step === 3 ? 66 : 104} textAnchor="middle" className="fill-surface text-[13px] font-bold">−</text><path d={step === 3 ? 'M210 164 L364 72' : 'M210 164 L304 109'} className="stroke-tint-6" strokeWidth="3" strokeDasharray="6 6" /></g>}
      <text x="490" y="36" textAnchor="end" className={label}>{['one red photon', 'lots of red photons', 'one blue photon', 'one violet photon'][step]}</text>
      <text x="490" y="140" textAnchor="end" className={small}>{['nothing happens', 'still nothing', 'an electron escapes', 'it escapes faster'][step]}</text>
    </svg>
  )
}

const METALS = [{ id: 'cs', name: 'Cesium', work: 2.1 }, { id: 'na', name: 'Sodium', work: 2.3 }, { id: 'zn', name: 'Zinc', work: 4.3 }]

export function PhotoExplorer() {
  const [id, setId] = useState('na')
  const [ev, setEv] = useState(2)
  const [bright, setBright] = useState(3)
  const m = METALS.find((x) => x.id === id)!
  const ke = photoelectron(ev, m.work)
  const nm = wavelength(ev)
  return (
    <div className="space-y-3">
      <Chips label="Metal" value={id} onChange={setId} options={METALS.map((x) => ({ id: x.id, label: `${x.name}, Φ = ${x.work} eV`, color: 5 }))} />
      <Chart title={`Maximum kinetic energy against photon energy for ${m.name}`} x={[1, 6]} y={[0, 4]} xLabel="Photon energy, hf (eV)" yLabel="Max kinetic energy (eV)" series={[{ id: 'k', label: m.name, points: [[1, 0], [m.work, 0], [6, 6 - m.work]], tint: 5 }]} vLines={[{ at: m.work, label: 'Φ', tint: 7 }]} markers={[{ x: ev, y: ke ?? 0, tint: ke === null ? 12 : 4, label: ke === null ? 'no electrons' : `${fmt(ke)} eV` }]} onDrag={(x) => setEv(Math.round(Math.min(6, Math.max(1, x)) * 10) / 10)} />
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider label="Photon energy (eV)" value={ev} min={1} max={6} step={0.1} onChange={setEv} color={2} hint={`${Math.round(nm)} nm, ${bandOf(nm)}`} />
        <Slider label="Brightness (photons per second)" value={bright} min={1} max={6} step={1} onChange={setBright} color={6} />
      </div>
      <div className="flex min-h-9 items-center justify-center gap-2" role="img" aria-label={ke === null ? 'No electrons leave' : `${bright} electrons leave`}>{ke === null ? <span className="text-sm font-medium text-muted">No electrons leave, however bright the light.</span> : Array.from({ length: bright }, (_, i) => <span key={i} className="learn-in grid size-7 place-items-center rounded-full bg-tint-6 text-sm font-bold text-white dark:text-bg">−</span>)}</div>
      <p className={note}>{ke === null ? `Each photon carries less than the ${m.work} eV exit fee. Raise the photon energy, not the brightness. The threshold is ${Math.round(thresholdWavelength(m.work))} nm.` : 'Brightness changes how many electrons leave. Photon energy changes how fast they leave.'}</p>
    </div>
  )
}

export function SensorFigure() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Figure 1. Maximum kinetic energy of ejected electrons against photon energy. Practice data made for this passage.</figcaption>
      <Chart title="Two parallel lines; Metal X starts at 2.3 eV and Metal Y at 4.3 eV" x={[1, 7]} y={[0, 5]} xLabel="Photon energy (eV)" yLabel="Max kinetic energy (eV)" series={[{ id: 'x', label: 'Metal X', points: [[2.3, 0], [7, 4.7]], tint: 1 }, { id: 'y', label: 'Metal Y', points: [[4.3, 0], [7, 2.7]], tint: 4 }]} />
    </figure>
  )
}
