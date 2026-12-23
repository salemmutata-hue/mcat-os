import { useState } from 'react'
import { Button } from '@/components/ui'
import { Chart, sample } from '@/features/lab/Chart'
import { Slider } from '@/features/lab/Controls'
import { tint } from '@/features/lab/tints'
import { fmt } from '@/features/lab/types'
import { cn } from '@/lib/cn'
import { BINDING, decay, DECAY_CHANGE, nameOf, relativeRadius, remaining, symbolOf, type Decay, type Nuclide } from './models'

const SVG = 'mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2'
const label = 'fill-ink text-[15px] font-semibold'
const small = 'fill-muted text-[13px]'

/** Sunflower packing, so any number of nucleons makes a round cluster. */
const spot = (i: number, r: number): [number, number] => {
  const a = i * 2.39996
  const d = r * 0.92 * Math.sqrt(i)
  return [Math.cos(a) * d, Math.sin(a) * d]
}

/** Mixes protons and neutrons evenly through the cluster. */
function kinds(p: number, n: number): boolean[] {
  const out: boolean[] = []
  let used = 0
  for (let i = 0; i < p + n; i++) {
    const want = Math.round(((i + 1) * p) / (p + n))
    out.push(want > used)
    if (want > used) used++
  }
  return out
}

export function Nucleus({ p, n, x, y, r = 9 }: { p: number; n: number; x: number; y: number; r?: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {kinds(p, n).map((isP, i) => {
        const [cx, cy] = spot(i, r)
        return (
          <g key={i}>
            <circle cx={cx} cy={cy} r={r} className={cn(isP ? 'fill-tint-7' : 'fill-tint-1', 'stroke-surface')} strokeWidth={1.2} />
            {isP && r >= 8 && (
              <text x={cx} y={cy + 4} textAnchor="middle" className="fill-surface text-[12px] font-bold">
                +
              </text>
            )}
          </g>
        )
      })}
    </g>
  )
}

export function Key({ electrons = false }: { electrons?: boolean }) {
  return (
    <div className="mt-2 flex flex-wrap justify-center gap-x-4 gap-y-1 text-xs text-muted">
      <span className="inline-flex items-center gap-1.5"><span className="size-3 rounded-full bg-tint-7" /> proton (+)</span>
      <span className="inline-flex items-center gap-1.5"><span className="size-3 rounded-full bg-tint-1" /> neutron (0)</span>
      {electrons && <span className="inline-flex items-center gap-1.5"><span className="size-3 rounded-full bg-tint-6" /> electron (−)</span>}
    </div>
  )
}

// ---------- Lesson 1: inside the atom ----------

/** Zooms from the whole atom to its nucleus. */
export function AtomZoom({ step }: { step: number }) {
  return (
    <div>
      <svg viewBox="0 0 520 250" className={SVG} role="img" aria-label="A lithium atom: three electrons around a nucleus of three protons and four neutrons">
        <circle cx="260" cy="125" r="112" className="fill-tint-6 learn-move" opacity={step === 0 ? 0.28 : 0.1} />
        <circle cx="260" cy="125" r="70" className="fill-tint-6 learn-move" opacity={step === 0 ? 0.32 : 0.1} />
        {[[260, 55], [165, 184], [355, 184]].map(([x, y], i) => (
          <g key={i} className="learn-move" opacity={step === 0 || step === 3 ? 1 : 0.25}>
            <circle cx={x} cy={y} r="8" className="fill-tint-6 stroke-surface" strokeWidth="2" />
            <text x={x} y={y + 4} textAnchor="middle" className="fill-surface text-[12px] font-bold">−</text>
          </g>
        ))}
        <g className="learn-move" style={{ transform: `scale(${step === 0 ? 0.55 : 1.5})`, transformOrigin: '260px 125px' }}>
          <Nucleus p={3} n={4} x={260} y={125} r={11} />
        </g>
        {step >= 1 && (
          <g className="learn-in">
            <text x="24" y="40" className={label}>Z = 3 protons</text>
            <text x="24" y="58" className={small}>this makes it lithium</text>
          </g>
        )}
        {step >= 2 && (
          <g className="learn-in">
            <text x="496" y="40" textAnchor="end" className={label}>A = 3 + 4 = 7</text>
            <text x="496" y="58" textAnchor="end" className={small}>protons + neutrons</text>
          </g>
        )}
        {step >= 3 && (
          <text x="260" y="238" textAnchor="middle" className={cn(label, 'learn-in')}>3 protons, 3 electrons: neutral</text>
        )}
      </svg>
      <Key electrons />
    </div>
  )
}

