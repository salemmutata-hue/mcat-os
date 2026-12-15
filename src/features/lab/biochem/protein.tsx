import { useState } from 'react'
import { cn } from '@/lib/cn'
import { Chart, sample } from '../Chart'
import { Readout, Slider, Toggle } from '../Controls'
import { tint } from '../tints'
import { between, fmt, pick, shuffled, type ChallengeItem, type LabModule, type PredictItem, type Rng } from '../types'
import { fractionFolded, midpointDenaturant, unfoldingDG } from './models'

const K = 273.15

export type Level = 'primary' | 'secondary' | 'tertiary' | 'quaternary'
export type Treatment = 'heat' | 'urea' | 'bme' | 'pH' | 'sds' | 'protease'

export const LEVELS: { id: Level; label: string; holds: string; color: number }[] = [
  { id: 'primary', label: '1° Primary', holds: 'Peptide (amide) bonds: the amino acid sequence', color: 1 },
  { id: 'secondary', label: '2° Secondary', holds: 'Backbone H-bonds: α-helices and β-sheets', color: 2 },
  { id: 'tertiary', label: '3° Tertiary', holds: 'Side chain contacts: hydrophobic packing, H-bonds, salt bridges, disulfides', color: 4 },
  { id: 'quaternary', label: '4° Quaternary', holds: 'The same kinds of contacts, between separate subunits', color: 5 },
]

export const TREATMENTS: { id: Treatment; label: string; breaks: Level[]; how: string }[] = [
  { id: 'heat', label: '🔥 Heat', breaks: ['secondary', 'tertiary', 'quaternary'], how: 'Extra thermal motion breaks H-bonds and hydrophobic packing. Covalent bonds (peptide bonds, disulfides) survive.' },
  { id: 'urea', label: '🧪 Urea (8 M)', breaks: ['secondary', 'tertiary', 'quaternary'], how: 'Urea H-bonds with the backbone and makes the hydrophobic core less unfavourable to expose. Covalent bonds survive.' },
  { id: 'bme', label: '✂️ β-mercaptoethanol', breaks: ['tertiary', 'quaternary'], how: 'A reducing agent: it breaks disulfide (S–S) bonds only. Helices and sheets stay; S–S-linked subunits come apart.' },
  { id: 'pH', label: '🍋 Extreme pH', breaks: ['tertiary', 'quaternary'], how: 'Changes which side chains carry charge, so salt bridges and some H-bonds break. Strong enough pH changes also unravel helices.' },
  { id: 'sds', label: '🧼 SDS detergent', breaks: ['secondary', 'tertiary', 'quaternary'], how: 'Coats the chain in negative charge and dissolves the hydrophobic core (used in SDS-PAGE). Disulfides survive unless a reducing agent is added.' },
  { id: 'protease', label: '🔪 Protease / acid hydrolysis', breaks: ['primary', 'secondary', 'tertiary', 'quaternary'], how: 'Hydrolyzes peptide bonds, so the sequence itself is cut and every higher level is lost.' },
]

/** Levels lost under a set of treatments. */
export function brokenLevels(on: Treatment[]): Set<Level> {
  return new Set(TREATMENTS.filter((t) => on.includes(t.id)).flatMap((t) => t.breaks))
}

