/**
 * Organic chemistry models used by the lab. Pure rules and textbook data,
 * unit-tested in src/__tests__/labOrgo.test.tsx. No AI.
 */

// ---------- VSEPR ----------

export interface Shape {
  electron: string
  molecular: string
  /** Ideal or typical bond angle text. */
  angle: string
  hybrid: string
  /** Polar when every outer atom is the same? */
  polar: boolean
  example: string
}

/** Keyed by `${bonded}-${lone}` around the central atom. */
export const VSEPR: Record<string, Shape> = {
  '2-0': { electron: 'Linear', molecular: 'Linear', angle: '180°', hybrid: 'sp', polar: false, example: 'CO₂, BeCl₂' },
  '3-0': { electron: 'Trigonal planar', molecular: 'Trigonal planar', angle: '120°', hybrid: 'sp²', polar: false, example: 'BF₃, CH₂O (polar: unlike atoms)' },
  '2-1': { electron: 'Trigonal planar', molecular: 'Bent', angle: '<120° (≈119° in SO₂)', hybrid: 'sp²', polar: true, example: 'SO₂, O₃' },
  '4-0': { electron: 'Tetrahedral', molecular: 'Tetrahedral', angle: '109.5°', hybrid: 'sp³', polar: false, example: 'CH₄, CCl₄' },
  '3-1': { electron: 'Tetrahedral', molecular: 'Trigonal pyramidal', angle: '≈107°', hybrid: 'sp³', polar: true, example: 'NH₃, PCl₃' },
  '2-2': { electron: 'Tetrahedral', molecular: 'Bent', angle: '≈104.5°', hybrid: 'sp³', polar: true, example: 'H₂O, H₂S' },
  '5-0': { electron: 'Trigonal bipyramidal', molecular: 'Trigonal bipyramidal', angle: '90° and 120°', hybrid: 'sp³d', polar: false, example: 'PCl₅' },
  '4-1': { electron: 'Trigonal bipyramidal', molecular: 'Seesaw', angle: '<90° and <120°', hybrid: 'sp³d', polar: true, example: 'SF₄' },
  '3-2': { electron: 'Trigonal bipyramidal', molecular: 'T-shaped', angle: '<90°', hybrid: 'sp³d', polar: true, example: 'ClF₃' },
  '2-3': { electron: 'Trigonal bipyramidal', molecular: 'Linear', angle: '180°', hybrid: 'sp³d', polar: false, example: 'XeF₂, I₃⁻' },
  '6-0': { electron: 'Octahedral', molecular: 'Octahedral', angle: '90°', hybrid: 'sp³d²', polar: false, example: 'SF₆' },
  '5-1': { electron: 'Octahedral', molecular: 'Square pyramidal', angle: '<90°', hybrid: 'sp³d²', polar: true, example: 'BrF₅' },
  '4-2': { electron: 'Octahedral', molecular: 'Square planar', angle: '90°', hybrid: 'sp³d²', polar: false, example: 'XeF₄' },
}

export const shapeOf = (bonded: number, lone: number): Shape | null => VSEPR[`${bonded}-${lone}`] ?? null

// ---------- Stereochemistry (CIP) ----------

/** Substituents in descending CIP priority (first point of difference by atomic number). */
export const GROUPS = ['I', 'Br', 'Cl', 'SH', 'F', 'OCH₃', 'OH', 'NH₂', 'COOH', 'CHO', 'CH₂OH', 'C₆H₅', 'CH(CH₃)₂', 'CH₂CH₃', 'CH₃', 'H'] as const
export type Group = (typeof GROUPS)[number]

/** Lower rank = higher priority. */
export const rank = (g: Group) => GROUPS.indexOf(g)

export type Slot = 'top' | 'right' | 'bottom' | 'left'
export const SLOTS: Slot[] = ['top', 'right', 'bottom', 'left']
export type Fischer = Record<Slot, Group>

/** Fischer projection: horizontal groups point toward you, vertical ones away. */
const POS: Record<Slot, [number, number, number]> = { top: [0, 1, -1], bottom: [0, -1, -1], left: [-1, 0, 1], right: [1, 0, 1] }

/** 'R', 'S', or null when two groups are the same (not a stereocentre). */
export function configuration(f: Fischer): 'R' | 'S' | null {
  const groups = SLOTS.map((s) => f[s])
  if (new Set(groups).size < 4) return null
  const order = [...SLOTS].sort((a, b) => rank(f[a]) - rank(f[b]))
  const [v1, v2, v3, v4] = order.map((s) => POS[s])
  const d = (a: number[], b: number[]) => a.map((x, i) => x - b[i])
  const a = d(v1, v4)
  const b = d(v2, v4)
  const c = d(v3, v4)
  const det = a[0] * (b[1] * c[2] - b[2] * c[1]) - a[1] * (b[0] * c[2] - b[2] * c[0]) + a[2] * (b[0] * c[1] - b[1] * c[0])
  // Calibrated so 1 → 2 → 3 clockwise, seen with 4 pointing away, is R.
  return det < 0 ? 'R' : 'S'
}

