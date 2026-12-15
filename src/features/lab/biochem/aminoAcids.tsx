import { useState } from 'react'
import { cn } from '@/lib/cn'
import { Chart, sample } from '../Chart'
import { Readout, Slider } from '../Controls'
import { tint } from '../tints'
import { between, fmt, pick, shuffled, type ChallengeItem, type LabModule, type PredictItem, type Rng } from '../types'
import { AMINO_ACIDS, aminoByCode, isoelectric, netCharge, pIShortcut, protonated, type AminoAcid } from './models'

/** 0.0263 → "2.6%", tiny values → "<0.1%". */
export function pctText(f: number): string {
  const p = f * 100
  if (p > 0 && p < 0.1) return '<0.1%'
  if (p < 100 && p > 99.9) return '>99.9%'
  return `${p >= 10 ? Math.round(p) : Number(p.toFixed(1))}%`
}

const GROUP_COLOR = { acid: 7, base: 1, neutral: 2 } as const

function groups(aa: AminoAcid) {
  const g = [
    { name: 'α-COOH', pKa: aa.pk1, type: 'acid' as const },
    { name: 'α-NH₃⁺', pKa: aa.pk2, type: 'base' as const },
  ]
  if (aa.pkR !== undefined) g.push({ name: `side chain (${aa.code})`, pKa: aa.pkR, type: aa.r === 'base' ? 'base' : 'acid' })
  return g
}

/** What the electrode a molecule moves toward in electrophoresis. */
export function migration(q: number): 'anode' | 'cathode' | 'none' {
  if (Math.abs(q) < 0.1) return 'none'
  return q > 0 ? 'cathode' : 'anode'
}

const MIGRATION_LABEL = { anode: 'Toward the anode (+ electrode)', cathode: 'Toward the cathode (− electrode)', none: 'Barely moves (near its pI)' }

function AminoExplore() {
  const [code, setCode] = useState('His')
  const [pH, setPH] = useState(7.4)
  const aa = aminoByCode(code)
  const q = netCharge(aa, pH)
  const pI = isoelectric(aa)
  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-1.5" role="radiogroup" aria-label="Amino acid">
        {AMINO_ACIDS.map((a) => {
          const on = a.code === code
          const color = a.r === 'acid' ? (a.code === 'Asp' || a.code === 'Glu' ? 7 : 6) : a.r === 'base' ? 1 : 12
          return (
            <button
              key={a.code}
              type="button"
              role="radio"
              aria-checked={on}
              title={a.name}
              onClick={() => setCode(a.code)}
              className={cn('min-h-9 min-w-12 rounded-lg border px-2 text-sm font-semibold transition', on ? cn(tint(color).bg, 'border-transparent text-white dark:text-bg dark:text-bg') : cn('border-line', tint(color).soft, tint(color).text))}
            >
              {a.code}
            </button>
          )
        })}
      </div>
      <div className="grid gap-5 lg:grid-cols-[1fr_17rem]">
        <Chart
          title={`Net charge of ${aa.name} against pH`}
          x={[0, 14]}
          y={[-2.2, 2.2]}
          xLabel="pH"
          yLabel="Net charge"
          series={[{ id: 'q', label: 'Net charge', points: sample((x) => netCharge(aa, x), 0, 14, 200), tint: 5 }]}
          vLines={[{ at: pI, label: `pI ${fmt(pI, 3)}`, tint: 3 }, ...groups(aa).map((g) => ({ at: g.pKa, tint: GROUP_COLOR[g.type] }))]}
          markers={[{ x: pH, y: q, tint: q > 0.1 ? 1 : q < -0.1 ? 7 : 3, label: `${q > 0 ? '+' : ''}${fmt(q, 2)}` }]}
          onDrag={(x) => setPH(Math.round(x * 10) / 10)}
        />
        <div className="space-y-4">
          <Slider label="pH" value={pH} min={0} max={14} step={0.1} onChange={setPH} color={5} hint="Or drag on the graph. Blood is 7.4." />
          <div className="grid grid-cols-2 gap-2">
            <Readout label="Net charge" value={`${q > 0 ? '+' : ''}${fmt(q, 2)}`} color={q > 0.1 ? 1 : q < -0.1 ? 7 : 3} />
            <Readout label="pI" value={pI} color={3} />
          </div>
          <ul className="space-y-1.5 text-sm">
            {groups(aa).map((g) => {
              const prot = protonated(pH, g.pKa)
              return (
                <li key={g.name} className="rounded-lg border border-line p-2">
                  <div className="flex justify-between gap-2">
                    <span className="font-medium text-ink">{g.name}</span>
                    <span className={cn('text-xs font-semibold', tint(GROUP_COLOR[g.type]).text)}>pKa {g.pKa}</span>
                  </div>
                  <div className="mt-1 h-2 overflow-hidden rounded-full bg-surface-2" aria-hidden>
                    <div className={cn('h-full', tint(GROUP_COLOR[g.type]).bg)} style={{ width: `${prot * 100}%` }} />
                  </div>
                  <div className="mt-0.5 text-xs text-muted">
                    {pctText(prot)} protonated → {g.type === 'acid' ? `${pctText(1 - prot)} carry −1` : `${pctText(prot)} carry +1`}
                  </div>
                </li>
              )
            })}
          </ul>
          <p className="text-xs text-muted">Electrophoresis at this pH: {MIGRATION_LABEL[migration(q)]}.</p>
        </div>
      </div>
    </div>
  )
}