function ProteinExplore() {
  const [dH, setDH] = useState(400)
  const [tm, setTm] = useState(60)
  const [m, setM] = useState(12)
  const [urea, setUrea] = useState(0)
  const [t, setT] = useState(37)
  const [on, setOn] = useState<Treatment[]>([])
  const dG = (c: number) => unfoldingDG(c + K, dH, tm + K, m, urea)
  const f = fractionFolded(dG(t), t + K)
  // Melting temperature shifted by denaturant: ΔH(1 − T/Tm) = m·[urea] → T = Tm(1 − m·[urea]/ΔH)
  const tmNow = (tm + K) * (1 - (m * urea) / dH) - K
  const broken = brokenLevels(on)
  return (
    <div className="space-y-6">
      <div className="grid gap-5 lg:grid-cols-[1fr_17rem]">
        <div>
          <Chart
            title="Fraction of protein folded against temperature"
            x={[0, 100]}
            y={[0, 1]}
            xLabel="Temperature (°C)"
            yLabel="Fraction folded"
            series={[
              ...(urea > 0 ? [{ id: 'water', label: 'No urea', points: sample((c) => fractionFolded(unfoldingDG(c + K, dH, tm + K), c + K), 0, 100), tint: 12, faded: true }] : []),
              { id: 'f', label: urea > 0 ? `${urea} M urea` : 'Folded fraction', points: sample((c) => fractionFolded(dG(c), c + K), 0, 100), tint: 2 },
            ]}
            hLines={[{ at: 0.5, label: 'half unfolded', tint: 4 }]}
            vLines={[{ at: tmNow, label: `Tm ${fmt(tmNow)} °C`, tint: 7 }]}
            markers={[{ x: t, y: f, tint: 5, label: `${fmt(f * 100, 3)}%` }]}
            onDrag={(x) => setT(Math.round(x))}
          />
          <div className="mt-3 grid grid-cols-3 gap-2">
            <Readout label="ΔG unfolding" value={dG(t)} unit="kJ/mol" color={dG(t) > 0 ? 2 : 7} />
            <Readout label="Folded" value={`${fmt(f * 100, 3)}%`} color={5} />
            <Readout label="Urea midpoint" value={midpointDenaturant(t + K, dH, tm + K, m)} unit="M" color={4} />
          </div>
        </div>
        <div className="space-y-4">
          <Slider label="Temperature" value={t} min={0} max={100} step={1} unit="°C" onChange={setT} color={5} hint="Or drag on the graph." />
          <Slider label="Urea" value={urea} min={0} max={8} step={0.5} unit="M" onChange={setUrea} color={4} />
          <Slider label="Tm (no urea)" value={tm} min={40} max={90} step={1} unit="°C" onChange={setTm} color={7} />
          <Slider label="ΔH of unfolding" value={dH} min={100} max={800} step={25} unit="kJ/mol" onChange={setDH} color={1} hint="Bigger ΔH = sharper, more cooperative melting." />
          <Slider label="m-value" value={m} min={4} max={30} step={1} unit="kJ/mol/M" onChange={setM} color={3} hint="How strongly urea destabilizes it (grows with buried surface)." />
        </div>
      </div>
      <div>
        <h3 className="mb-2 text-sm font-semibold text-ink">What does each treatment break?</h3>
        <div className="flex flex-wrap gap-1.5">
          {TREATMENTS.map((x) => (
            <Toggle key={x.id} label={x.label} on={on.includes(x.id)} color={7} onChange={(v) => setOn(v ? [...on, x.id] : on.filter((y) => y !== x.id))} />
          ))}
        </div>
        <div className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-4">
          {LEVELS.map((l) => {
            const lost = broken.has(l.id)
            return (
              <div key={l.id} className={cn('rounded-xl border-2 p-3 transition', lost ? 'border-danger/40 bg-danger-soft' : cn('border-transparent', tint(l.color).soft))}>
                <div className={cn('text-sm font-bold', lost ? 'text-danger line-through' : tint(l.color).text)}>{l.label}</div>
                <div className="mt-1 text-xs text-muted">{l.holds}</div>
                <div className={cn('mt-2 text-xs font-semibold', lost ? 'text-danger' : 'text-ink')}>{lost ? '💥 Disrupted' : '✓ Intact'}</div>
              </div>
            )
          })}
        </div>
        {on.length > 0 && (
          <ul className="mt-3 space-y-1 text-sm text-muted">
            {TREATMENTS.filter((x) => on.includes(x.id)).map((x) => (
              <li key={x.id}>
                <span className="font-medium text-ink">{x.label}:</span> {x.how}
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  )
}

function proteinPredict(rng: Rng): PredictItem {
  if (rng() < 0.5) {
    const tr = pick(rng, TREATMENTS)
    const lowest = LEVELS.find((l) => tr.breaks.includes(l.id))!
    const o = shuffled(rng, LEVELS.map((l) => `${l.label} and above`), LEVELS.indexOf(lowest))
    return {
      setup: `A folded, multi-subunit protein held together partly by disulfide bonds is treated with ${tr.label.replace(/^\S+\s/, '').toLowerCase()}.`,
      question: 'What is the lowest level of structure that is disrupted?',
      ...o,
      why: tr.how,
    }
  }
  const tm = between(rng, 50, 75)
  const dH = between(rng, 250, 600, 50)
  const m = between(rng, 8, 20)
  const urea = between(rng, 1, 4)
  const tmNew = (tm + K) * (1 - (m * urea) / dH) - K
  const o = shuffled(rng, ['Tm falls', 'Tm rises', 'Tm stays the same'], 0)
  return {
    setup: `A protein melts at Tm = ${tm} °C in buffer. You repeat the melt in ${urea} M urea.`,
    question: 'What happens to the melting temperature?',
    ...o,
    why: `Urea lowers ΔG of unfolding by m·[urea] at every temperature, so less heat is needed to reach ΔG = 0. With ΔH = ${dH} kJ/mol and m = ${m}, Tm drops to about ${fmt(tmNew)} °C.`,
    reveal: () => (
      <Chart
        title="Melting curves with and without urea"
        x={[0, 100]}
        y={[0, 1]}
        xLabel="Temperature (°C)"
        yLabel="Fraction folded"
        series={[
          { id: 'a', label: 'Buffer', points: sample((c) => fractionFolded(unfoldingDG(c + K, dH, tm + K), c + K), 0, 100), tint: 12 },
          { id: 'b', label: `${urea} M urea`, points: sample((c) => fractionFolded(unfoldingDG(c + K, dH, tm + K, m, urea), c + K), 0, 100), tint: 2 },
        ]}
      />
    ),
  }
}

function proteinChallenge(rng: Rng): ChallengeItem {
  const tm = between(rng, 50, 80)
  const dH = between(rng, 200, 600, 50)
  const t = pick(rng, [25, 30, 37])
  const dG = unfoldingDG(t + K, dH, tm + K)
  if (rng() < 0.5)
    return {
      kind: 'number',
      prompt: `A protein unfolds with ΔH = ${dH} kJ/mol and Tm = ${tm} °C. Assuming ΔCp = 0, what is ΔG of unfolding at ${t} °C?`,
      answer: dG,
      unit: 'kJ/mol',
      tolerance: 0.03,
      steps: ['At Tm, ΔG = 0, so ΔS = ΔH/Tm (in kelvin).', `ΔG(T) = ΔH(1 − T/Tm) = ${dH} × (1 − ${fmt(t + K, 5)}/${fmt(tm + K, 5)})`, `= ${fmt(dG)} kJ/mol (positive, so the folded state is favoured)`],
    }
  const m = between(rng, 8, 20)
  return {
    kind: 'number',
    prompt: `At ${t} °C a protein has ΔG of unfolding = ${fmt(dG)} kJ/mol in water and an m-value of ${m} kJ/mol/M. At what urea concentration is it half unfolded?`,
    answer: dG / m,
    unit: 'M',
    tolerance: 0.03,
    steps: ['Linear extrapolation: ΔG([urea]) = ΔG(water) − m·[urea]', 'Half unfolded means ΔG = 0', `[urea] = ΔG/m = ${fmt(dG)}/${m} = ${fmt(dG / m)} M`],
  }
}

export const proteinStructure: LabModule = {
  id: 'protein-structure',
  subject: 'biochem',
  title: 'Protein structure & folding',
  emoji: '🧶',
  tint: 2,
  blurb: 'Melt a protein with heat and urea, and see which levels of structure each treatment breaks.',
  codes: ['1A.2', '5D.3', '5E.3'],
  equations: [
    { label: 'Two-state unfolding (ΔCp = 0)', tex: '\\Delta G_{unf}(T) = \\Delta H\\left(1 - \\dfrac{T}{T_m}\\right)' },
    { label: 'Denaturant (linear extrapolation)', tex: '\\Delta G = \\Delta G_{\\mathrm{H_2O}} - m[\\text{urea}]' },
    { label: 'Fraction folded', tex: 'f = \\dfrac{1}{1 + e^{-\\Delta G_{unf}/RT}}' },
  ],
  assumptions: [
    'Two-state folding: only fully folded and fully unfolded molecules exist (true for many small single-domain proteins).',
    'Heat capacity change ΔCp is taken as zero, so cold denaturation does not appear.',
    'Urea lowers ΔG linearly with concentration (linear extrapolation method).',
    'The treatment table is the standard textbook summary; real proteins differ in how much each condition unfolds them.',
  ],
  sources: ['Privalov (1979) and Pace (1986, linear extrapolation). Lehninger Principles of Biochemistry, ch. 4.'],
  Explore: ProteinExplore,
  predict: proteinPredict,
  challenge: proteinChallenge,
}
