import { useState } from 'react'
import { cn } from '@/lib/cn'
import { Chips, Readout } from '../Controls'
import { tint } from '../tints'
import { pick, shuffled, type ChallengeItem, type LabModule, type PredictItem, type Rng } from '../types'
import { configuration, GROUPS, maxStereoisomers, PRESETS, rank, rotate180, rotate90, shapeOf, SLOTS, swap, VSEPR, type Fischer, type Group, type Slot } from './models'

// ---------- Molecular geometry (VSEPR) ----------

type Depth = 'plane' | 'wedge' | 'dash'
/** 2D drawing positions for each steric number, and which ones lone pairs fill first. */
const LAYOUT: Record<number, { pos: { deg: number; depth: Depth }[]; loneFirst: number[] }> = {
  2: { pos: [{ deg: 0, depth: 'plane' }, { deg: 180, depth: 'plane' }], loneFirst: [] },
  3: { pos: [{ deg: 90, depth: 'plane' }, { deg: 210, depth: 'plane' }, { deg: 330, depth: 'plane' }], loneFirst: [0] },
  4: { pos: [{ deg: 90, depth: 'plane' }, { deg: 280, depth: 'dash' }, { deg: 200, depth: 'plane' }, { deg: 335, depth: 'wedge' }], loneFirst: [0, 1] },
  5: { pos: [{ deg: 0, depth: 'plane' }, { deg: 150, depth: 'dash' }, { deg: 215, depth: 'wedge' }, { deg: 90, depth: 'plane' }, { deg: 270, depth: 'plane' }], loneFirst: [0, 1, 2] },
  6: { pos: [{ deg: 90, depth: 'plane' }, { deg: 270, depth: 'plane' }, { deg: 0, depth: 'plane' }, { deg: 180, depth: 'plane' }, { deg: 225, depth: 'wedge' }, { deg: 45, depth: 'dash' }], loneFirst: [0, 1] },
}

function Molecule({ bonded, lone }: { bonded: number; lone: number }) {
  const n = bonded + lone
  const lay = LAYOUT[n]
  if (!lay) return null
  const lonePos = new Set(lay.loneFirst.slice(0, lone))
  const cx = 150
  const cy = 110
  const R = 78
  return (
    <svg viewBox="0 0 300 220" className="mx-auto w-full max-w-sm" role="img" aria-label={`${bonded} bonded atoms and ${lone} lone pairs`}>
      {lay.pos.map((p, i) => {
        const a = (p.deg * Math.PI) / 180
        const x = cx + R * Math.cos(a)
        const y = cy - R * Math.sin(a)
        if (lonePos.has(i)) {
          const lx = cx + R * 0.55 * Math.cos(a)
          const ly = cy - R * 0.55 * Math.sin(a)
          return (
            <g key={i}>
              <ellipse cx={lx} cy={ly} rx={26} ry={14} transform={`rotate(${-p.deg} ${lx} ${ly})`} className="fill-tint-6-soft stroke-tint-6" strokeDasharray="3 3" />
              <circle cx={lx - 5 * Math.sin(a)} cy={ly - 5 * Math.cos(a)} r={3} className="fill-tint-6" />
              <circle cx={lx + 5 * Math.sin(a)} cy={ly + 5 * Math.cos(a)} r={3} className="fill-tint-6" />
            </g>
          )
        }
        return (
          <g key={i}>
            {p.depth === 'wedge' ? (
              <polygon points={`${cx},${cy} ${x - 7 * Math.sin(a)},${y - 7 * Math.cos(a)} ${x + 7 * Math.sin(a)},${y + 7 * Math.cos(a)}`} className="fill-ink" />
            ) : (
              <line x1={cx} y1={cy} x2={x} y2={y} className="stroke-ink" strokeWidth={p.depth === 'dash' ? 3 : 4} strokeDasharray={p.depth === 'dash' ? '4 4' : undefined} />
            )}
            <circle cx={x} cy={y} r={15} className="fill-tint-1 stroke-surface" strokeWidth={2} />
            <text x={x} y={y + 4} textAnchor="middle" className="fill-white text-[11px] font-bold dark:fill-bg">X</text>
          </g>
        )
      })}
      <circle cx={cx} cy={cy} r={20} className="fill-tint-4 stroke-surface" strokeWidth={2} />
      <text x={cx} y={cy + 5} textAnchor="middle" className="fill-white text-[13px] font-bold dark:fill-bg">A</text>
    </svg>
  )
}