export const swap = (f: Fischer, a: Slot, b: Slot): Fischer => ({ ...f, [a]: f[b], [b]: f[a] })
/** 180° turn in the plane of the page keeps the configuration. */
export const rotate180 = (f: Fischer): Fischer => ({ top: f.bottom, bottom: f.top, left: f.right, right: f.left })
/** 90° turn in the plane swaps "toward" and "away" groups, so it inverts. */
export const rotate90 = (f: Fischer): Fischer => ({ top: f.left, right: f.top, bottom: f.right, left: f.bottom })

export const PRESETS: { id: string; label: string; f: Fischer }[] = [
  { id: 'dGlyceraldehyde', label: 'D-glyceraldehyde', f: { top: 'CHO', bottom: 'CH₂OH', right: 'OH', left: 'H' } },
  { id: 'lAlanine', label: 'L-alanine', f: { top: 'COOH', bottom: 'CH₃', left: 'NH₂', right: 'H' } },
  { id: 'dLactic', label: 'D-lactic acid', f: { top: 'COOH', bottom: 'CH₃', left: 'H', right: 'OH' } },
  { id: 'bromobutane', label: '2-Bromobutane', f: { top: 'CH₃', bottom: 'CH₂CH₃', left: 'Br', right: 'H' } },
  { id: 'lSerine', label: 'L-serine', f: { top: 'COOH', bottom: 'CH₂OH', left: 'NH₂', right: 'H' } },
]

/** Maximum stereoisomers for n stereocentres (fewer if a meso form exists). */
export const maxStereoisomers = (n: number) => 2 ** n

// ---------- Functional groups ----------

export interface FunctionalGroup {
  id: string
  name: string
  /** How it is written in condensed formulas. */
  pattern: string
  /** IUPAC suffix (or prefix when it never takes the suffix). */
  suffix: string
  /** Naming priority: lower wins the suffix. */
  priority: number
  examples: string[]
  note: string
}

export const FUNCTIONAL_GROUPS: FunctionalGroup[] = [
  { id: 'acid', name: 'Carboxylic acid', pattern: '–COOH', suffix: '-oic acid', priority: 1, examples: ['CH₃COOH', 'CH₃CH₂CH₂COOH', 'C₆H₅COOH'], note: 'pKa ≈ 4–5; broad IR O–H 2500–3300 cm⁻¹ plus C=O ≈ 1710.' },
  { id: 'anhydride', name: 'Anhydride', pattern: '–CO–O–CO–', suffix: '-oic anhydride', priority: 2, examples: ['CH₃CO–O–COCH₃', 'CH₃CH₂CO–O–COCH₂CH₃'], note: 'Two acyl groups sharing one O; very reactive acylating agent.' },
  { id: 'ester', name: 'Ester', pattern: '–COO–R', suffix: '-oate', priority: 3, examples: ['CH₃COOCH₂CH₃', 'HCOOCH₃', 'CH₃CH₂COOCH₃'], note: 'Fruity smells; C=O ≈ 1735–1750 cm⁻¹; saponified by base.' },
  { id: 'acylHalide', name: 'Acyl (acid) halide', pattern: '–COCl', suffix: '-oyl halide', priority: 4, examples: ['CH₃COCl', 'C₆H₅COCl'], note: 'Most reactive acid derivative (Cl⁻ is a great leaving group).' },
  { id: 'amide', name: 'Amide', pattern: '–CONH₂ / –CONR₂', suffix: '-amide', priority: 5, examples: ['CH₃CONH₂', 'HCON(CH₃)₂', 'CH₃CH₂CONHCH₃'], note: 'Least reactive acid derivative; the peptide bond. N lone pair is delocalised, so not basic.' },
  { id: 'nitrile', name: 'Nitrile', pattern: '–C≡N', suffix: '-nitrile', priority: 6, examples: ['CH₃C≡N', 'CH₃CH₂C≡N'], note: 'Sharp IR peak ≈ 2250 cm⁻¹.' },
  { id: 'aldehyde', name: 'Aldehyde', pattern: '–CHO', suffix: '-al', priority: 7, examples: ['CH₃CHO', 'HCHO', 'CH₃CH₂CHO'], note: 'C=O at a chain end; ¹H NMR ≈ 9–10 ppm; oxidises to an acid.' },
  { id: 'ketone', name: 'Ketone', pattern: 'R–CO–R', suffix: '-one', priority: 8, examples: ['CH₃COCH₃', 'CH₃COCH₂CH₃'], note: 'C=O between two carbons; resists further oxidation.' },
  { id: 'alcohol', name: 'Alcohol', pattern: '–OH', suffix: '-ol', priority: 9, examples: ['CH₃CH₂OH', '(CH₃)₂CHOH', 'CH₃OH'], note: 'Broad IR O–H 3200–3550 cm⁻¹; hydrogen bonds raise boiling point.' },
  { id: 'phenol', name: 'Phenol', pattern: 'Ar–OH', suffix: '-ol (phenol)', priority: 9, examples: ['C₆H₅OH', 'CH₃–C₆H₄–OH'], note: 'OH on a benzene ring; pKa ≈ 10, far more acidic than an alcohol (resonance).' },
  { id: 'thiol', name: 'Thiol', pattern: '–SH', suffix: '-thiol', priority: 10, examples: ['CH₃SH', 'CH₃CH₂SH'], note: 'More acidic than alcohols (pKa ≈ 10); forms disulfides.' },
  { id: 'amine', name: 'Amine', pattern: '–NH₂ / –NHR / –NR₂', suffix: '-amine', priority: 11, examples: ['CH₃NH₂', '(CH₃)₂NH', '(CH₃)₃N'], note: 'Basic (conjugate acid pKa ≈ 10–11); N–H IR ≈ 3300–3500 cm⁻¹.' },
  { id: 'alkene', name: 'Alkene', pattern: 'C=C', suffix: '-ene', priority: 12, examples: ['CH₂=CH₂', 'CH₃CH=CH₂'], note: 'Adds electrophiles; IR C=C ≈ 1650 cm⁻¹.' },
  { id: 'alkyne', name: 'Alkyne', pattern: 'C≡C', suffix: '-yne', priority: 12, examples: ['HC≡CH', 'CH₃C≡CH'], note: 'Terminal alkyne C–H pKa ≈ 25; IR ≈ 2100–2260 cm⁻¹.' },
  { id: 'ether', name: 'Ether', pattern: 'R–O–R', suffix: 'alkoxy- (prefix)', priority: 13, examples: ['CH₃OCH₃', 'CH₃CH₂OCH₂CH₃'], note: 'No O–H, so no hydrogen bonding to itself; good solvent.' },
  { id: 'halide', name: 'Alkyl halide', pattern: '–X (F, Cl, Br, I)', suffix: 'halo- (prefix)', priority: 13, examples: ['CH₃CH₂Br', 'CH₃Cl', '(CH₃)₃CI'], note: 'Substrate for SN1, SN2, E1, E2.' },
]

