import { useState } from 'react'
import { cn } from '@/lib/cn'
import { Chips, Readout, Toggle } from '../Controls'
import { tint } from '../tints'
import { pick, shuffled, type ChallengeItem, type LabModule, type PredictItem, type Rng } from '../types'
import {
  ACYL_REACTIVITY,
  carbonylOutcome,
  fgroup,
  FUNCTIONAL_GROUPS,
  MOLECULES,
  REAGENTS,
  REAGENTS2,
  STARTS,
  substitutionOutcome,
  suffixGroup,
  type Reagent,
  type Reagent2,
  type Solvent,
  type Start,
  type Substrate,
  type TaggedMolecule,
} from './models'

// ---------- Functional group identification ----------

/** A stable colour per group. */
const GROUP_TINT: Record<string, number> = Object.fromEntries(FUNCTIONAL_GROUPS.map((g, i) => [g.id, (i % 12) + 1]))

function Formula({ m, show }: { m: TaggedMolecule; show: boolean }) {
  return (
    <p className="flex flex-wrap items-center justify-center gap-y-2 font-mono text-xl text-ink sm:text-2xl" aria-label={m.name}>
      {m.parts.map((p, i) =>
        p.group && show ? (
          <span key={i} className={cn('rounded-md px-1 text-white dark:text-bg', tint(GROUP_TINT[p.group]).bg)}>
            {p.text}
          </span>
        ) : (
          <span key={i}>{p.text}</span>
        ),
      )}
    </p>
  )
}

function GroupsExplore() {
  const [mid, setMid] = useState(MOLECULES[0].id)
  const [show, setShow] = useState(true)
  const [gid, setGid] = useState(FUNCTIONAL_GROUPS[0].id)
  const m = MOLECULES.find((x) => x.id === mid)!
  const present = [...new Set(m.parts.map((p) => p.group).filter(Boolean) as string[])].map(fgroup)
  const top = suffixGroup(m)
  const g = fgroup(gid)
  return (
    <div className="space-y-6">
      <div className="grid gap-5 lg:grid-cols-[1fr_17rem]">
        <div className="space-y-3">
          <div className="rounded-xl border border-line bg-surface p-4">
            <div className="mb-2 text-center text-sm text-muted">{m.name}</div>
            <Formula m={m} show={show} />
          </div>
          <div className="flex flex-wrap gap-2">
            {present.map((p) => (
              <span key={p.id} className={cn('rounded-full px-3 py-1 text-sm font-medium text-white dark:text-bg', tint(GROUP_TINT[p.id]).bg)}>
                {p.name}
                {p.id === top.id ? ' ★ names it' : ''}
              </span>
            ))}
          </div>
          <Readout label="Gives the suffix (highest naming priority)" value={`${top.name} → ${top.suffix}`} color={GROUP_TINT[top.id]} />
        </div>
        <div className="space-y-4">
          <Chips label="Molecule" value={mid} onChange={setMid} options={MOLECULES.map((x) => ({ id: x.id, label: x.name.split(' (')[0], color: 5 }))} />
          <Toggle label="Highlight groups" on={show} onChange={setShow} color={4} />
        </div>
      </div>
      <div className="grid gap-5 lg:grid-cols-[1fr_17rem]">
        <div className={cn('rounded-xl p-4', tint(GROUP_TINT[g.id]).soft)}>
          <div className={cn('text-lg font-bold', tint(GROUP_TINT[g.id]).text)}>{g.name}</div>
          <div className="mt-1 font-mono text-ink">{g.pattern}</div>
          <div className="mt-2 text-sm text-ink">Naming: {g.suffix} · priority {g.priority}</div>
          <div className="mt-1 text-sm text-ink">Examples: <span className="font-mono">{g.examples.join(', ')}</span></div>
          <p className="mt-2 text-sm text-muted">{g.note}</p>
        </div>
        <Chips label="Group catalogue" value={gid} onChange={setGid} options={FUNCTIONAL_GROUPS.map((x) => ({ id: x.id, label: x.name, color: GROUP_TINT[x.id] }))} />
      </div>
    </div>
  )
}