function GeometryExplore() {
  const [bonded, setBonded] = useState(3)
  const [lone, setLone] = useState(1)
  const s = shapeOf(bonded, lone)
  const nums = (lo: number, hi: number) => Array.from({ length: hi - lo + 1 }, (_, i) => String(lo + i))
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_17rem]">
      <div className="space-y-3">
        {s ? <Molecule bonded={bonded} lone={lone} /> : <p className="rounded-xl bg-surface-2 p-6 text-center text-sm text-muted">No common shape for {bonded} bonded atoms and {lone} lone pairs (steric number {bonded + lone}). Try another combination.</p>}
        {s && (
          <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
            <Readout label="Electron geometry" value={s.electron} color={4} />
            <Readout label="Molecular shape" value={s.molecular} color={1} />
            <Readout label="Bond angle" value={s.angle} color={7} />
            <Readout label="Hybridisation" value={s.hybrid} color={5} />
            <Readout label="Polar (same outer atoms)?" value={s.polar ? 'Polar' : 'Nonpolar'} color={s.polar ? 6 : 2} />
            <Readout label="Examples" value={s.example} color={3} />
          </div>
        )}
      </div>
      <div className="space-y-4">
        <div>
          <div className="mb-1 text-sm font-medium text-ink">Bonded atoms (X)</div>
          <Chips label="Bonded atoms" value={String(bonded)} onChange={(v) => setBonded(Number(v))} options={nums(2, 6).map((id) => ({ id, label: id, color: 1 }))} />
        </div>
        <div>
          <div className="mb-1 text-sm font-medium text-ink">Lone pairs on A</div>
          <Chips label="Lone pairs" value={String(lone)} onChange={(v) => setLone(Number(v))} options={nums(0, 3).map((id) => ({ id, label: id, color: 6 }))} />
        </div>
        <p className="rounded-lg bg-surface-2 p-2 text-xs text-muted">Lone pairs take more room than bonds, so they squeeze bond angles. In 5-domain shapes they sit in the roomier equatorial positions. Wedge = toward you, dashes = away.</p>
      </div>
    </div>
  )
}

const SHAPE_KEYS = Object.keys(VSEPR)

function geometryPredict(rng: Rng): PredictItem {
  const kind = pick(rng, ['angle', 'polar', 'lone', 'hybrid'] as const)
  if (kind === 'angle') {
    const o = shuffled(rng, ['CH₄ > NH₃ > H₂O', 'H₂O > NH₃ > CH₄', 'All 109.5°'], 0)
    return { setup: 'CH₄, NH₃ and H₂O all have four electron domains.', question: 'How do their bond angles compare?', ...o, why: 'Each lone pair pushes the bonds closer: 109.5° (no lone pairs), ≈107° (one), ≈104.5° (two).', reveal: () => <div className="grid grid-cols-3"><Molecule bonded={4} lone={0} /><Molecule bonded={3} lone={1} /><Molecule bonded={2} lone={2} /></div> }
  }
  if (kind === 'polar') {
    const pair = pick(rng, [['CO₂', '2-0', 'SO₂', '2-1'], ['BF₃', '3-0', 'NH₃', '3-1'], ['XeF₄', '4-2', 'SF₄', '4-1']] as const)
    const o = shuffled(rng, [`${pair[2]} only`, `${pair[0]} only`, 'Both', 'Neither'], 0)
    return { setup: `Compare ${pair[0]} (${VSEPR[pair[1]].molecular.toLowerCase()}) and ${pair[2]} (${VSEPR[pair[3]].molecular.toLowerCase()}).`, question: 'Which is polar?', ...o, why: `${pair[0]} is symmetric, so its bond dipoles cancel. The lone pair(s) on ${pair[2]} make it asymmetric, so the dipoles add up.` }
  }
  if (kind === 'lone') {
    const o = shuffled(rng, ['Linear', 'Bent', 'Trigonal planar'], 0)
    return { setup: 'XeF₂ has 2 bonded F atoms and 3 lone pairs on Xe (5 domains).', question: 'What is its shape?', ...o, why: 'The three lone pairs take the three equatorial spots, leaving the two F atoms axial, 180° apart.', reveal: () => <Molecule bonded={2} lone={3} /> }
  }
  const o = shuffled(rng, ['sp²', 'sp³', 'sp'], 0)
  return { setup: 'The carbon in formaldehyde (H₂C=O) has three electron domains (a double bond counts once).', question: 'What is its hybridisation?', ...o, why: 'Three domains → trigonal planar → sp²; the leftover p orbital forms the π bond.' }
}