export const fgroup = (id: string) => FUNCTIONAL_GROUPS.find((g) => g.id === id)!

/** A molecule split into pieces, each piece optionally tagged with the group it belongs to. */
export interface TaggedMolecule {
  id: string
  name: string
  parts: { text: string; group?: string }[]
}

export const MOLECULES: TaggedMolecule[] = [
  { id: 'aspirin', name: 'Aspirin (acetylsalicylic acid)', parts: [{ text: 'CH₃' }, { text: 'C(=O)O', group: 'ester' }, { text: '–C₆H₄–' }, { text: 'COOH', group: 'acid' }] },
  { id: 'lactic', name: 'Lactic acid', parts: [{ text: 'CH₃–CH' }, { text: '(OH)', group: 'alcohol' }, { text: '–' }, { text: 'COOH', group: 'acid' }] },
  { id: 'alanine', name: 'Alanine', parts: [{ text: 'H₂N', group: 'amine' }, { text: '–CH(CH₃)–' }, { text: 'COOH', group: 'acid' }] },
  { id: 'acetaminophen', name: 'Acetaminophen', parts: [{ text: 'CH₃' }, { text: 'C(=O)NH', group: 'amide' }, { text: '–C₆H₄–' }, { text: 'OH', group: 'phenol' }] },
  { id: 'glucoseOpen', name: 'Glucose (open chain, end)', parts: [{ text: 'CHO', group: 'aldehyde' }, { text: '–CH' }, { text: '(OH)', group: 'alcohol' }, { text: '–…–CH₂' }, { text: 'OH', group: 'alcohol' }] },
  { id: 'acrylonitrile', name: 'Acrylonitrile', parts: [{ text: 'CH₂=CH', group: 'alkene' }, { text: '–' }, { text: 'C≡N', group: 'nitrile' }] },
  { id: 'cysteine', name: 'Cysteine', parts: [{ text: 'HS', group: 'thiol' }, { text: '–CH₂–CH(' }, { text: 'NH₂', group: 'amine' }, { text: ')–' }, { text: 'COOH', group: 'acid' }] },
  { id: 'mek', name: '4-Methoxybutan-2-one', parts: [{ text: 'CH₃' }, { text: 'CO', group: 'ketone' }, { text: 'CH₂CH₂' }, { text: '–O–', group: 'ether' }, { text: 'CH₃' }] },
]