const NATURAL: Record<string, string> = {
  '1-1': 'protium, ordinary hydrogen', '1-2': 'deuterium, stable', '1-3': 'tritium, radioactive', '2-3': 'stable, very rare', '2-4': 'stable, also the alpha particle', '3-6': 'stable', '3-7': 'stable, the common one',
  '4-7': 'radioactive, traces in nature', '4-9': 'the only stable beryllium', '4-10': 'radioactive, traces in nature', '5-10': 'stable', '5-11': 'stable, the common one', '6-11': 'radioactive, used in PET scans', '6-12': 'stable, 99% of carbon', '6-13': 'stable, seen in NMR', '6-14': 'radioactive, used for dating', '7-13': 'radioactive, used in PET scans', '7-14': 'stable, the common one', '7-15': 'stable, rare', '8-15': 'radioactive, used in PET scans', '8-16': 'stable, the common one', '8-17': 'stable, rare', '8-18': 'stable, rare', '9-18': 'radioactive, used in PET scans', '9-19': 'the only stable fluorine', '10-20': 'stable, the common one', '10-21': 'stable, rare', '10-22': 'stable',
}

function Count({ name, value, min, max, onChange, color }: { name: string; value: number; min: number; max: number; onChange: (n: number) => void; color: number }) {
  return (
    <div className={cn('rounded-2xl p-3 text-center', tint(color).soft)}>
      <div className="text-xs font-semibold text-ink">{name}</div>
      <div className="mt-1 flex items-center justify-center gap-2">
        <button type="button" aria-label={`Remove one ${name.toLowerCase().slice(0, -1)}`} disabled={value <= min} onClick={() => onChange(value - 1)} className="size-10 rounded-full bg-surface text-lg font-bold text-ink disabled:opacity-40">−</button>
        <span className="w-7 text-xl font-bold text-ink tabular-nums">{value}</span>
        <button type="button" aria-label={`Add one ${name.toLowerCase().slice(0, -1)}`} disabled={value >= max} onClick={() => onChange(value + 1)} className="size-10 rounded-full bg-surface text-lg font-bold text-ink disabled:opacity-40">+</button>
      </div>
    </div>
  )
}

/** Build an atom and see what each particle changes. */
export function AtomBuilder() {
  const [p, setP] = useState(6)
  const [n, setN] = useState(6)
  const [e, setE] = useState(6)
  const q = p - e
  const known = NATURAL[`${p}-${p + n}`]
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 230" className={SVG} role="img" aria-label={`${nameOf(p)}-${p + n} with charge ${q}`}>
        {[62, 98].map((r) => <circle key={r} cx="170" cy="115" r={r} fill="none" className="stroke-tint-6" strokeDasharray="3 5" opacity="0.7" />)}
        <Nucleus p={p} n={n} x={170} y={115} r={8.5} />
        {Array.from({ length: e }, (_, i) => {
          const inner = i < 2
          const count = inner ? Math.min(e, 2) : e - 2
          const a = ((inner ? i : i - 2) / count) * Math.PI * 2 - Math.PI / 2
          const r = inner ? 62 : 98
          return <circle key={i} cx={170 + Math.cos(a) * r} cy={115 + Math.sin(a) * r} r="7" className="fill-tint-6 stroke-surface" strokeWidth="2" />
        })}
        <text x="352" y="72" textAnchor="end" className="fill-tint-2 text-[22px] font-bold">{p + n}</text>
        <text x="352" y="128" textAnchor="end" className="fill-tint-7 text-[22px] font-bold">{p}</text>
        <text x="358" y="118" className="fill-ink text-[64px] font-bold">{symbolOf(p)}</text>
        <text x={symbolOf(p).length > 1 ? 438 : 410} y="72" className="fill-tint-6 text-[22px] font-bold">{q === 0 ? '' : `${Math.abs(q) > 1 ? Math.abs(q) : ''}${q > 0 ? '+' : '−'}`}</text>
        <text x="410" y="164" textAnchor="middle" className={label}>{nameOf(p)}-{p + n}{q > 0 ? ' cation' : q < 0 ? ' anion' : ''}</text>
        <text x="410" y="184" textAnchor="middle" className={small}>{known ?? 'unstable, or not on this list'}</text>
      </svg>
      <div className="grid gap-2 min-[420px]:grid-cols-3">
        <Count name="Protons" value={p} min={1} max={10} onChange={setP} color={7} />
        <Count name="Neutrons" value={n} min={0} max={12} onChange={setN} color={1} />
        <Count name="Electrons" value={e} min={0} max={10} onChange={setE} color={6} />
      </div>
      <Key electrons />
    </div>
  )
}

