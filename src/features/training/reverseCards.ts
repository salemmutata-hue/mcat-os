import type { Flashcard, TrainingEntry } from '@/data/types'

/**
 * Reverse flashcards: you see the outcome (the answer) and build the
 * question: which mechanism produces it, and why. Built-in cards are
 * standard MCAT relationships written for MCAT OS; your own flashcards can
 * be played back-to-front too.
 */
export interface ReverseCard {
  id: string
  /** The outcome you are given. */
  answer: string
  /** The mechanism or question that produces it. */
  mechanism: string
  /** Why the mechanism gives this outcome. */
  why: string
  /** Ideas a full answer mentions; each entry lists words that count for it. */
  keys: { idea: string; words: string[] }[]
  code: string | null
}

const k = (idea: string, ...words: string[]) => ({ idea, words: words.length ? words : [idea] })

export const REVERSE_CARDS: ReverseCard[] = [
  { id: 'comp-inhib', code: '1A', answer: 'Apparent Km increases; Vmax is unchanged.', mechanism: 'A competitive inhibitor.', why: 'It binds the active site and competes with substrate. Enough substrate outcompetes it, so Vmax is still reached, but more substrate is needed for half-maximal rate (higher apparent Km).', keys: [k('competitive'), k('active site', 'active site', 'binding site'), k('outcompeted by more substrate', 'outcompete', 'more substrate', 'high substrate', 'excess substrate')] },
  { id: 'noncomp-inhib', code: '1A', answer: 'Vmax decreases; Km is unchanged.', mechanism: 'A (pure) noncompetitive inhibitor.', why: 'It binds an allosteric site on both E and ES equally, so substrate affinity is unchanged (same Km) but fewer enzyme molecules can work (lower Vmax). Adding substrate cannot overcome it.', keys: [k('noncompetitive', 'noncompetitive', 'non-competitive'), k('allosteric site', 'allosteric', 'other site', 'different site'), k('cannot be overcome by substrate', 'not overcome', "can't be overcome", 'cannot be overcome')] },
  { id: 'uncomp-inhib', code: '1A', answer: 'Km and Vmax both decrease by the same factor.', mechanism: 'An uncompetitive inhibitor.', why: 'It binds only the enzyme–substrate complex. Trapping ES pulls the binding equilibrium toward ES (apparent Km falls) while fewer complexes turn over (Vmax falls).', keys: [k('uncompetitive'), k('binds only ES', 'es complex', 'enzyme-substrate', 'enzyme substrate'), k('both fall', 'both decrease', 'parallel')] },
  { id: 'lb-y', code: '1A', answer: 'Lineweaver–Burk lines with and without the drug cross on the y-axis.', mechanism: 'Competitive inhibition.', why: 'The y-intercept is 1/Vmax. Same y-intercept = same Vmax; the steeper slope (Km/Vmax) shows the higher apparent Km.', keys: [k('competitive'), k('y-intercept is 1/Vmax', '1/vmax', 'y-intercept', 'y intercept', 'same vmax')] },
  { id: 'hb-right', code: '3B', answer: 'The oxygen–hemoglobin dissociation curve shifts right.', mechanism: 'Lower hemoglobin affinity for O₂: more CO₂, more H⁺ (lower pH), higher temperature or more 2,3-BPG, as in exercising muscle.', why: 'These stabilize the T (tense) state (Bohr effect), so hemoglobin unloads more O₂ to tissues at the same partial pressure.', keys: [k('lower affinity', 'affinity'), k('CO₂ / acid / temperature / 2,3-BPG', 'co2', 'h+', 'acid', 'ph', 'temperature', 'bpg'), k('more unloading', 'unload', 'release', 'tissue')] },
  { id: 'adh', code: '3B', answer: 'Plasma osmolarity rises and the urine becomes more concentrated.', mechanism: 'ADH (vasopressin) release from the posterior pituitary.', why: 'Osmoreceptors in the hypothalamus trigger ADH; it inserts aquaporins in the collecting duct so more water is reabsorbed.', keys: [k('ADH', 'adh', 'vasopressin'), k('aquaporins', 'aquaporin'), k('collecting duct', 'collecting duct')] },
  { id: 'graves', code: '3A', answer: 'TSH is low while T₄ is high.', mechanism: 'Primary hyperthyroidism (the thyroid itself overproduces, e.g. Graves disease).', why: 'High T₄ feeds back negatively on the hypothalamus and anterior pituitary, suppressing TRH and TSH.', keys: [k('primary / thyroid problem', 'primary', 'thyroid', 'graves'), k('negative feedback', 'negative feedback', 'feedback')] },
  { id: 'addison', code: '3A', answer: 'ACTH is high while cortisol is low.', mechanism: 'Primary adrenal insufficiency (Addison disease).', why: 'The adrenal cortex cannot make cortisol, so negative feedback is lost and the anterior pituitary keeps raising ACTH.', keys: [k('adrenal'), k('loss of negative feedback', 'feedback')] },
  { id: 'buffer-max', code: '5A', answer: 'A buffer resists pH change the most.', mechanism: 'pH = pKa, i.e. equal concentrations of the weak acid and its conjugate base.', why: 'With [A⁻] = [HA], the buffer can absorb added acid or base equally well; Henderson–Hasselbalch gives pH = pKa + log 1.', keys: [k('pH = pKa', 'pka'), k('equal acid and base', 'equal', '1:1', 'same concentration')] },
  { id: 'equiv-basic', code: '5A', answer: 'The pH at the equivalence point is above 7.', mechanism: 'A weak acid titrated with a strong base.', why: 'At equivalence all the acid is its conjugate base, which reacts with water to make OH⁻.', keys: [k('weak acid'), k('strong base'), k('conjugate base makes OH⁻', 'conjugate base', 'hydroly', 'oh-', 'oh⁻')] },
  { id: 'zero-order', code: '5E', answer: 'Doubling [B] does not change the reaction rate.', mechanism: 'The reaction is zero order in B.', why: 'B does not appear in the rate law: it is not in the rate-determining step (or is in large excess / the catalyst is saturated).', keys: [k('zero order', 'zero order', 'zero-order', '0 order'), k('rate-determining step / rate law', 'rate-determining', 'rate determining', 'rate law', 'slow step')] },
  { id: 'entropy-driven', code: '5E', answer: 'Spontaneous at high temperature but not at low temperature.', mechanism: 'ΔH > 0 and ΔS > 0 (entropy-driven).', why: 'ΔG = ΔH − TΔS: only when T is large enough does −TΔS outweigh the positive ΔH.', keys: [k('endothermic (ΔH > 0)', 'endothermic', 'δh > 0', 'dh > 0', 'positive δh', 'positive enthalpy', 'h positive', 'δh positive'), k('entropy increases (ΔS > 0)', 'entropy', 'δs > 0', 'ds > 0', 'positive δs')] },
  { id: 'sn2', code: '5D', answer: 'Product with inverted configuration; rate depends on both substrate and nucleophile.', mechanism: 'SN2 reaction.', why: 'One concerted step with backside attack of the nucleophile, so the stereocenter inverts and both species are in the rate law. Favored by primary substrates and strong nucleophiles.', keys: [k('SN2', 'sn2'), k('backside attack', 'backside', 'back side'), k('one concerted step', 'concerted', 'one step', 'single step')] },
  { id: 'sn1', code: '5D', answer: 'A racemic mixture forms from a chiral tertiary alkyl halide; rate depends only on the substrate.', mechanism: 'SN1 reaction.', why: 'The leaving group leaves first to form a planar carbocation (rate-determining, unimolecular); the nucleophile attacks either face.', keys: [k('SN1', 'sn1'), k('carbocation'), k('planar / either face', 'planar', 'either side', 'either face', 'both sides', 'both faces')] },
  { id: 'virtual-small', code: '4D', answer: 'The image is always virtual, upright and smaller, wherever the object is.', mechanism: 'A diverging lens or a convex mirror.', why: 'Both spread light out, so rays never converge to a real image; the virtual image sits between the optic and its focal point.', keys: [k('diverging lens / convex mirror', 'diverging', 'concave lens', 'convex mirror')] },
  { id: 'poiseuille', code: '4B', answer: 'Flow through a vessel drops to 1/16 of its value.', mechanism: 'The vessel radius was halved (Poiseuille: Q ∝ r⁴).', why: 'Flow scales with the fourth power of radius: (1/2)⁴ = 1/16, with pressure, length and viscosity unchanged.', keys: [k('radius', 'radius'), k('fourth power', 'r4', 'r^4', 'r⁴', 'fourth'), k('halved', 'half', 'halved')] },
  { id: 'series', code: '4C', answer: 'The same current flows through every resistor.', mechanism: 'The resistors are in series.', why: 'There is only one path for charge, so current is the same everywhere; voltage divides in proportion to resistance.', keys: [k('series'), k('one path', 'one path', 'single path')] },
  { id: 'hyperpol', code: '3A', answer: 'The membrane potential briefly becomes more negative than resting.', mechanism: 'Hyperpolarization, mainly from K⁺ leaving through slow voltage-gated K⁺ channels after an action potential.', why: 'K⁺ channels stay open a little too long, so the inside overshoots toward K⁺’s equilibrium potential (about −90 mV).', keys: [k('hyperpolarization', 'hyperpolariz'), k('K⁺ leaves', 'k+', 'k⁺', 'potassium'), k('channels slow to close', 'slow', 'stay open', 'remain open', 'voltage-gated')] },
  { id: 'neg-reinf', code: '7C', answer: 'A behavior becomes more frequent after it removes an unpleasant stimulus.', mechanism: 'Negative reinforcement (operant conditioning).', why: '“Reinforcement” means the behavior increases; “negative” means something is taken away (e.g. taking aspirin removes a headache).', keys: [k('negative reinforcement'), k('removal of something unpleasant', 'remov', 'taken away', 'take away')] },
  { id: 'neg-punish', code: '7C', answer: 'A behavior becomes less frequent after it costs a pleasant stimulus.', mechanism: 'Negative punishment (operant conditioning).', why: '“Punishment” means the behavior decreases; “negative” means something desirable is removed (e.g. losing phone time).', keys: [k('negative punishment'), k('removal of something pleasant', 'remov', 'taken away', 'take away', 'lose', 'loss')] },
  { id: 'reliable-invalid', code: null, answer: 'A test gives the same score every time, but does not measure what it claims to.', mechanism: 'High reliability, low validity.', why: 'Reliability is consistency; validity is measuring the intended construct. A measure can be reliable without being valid, but not valid without being reliable.', keys: [k('reliable', 'reliab'), k('not valid', 'valid')] },
  { id: 'proactive', code: '6B', answer: 'Something learned earlier makes it harder to learn or recall something new.', mechanism: 'Proactive interference.', why: 'Old memories act forward (pro-) on new learning, e.g. your old phone number intruding when you try to recall the new one. Retroactive is the reverse.', keys: [k('proactive')] },
  { id: 'x-recessive', code: '1C', answer: 'A trait shows up mostly in males, passed from unaffected mothers to sons; never father to son.', mechanism: 'X-linked recessive inheritance.', why: 'Males have one X, so one recessive allele shows; carrier mothers pass it to half their sons; fathers give sons a Y, not an X.', keys: [k('X-linked', 'x-linked', 'x linked', 'sex-linked'), k('recessive'), k('carrier mother', 'carrier')] },
  { id: 'nonsense', code: '1B', answer: 'A point mutation produces a much shorter, nonfunctional protein.', mechanism: 'A nonsense mutation (a codon becomes a stop codon).', why: 'Translation ends early at the premature stop codon, so the protein is truncated.', keys: [k('nonsense'), k('premature stop codon', 'stop codon', 'premature stop', 'stop'), k('truncated', 'truncat', 'shorter', 'early')] },
  { id: 'fasting-glucose', code: '1D', answer: 'Blood glucose stays steady after 12 hours without food.', mechanism: 'Glucagon (and falling insulin) drive liver glycogenolysis and gluconeogenesis.', why: 'Glucagon acts on hepatocytes through cAMP to break down glycogen and make new glucose from lactate, glycerol and amino acids.', keys: [k('glucagon'), k('glycogenolysis', 'glycogenolysis', 'glycogen breakdown', 'break down glycogen'), k('gluconeogenesis'), k('liver', 'liver', 'hepat')] },
  { id: 'surfactant', code: '3B', answer: 'A premature infant’s alveoli collapse; lung compliance is low.', mechanism: 'Not enough surfactant from type II alveolar cells.', why: 'Surfactant lowers surface tension in the alveoli; without it, small alveoli collapse and the lungs are stiff.', keys: [k('surfactant'), k('surface tension'), k('type II cells', 'type ii', 'type 2', 'pneumocyte')] },
  { id: 'resp-comp', code: '3B', answer: 'Blood pH falls and the breathing rate rises.', mechanism: 'Respiratory compensation for metabolic acidosis.', why: 'Faster breathing blows off CO₂, shifting CO₂ + H₂O ⇌ H₂CO₃ ⇌ H⁺ + HCO₃⁻ left and lowering [H⁺].', keys: [k('compensation', 'compensat'), k('blow off CO₂', 'co2', 'co₂', 'carbon dioxide'), k('bicarbonate buffer', 'bicarbonate', 'hco3', 'carbonic acid')] },
  { id: 'facilitated', code: '2A', answer: 'A molecule moves down its gradient without ATP, and its rate levels off at high concentration.', mechanism: 'Facilitated diffusion through a carrier protein.', why: 'No energy is used (down the gradient), but carriers are limited: once they are all busy the rate saturates, like Vmax.', keys: [k('facilitated diffusion', 'facilitated'), k('carrier protein', 'carrier', 'transporter', 'channel'), k('saturation', 'saturat')] },
  { id: 'bp-elev', code: '5A', answer: 'Adding a nonvolatile solute raises the boiling point of water.', mechanism: 'Boiling point elevation, a colligative property: ΔTb = i·Kb·m.', why: 'Solute particles lower the vapor pressure, so a higher temperature is needed for vapor pressure to equal atmospheric pressure. It depends on the number of particles, not their identity.', keys: [k('colligative'), k('vapor pressure lowered', 'vapor pressure', 'vapour pressure'), k('number of particles', 'particles', "van 't hoff", 'van t hoff')] },
  { id: 'ir-oh', code: '4D', answer: 'An IR spectrum shows a broad, strong peak around 3200–3550 cm⁻¹.', mechanism: 'An O–H group (alcohol), broadened by hydrogen bonding.', why: 'O–H stretches absorb in that range; hydrogen bonding spreads the frequencies into a broad band. (Carboxylic acid O–H is even broader, 2500–3300 cm⁻¹.)', keys: [k('O–H / alcohol', 'o-h', 'o–h', 'alcohol', 'hydroxyl'), k('hydrogen bonding', 'hydrogen bond', 'h-bond', 'h bond')] },
]