function groupsPredict(rng: Rng): PredictItem {
  const kind = pick(rng, ['suffix', 'esterVsEther', 'amideVsAmine', 'aldVsKetone'] as const)
  if (kind === 'suffix') {
    const m = pick(rng, MOLECULES.filter((x) => new Set(x.parts.map((p) => p.group).filter(Boolean)).size > 1))
    const present = [...new Set(m.parts.map((p) => p.group).filter(Boolean) as string[])].map(fgroup)
    const top = suffixGroup(m)
    const o = shuffled(rng, present.map((p) => p.name), present.findIndex((p) => p.id === top.id))
    return { setup: `${m.name} has ${present.length} functional groups.`, question: 'Which one gives the IUPAC suffix?', ...o, why: `Priority order: carboxylic acid > anhydride > ester > acyl halide > amide > nitrile > aldehyde > ketone > alcohol/phenol > thiol > amine. So ${top.name.toLowerCase()} (${top.suffix}) wins; the rest become prefixes.`, reveal: () => <Formula m={m} show /> }
  }
  if (kind === 'esterVsEther') {
    const o = shuffled(rng, ['Ester', 'Ether', 'Ketone', 'Carboxylic acid'], 0)
    return { setup: 'You see CH₃COOCH₂CH₃.', question: 'Which functional group is it?', ...o, why: 'C=O bonded to an O that carries another carbon: an ester (ethyl acetate). An ether has no C=O; an acid has O–H.' }
  }
  if (kind === 'amideVsAmine') {
    const o = shuffled(rng, ['The amine', 'The amide', 'They are equally basic'], 0)
    return { setup: 'Compare CH₃CH₂NH₂ and CH₃CONH₂.', question: 'Which nitrogen is basic?', ...o, why: 'In an amide the N lone pair is delocalised into the C=O, so it barely accepts a proton (conjugate acid pKa ≈ 0). The amine lone pair is free (conjugate acid pKa ≈ 10.7).' }
  }
  const o = shuffled(rng, ['Aldehyde', 'Ketone', 'Ester', 'Ether'], 0)
  return { setup: 'You see CH₃CH₂CHO.', question: 'Which functional group is it?', ...o, why: '–CHO is a carbonyl at the end of a chain with an H on the carbonyl carbon: an aldehyde (propanal).' }
}

function groupsChallenge(rng: Rng): ChallengeItem {
  const g = pick(rng, FUNCTIONAL_GROUPS)
  const ex = pick(rng, g.examples)
  const others = FUNCTIONAL_GROUPS.filter((x) => x.id !== g.id)
  const wrong: string[] = []
  while (wrong.length < 3) {
    const w = pick(rng, others).name
    if (!wrong.includes(w)) wrong.push(w)
  }
  const o = shuffled(rng, [g.name, ...wrong], 0)
  return { kind: 'choice', prompt: `Which functional group is in ${ex}?`, ...o, steps: [`Look for the pattern ${g.pattern}.`, `${g.name}: named with ${g.suffix}.`, g.note] }
}

export const functionalGroups: LabModule = {
  id: 'functional-groups',
  subject: 'orgo',
  title: 'Functional group identification',
  emoji: '🔎',
  tint: 2,
  blurb: 'Highlight the groups in real molecules (aspirin, cysteine, acetaminophen…) and see which one names the compound.',
  codes: ['5D.7', '5D.8', '5D.9', '5D.10'],
  equations: [{ label: 'Suffix priority', tex: '\\text{acid} > \\text{anhydride} > \\text{ester} > \\text{acyl halide} > \\text{amide} > \\text{nitrile} > \\text{aldehyde} > \\text{ketone} > \\text{alcohol} > \\text{thiol} > \\text{amine}' }],
  assumptions: ['Condensed formulas; ring atoms are written as C₆H₄ or C₆H₅.', 'Alkenes, alkynes, ethers and halides are shown as present but never take the main suffix here.'],
  sources: ['IUPAC 2013 Recommendations, P-41 (seniority of classes); Klein, Organic Chemistry, ch. 2.'],
  Explore: GroupsExplore,
  predict: groupsPredict,
  challenge: groupsChallenge,
}

// ---------- Reaction recognition ----------

const SUBSTRATES: { id: Substrate; label: string; color: number }[] = [
  { id: 'methyl', label: 'Methyl CH₃–X', color: 12 },
  { id: 'primary', label: '1° RCH₂–X', color: 1 },
  { id: 'secondary', label: '2° R₂CH–X', color: 5 },
  { id: 'tertiary', label: '3° R₃C–X', color: 7 },
]

const MECH_TINT: Record<string, number> = { SN2: 1, SN1: 5, E2: 7, E1: 6, 'SN1/E1': 4, none: 12 }