/** The chlorine average as a balance point between its two isotopes. */
export function ChlorineSeesaw() {
  const x = (m: number) => 90 + ((m - 34.6) / 2.8) * 340
  return (
    <svg viewBox="0 0 520 190" className={SVG} role="img" aria-label="Chlorine-35 at 76 percent and chlorine-37 at 24 percent balance at 35.45">
      <line x1="70" x2="450" y1="120" y2="120" className="stroke-ink" strokeWidth="4" strokeLinecap="round" />
      <path d={`M${x(35.45)} 122 l-16 30 h32z`} className="fill-tint-5" />
      <circle cx={x(34.97)} cy={82} r="38" className="fill-tint-8" />
      <circle cx={x(36.97)} cy={98} r="22" className="fill-tint-2" />
      <text x={x(34.97)} y={80} textAnchor="middle" className="fill-surface text-[14px] font-bold">Cl-35</text>
      <text x={x(34.97)} y={96} textAnchor="middle" className="fill-surface text-[12px]">75.8%</text>
      <text x={x(36.97)} y={96} textAnchor="middle" className="fill-surface text-[12px] font-bold">Cl-37</text>
      <text x={x(36.97)} y={110} textAnchor="middle" className="fill-surface text-[11px]">24.2%</text>
      <text x={x(35.45)} y="172" textAnchor="middle" className={label}>balance point: 35.45</text>
    </svg>
  )
}

// ---------- Lesson 2: what holds the nucleus together ----------

