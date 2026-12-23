import { useState } from 'react'
import { Chips, Slider } from '@/features/lab/Controls'
import { cn } from '@/lib/cn'
import { Scheme, type Frame } from '../Scheme'
import { CHAIN, EXAMPLE, oxidize, pathway, rateFactor, type Attacker, type Grade, type Oxidant, type Path, type Substrate } from './models'

const note = 'rounded-2xl bg-tint-6-soft p-3 text-sm text-ink'

// ---------- Lesson 1 ----------

const GRADES: Frame[] = [
  { say: 'primary: one carbon neighbor, two H', atoms: [[260, 104, 'C', 5], [260, 40, 'OH', 7], [186, 140, 'R'], [334, 140, 'H'], [260, 168, 'H']], bonds: [[0, 1, 1, 7], [0, 2], [0, 3], [0, 4]] },
  { say: 'secondary: two carbon neighbors, one H', atoms: [[260, 104, 'C', 5], [260, 40, 'OH', 7], [186, 140, 'R'], [334, 140, 'R'], [260, 168, 'H']], bonds: [[0, 1, 1, 7], [0, 2], [0, 3], [0, 4]] },
  { say: 'tertiary: three carbon neighbors, no H', atoms: [[260, 104, 'C', 5], [260, 40, 'OH', 7], [186, 140, 'R'], [334, 140, 'R'], [260, 168, 'R']], bonds: [[0, 1, 1, 7], [0, 2], [0, 3], [0, 4]] },
]
export const GradeSteps = ({ step }: { step: number }) => <Scheme id="a1" frame={GRADES[step]} />

export function ChainLab() {
  const [n, setN] = useState(2)
  const c = CHAIN[n - 1]
  const w = (t: number) => `${((t + 170) / 340) * 100}%`
  const deg = (t: number) => `${t < 0 ? '−' : ''}${Math.abs(t)} °C`
  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center justify-center gap-1 rounded-3xl bg-surface-2 p-4" role="img" aria-label={c.alcohol}>{Array.from({ length: n }, (_, i) => <span key={i} className="grid h-10 w-9 place-items-center rounded-xl bg-tint-6 text-sm font-bold text-white dark:text-bg">C</span>)}<span className="grid h-10 w-12 place-items-center rounded-xl bg-tint-7 text-sm font-bold text-white dark:text-bg">OH</span></div>
      <Slider label="Carbons" value={n} min={1} max={6} step={1} onChange={setN} color={6} />
      <div className="space-y-2 rounded-3xl bg-surface-2 p-4 text-sm font-semibold text-ink">
        <div><div className="mb-1 flex justify-between"><span>{c.alcohol} boils at</span><span>{deg(c.bp)}</span></div><div className="h-4 rounded-full bg-tint-7 transition-all" style={{ width: w(c.bp) }} /></div>
        <div><div className="mb-1 flex justify-between"><span>the alkane with {n} C boils at</span><span>{deg(c.alkane)}</span></div><div className="h-4 rounded-full bg-tint-6 transition-all" style={{ width: w(c.alkane) }} /></div>
        <p>In water: {c.sol === null ? 'mixes completely' : `about ${c.sol} g in 100 mL`}</p>
      </div>
      <p className={note}>{n < 4 ? 'The OH rules: hydrogen bonds decide everything.' : 'The greasy tail takes over: the gap to the alkane shrinks, and less and less dissolves in water.'}</p>
    </div>
  )
}

// ---------- Lesson 2 ----------

const OXID: Frame[] = [
  { say: 'the oxidant sits on the O and is hungry for electrons', atoms: [[220, 104, 'C'], [220, 40, 'R'], [146, 140, 'R′'], [220, 166, 'H', 1], [320, 104, 'O', 7], [410, 104, 'Cr', 2]], bonds: [[0, 1], [0, 2], [0, 3, 1, 1], [0, 4, 1, 7], [4, 5, 1, 2]] },
  { say: 'a base takes the H, electrons move to form C=O', atoms: [[220, 104, 'C'], [220, 40, 'R'], [146, 140, 'R′'], [220, 166, 'H', 1], [320, 104, 'O', 7], [410, 104, 'Cr', 2], [100, 180, 'H₂O', 5]], bonds: [[0, 1], [0, 2], [0, 3, 1, 1], [0, 4, 1, 7], [4, 5, 1, 2]], arrows: ['M124 184 Q164 198 206 176', 'M232 138 Q262 134 268 112', 'M364 94 Q390 66 410 84'] },
  { say: 'a C=O: carbon has lost an H, chromium has won electrons', atoms: [[220, 104, 'C'], [220, 40, 'R'], [146, 140, 'R′'], [320, 104, 'O', 7], [430, 104, 'Cr:', 2]], bonds: [[0, 1], [0, 2], [0, 3, 2, 7]] },
]
export const OxidationSteps = ({ step }: { step: number }) => <Scheme id="a2" frame={OXID[step]} />