function ReactionsExplore() {
  const [s, setS] = useState<Substrate>('secondary')
  const [r, setR] = useState<Reagent>('strongBase')
  const [solv, setSolv] = useState<Solvent>('aprotic')
  const [heat, setHeat] = useState(false)
  const [start, setStart] = useState<Start>('primaryAlcohol')
  const [r2, setR2] = useState<Reagent2>('PCC')
  const out = substitutionOutcome(s, r, solv, heat)
  const c = carbonylOutcome(start, r2)
  return (
    <div className="space-y-8">
      <section className="space-y-3">
        <h3 className="text-base font-semibold text-ink">Substitution or elimination?</h3>
        <div className="grid gap-5 lg:grid-cols-[1fr_17rem]">
          <div className="space-y-3">
            <div className={cn('rounded-xl p-4 text-center', tint(MECH_TINT[out.major]).soft)}>
              <div className="text-xs text-muted">Major pathway</div>
              <div className={cn('text-3xl font-bold', tint(MECH_TINT[out.major]).text)}>{out.major === 'none' ? 'Little or no reaction' : out.major}</div>
              {out.minor && <div className="text-sm text-muted">minor: {out.minor}</div>}
              <p className="mt-2 text-sm text-ink">{out.why}</p>
            </div>
            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              <Readout label="Rate law" value={out.rate} color={4} />
              <Readout label="Stereochemistry / product" value={out.stereo} color={2} />
            </div>
          </div>
          <div className="space-y-3">
            <Chips label="Substrate" value={s} onChange={setS} options={SUBSTRATES} />
            <Chips label="Reagent" value={r} onChange={setR} options={(Object.keys(REAGENTS) as Reagent[]).map((id, i) => ({ id, label: `${REAGENTS[id].label} (${REAGENTS[id].examples})`, color: [1, 7, 6, 12][i] }))} />
            <Chips label="Solvent" value={solv} onChange={setSolv} options={[{ id: 'aprotic', label: 'Polar aprotic (DMSO, acetone)', color: 2 }, { id: 'protic', label: 'Polar protic (H₂O, ROH)', color: 4 }]} />
            <Toggle label="Heat" on={heat} onChange={setHeat} color={7} />
          </div>
        </div>
      </section>
      <section className="space-y-3">
        <h3 className="text-base font-semibold text-ink">Carbonyl and redox reagents</h3>
        <div className="grid gap-5 lg:grid-cols-[1fr_17rem]">
          <div className="space-y-3">
            <div className="flex flex-wrap items-center justify-center gap-2 rounded-xl border border-line bg-surface p-4 text-center">
              <span className="rounded-lg bg-tint-1-soft px-3 py-2 text-sm font-medium text-tint-1">{STARTS[start]}</span>
              <span className="text-ink">+ {REAGENTS2[r2]} →</span>
              <span className={cn('rounded-lg px-3 py-2 text-sm font-semibold', 'none' in c ? 'bg-surface-2 text-muted' : 'bg-tint-2-soft text-tint-2')}>{'none' in c ? 'No reaction' : c.product}</span>
            </div>
            <Readout label={'none' in c ? 'Why not' : 'Reaction type'} value={'none' in c ? c.none : c.type} color={'none' in c ? 12 : 5} />
            <p className="text-xs text-muted">Acid derivative reactivity: {ACYL_REACTIVITY.join(' > ')}. A derivative can be turned into any less reactive one.</p>
          </div>
          <div className="space-y-3">
            <Chips label="Starting material" value={start} onChange={setStart} options={(Object.keys(STARTS) as Start[]).map((id) => ({ id, label: STARTS[id], color: 1 }))} />
            <Chips label="Reagent" value={r2} onChange={setR2} options={(Object.keys(REAGENTS2) as Reagent2[]).map((id) => ({ id, label: REAGENTS2[id], color: 6 }))} />
          </div>
        </div>
      </section>
    </div>
  )
}

const SUB_LABEL: Record<Substrate, string> = { methyl: 'methyl', primary: 'primary', secondary: 'secondary', tertiary: 'tertiary' }

function reactionsPredict(rng: Rng): PredictItem {
  const kind = pick(rng, ['mech', 'mech', 'carbonyl', 'oxid'] as const)
  if (kind === 'mech') {
    const combos: [Substrate, Reagent, Solvent, boolean][] = [
      ['primary', 'goodNucWeakBase', 'aprotic', false],
      ['tertiary', 'weak', 'protic', false],
      ['tertiary', 'strongBase', 'protic', false],
      ['secondary', 'bulkyBase', 'aprotic', false],
      ['tertiary', 'weak', 'protic', true],
      ['methyl', 'strongBase', 'aprotic', false],
    ]
    const [s, r, solv, heat] = pick(rng, combos)
    const out = substitutionOutcome(s, r, solv, heat)
    const all = ['SN2', 'SN1', 'E2', 'E1']
    const o = shuffled(rng, all, all.indexOf(out.major))
    return { setup: `A ${SUB_LABEL[s]} alkyl bromide meets ${REAGENTS[r].examples.split(',')[0]} (${REAGENTS[r].label.toLowerCase()}) in a polar ${solv} solvent${heat ? ' with heat' : ''}.`, question: 'Which pathway is major?', ...o, why: `${out.why} ${out.stereo}.` }
  }
  if (kind === 'carbonyl') {
    const o = shuffled(rng, ['No reaction', 'A primary alcohol', 'An aldehyde'], 0)
    return { setup: 'An ester is treated with NaBH₄ in ethanol.', question: 'What forms?', ...o, why: 'NaBH₄ reduces aldehydes and ketones but is too mild for esters and acids. LiAlH₄ would give two alcohols.' }
  }
  const o = shuffled(rng, ['An aldehyde', 'A carboxylic acid', 'A ketone'], 0)
  return { setup: 'A primary alcohol is treated with PCC in dichloromethane (no water).', question: 'What is the product?', ...o, why: 'PCC is a mild oxidant: without water the aldehyde cannot form a hydrate, so oxidation stops there. Jones reagent would go on to the acid.' }
}