export function ForceBattle({ step }: { step: number }) {
  const near = step >= 2
  const gap = near ? 25 : step === 1 ? 90 : 140
  return (
    <svg viewBox="0 0 520 220" className={SVG} role="img" aria-label="Two protons repel at a distance and bind when they touch">
      <circle cx="260" cy="110" r="52" className="fill-tint-5 learn-move" opacity={near ? 0.35 : 0.1} />
      {[-1, 1].map((s) => (
        <g key={s} className="learn-move" style={{ transform: `translateX(${s * gap}px)` }}>
          <circle cx="260" cy="110" r="25" className="fill-tint-7 stroke-surface" strokeWidth="2" />
          <text x="260" y="118" textAnchor="middle" className="fill-surface text-[24px] font-bold">+</text>
          {!near && <path d={`M${260 + s * 34} 110 h${s * 34} m${s * -9} -7 l${s * 9} 7 l${s * -9} 7`} fill="none" className="stroke-tint-7" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" />}
        </g>
      ))}
      {step === 3 && [[-1, -34], [1, 34]].map(([s, dy]) => (
        <circle key={s} cx="260" cy={110 + dy} r="25" className="fill-tint-1 stroke-surface learn-in" strokeWidth="2" />
      ))}
      <text x="260" y="34" textAnchor="middle" className={label}>{['Far apart: only repulsion', 'Closer: repulsion grows', 'Touching: the strong force wins', 'Neutrons add glue without charge'][step]}</text>
      <text x="260" y="204" textAnchor="middle" className={small}>{near ? 'strong force range: about 1 to 3 femtometers (10⁻¹⁵ m)' : 'electric force: follows Coulomb’s law, F ∝ 1/r²'}</text>
    </svg>
  )
}

export function MassScale({ step }: { step: number }) {
  const tilt = step === 0 ? 0 : 7
  return (
    <svg viewBox="0 0 520 250" className={SVG} role="img" aria-label="Four separate nucleons weigh more than one helium-4 nucleus">
      <path d="M260 60 L238 222 H282 Z" className="fill-tint-12" opacity="0.5" />
      <g className="learn-move" style={{ transform: `rotate(${-tilt}deg)`, transformOrigin: '260px 64px' }}>
        <line x1="110" x2="410" y1="64" y2="64" className="stroke-ink" strokeWidth="6" strokeLinecap="round" />
        <g>
          <path d="M66 128 H154 L144 142 H76Z" className="fill-tint-6" />
          <line x1="110" x2="110" y1="64" y2="128" className="stroke-ink" strokeWidth="2" />
          {[0, 1, 2, 3].map((i) => <circle key={i} cx={78 + i * 21.5} cy={117} r="10.5" className={i % 2 ? 'fill-tint-1' : 'fill-tint-7'} />)}
        </g>
        <g className="learn-move" opacity={step === 0 ? 0 : 1}>
          <path d="M366 128 H454 L444 142 H376Z" className="fill-tint-6" />
          <line x1="410" x2="410" y1="64" y2="128" className="stroke-ink" strokeWidth="2" />
          <Nucleus p={2} n={2} x={410} y={106} r={11} />
        </g>
      </g>
      <text x="110" y="206" textAnchor="middle" className={label}>4.03188 u</text>
      <text x="110" y="222" textAnchor="middle" className={small}>2 protons + 2 neutrons</text>
      {step >= 1 && <><text x="410" y="206" textAnchor="middle" className={cn(label, 'learn-in')}>4.00151 u</text><text x="410" y="222" textAnchor="middle" className={small}>helium-4 nucleus</text></>}
      {step >= 2 && <text x="260" y="26" textAnchor="middle" className="fill-tint-4 text-[15px] font-bold learn-in">missing: 0.03038 u</text>}
      {step >= 3 && <text x="260" y="45" textAnchor="middle" className="fill-tint-4 text-[13px] font-semibold learn-in">⚡ × 931.5 MeV/u ≈ 28.3 MeV</text>}
    </svg>
  )
}

export function BindingCurve() {
  const [i, setI] = useState(4)
  const b = BINDING[i]
  return (
    <div className="space-y-3">
      <Chart title="Binding energy per nucleon against mass number, peaking near iron-56" x={[0, 250]} y={[0, 10]} xLabel="Mass number (A)" yLabel="MeV per nucleon" series={[{ id: 'be', label: 'Binding energy per nucleon', points: BINDING.map((x) => [x.a, x.mev]), tint: 5 }]} markers={[{ x: b.a, y: b.mev, tint: 4, label: `${b.label}: ${b.mev}` }]} />
      <div className="flex flex-wrap justify-center gap-1.5" role="radiogroup" aria-label="Nuclide">
        {BINDING.map((x, k) => (
          <button key={x.label} type="button" role="radio" aria-checked={k === i} onClick={() => setI(k)} className={cn('min-h-10 rounded-full px-3 text-sm font-semibold', k === i ? 'bg-tint-5 text-white dark:text-bg' : 'bg-tint-5-soft text-tint-5')}>
            {x.label}
          </button>
        ))}
      </div>
      <p className="rounded-2xl bg-tint-6-soft p-3 text-sm text-ink">{b.a < 56 ? '⬅️ Left of the peak: joining small nuclei (fusion) climbs toward iron and releases energy.' : b.a > 90 ? '➡️ Right of the peak: splitting a heavy nucleus (fission) climbs back toward the peak and releases energy.' : '🏔️ Near the peak: these nuclei are the most tightly bound, so neither fusion nor fission pays off.'}</p>
    </div>
  )
}

// ---------- Lesson 3: decay ----------

export const DECAYS: { id: Decay; name: string; symbol: string; tint: number; out: string; inside: string; stop: string }[] = [
  { id: 'alpha', name: 'Alpha', symbol: 'α', tint: 7, out: 'a helium-4 nucleus', inside: 'The nucleus throws out 2 protons and 2 neutrons.', stop: 'Stopped by a sheet of paper or skin' },
  { id: 'beta-minus', name: 'Beta minus', symbol: 'β⁻', tint: 1, out: 'an electron and an antineutrino', inside: 'A neutron turns into a proton.', stop: 'Stopped by a few millimeters of aluminum' },
  { id: 'beta-plus', name: 'Beta plus', symbol: 'β⁺', tint: 3, out: 'a positron and a neutrino', inside: 'A proton turns into a neutron.', stop: 'The positron soon meets an electron and both become two gamma rays' },
  { id: 'electron-capture', name: 'Electron capture', symbol: 'EC', tint: 6, out: 'a neutrino (and often an X-ray)', inside: 'The nucleus swallows an inner electron, and a proton turns into a neutron.', stop: 'No charged particle leaves the nucleus' },
  { id: 'gamma', name: 'Gamma', symbol: 'γ', tint: 2, out: 'a high-energy photon', inside: 'An excited nucleus relaxes. Nothing inside changes identity.', stop: 'Reduced by thick lead or concrete' },
]

const START: Record<Decay, Nuclide> = { alpha: { z: 88, a: 226 }, 'beta-minus': { z: 6, a: 14 }, 'beta-plus': { z: 9, a: 18 }, 'electron-capture': { z: 53, a: 125 }, gamma: { z: 43, a: 99 } }
/** Tellurium is only needed as the daughter of iodine-125. */
const sym = (z: number) => (z === 52 ? 'Te' : symbolOf(z))

function NuclideTile({ n, star = false, x, className }: { n: Nuclide; star?: boolean; x: number; className?: string }) {
  return (
    <g className={className}>
      <rect x={x} y="52" width="130" height="106" rx="20" className="fill-surface stroke-line" strokeWidth="2" />
      <text x={x + 46} y="88" textAnchor="end" className="fill-tint-2 text-[17px] font-bold">{n.a}{star ? 'm' : ''}</text>
      <text x={x + 46} y="128" textAnchor="end" className="fill-tint-7 text-[17px] font-bold">{n.z}</text>
      <text x={x + 52} y="120" className="fill-ink text-[42px] font-bold">{sym(n.z)}</text>
    </g>
  )
}

/** Pick a decay and watch the numbers move. */
export function DecayMachine() {
  const [id, setId] = useState<Decay>('alpha')
  const d = DECAYS.find((x) => x.id === id)!
  const from = START[id]
  const to = decay(from, id)
  const { dz, da } = DECAY_CHANGE[id]
  const T = tint(d.tint)
  const sign = (n: number) => (n === 0 ? 'no change' : n > 0 ? `+${n}` : `−${-n}`)
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap justify-center gap-2" role="radiogroup" aria-label="Kind of decay">
        {DECAYS.map((x) => (
          <button key={x.id} type="button" role="radio" aria-checked={x.id === id} onClick={() => setId(x.id)} className={cn('min-h-11 rounded-full px-4 text-sm font-bold', x.id === id ? cn(tint(x.tint).bg, 'text-white dark:text-bg') : cn(tint(x.tint).soft, tint(x.tint).text))}>
            {x.symbol} {x.name}
          </button>
        ))}
      </div>
      <svg key={id} viewBox="0 0 520 210" className={SVG} role="img" aria-label={`${sym(from.z)}-${from.a} becomes ${sym(to.z)}-${to.a} by ${d.name} decay`}>
        <NuclideTile n={from} star={id === 'gamma'} x={40} />
        <path d="M190 105 H320 m-12 -9 l12 9 l-12 9" fill="none" className={T.stroke} strokeWidth="5" strokeLinecap="round" strokeLinejoin="round" />
        <g className="learn-drift"><circle cx="255" cy="58" r="22" className={T.fill} /><text x="255" y="65" textAnchor="middle" className="fill-surface text-[17px] font-bold">{d.symbol}</text></g>
        <NuclideTile n={to} x={340} className="learn-in" />
        <text x="260" y="188" textAnchor="middle" className={small}>{id === 'electron-capture' ? 'takes in an electron, sends out ' : 'sends out '}{d.out}</text>
      </svg>
      <div className="grid gap-2 sm:grid-cols-3">
        <p className="rounded-2xl bg-tint-2-soft p-3 text-sm text-ink"><strong>Mass number A:</strong> {sign(da)}</p>
        <p className="rounded-2xl bg-tint-7-soft p-3 text-sm text-ink"><strong>Atomic number Z:</strong> {sign(dz)}</p>
        <p className="rounded-2xl bg-tint-6-soft p-3 text-sm text-ink">{d.stop}</p>
      </div>
      <p className="text-center text-sm font-medium text-ink">{d.inside}</p>
    </div>
  )
}