/** The group that gives the name its suffix (lowest priority number). */
export function suffixGroup(m: TaggedMolecule): FunctionalGroup {
  const ids = [...new Set(m.parts.map((p) => p.group).filter(Boolean) as string[])]
  return ids.map(fgroup).sort((a, b) => a.priority - b.priority)[0]
}

// ---------- Substitution vs elimination ----------

export type Substrate = 'methyl' | 'primary' | 'secondary' | 'tertiary'
export type Reagent = 'goodNucWeakBase' | 'strongBase' | 'bulkyBase' | 'weak'
export type Solvent = 'aprotic' | 'protic'

export const REAGENTS: Record<Reagent, { label: string; examples: string }> = {
  goodNucWeakBase: { label: 'Good nucleophile, weak base', examples: 'I⁻, Br⁻, CN⁻, N₃⁻, RS⁻' },
  strongBase: { label: 'Strong base, unhindered', examples: 'OH⁻, CH₃O⁻, EtO⁻' },
  bulkyBase: { label: 'Strong bulky base', examples: 't-BuO⁻, LDA' },
  weak: { label: 'Weak nucleophile and base', examples: 'H₂O, ROH' },
}

export interface Outcome {
  major: 'SN2' | 'SN1' | 'E2' | 'E1' | 'SN1/E1' | 'none'
  minor?: string
  why: string
  rate: string
  stereo: string
}

/** Standard MCAT-level rules for alkyl halides (simplified; real outcomes are mixtures). */
export function substitutionOutcome(s: Substrate, r: Reagent, solvent: Solvent, heat: boolean): Outcome {
  const sn2 = { rate: 'rate = k[RX][Nu⁻] (second order)', stereo: 'Inversion of configuration (backside attack)' }
  const sn1 = { rate: 'rate = k[RX] (first order)', stereo: 'Racemisation (planar carbocation), rearrangements possible' }
  const e2 = (zaitsev: boolean) => ({ rate: 'rate = k[RX][B⁻] (second order)', stereo: `Anti-periplanar H and leaving group; ${zaitsev ? 'Zaitsev (more substituted) alkene' : 'Hofmann (less substituted) alkene'}` })
  const e1 = { rate: 'rate = k[RX] (first order)', stereo: 'Carbocation first; Zaitsev alkene, rearrangements possible' }
  if (s === 'methyl') {
    if (r === 'weak') return { major: 'none', why: 'No carbocation can form and a weak nucleophile barely attacks: very slow.', rate: '—', stereo: '—' }
    return { major: 'SN2', why: 'Methyl has no β-hydrogens (no elimination) and no steric hindrance.', ...sn2 }
  }
  if (s === 'primary') {
    if (r === 'bulkyBase') return { major: 'E2', minor: 'SN2', why: 'A bulky base cannot reach the carbon, so it pulls a β-H instead.', ...e2(false) }
    if (r === 'weak') return { major: 'none', why: 'Primary carbocations are too unstable for SN1, and a weak nucleophile is too slow for SN2.', rate: '—', stereo: '—' }
    return { major: 'SN2', minor: r === 'strongBase' ? 'E2' : undefined, why: `Unhindered carbon, ${solvent === 'aprotic' ? 'and a polar aprotic solvent leaves the nucleophile "naked" and fast' : 'though a protic solvent slows the nucleophile with hydrogen bonds'}.`, ...sn2 }
  }
  if (s === 'secondary') {
    if (r === 'bulkyBase') return { major: 'E2', why: 'Bulky strong base plus a hindered carbon: elimination.', ...e2(false) }
    if (r === 'strongBase') return { major: 'E2', minor: 'SN2', why: 'Strong base on a secondary carbon: E2 wins, SN2 is minor.', ...e2(true) }
    if (r === 'goodNucWeakBase') {
      if (solvent === 'aprotic') return { major: 'SN2', why: 'Good nucleophile that is a weak base, in a polar aprotic solvent.', ...sn2 }
      return { major: 'SN2', minor: 'SN1', why: 'Still mostly SN2, but a protic solvent cages the nucleophile and stabilises carbocations, so SN1 competes.', ...sn2 }
    }
    return heat ? { major: 'E1', minor: 'SN1', why: 'Weak nucleophile, protic conditions and heat: carbocation, then loss of H⁺.', ...e1 } : { major: 'SN1/E1', why: 'Weak nucleophile in a protic solvent: slow carbocation route, mixture of SN1 and E1.', ...sn1 }
  }
  if (r === 'strongBase' || r === 'bulkyBase') return { major: 'E2', why: 'Tertiary carbon is too hindered for SN2; a strong base removes a β-H.', ...e2(r === 'strongBase') }
  if (heat) return { major: 'E1', minor: 'SN1', why: 'Stable tertiary carbocation; heat favours elimination (entropy).', ...e1 }
  return { major: 'SN1', minor: 'E1', why: 'Tertiary carbocation forms easily, especially in a protic solvent.', ...sn1 }
}