const CHARGED = ['Asp', 'Glu', 'Lys', 'Arg', 'His', 'Gly', 'Ala', 'Cys', 'Tyr', 'Ser']

function aminoPredict(rng: Rng): PredictItem {
  const aa = aminoByCode(pick(rng, CHARGED))
  const pH = pick(rng, [1, 2, 4, 5.5, 7.4, 9, 11, 12.5])
  const q = netCharge(aa, pH)
  const chart = () => (
    <Chart
      title={`Net charge of ${aa.name}`}
      x={[0, 14]}
      y={[-2.2, 2.2]}
      xLabel="pH"
      yLabel="Net charge"
      series={[{ id: 'q', label: 'Net charge', points: sample((x) => netCharge(aa, x), 0, 14, 200), tint: 5 }]}
      vLines={[{ at: isoelectric(aa), label: 'pI', tint: 3 }]}
      markers={[{ x: pH, y: q, tint: 7, label: fmt(q, 2) }]}
    />
  )
  if (rng() < 0.5) {
    const m = migration(q)
    const order = ['anode', 'cathode', 'none'] as const
    const o = shuffled(rng, order.map((k) => MIGRATION_LABEL[k]), order.indexOf(m))
    return {
      setup: `You run free ${aa.name} (${aa.code}, pI ≈ ${fmt(isoelectric(aa), 3)}) on a gel buffered at pH ${pH}.`,
      question: 'Which way does it move?',
      ...o,
      why: `At pH ${pH} its average net charge is ${fmt(q, 2)}. ${pH < isoelectric(aa) ? 'Below the pI it carries extra H⁺, so it is positive and heads for the negative cathode.' : 'Above the pI it has lost H⁺, so it is negative and heads for the positive anode.'}${m === 'none' ? ' Here it is so close to its pI that it barely moves.' : ''}`,
      reveal: chart,
    }
  }
  const rounded = Math.round(q)
  const opts = [-2, -1, 0, 1, 2].map(String)
  const correct = opts.indexOf(String(rounded))
  const choices = [opts[correct], ...opts.filter((_, i) => i !== correct).slice(0, 3)]
  const o = shuffled(rng, choices.map((c) => (Number(c) > 0 ? `+${c}` : c)), 0)
  return {
    setup: `Free ${aa.name} (${aa.code}) sits in a solution at pH ${pH}.`,
    question: 'What is its net charge, to the nearest whole number?',
    ...o,
    why: `Compare pH with each pKa: a group is mostly protonated when pH < pKa. Net charge here is ${fmt(q, 2)} ≈ ${rounded > 0 ? '+' : ''}${rounded}.`,
    reveal: chart,
  }
}