function geometryChallenge(rng: Rng): ChallengeItem {
  const key = pick(rng, SHAPE_KEYS)
  const [b, l] = key.split('-').map(Number)
  const s = VSEPR[key]
  const shapes = [...new Set(Object.values(VSEPR).map((v) => v.molecular))]
  const wrong = shapes.filter((x) => x !== s.molecular)
  const opts = [s.molecular, ...[pick(rng, wrong.slice(0, 4)), pick(rng, wrong.slice(4))].filter((x, i, a) => a.indexOf(x) === i)]
  const o = shuffled(rng, opts, 0)
  return { kind: 'choice', prompt: `A central atom has ${b} bonded atoms and ${l} lone pair${l === 1 ? '' : 's'}. What is the molecular shape?`, ...o, steps: [`Steric number = ${b} + ${l} = ${b + l} → electron geometry ${s.electron.toLowerCase()}.`, `Lone pairs are invisible in the shape: ${s.molecular} (e.g. ${s.example}).`, `Angle ${s.angle}, hybridisation ${s.hybrid}.`], visual: () => <Molecule bonded={b} lone={l} /> }
}

export const geometry: LabModule = {
  id: 'molecular-geometry',
  subject: 'orgo',
  title: 'Molecular geometry',
  emoji: '🔺',
  tint: 4,
  blurb: 'Add bonded atoms and lone pairs and watch VSEPR shapes, angles, hybridisation and polarity change.',
  codes: ['5B.1'],
  equations: [
    { label: 'Steric number', tex: '\\text{SN} = \\text{bonded atoms} + \\text{lone pairs}' },
    { label: 'Hybridisation', tex: '\\text{SN } 2,3,4,5,6 \\to sp,\\ sp^2,\\ sp^3,\\ sp^3d,\\ sp^3d^2' },
  ],
  assumptions: ['VSEPR model: electron domains spread out as far as possible; multiple bonds count as one domain.', 'Polarity assumes all outer atoms are identical.', 'Angles with lone pairs are typical measured values, not exact.'],
  sources: ['Zumdahl, Chemistry, ch. 13; Klein, Organic Chemistry, ch. 1.'],
  Explore: GeometryExplore,
  predict: geometryPredict,
  challenge: geometryChallenge,
}

// ---------- Stereochemistry (R/S) ----------

const PRIORITY_TINT = [7, 4, 1, 12]

function priorities(f: Fischer): Record<Slot, number> {
  const order = [...SLOTS].sort((a, b) => rank(f[a]) - rank(f[b]))
  return Object.fromEntries(order.map((s, i) => [s, i + 1])) as Record<Slot, number>
}

function FischerView({ f, picked, onTap }: { f: Fischer; picked?: Slot | null; onTap?: (s: Slot) => void }) {
  const config = configuration(f)
  const pr = priorities(f)
  const cell = (s: Slot) => {
    const p = config ? pr[s] : null
    const body = (
      <>
        <span className="font-semibold">{f[s]}</span>
        {p && <span className={cn('ml-1 inline-flex size-5 items-center justify-center rounded-full text-[11px] font-bold text-white dark:text-bg', tint(PRIORITY_TINT[p - 1]).bg)}>{p}</span>}
      </>
    )
    const cls = cn('flex min-h-11 min-w-16 items-center justify-center rounded-lg border px-2 text-sm', picked === s ? 'border-primary bg-primary/10 ring-2 ring-primary' : 'border-line bg-surface')
    return onTap ? (
      <button type="button" onClick={() => onTap(s)} className={cls} aria-label={`${s}: ${f[s]}`} aria-pressed={picked === s}>
        {body}
      </button>
    ) : (
      <div className={cls}>{body}</div>
    )
  }
  return (
    <div className="mx-auto grid w-fit grid-cols-[auto_auto_auto] items-center gap-1">
      <span />
      <div className="flex flex-col items-center">
        {cell('top')}
        <span className="h-6 w-0.5 bg-ink" />
      </div>
      <span />
      <div className="flex items-center">
        {cell('left')}
        <span className="h-0.5 w-6 bg-ink" />
      </div>
      <span className="text-center text-lg font-bold text-ink">C</span>
      <div className="flex items-center">
        <span className="h-0.5 w-6 bg-ink" />
        {cell('right')}
      </div>
      <span />
      <div className="flex flex-col items-center">
        <span className="h-6 w-0.5 bg-ink" />
        {cell('bottom')}
      </div>
      <span />
    </div>
  )
}