// ---------- Carbonyl and redox reagents ----------

export type Start = 'primaryAlcohol' | 'secondaryAlcohol' | 'tertiaryAlcohol' | 'aldehyde' | 'ketone' | 'ester' | 'acidChloride' | 'acid'
export type Reagent2 = 'PCC' | 'Jones' | 'NaBH4' | 'LiAlH4' | 'ROH_H' | 'RNH2' | 'NaOH_H2O' | 'NH3'

export const STARTS: Record<Start, string> = {
  primaryAlcohol: 'Primary alcohol RCH₂OH',
  secondaryAlcohol: 'Secondary alcohol R₂CHOH',
  tertiaryAlcohol: 'Tertiary alcohol R₃COH',
  aldehyde: 'Aldehyde RCHO',
  ketone: 'Ketone R₂CO',
  ester: "Ester RCOOR'",
  acidChloride: 'Acid chloride RCOCl',
  acid: 'Carboxylic acid RCOOH',
}

export const REAGENTS2: Record<Reagent2, string> = {
  PCC: 'PCC (mild oxidant)',
  Jones: 'CrO₃ / H₂SO₄ (Jones, strong oxidant)',
  NaBH4: 'NaBH₄ (mild hydride)',
  LiAlH4: 'LiAlH₄ (strong hydride)',
  ROH_H: "2 R'OH, H⁺ (alcohol, acid)",
  RNH2: "R'NH₂ (primary amine)",
  NaOH_H2O: 'NaOH, H₂O (base, water)',
  NH3: 'NH₃ (excess)',
}

/** Textbook outcomes; combinations not listed give no useful reaction at MCAT level. */
const REACTIONS: Partial<Record<`${Start}:${Reagent2}`, { product: string; type: string }>> = {
  'primaryAlcohol:PCC': { product: 'Aldehyde RCHO', type: 'Oxidation (stops at aldehyde without water)' },
  'primaryAlcohol:Jones': { product: 'Carboxylic acid RCOOH', type: 'Oxidation (all the way)' },
  'secondaryAlcohol:PCC': { product: 'Ketone R₂CO', type: 'Oxidation' },
  'secondaryAlcohol:Jones': { product: 'Ketone R₂CO', type: 'Oxidation' },
  'aldehyde:Jones': { product: 'Carboxylic acid RCOOH', type: 'Oxidation' },
  'aldehyde:NaBH4': { product: 'Primary alcohol RCH₂OH', type: 'Reduction (hydride addition)' },
  'aldehyde:LiAlH4': { product: 'Primary alcohol RCH₂OH', type: 'Reduction (hydride addition)' },
  'ketone:NaBH4': { product: 'Secondary alcohol R₂CHOH', type: 'Reduction (hydride addition)' },
  'ketone:LiAlH4': { product: 'Secondary alcohol R₂CHOH', type: 'Reduction (hydride addition)' },
  'aldehyde:ROH_H': { product: "Acetal RCH(OR')₂ (via hemiacetal)", type: 'Nucleophilic addition' },
  'ketone:ROH_H': { product: "Ketal/acetal R₂C(OR')₂ (via hemiketal)", type: 'Nucleophilic addition' },
  'aldehyde:RNH2': { product: "Imine RCH=NR' + H₂O", type: 'Nucleophilic addition, then dehydration' },
  'ketone:RNH2': { product: "Imine R₂C=NR' + H₂O", type: 'Nucleophilic addition, then dehydration' },
  'ester:LiAlH4': { product: "Two alcohols: RCH₂OH + R'OH", type: 'Reduction (acyl substitution, then addition)' },
  'ester:NaOH_H2O': { product: "Carboxylate RCOO⁻ + R'OH", type: 'Saponification (nucleophilic acyl substitution)' },
  'ester:NH3': { product: "Amide RCONH₂ + R'OH", type: 'Nucleophilic acyl substitution (aminolysis)' },
  'acidChloride:ROH_H': { product: "Ester RCOOR' + HCl", type: 'Nucleophilic acyl substitution' },
  'acidChloride:RNH2': { product: "Amide RCONHR' + HCl", type: 'Nucleophilic acyl substitution' },
  'acidChloride:NH3': { product: 'Amide RCONH₂ (+ NH₄Cl)', type: 'Nucleophilic acyl substitution' },
  'acidChloride:NaOH_H2O': { product: 'Carboxylate RCOO⁻ (+ Cl⁻)', type: 'Hydrolysis (nucleophilic acyl substitution)' },
  'acidChloride:LiAlH4': { product: 'Primary alcohol RCH₂OH', type: 'Reduction' },
  'acid:LiAlH4': { product: 'Primary alcohol RCH₂OH', type: 'Reduction' },
  'acid:ROH_H': { product: "Ester RCOOR' + H₂O", type: 'Fischer esterification (equilibrium)' },
  'acid:NaOH_H2O': { product: 'Carboxylate RCOO⁻ + H₂O', type: 'Acid–base (deprotonation)' },
}