export function StabilityBand({ step }: { step: number }) {
  const px = (z: number) => 60 + z * 4.6
  const py = (n: number) => 230 - n * 1.42
  return (
    <svg viewBox="0 0 520 260" className={SVG} role="img" aria-label="Neutrons against protons: stable nuclei start at one to one and bend toward more neutrons">
      <line x1="60" x2="490" y1="230" y2="230" className="stroke-muted" />
      <line x1="60" x2="60" y1="20" y2="230" className="stroke-muted" />
      <text x="490" y="248" textAnchor="end" className={small}>protons (Z) →</text>
      <text x="68" y="28" className={small}>↑ neutrons (N)</text>
      <line x1={px(0)} y1={py(0)} x2={px(90)} y2={py(90)} className="stroke-muted" strokeDasharray="4 5" />
      <text x={px(82)} y={py(74)} className={small}>N = Z</text>
      <path d={`M${px(0)} ${py(0)} C${px(20)} ${py(20)} ${px(45)} ${py(56)} ${px(83)} ${py(126)}`} fill="none" className="stroke-tint-5" strokeWidth="16" strokeLinecap="round" opacity="0.6" />
      <text x={px(28)} y={py(24)} className="fill-tint-5 text-[12px] font-bold">stable band</text>
      {step >= 1 && <g className="learn-in"><circle cx={px(30)} cy={py(68)} r="7" className="fill-tint-1" /><path d={`M${px(32)} ${py(65)} L${px(36)} ${py(57)}`} className="stroke-tint-1" strokeWidth="4" strokeLinecap="round" /><text x={px(8)} y={py(82)} className="fill-tint-1 text-[13px] font-bold">too many neutrons: β⁻</text></g>}
      {step >= 2 && <g className="learn-in"><circle cx={px(62)} cy={py(54)} r="7" className="fill-tint-3" /><path d={`M${px(60)} ${py(57)} L${px(56)} ${py(65)}`} className="stroke-tint-3" strokeWidth="4" strokeLinecap="round" /><text x={px(58)} y={py(40)} className="fill-tint-3 text-[13px] font-bold">too many protons: β⁺ or EC</text></g>}
      {step >= 3 && <g className="learn-in"><circle cx={px(90)} cy={py(140)} r="8" className="fill-tint-7" /><text x={px(90)} y={py(148)} textAnchor="end" className="fill-tint-7 text-[13px] font-bold">too heavy (Z above 83): α</text></g>}
    </svg>
  )
}