const flip = (c: 'R' | 'S') => (c === 'R' ? 'S' : 'R')

/** Explains the Fischer shortcut for a configuration. */
function shortcut(f: Fischer): string {
  const c = configuration(f)
  if (!c) return 'Two groups are identical, so this carbon is not a stereocentre.'
  const pr = priorities(f)
  const low = SLOTS.find((s) => pr[s] === 4)!
  const vertical = low === 'top' || low === 'bottom'
  const seen = vertical ? c : flip(c)
  return `1 → 2 → 3 runs ${seen === 'R' ? 'clockwise' : 'counterclockwise'} on the page. The lowest priority (${f[low]}) is on a ${vertical ? 'vertical bond (pointing away), so that is the answer' : 'horizontal bond (pointing at you), so reverse it'}: ${c}.`
}

function StereoExplore() {
  const [f, setF] = useState<Fischer>(PRESETS[0].f)
  const [preset, setPreset] = useState(PRESETS[0].id)
  const [picked, setPicked] = useState<Slot | null>(null)
  const [last, setLast] = useState<string | null>(null)
  const config = configuration(f)
  const act = (next: Fischer, what: string) => {
    const before = configuration(f)
    const after = configuration(next)
    setF(next)
    setPicked(null)
    setLast(before && after ? `${what}: ${before} → ${after}${before === after ? ' (same molecule)' : ' (the enantiomer)'}` : what)
  }
  const tap = (s: Slot) => {
    if (picked && picked !== s) act(swap(f, picked, s), `Swapped ${f[picked]} and ${f[s]}`)
    else setPicked(picked === s ? null : s)
  }
  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_17rem]">
      <div className="space-y-3">
        <FischerView f={f} picked={picked} onTap={tap} />
        <div className="grid grid-cols-2 gap-2">
          <Readout label="Configuration" value={config ?? 'Not a stereocentre'} color={config === 'R' ? 7 : config === 'S' ? 1 : 12} />
          <Readout label="Last move" value={last ?? 'Tap two groups to swap them'} color={4} />
        </div>
        <p className="rounded-lg bg-surface-2 p-3 text-sm text-ink">{shortcut(f)}</p>
        {picked && (
          <div>
            <div className="mb-1 text-sm font-medium text-ink">Replace {f[picked]} with…</div>
            <div className="flex flex-wrap gap-1.5">
              {GROUPS.map((g: Group) => (
                <button key={g} type="button" onClick={() => act({ ...f, [picked]: g }, `Put ${g} in place of ${f[picked]}`)} className="min-h-9 rounded-full border border-line bg-surface px-3 text-sm hover:bg-surface-2">
                  {g}
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
      <div className="space-y-4">
        <Chips label="Molecule" value={preset} onChange={(id) => { setPreset(id); setF(PRESETS.find((p) => p.id === id)!.f); setPicked(null); setLast(null) }} options={PRESETS.map((p) => ({ id: p.id, label: p.label, color: 5 }))} />
        <div className="flex flex-wrap gap-2">
          <button type="button" onClick={() => act(rotate180(f), 'Rotated 180° in the page')} className="min-h-10 rounded-lg border border-line bg-surface px-3 text-sm font-medium hover:bg-surface-2">↻ Rotate 180°</button>
          <button type="button" onClick={() => act(rotate90(f), 'Rotated 90° in the page')} className="min-h-10 rounded-lg border border-line bg-surface px-3 text-sm font-medium hover:bg-surface-2">↻ Rotate 90°</button>
        </div>
        <p className="rounded-lg bg-surface-2 p-2 text-xs text-muted">Fischer projection: horizontal bonds come toward you, vertical bonds go away. Tap one group, then another to swap them, or tap one and pick a new group. Priority badges follow the CIP rules (higher atomic number first).</p>
      </div>
    </div>
  )
}

function randomFischer(rng: Rng): Fischer {
  const pool = [...GROUPS]
  const pickOut = () => pool.splice(Math.floor(rng() * pool.length) % pool.length, 1)[0]
  const groups = ['H' as Group, ...[pickOut(), pickOut(), pickOut()].filter((g) => g !== 'H')]
  while (groups.length < 4) groups.push(pickOut())
  const slots = shuffled(rng, [...SLOTS], 0).options as Slot[]
  return Object.fromEntries(slots.map((s, i) => [s, groups[i]])) as Fischer
}

function stereoPredict(rng: Rng): PredictItem {
  const kind = pick(rng, ['swap', 'rot180', 'rot90', 'sign'] as const)
  const base = pick(rng, PRESETS)
  const c = configuration(base.f)!
  if (kind === 'swap') {
    const o = shuffled(rng, [`It becomes ${flip(c)}`, `It stays ${c}`, 'It is no longer chiral'], 0)
    return { setup: `${base.label} is ${c}. Swap any two groups in its Fischer projection.`, question: 'What happens to the configuration?', ...o, why: 'One swap of two groups always gives the enantiomer; two swaps give back the original.', reveal: () => <FischerView f={swap(base.f, 'left', 'right')} /> }
  }
  if (kind === 'rot180') {
    const o = shuffled(rng, [`Still ${c}`, `Now ${flip(c)}`, 'Not a stereocentre'], 0)
    return { setup: `${base.label} (${c}) is turned 180° in the plane of the page.`, question: 'Which configuration does the drawing show now?', ...o, why: 'A 180° turn keeps horizontal groups horizontal (toward you), so it is the same molecule.', reveal: () => <FischerView f={rotate180(base.f)} /> }
  }
  if (kind === 'rot90') {
    const o = shuffled(rng, [`Now ${flip(c)}`, `Still ${c}`, 'Cannot tell'], 0)
    return { setup: `${base.label} (${c}) is turned 90° in the plane of the page.`, question: 'Which configuration does the drawing show now?', ...o, why: 'A 90° turn moves "toward you" groups to "away" positions, which draws the enantiomer.', reveal: () => <FischerView f={rotate90(base.f)} /> }
  }
  const o = shuffled(rng, ['Nothing: R/S and the sign of rotation are unrelated', 'R rotates light clockwise (+)', 'S rotates light clockwise (+)'], 0)
  return { setup: `You know a compound is (${c}).`, question: 'What does that tell you about the direction it rotates plane-polarised light?', ...o, why: 'R/S is a naming rule about 3D arrangement; (+)/(−) is measured in a polarimeter. Enantiomers rotate light by equal and opposite amounts.' }
}

function stereoChallenge(rng: Rng): ChallengeItem {
  if (rng() < 0.3) {
    const n = pick(rng, [2, 3, 4])
    return { kind: 'number', prompt: `A molecule has ${n} stereocentres and no internal mirror plane. How many stereoisomers can it have?`, answer: maxStereoisomers(n), unit: '', tolerance: 0.001, steps: ['Each stereocentre can be R or S independently.', `2ⁿ = 2^${n} = ${maxStereoisomers(n)}`, 'A meso compound (internal mirror plane) would lower this number.'] }
  }
  let f = randomFischer(rng)
  while (!configuration(f)) f = randomFischer(rng)
  const c = configuration(f)!
  const o = shuffled(rng, ['R', 'S'], c === 'R' ? 0 : 1)
  const pr = priorities(f)
  const order = [...SLOTS].sort((a, b) => pr[a] - pr[b]).map((s) => f[s])
  return { kind: 'choice', prompt: 'Assign the configuration of this stereocentre (Fischer projection).', ...o, visual: () => <FischerView f={f} />, steps: [`Priorities: ${order.join(' > ')}.`, shortcut(f)] }
}

export const stereochemistry: LabModule = {
  id: 'stereochemistry',
  subject: 'orgo',
  title: 'Stereochemistry',
  emoji: '🪞',
  tint: 5,
  blurb: 'Swap, rotate and replace groups on a Fischer projection and watch R and S flip (or not).',
  codes: ['5B.1', '5D.2', '5D.6'],
  equations: [
    { label: 'Most stereoisomers', tex: '2^n \\text{ for } n \\text{ stereocentres}' },
    { label: 'CIP rule', tex: '\\text{priority} \\uparrow \\text{ with atomic number at the first point of difference}' },
  ],
  assumptions: ['Priorities use the Cahn–Ingold–Prelog rules; only groups that differ at the first or second atom are offered, so no deep tie-breaks are needed.', 'Fischer projection: horizontal bonds toward the viewer, vertical bonds away.'],
  sources: ['IUPAC 2013 Recommendations P-92 (CIP rules); Klein, Organic Chemistry, ch. 5.'],
  Explore: StereoExplore,
  predict: stereoPredict,
  challenge: stereoChallenge,
}