const NO_REACTION_WHY: Partial<Record<`${Start}:${Reagent2}`, string>> = {
  'tertiaryAlcohol:PCC': 'Tertiary alcohols have no H on the carbinol carbon, so they cannot be oxidised.',
  'tertiaryAlcohol:Jones': 'Tertiary alcohols have no H on the carbinol carbon, so they cannot be oxidised.',
  'ketone:PCC': 'Ketones resist oxidation: it would need a C–C bond to break.',
  'ketone:Jones': 'Ketones resist oxidation: it would need a C–C bond to break.',
  'ester:NaBH4': 'NaBH₄ is too mild to reduce esters (use LiAlH₄).',
  'acid:NaBH4': 'NaBH₄ is too mild to reduce carboxylic acids (use LiAlH₄).',
}

export function carbonylOutcome(s: Start, r: Reagent2): { product: string; type: string } | { none: string } {
  const key = `${s}:${r}` as const
  const hit = REACTIONS[key]
  if (hit) return hit
  return { none: NO_REACTION_WHY[key] ?? 'No useful reaction at MCAT level for this pair.' }
}

/** Reactivity of acid derivatives toward nucleophilic acyl substitution (most first). */
export const ACYL_REACTIVITY = ['Acid chloride', 'Anhydride', 'Ester ≈ carboxylic acid', 'Amide', 'Carboxylate']

// ---------- Spectroscopy ----------

export interface IrBand {
  id: string
  bond: string
  /** Centre and half-width in cm⁻¹. */
  at: number
  width: number
  /** 0–1 depth of the dip. */
  depth: number
  range: string
}

export const IR_BANDS: Record<string, IrBand> = {
  ohAlcohol: { id: 'ohAlcohol', bond: 'O–H (alcohol), broad', at: 3350, width: 160, depth: 0.75, range: '3200–3550' },
  ohAcid: { id: 'ohAcid', bond: 'O–H (carboxylic acid), very broad', at: 2950, width: 380, depth: 0.6, range: '2500–3300' },
  nh: { id: 'nh', bond: 'N–H, sharper', at: 3380, width: 50, depth: 0.45, range: '3300–3500' },
  chSp3: { id: 'chSp3', bond: 'C–H (sp³)', at: 2930, width: 50, depth: 0.6, range: '2850–3000' },
  chSp2: { id: 'chSp2', bond: 'C–H (sp²)', at: 3080, width: 25, depth: 0.3, range: '3000–3100' },
  chSp: { id: 'chSp', bond: '≡C–H (sp), sharp', at: 3300, width: 20, depth: 0.7, range: '≈3300' },
  chAld: { id: 'chAld', bond: 'C–H of aldehyde (pair)', at: 2720, width: 20, depth: 0.3, range: '2700–2850' },
  cn: { id: 'cn', bond: 'C≡N', at: 2250, width: 18, depth: 0.55, range: '2210–2260' },
  cc3: { id: 'cc3', bond: 'C≡C', at: 2120, width: 18, depth: 0.35, range: '2100–2260' },
  coKetone: { id: 'coKetone', bond: 'C=O (ketone)', at: 1715, width: 22, depth: 0.95, range: '≈1715' },
  coAld: { id: 'coAld', bond: 'C=O (aldehyde)', at: 1725, width: 22, depth: 0.95, range: '≈1725' },
  coEster: { id: 'coEster', bond: 'C=O (ester)', at: 1740, width: 22, depth: 0.95, range: '1735–1750' },
  coAcid: { id: 'coAcid', bond: 'C=O (carboxylic acid)', at: 1710, width: 25, depth: 0.95, range: '≈1710' },
  coAmide: { id: 'coAmide', bond: 'C=O (amide)', at: 1660, width: 25, depth: 0.9, range: '1650–1690' },
  cc2: { id: 'cc2', bond: 'C=C', at: 1645, width: 18, depth: 0.35, range: '1620–1680' },
  co: { id: 'co', bond: 'C–O', at: 1100, width: 40, depth: 0.6, range: '1000–1300' },
}