export function OxidationLab() {
  const [g, setG] = useState<Grade>('primary')
  const [o, setO] = useState<Oxidant>('pcc')
  const r = oxidize(g, o)
  return (
    <div className="space-y-3">
      <Chips label="Alcohol" value={g} onChange={(v) => setG(v as Grade)} options={[{ id: 'primary', label: 'Primary', color: 1 }, { id: 'secondary', label: 'Secondary', color: 5 }, { id: 'tertiary', label: 'Tertiary', color: 7 }]} />
      <Chips label="Oxidant" value={o} onChange={(v) => setO(v as Oxidant)} options={[{ id: 'pcc', label: 'PCC (mild, no water)', color: 6 }, { id: 'chromic', label: 'Chromic acid (strong)', color: 4 }]} />
      <div className="rounded-3xl bg-surface-2 p-4 text-center" aria-live="polite"><p className="font-semibold text-muted">{EXAMPLE[g].formula}</p><div className="my-2 flex justify-center gap-2">{Array.from({ length: 3 }, (_, i) => <span key={i} className={cn('grid size-8 place-items-center rounded-full text-sm font-bold', i < EXAMPLE[g].h ? 'bg-tint-1 text-white dark:text-bg' : 'bg-line text-muted')}>{i < EXAMPLE[g].h ? 'H' : 'C'}</span>)}</div><p className="text-xs text-muted">neighbors on the carbon with the OH</p><p aria-hidden className="text-2xl text-tint-4">↓</p><p key={r.formula} className="learn-in text-xl font-bold text-ink">{r.formula}</p><p className="mt-1 text-sm text-ink">{r.kind}</p></div>
    </div>
  )
}

// ---------- Lesson 3 ----------

const SN2: Frame[] = [
  { say: 'the nucleophile comes from behind', atoms: [[270, 100, 'C'], [380, 100, 'X', 7], [226, 48, 'H'], [214, 128, 'R'], [250, 164, 'R′'], [90, 100, 'Nu⁻', 1]], bonds: [[0, 1, 1, 7], [0, 2], [0, 3], [0, 4]], arrows: ['M116 100 L246 100', 'M326 90 Q352 58 376 80'] },
  { say: 'one moment, one step: old bond breaks, new one forms', atoms: [[260, 100, 'C'], [380, 100, 'X', 7], [260, 40, 'H'], [236, 158, 'R'], [290, 164, 'R′'], [140, 100, 'Nu', 1]], bonds: [[0, 1, 0.5, 12], [0, 2], [0, 3], [0, 4], [0, 5, 0.5, 12]], notes: [[200, 88, 'half'], [320, 88, 'half']] },
  { say: 'turned inside out like an umbrella: inversion', atoms: [[250, 100, 'C'], [430, 100, 'X⁻', 7], [294, 48, 'H'], [306, 128, 'R'], [270, 164, 'R′'], [140, 100, 'Nu', 1]], bonds: [[0, 2], [0, 3], [0, 4], [0, 5, 1, 1]] },
]
const SN1: Frame[] = [
  { say: 'slow: the leaving group goes all alone', atoms: [[240, 100, 'C'], [360, 100, 'X', 7], [240, 40, 'R'], [170, 136, 'R′'], [250, 164, 'R″']], bonds: [[0, 1, 1, 7], [0, 2], [0, 3], [0, 4]], arrows: ['M300 90 Q330 58 356 80'] },
  { say: 'a flat carbocation, open on both sides', atoms: [[260, 104, 'C⁺', 5], [260, 40, 'R'], [196, 146, 'R′'], [324, 146, 'R″'], [90, 90, 'Nu', 1], [430, 90, 'Nu', 1]], bonds: [[0, 1], [0, 2], [0, 3]], arrows: ['M112 86 Q176 62 236 96', 'M408 86 Q344 62 284 96'] },
  { say: 'fast: both mirror images form', atoms: [[160, 104, 'C'], [160, 40, 'R'], [214, 146, 'R″'], [120, 156, 'R′'], [76, 104, 'Nu', 1], [360, 104, 'C'], [360, 40, 'R'], [306, 146, 'R″'], [400, 156, 'R′'], [444, 104, 'Nu', 1]], bonds: [[0, 1], [0, 2], [0, 3], [0, 4, 1, 1], [5, 6], [5, 7], [5, 8], [5, 9, 1, 1]] },
]
export const Sn2Steps = ({ step }: { step: number }) => <Scheme id="a3" frame={SN2[step]} />
export const Sn1Steps = ({ step }: { step: number }) => <Scheme id="a4" frame={SN1[step]} />