// ---------- Lesson 4: half-life ----------

const GRID = 64
/** A fixed order in which the 64 atoms decay, so halving is exact and the picture is repeatable. */
const FALL = Array.from({ length: GRID }, (_, i) => (i * 37 + 11) % GRID)

export function PopcornNuclei({ step }: { step: number }) {
  const left = GRID / 2 ** step
  return (
    <div>
      <svg viewBox="0 0 520 220" className={SVG} role="img" aria-label={`${left} of 64 nuclei left after ${step} half-lives`}>
        {FALL.map((order, i) => {
          const alive = order < left
          return <circle key={i} cx={42 + (i % 16) * 29} cy={42 + Math.floor(i / 16) * 32} r="11" className={cn('transition-all duration-700', alive ? 'fill-tint-4' : 'fill-tint-12')} opacity={alive ? 1 : 0.25} />
        })}
        <text x="260" y="196" textAnchor="middle" className={label}>{step} half-{step === 1 ? 'life' : 'lives'}: {left} of 64 left ({fmt((left / GRID) * 100)}%)</text>
      </svg>
      <p className="mt-1 text-center text-xs text-muted">A tidy picture of the average. Real decay is random, so a small sample would wobble around these numbers.</p>
    </div>
  )
}

const ISOTOPES = [
  { name: 'Fluorine-18', half: 110, unit: 'minutes', use: 'PET scans' },
  { name: 'Technetium-99m', half: 6, unit: 'hours', use: 'medical imaging' },
  { name: 'Iodine-131', half: 8, unit: 'days', use: 'thyroid treatment' },
  { name: 'Carbon-14', half: 5730, unit: 'years', use: 'dating once-living things' },
]

/** The same decay on a linear and on a logarithmic axis. */
export function DecayPlot() {
  const [k, setK] = useState(2)
  const [log, setLog] = useState(false)
  const [lives, setLives] = useState(1)
  const iso = ISOTOPES[k]
  const f = remaining(lives * iso.half, iso.half) * 100
  const y = (v: number) => (log ? Math.log10(v) : v)
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap gap-1.5">
        {ISOTOPES.map((x, i) => <button key={x.name} type="button" aria-pressed={i === k} onClick={() => setK(i)} className={cn('min-h-10 rounded-full px-3 text-sm font-semibold', i === k ? 'bg-tint-4 text-white dark:text-bg' : 'bg-tint-4-soft text-tint-4')}>{x.name}</button>)}
        <Button variant="secondary" onClick={() => setLog(!log)} aria-pressed={log} className="ml-auto rounded-full">{log ? '📈 Show the curve' : '📏 Switch to a log axis'}</Button>
      </div>
      <Chart title={`${iso.name} left over time on a ${log ? 'log' : 'linear'} axis`} x={[0, iso.half * 5]} y={log ? [0, 2.1] : [0, 100]} xLabel={`Time (${iso.unit})`} yLabel={log ? 'log₁₀ of percent left' : 'Percent left'} series={[{ id: 'n', label: 'Percent left', points: sample((t) => y(remaining(t, iso.half) * 100), 0, iso.half * 5), tint: 4 }]} markers={[{ x: lives * iso.half, y: y(f), tint: 2, label: `${fmt(f)}% left` }]} onDrag={(x) => setLives(Math.round((x / iso.half) * 10) / 10)} />
      <Slider label="Half-lives passed" value={lives} min={0} max={5} step={0.1} onChange={setLives} color={4} hint={`${fmt(lives * iso.half)} ${iso.unit}. ${iso.name} has a half-life of ${iso.half} ${iso.unit} (${iso.use}).`} />
      <p className="rounded-2xl bg-tint-6-soft p-3 text-sm text-ink">{log ? '📏 On a log axis the curve becomes a straight line. Equal steps in time always remove an equal fraction, and the slope gives the decay constant.' : '📉 On a normal axis it is a curve that gets flatter but never quite touches zero.'}</p>
    </div>
  )
}