function aminoChallenge(rng: Rng): ChallengeItem {
  const kind = pick(rng, ['pI', 'fraction'] as const)
  if (kind === 'pI') {
    const aa = aminoByCode(pick(rng, ['Gly', 'Ala', 'Asp', 'Glu', 'Lys', 'Arg', 'His', 'Cys']))
    const pI = pIShortcut(aa)
    const pks = `pK₁ (α-COOH) = ${aa.pk1}, pK₂ (α-NH₃⁺) = ${aa.pk2}${aa.pkR !== undefined ? `, pKR (side chain) = ${aa.pkR}` : ''}`
    return {
      kind: 'number',
      prompt: `${aa.name}: ${pks}. What is its isoelectric point (pI)?`,
      answer: pI,
      unit: '',
      tolerance: 0.015,
      steps: [
        'Find the pKa values on either side of the neutral (zwitterion) form and average them.',
        aa.pkR === undefined
          ? `No ionizable side chain: pI = (${aa.pk1} + ${aa.pk2}) / 2 = ${fmt(pI, 3)}`
          : aa.r === 'base'
            ? `Basic side chain: average pK₂ and pKR = (${aa.pk2} + ${aa.pkR}) / 2 = ${fmt(pI, 3)}`
            : `Acidic side chain: average the two lowest = (${aa.pk1} + ${Math.min(aa.pk2, aa.pkR)}) / 2 = ${fmt(pI, 3)}`,
      ],
    }
  }
  const pKa = pick(rng, [4, 6, 8])
  const pH = pKa + between(rng, -2, 2)
  const pct = protonated(pH, pKa) * 100
  return {
    kind: 'number',
    prompt: `A side chain has pKa ${pKa}. At pH ${pH}, what percent of it is protonated?`,
    answer: pct,
    unit: '%',
    tolerance: 0.05,
    steps: [
      'Henderson–Hasselbalch: pH − pKa = log([A⁻]/[HA])',
      `${pH} − ${pKa} = ${pH - pKa}, so [A⁻]/[HA] = 10^${pH - pKa} = ${fmt(10 ** (pH - pKa))}`,
      `Protonated fraction = 1 / (1 + ${fmt(10 ** (pH - pKa))}) = ${fmt(pct, 3)}%`,
      'Rule of thumb: each pH unit away from the pKa is a 10× change in the ratio.',
    ],
  }
}

export const aminoCharge: LabModule = {
  id: 'amino-acid-charge',
  subject: 'biochem',
  title: 'Amino acid charge',
  emoji: '⚡',
  tint: 5,
  blurb: 'Pick any of the 20 amino acids, slide the pH and watch each group gain or lose its proton.',
  codes: ['1A.1', '5D.2', '5A.1'],
  equations: [
    { label: 'Henderson–Hasselbalch', tex: '\\mathrm{pH} = \\mathrm{p}K_a + \\log\\dfrac{[\\mathrm{A^-}]}{[\\mathrm{HA}]}' },
    { label: 'Fraction protonated', tex: 'f_{HA} = \\dfrac{1}{1 + 10^{\\,\\mathrm{pH} - \\mathrm{p}K_a}}' },
    { label: 'pI (no charged side chain)', tex: '\\mathrm{pI} = \\tfrac{1}{2}(\\mathrm{p}K_1 + \\mathrm{p}K_2)' },
  ],
  assumptions: [
    'Free amino acids in water at 25 °C. Inside a protein, side chain pKa values shift with their surroundings.',
    'Each group ionizes independently (Henderson–Hasselbalch for each).',
    'Net charge is the average over all molecules, so it can be a fraction.',
  ],
  sources: ['pKa values: Lehninger Principles of Biochemistry, Table 3-1.'],
  Explore: AminoExplore,
  predict: aminoPredict,
  challenge: aminoChallenge,
}