function reactionsChallenge(rng: Rng): ChallengeItem {
  if (rng() < 0.5) {
    const s = pick(rng, SUBSTRATES).id
    const r = pick(rng, Object.keys(REAGENTS) as Reagent[])
    const solv: Solvent = pick(rng, ['aprotic', 'protic'] as const)
    const out = substitutionOutcome(s, r, solv, false)
    const all = ['SN2', 'SN1', 'E2', 'Little or no reaction', 'SN1/E1']
    const shown = out.major === 'none' ? 'Little or no reaction' : out.major
    const opts = [shown, ...all.filter((x) => x !== shown && x !== 'SN1/E1').slice(0, 3)]
    const o = shuffled(rng, opts, 0)
    return { kind: 'choice', prompt: `${SUB_LABEL[s][0].toUpperCase()}${SUB_LABEL[s].slice(1)} alkyl halide + ${REAGENTS[r].examples} (${REAGENTS[r].label.toLowerCase()}), polar ${solv} solvent, room temperature. Major pathway?`, ...o, steps: [`Substrate: ${SUB_LABEL[s]}. Reagent: ${REAGENTS[r].label.toLowerCase()}.`, out.why, out.rate !== '—' ? `${out.rate}. ${out.stereo}.` : 'No good pathway is open.'] }
  }
  const pairs: [Start, Reagent2][] = [['primaryAlcohol', 'Jones'], ['secondaryAlcohol', 'PCC'], ['tertiaryAlcohol', 'Jones'], ['ketone', 'NaBH4'], ['ester', 'LiAlH4'], ['ester', 'NaOH_H2O'], ['acidChloride', 'RNH2'], ['aldehyde', 'ROH_H'], ['ketone', 'RNH2'], ['acid', 'ROH_H']]
  const [st, rg] = pick(rng, pairs)
  const c = carbonylOutcome(st, rg)
  const right = 'none' in c ? 'No reaction' : c.product
  const pool = [...new Set(pairs.map(([a, b]) => carbonylOutcome(a, b)).map((x) => ('none' in x ? 'No reaction' : x.product)))].filter((x) => x !== right)
  const wrong: string[] = []
  while (wrong.length < 3) {
    const w = pick(rng, pool)
    if (!wrong.includes(w)) wrong.push(w)
  }
  const o = shuffled(rng, [right, ...wrong], 0)
  return { kind: 'choice', prompt: `${STARTS[st]} + ${REAGENTS2[rg]} → ?`, ...o, steps: ['none' in c ? c.none : `${c.type}.`, `Product: ${right}.`] }
}

export const reactions: LabModule = {
  id: 'reaction-recognition',
  subject: 'orgo',
  title: 'Reaction recognition',
  emoji: '⚡',
  tint: 7,
  blurb: 'Pick substrate, reagent, solvent and heat to see SN1, SN2, E1 or E2; then mix carbonyls with oxidants, hydrides, alcohols and amines.',
  codes: ['5D.7', '5D.8', '5D.9', '5D.10'],
  equations: [
    { label: 'SN2 / E2', tex: '\\text{rate} = k[\\text{RX}][\\text{Nu}^-]' },
    { label: 'SN1 / E1', tex: '\\text{rate} = k[\\text{RX}]' },
  ],
  assumptions: ['Simplified textbook rules for alkyl halides with a good leaving group; real reactions give mixtures.', 'Carbonyl table lists standard MCAT-level outcomes; any pair not listed is shown as no useful reaction.'],
  sources: ['Klein, Organic Chemistry, ch. 7–8, 12, 19–21; Clayden, Organic Chemistry, ch. 15–17.'],
  Explore: ReactionsExplore,
  predict: reactionsPredict,
  challenge: reactionsChallenge,
}