export const IR_COMPOUNDS: { id: string; name: string; group: string; bands: string[] }[] = [
  { id: 'hexane', name: 'Hexane', group: 'Alkane', bands: ['chSp3'] },
  { id: 'hexene', name: '1-Hexene', group: 'Alkene', bands: ['chSp3', 'chSp2', 'cc2'] },
  { id: 'hexyne', name: '1-Hexyne', group: 'Terminal alkyne', bands: ['chSp3', 'chSp', 'cc3'] },
  { id: 'ethanol', name: 'Ethanol', group: 'Alcohol', bands: ['ohAlcohol', 'chSp3', 'co'] },
  { id: 'acetone', name: 'Acetone', group: 'Ketone', bands: ['chSp3', 'coKetone'] },
  { id: 'propanal', name: 'Propanal', group: 'Aldehyde', bands: ['chSp3', 'chAld', 'coAld'] },
  { id: 'aceticAcid', name: 'Acetic acid', group: 'Carboxylic acid', bands: ['ohAcid', 'coAcid', 'co'] },
  { id: 'ethylAcetate', name: 'Ethyl acetate', group: 'Ester', bands: ['chSp3', 'coEster', 'co'] },
  { id: 'propylamine', name: 'Propylamine', group: 'Amine', bands: ['nh', 'chSp3'] },
  { id: 'acetamide', name: 'Acetamide', group: 'Amide', bands: ['nh', 'coAmide'] },
  { id: 'acetonitrile', name: 'Acetonitrile', group: 'Nitrile', bands: ['chSp3', 'cn'] },
]

/** Schematic transmittance (%) at wavenumber w: Lorentzian dips from textbook band positions. */
export function transmittance(bands: string[], w: number): number {
  let t = 1
  for (const id of bands) {
    const b = IR_BANDS[id]
    const z = (w - b.at) / b.width
    t *= 1 - b.depth / (1 + z * z)
  }
  return t * 100
}

/** Which listed band (if any) is centred nearest to w, within its width. */
export function bandAt(bands: string[], w: number): IrBand | null {
  let best: IrBand | null = null
  let gap = Infinity
  for (const id of bands) {
    const b = IR_BANDS[id]
    const d = Math.abs(w - b.at)
    if (d <= Math.max(b.width * 1.5, 40) && d < gap) {
      best = b
      gap = d
    }
  }
  return best
}

/** n + 1 rule: relative line intensities (Pascal's triangle) for n equivalent neighbours. */
export function multiplet(n: number): number[] {
  let row = [1]
  for (let i = 0; i < n; i++) row = row.map((v, k) => v + (row[k - 1] ?? 0)).concat(1)
  return row
}

export const MULTIPLET_NAMES = ['singlet', 'doublet', 'triplet', 'quartet', 'quintet', 'sextet', 'septet']

/** ¹H NMR chemical shift ranges (ppm), textbook values. */
export const NMR_SHIFTS: { env: string; lo: number; hi: number }[] = [
  { env: 'Alkyl C–H', lo: 0.9, hi: 1.8 },
  { env: 'H next to C=O (α-H)', lo: 2.0, hi: 2.7 },
  { env: 'H on C next to O or halogen', lo: 3.3, hi: 4.5 },
  { env: 'Vinyl C=C–H', lo: 4.5, hi: 6.5 },
  { env: 'Aromatic Ar–H', lo: 6.5, hi: 8.0 },
  { env: 'Aldehyde CHO', lo: 9.0, hi: 10.0 },
  { env: 'Carboxylic acid COOH', lo: 10.5, hi: 12.0 },
]

/** Degrees of unsaturation: (2C + 2 + N − H − X) / 2. */
export const unsaturation = (C: number, H: number, N = 0, X = 0) => (2 * C + 2 + N - H - X) / 2

// ---------- Acidity ----------

export interface Acid {
  id: string
  formula: string
  name: string
  pKa: number
  /** For conjugate acids of bases: the base itself. */
  base?: string
}