// ---------- Lesson 5: mass spectrometry ----------

export function SpectrometerSteps({ step }: { step: number }) {
  const stage = (n: number) => cn('learn-move', step >= n ? '' : 'opacity-20')
  return (
    <svg viewBox="0 0 520 260" className={SVG} role="img" aria-label="A mass spectrometer: ionize, accelerate, bend in a magnetic field, detect">
      <g className={stage(0)}>
        <rect x="18" y="170" width="92" height="62" rx="14" className="fill-tint-6-soft stroke-tint-6" strokeWidth="2" />
        <text x="64" y="250" textAnchor="middle" className={label}>1 Ionize</text>
        {[0, 1, 2].map((i) => <g key={i}><circle cx={40 + i * 24} cy="201" r={[8, 10, 12][i]} className={['fill-tint-5', 'fill-tint-1', 'fill-tint-3'][i]} /><text x={40 + i * 24} y="206" textAnchor="middle" className="fill-surface text-[13px] font-bold">+</text></g>)}
      </g>
      <g className={stage(1)}>
        <rect x="132" y="168" width="8" height="24" className="fill-tint-7" /><rect x="132" y="210" width="8" height="24" className="fill-tint-7" />
        <rect x="178" y="168" width="8" height="24" className="fill-tint-1" /><rect x="178" y="210" width="8" height="24" className="fill-tint-1" />
        <path d="M120 201 H205 m-10 -7 l10 7 l-10 7" fill="none" className="stroke-ink" strokeWidth="3" strokeLinecap="round" />
        <text x="160" y="250" textAnchor="middle" className={label}>2 Accelerate</text>
      </g>
      <g className={stage(2)}>
        <rect x="212" y="30" width="180" height="196" rx="18" className="fill-tint-2-soft stroke-tint-2" strokeWidth="2" />
        {[0, 1, 2, 3].flatMap((r) => [0, 1, 2, 3].map((c) => <circle key={`${r}${c}`} cx={236 + c * 44} cy={54 + r * 48} r="2.5" className="fill-tint-2" opacity="0.6" />))}
        <text x="302" y="250" textAnchor="middle" className={label}>3 Bend</text>
        <path d="M212 201 H226 A70 70 0 0 0 296 131 V30" fill="none" className="stroke-tint-5" strokeWidth="3.5" />
        <path d="M212 201 H226 A104 104 0 0 0 330 97 V30" fill="none" className="stroke-tint-1" strokeWidth="3.5" />
        <path d="M212 201 H226 A138 138 0 0 0 364 63 V30" fill="none" className="stroke-tint-3" strokeWidth="3.5" />
        <text x="262" y="122" className="fill-tint-5 text-[12px] font-bold">light</text>
        <text x="352" y="150" className="fill-tint-3 text-[12px] font-bold">heavy</text>
      </g>
      <g className={stage(3)}>
        <rect x="272" y="10" width="120" height="14" rx="4" className="fill-tint-4" />
        <text x="402" y="22" className={label}>4 Detect</text>
        <line x1="412" x2="506" y1="150" y2="150" className="stroke-ink" strokeWidth="2" />
        <rect x="428" y="84" width="9" height="66" className="fill-tint-5" /><rect x="455" y="112" width="9" height="38" className="fill-tint-1" /><rect x="482" y="62" width="9" height="88" className="fill-tint-3" />
        <text x="459" y="168" textAnchor="middle" className={small}>m/z →</text>
      </g>
    </svg>
  )
}