const VERDICT: Record<Path, { t: string; c: string; why: string }> = {
  SN2: { t: 'SN2', c: 'bg-tint-1', why: 'Strong nucleophile and enough room: one step, inversion.' },
  SN1: { t: 'SN1', c: 'bg-tint-5', why: 'A carbocation can live here, and the protic solvent calms it. Mostly racemic.' },
  mixed: { t: 'A mix', c: 'bg-tint-6', why: 'A secondary carbon between the camps. The protic solvent slows the nucleophile. Expect SN2 along with others.' },
  slow: { t: 'Hardly anything', c: 'bg-tint-12', why: 'The attack from behind fails (weak attacker, or no room), and no carbocation forms easily.' },
  both: { t: 'Elimination leads', c: 'bg-tint-7', why: 'A strong base pulls an H off the neighbor carbon faster than it attacks. Mostly alkene, with some SN2 product.' },
  elimination: { t: 'Elimination (E2)', c: 'bg-tint-7', why: 'Too crowded for an attack from behind. A strong base pulls off an H instead, and an alkene forms (elimination).' },
}
export function PathLab() {
  const [s, setS] = useState<Substrate>('secondary')
  const [strong, setStrong] = useState<Attacker>('good')
  const [solvent, setSolvent] = useState('aprotic')
  const p = pathway(s, strong, solvent === 'protic')
  const v = VERDICT[p]
  return (
    <div className="space-y-3">
      <Chips label="Carbon with the leaving group" value={s} onChange={(x) => setS(x as Substrate)} options={[{ id: 'methyl', label: 'Methyl', color: 1 }, { id: 'primary', label: 'Primary', color: 1 }, { id: 'secondary', label: 'Secondary', color: 6 }, { id: 'tertiary', label: 'Tertiary', color: 5 }]} />
      <Chips label="Nucleophile" value={strong} onChange={(x) => setStrong(x as Attacker)} options={[{ id: 'good', label: 'Strong, weak base (N₃⁻, CN⁻, I⁻)', color: 4 }, { id: 'base', label: 'Strong base (HO⁻, RO⁻)', color: 7 }, { id: 'weak', label: 'Weak (water)', color: 12 }]} />
      <Chips label="Solvent" value={solvent} onChange={setSolvent} options={[{ id: 'aprotic', label: 'Polar aprotic (acetone, DMSO)', color: 2 }, { id: 'protic', label: 'Polar protic (water, ethanol)', color: 3 }]} />
      <div key={p} className={cn('learn-in rounded-3xl p-4 text-center text-white dark:text-bg', v.c)}><p className="text-2xl font-bold">{v.t}</p><p className="mt-1 text-sm font-medium">{v.why}</p></div>
      {(p === 'SN1' || p === 'SN2') && <p className={note}>Double the nucleophile, and the rate becomes {rateFactor(p, 1, 2)}×. Double the substrate, and it becomes {rateFactor(p, 2, 1)}×.</p>}
    </div>
  )
}

export function EnergyPaths() {
  const [m, setM] = useState('SN2')
  const one = m === 'SN2'
  return (
    <div className="space-y-3">
      <Chips label="Mechanism" value={m} onChange={setM} options={[{ id: 'SN2', label: 'SN2', color: 1 }, { id: 'SN1', label: 'SN1', color: 5 }]} />
      <svg viewBox="0 0 520 230" className="mx-auto block w-full max-w-2xl rounded-3xl bg-surface-2" role="img" aria-label={one ? 'One peak between start and product' : 'Two peaks with a dip between them. The first peak is higher.'}>
        <path key={m} d={one ? 'M40 150 L100 150 C190 150 200 40 260 40 C320 40 330 185 420 185 L480 185' : 'M40 150 L90 150 C140 150 145 36 185 36 C225 36 225 110 260 110 C295 110 295 72 330 72 C370 72 375 185 430 185 L480 185'} fill="none" strokeWidth="6" strokeLinecap="round" className={cn('learn-in', one ? 'stroke-tint-1' : 'stroke-tint-5')} />
        <text x="70" y="172" textAnchor="middle" className="fill-ink text-[14px] font-semibold">start</text>
        <text x="455" y="207" textAnchor="middle" className="fill-ink text-[14px] font-semibold">product</text>
        <text x={one ? 260 : 185} y="24" textAnchor="middle" className="fill-ink text-[14px] font-semibold">{one ? 'transition state' : 'slow step'}</text>
        {!one && <text x="260" y="134" textAnchor="middle" className="fill-ink text-[14px] font-semibold">carbocation</text>}
        <text x="40" y="24" textAnchor="middle" className="fill-muted text-[13px]">energy</text>
        <text x="260" y="222" textAnchor="middle" className="fill-muted text-[13px]">progress of the reaction</text>
      </svg>
      <p className={note}>{one ? 'One step, one peak. At the top, the new bond is half made and the old one half broken. This moment can’t be put in a bottle.' : 'Two steps, two peaks. The first is higher, so it sets the speed. The dip is a real intermediate, the carbocation.'} The curves are sketches, not measurements.</p>
    </div>
  )
}