export type ReverseGrade = 'nailed' | 'partly' | 'missed'

export const GRADE_LABEL: Record<ReverseGrade, { label: string; tint: string }> = {
  nailed: { label: '✅ Nailed it', tint: 'bg-tint-5-soft text-tint-5' },
  partly: { label: '🟡 Partly', tint: 'bg-tint-6-soft text-tint-6' },
  missed: { label: '❌ Missed', tint: 'bg-tint-7-soft text-tint-7' },
}

/** Which key ideas appear in what you wrote (a simple word match, not a judgement). */
export function keyHits(text: string, keys: ReverseCard['keys']): boolean[] {
  const t = ` ${text.toLowerCase().replace(/\s+/g, ' ')} `
  return keys.map((key) => key.words.some((w) => t.includes(w.toLowerCase())))
}

/** A user flashcard turned around: its back is the given answer, its front the question to build. */
export function fromFlashcard(c: Pick<Flashcard, 'id' | 'front' | 'back' | 'category_code'>): ReverseCard {
  return { id: `card:${c.id}`, answer: c.back, mechanism: c.front, why: '', keys: [], code: c.category_code }
}

/** Your own cards that work in reverse: short text both sides, no images or cloze. */
export function reversible(cards: Flashcard[]): Flashcard[] {
  return cards.filter((c) => !c.suspended && c.front.trim().length > 3 && c.back.trim().length > 3 && c.back.length <= 400 && !/<img|\{\{c\d+::|\[sound:/i.test(c.front + c.back))
}

/** Last grade per card from the training log (newest first in `entries`). */
export function lastGrades(entries: Pick<TrainingEntry, 'kind' | 'question_ref' | 'data' | 'created_at'>[]): Map<string, { grade: ReverseGrade; at: string }> {
  const out = new Map<string, { grade: ReverseGrade; at: string }>()
  for (const e of entries) {
    const g = (e.data as { grade?: unknown }).grade
    if (e.kind !== 'reverse' || !e.question_ref || out.has(e.question_ref) || (g !== 'nailed' && g !== 'partly' && g !== 'missed')) continue
    out.set(e.question_ref, { grade: g, at: e.created_at })
  }
  return out
}

/** Order to study: never seen, then missed, then partly, then nailed (oldest first within each). */
export function reverseQueue(cards: ReverseCard[], grades: Map<string, { grade: ReverseGrade; at: string }>): ReverseCard[] {
  const rank = (id: string) => {
    const g = grades.get(id)
    return g ? { missed: 1, partly: 2, nailed: 3 }[g.grade] : 0
  }
  return [...cards].sort((a, b) => rank(a.id) - rank(b.id) || (grades.get(a.id)?.at ?? '').localeCompare(grades.get(b.id)?.at ?? ''))
}