/** Mass and charge set how tightly an ion turns. */
export function BendExplorer() {
  const [m, setM] = useState(35)
  const [z, setZ] = useState(1)
  const mz = m / z
  const r = 14.5 * relativeRadius(mz)
  const ref = 14.5 * relativeRadius(35)
  const arc = (rad: number) => `M60 210 A${rad} ${rad} 0 0 1 ${60 + rad * 2} 210`
  return (
    <div className="space-y-3">
      <svg viewBox="0 0 520 240" className={SVG} role="img" aria-label={`An ion of mass ${m} and charge ${z} plus lands at m over z ${fmt(mz)}`}>
        <rect x="30" y="20" width="470" height="190" rx="18" className="fill-tint-2-soft" />
        <line x1="30" x2="500" y1="210" y2="210" className="stroke-ink" strokeWidth="3" />
        <path d={arc(ref)} fill="none" className="stroke-tint-12" strokeWidth="2.5" strokeDasharray="5 6" />
        <text x={60 + ref * 2} y="230" textAnchor="middle" className={small}>Cl-35⁺</text>
        <path d={arc(r)} fill="none" className="stroke-tint-3" strokeWidth="5" />
        <circle cx={60 + r} cy={210 - r} r="13" className="fill-tint-3" />
        <text x={60 + r} y={214 - r} textAnchor="middle" className="fill-surface text-[11px] font-bold">{z > 1 ? z : ''}+</text>
        <text x="484" y="46" textAnchor="end" className={label}>m/z = {fmt(mz)}</text>
      </svg>
      <div className="grid gap-4 sm:grid-cols-2">
        <Slider label="Mass (u)" value={m} min={10} max={100} step={1} onChange={setM} color={3} />
        <Slider label="Charge" value={z} min={1} max={3} step={1} onChange={setZ} color={6} unit="+" />
      </div>
      <p className="text-sm text-muted">Every ion here was pushed through the same voltage and enters the same magnetic field, so the radius grows with the square root of m/z.</p>
    </div>
  )
}

const SPECTRA = [
  { id: 'cl', name: 'Chloromethane', peaks: [[50, 100], [52, 32]] as [number, number][], text: 'M and M+2 in about a 3 : 1 ratio is the signature of one chlorine (Cl-35 and Cl-37).' },
  { id: 'br', name: 'Bromomethane', peaks: [[94, 100], [96, 97]] as [number, number][], text: 'M and M+2 of nearly equal height is the signature of one bromine (Br-79 and Br-81).' },
]

/** Molecular-ion region only, from natural isotope abundances. */
export function IsotopePeaks() {
  const [i, setI] = useState(0)
  const s = SPECTRA[i]
  const lo = s.peaks[0][0] - 3
  return (
    <div className="space-y-3">
      <div className="flex justify-center gap-2">{SPECTRA.map((x, k) => <button key={x.id} type="button" aria-pressed={k === i} onClick={() => setI(k)} className={cn('min-h-10 rounded-full px-4 text-sm font-semibold', k === i ? 'bg-tint-10 text-white dark:text-bg' : 'bg-tint-10-soft text-tint-10')}>{x.name}</button>)}</div>
      <svg viewBox="0 0 520 220" className={SVG} role="img" aria-label={`${s.name}: ${s.text}`}>
        <line x1="60" x2="480" y1="180" y2="180" className="stroke-ink" strokeWidth="2" />
        {Array.from({ length: 9 }, (_, k) => <text key={k} x={90 + k * 45} y="198" textAnchor="middle" className={small}>{lo + k}</text>)}
        {s.peaks.map(([mz, h], k) => (
          <g key={mz} className="learn-in">
            <rect x={90 + (mz - lo) * 45 - 7} y={180 - h * 1.3} width="14" height={h * 1.3} rx="3" className={k ? 'fill-tint-3' : 'fill-tint-10'} />
            <text x={90 + (mz - lo) * 45} y={170 - h * 1.3} textAnchor="middle" className={label}>{k ? 'M+2' : 'M'}</text>
          </g>
        ))}
        <text x="270" y="214" textAnchor="middle" className={small}>m/z (only the molecular-ion region is drawn)</text>
      </svg>
      <p className="rounded-2xl bg-tint-10-soft p-3 text-sm text-ink">{s.text}</p>
    </div>
  )
}

// ---------- Passage figure ----------

export function TracerFigure() {
  return (
    <div>
      <p className="mb-1 text-xs font-semibold text-muted">Figure 1. log₁₀ of activity over time for two sealed vials. Practice data made for this passage.</p>
      <Chart title="Two straight lines falling from 400 MBq; Tracer 2 is much steeper than Tracer 1" x={[0, 120]} y={[0, 3]} xLabel="Time (minutes)" yLabel="log₁₀ activity (MBq)" series={[{ id: 'f', label: 'Tracer 1 (fluorine-18)', points: sample((t) => Math.log10(400 * remaining(t, 110)), 0, 120), tint: 1 }, { id: 'c', label: 'Tracer 2 (carbon-11)', points: sample((t) => Math.log10(400 * remaining(t, 20)), 0, 120), tint: 4 }]} />
    </div>
  )
}