// ---------- Lesson 4 ----------

const TOS: Frame[] = [
  { say: 'the O of the alcohol attacks sulfur', atoms: [[110, 60, 'R'], [170, 104, 'C'], [110, 148, 'H'], [240, 104, 'OH', 7], [370, 104, 'SO₂Ar', 6], [450, 60, 'Cl', 5], [170, 170, 'R′']], bonds: [[0, 1], [1, 2], [1, 3, 1, 7], [4, 5, 1, 5], [1, 6]], arrows: ['M256 90 Q300 58 340 90', 'M418 72 Q424 38 444 42'] },
  { say: 'a tosylate: the C–O bond was never touched', atoms: [[110, 60, 'R'], [170, 104, 'C'], [110, 148, 'H'], [240, 104, 'O', 7], [330, 104, 'SO₂Ar', 6], [450, 60, '+ HCl', 5], [170, 170, 'R′']], bonds: [[0, 1], [1, 2], [1, 3, 1, 7], [3, 4], [1, 6]], notes: [[205, 88, 'same']] },
  { say: 'now SN2: Nu⁻ in from behind, a calm sulfonate out', atoms: [[290, 60, 'R'], [240, 104, 'C'], [290, 148, 'H'], [150, 104, 'Nu', 1], [410, 104, '⁻O–SO₂Ar', 6], [240, 170, 'R′']], bonds: [[0, 1], [1, 2], [1, 3, 1, 1], [1, 5]], notes: [[195, 88, 'inverted']] },
]
export const TosylateSteps = ({ step }: { step: number }) => <Scheme id="a5" frame={TOS[step]} />

const SILYL: Frame[] = [
  { say: 'a molecule with an OH that would disturb', atoms: [[120, 104, 'HO', 7], [200, 104, 'CH₂'], [290, 104, 'CH₂'], [400, 104, 'other group', 5]], bonds: [[0, 1], [1, 2], [2, 3]] },
  { say: 'cover it: a silyl ether, no acidic H left', atoms: [[90, 104, 'R₃Si–O', 6], [200, 104, 'CH₂'], [290, 104, 'CH₂'], [400, 104, 'other group', 5]], bonds: [[0, 1], [1, 2], [2, 3]] },
  { say: 'change the other group in peace', atoms: [[90, 104, 'R₃Si–O', 6], [200, 104, 'CH₂'], [290, 104, 'CH₂'], [400, 104, 'new group', 4]], bonds: [[0, 1], [1, 2], [2, 3]] },
  { say: 'F⁻ (or acid and water) takes the cover off', atoms: [[120, 104, 'HO', 7], [200, 104, 'CH₂'], [290, 104, 'CH₂'], [400, 104, 'new group', 4], [120, 46, 'R₃Si–F', 6]], bonds: [[0, 1], [1, 2], [2, 3]] },
]
export const ProtectSteps = ({ step }: { step: number }) => <Scheme id="a6" frame={SILYL[step]} />

const ROWS = [['1', '(R)-2-butanol', 'TsCl, pyridine', 'R', 'not measured'], ['2', 'product of 1', 'NaN₃ in DMSO', 'S', '2.0 times'], ['3', '(R)-3-methyl-3-hexanol', 'HCl in water', 'R and S', '1.0 times']]
export function RouteTable() {
  return (
    <figure>
      <figcaption className="mb-2 text-xs font-semibold text-muted">Table 1. Three reactions. Practice data made for this passage.</figcaption>
      <table className="w-full text-sm text-ink">
        <thead><tr className="border-b border-line text-left">{['', 'Start', 'Reagent', 'Product center', 'Rate with twice the N₃⁻ or Cl⁻'].map((x, i) => <th key={i} className="px-1 py-1.5 font-semibold">{x}</th>)}</tr></thead>
        <tbody>{ROWS.map((r) => <tr key={r[0]} className="border-b border-line/60">{r.map((c, i) => <td key={i} className={cn('px-1 py-1.5', i === 0 && 'font-semibold')}>{c}</td>)}</tr>)}</tbody>
      </table>
    </figure>
  )
}