/** Approximate pKa values (water; very weak acids extrapolated), from standard textbook tables. */
export const ACIDS: Record<string, Acid> = {
  HI: { id: 'HI', formula: 'HI', name: 'Hydroiodic acid', pKa: -10 },
  HBr: { id: 'HBr', formula: 'HBr', name: 'Hydrobromic acid', pKa: -9 },
  HCl: { id: 'HCl', formula: 'HCl', name: 'Hydrochloric acid', pKa: -7 },
  HF: { id: 'HF', formula: 'HF', name: 'Hydrofluoric acid', pKa: 3.2 },
  H2O: { id: 'H2O', formula: 'H₂O', name: 'Water', pKa: 15.7 },
  NH3: { id: 'NH3', formula: 'NH₃', name: 'Ammonia (as an acid)', pKa: 38 },
  CH4: { id: 'CH4', formula: 'CH₄', name: 'Methane', pKa: 50 },
  acetic: { id: 'acetic', formula: 'CH₃COOH', name: 'Acetic acid', pKa: 4.76 },
  fluoroacetic: { id: 'fluoroacetic', formula: 'FCH₂COOH', name: 'Fluoroacetic acid', pKa: 2.59 },
  chloroacetic: { id: 'chloroacetic', formula: 'ClCH₂COOH', name: 'Chloroacetic acid', pKa: 2.87 },
  dichloroacetic: { id: 'dichloroacetic', formula: 'Cl₂CHCOOH', name: 'Dichloroacetic acid', pKa: 1.35 },
  trichloroacetic: { id: 'trichloroacetic', formula: 'Cl₃CCOOH', name: 'Trichloroacetic acid', pKa: 0.66 },
  phenol: { id: 'phenol', formula: 'C₆H₅OH', name: 'Phenol', pKa: 10.0 },
  nitrophenol: { id: 'nitrophenol', formula: 'p-O₂N–C₆H₄OH', name: 'p-Nitrophenol', pKa: 7.15 },
  cresol: { id: 'cresol', formula: 'p-CH₃–C₆H₄OH', name: 'p-Cresol', pKa: 10.26 },
  ethanol: { id: 'ethanol', formula: 'CH₃CH₂OH', name: 'Ethanol', pKa: 16 },
  tbutanol: { id: 'tbutanol', formula: '(CH₃)₃COH', name: 'tert-Butanol', pKa: 18 },
  ethane: { id: 'ethane', formula: 'CH₃CH₃', name: 'Ethane (sp³ C–H)', pKa: 50 },
  ethene: { id: 'ethene', formula: 'CH₂=CH₂', name: 'Ethene (sp² C–H)', pKa: 44 },
  ethyne: { id: 'ethyne', formula: 'HC≡CH', name: 'Ethyne (sp C–H)', pKa: 25 },
  acetone: { id: 'acetone', formula: 'CH₃COCH₃', name: 'Acetone (α-H)', pKa: 19.3 },
  ammonium: { id: 'ammonium', formula: 'NH₄⁺', name: 'Ammonium', pKa: 9.25, base: 'NH₃' },
  methylammonium: { id: 'methylammonium', formula: 'CH₃NH₃⁺', name: 'Methylammonium', pKa: 10.6, base: 'CH₃NH₂' },
  anilinium: { id: 'anilinium', formula: 'C₆H₅NH₃⁺', name: 'Anilinium', pKa: 4.6, base: 'C₆H₅NH₂ (aniline)' },
  pyridinium: { id: 'pyridinium', formula: 'C₅H₅NH⁺', name: 'Pyridinium', pKa: 5.2, base: 'C₅H₅N (pyridine)' },
  H2S: { id: 'H2S', formula: 'H₂S', name: 'Hydrogen sulfide', pKa: 7.0 },
  methanethiol: { id: 'methanethiol', formula: 'CH₃SH', name: 'Methanethiol', pKa: 10.4 },
}

export interface Trend {
  id: string
  label: string
  factor: string
  acids: string[]
  lesson: string
}

export const TRENDS: Trend[] = [
  { id: 'size', label: 'Down a group (HF → HI)', factor: 'Atom size', acids: ['HF', 'HCl', 'HBr', 'HI'], lesson: 'Bigger atoms spread the negative charge over more volume, so I⁻ is the most stable base and HI the strongest acid, even though F is the most electronegative.' },
  { id: 'row', label: 'Across a row (CH₄ → HF)', factor: 'Electronegativity', acids: ['CH4', 'NH3', 'H2O', 'HF'], lesson: 'Across a row the atoms are similar in size, so electronegativity rules: F holds a negative charge best.' },
  { id: 'induction', label: 'Haloacetic acids', factor: 'Induction', acids: ['acetic', 'chloroacetic', 'dichloroacetic', 'trichloroacetic'], lesson: 'Each Cl pulls electron density away through the σ bonds and stabilises the carboxylate. More halogens and closer halogens mean a stronger acid.' },
  { id: 'resonance', label: 'Alcohol vs phenol vs acid', factor: 'Resonance', acids: ['ethanol', 'phenol', 'acetic'], lesson: 'Phenoxide spreads its charge into the ring; carboxylate spreads it over two equivalent oxygens, which is even better.' },
  { id: 'phenols', label: 'Substituted phenols', factor: 'Resonance + induction', acids: ['cresol', 'phenol', 'nitrophenol'], lesson: 'An electron-withdrawing NO₂ para to the OH stabilises phenoxide by resonance (stronger acid); an electron-donating CH₃ does the opposite.' },
  { id: 'orbital', label: 'Hybridisation of C–H', factor: 'Orbital (s character)', acids: ['ethane', 'ethene', 'ethyne'], lesson: 'More s character (sp 50%, sp² 33%, sp³ 25%) holds the lone pair closer to the nucleus, so the sp carbanion is the most stable.' },
  { id: 'bases', label: 'Amine basicity (conjugate acids)', factor: 'Lone-pair availability', acids: ['anilinium', 'pyridinium', 'ammonium', 'methylammonium'], lesson: 'A higher conjugate-acid pKa means a stronger base. Alkyl groups donate electrons (methylamine strongest); in aniline the lone pair is delocalised into the ring (weakest).' },
]

/** K for HA + B⁻ ⇌ A⁻ + HB, from the two pKa values. */
export const acidBaseK = (pKaAcid: number, pKaConjAcidOfBase: number) => 10 ** (pKaConjAcidOfBase - pKaAcid)
