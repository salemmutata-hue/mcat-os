import { EQUATIONS } from '@/features/equations/equations'
import { hash, type Fact, type FactSet } from '../facts'
import { describeImage, type Setup } from './optics'
import {
  ACIDS_BASES,
  AMINO,
  BLOCKERS,
  CONJUGATES,
  DEVICES,
  ENDOCRINE_DISEASE,
  FIRST_OUT,
  GROUP_REACTIONS,
  GROUPS,
  HORMONE_DRAWINGS,
  HORMONES,
  IUPAC,
  LAB,
  METABOLITES,
  OPTICS_SIGNS,
  PATHWAY,
  PEAKS,
  PLACES,
  PREFIXES,
  RATE_LIMITING,
  REACTIONS,
  REAGENTS,
  SIDE_STEPS,
  SWITCHES,
  TO_GLUCOSE,
  TRIGGERS,
  UNITS,
} from './tables'
import {
  BRAIN_DAMAGE,
  CAPITAL,
  CLAIMS,
  DEVIANCE,
  DIAGNOSES,
  DISORDER_GROUPS,
  DRUGS,
  FOUR_BOXES,
  MIND_TWINS,
  NEXT_STAGE,
  NORMS,
  PEOPLE,
  PEOPLE_TWINS,
  REASONS,
  SCHEDULES,
  SLEEP,
  SOCIETY_TWINS,
  SOCIOLOGY,
  STAGES,
  STAGE_STORIES,
  STUDIES,
  TRANSMITTERS,
  WHOSE,
} from './mindTables'

/** One way to practise a theme, such as structure → name. */
export interface Mode {
  id: string
  title: string
  hint: string
  facts: Fact[]
}

/** A quiz about one kind of thing, across subtopics. */
export interface Theme {
  id: string
  title: string
  emoji: string
  tint: number
  blurb: string
  /** Shown under its own heading on the page. */
  psychSoc?: true
  modes: Mode[]
}

const rowsOf = (table: string) => table.trim().split('\n').map((l) => l.split(' | '))

/** The molecules of one side, without coefficients and conditions. */
const parts = (s: string) => s.replace(/ \{.+\}$/, '').split(' + ').map((p) => p.replace(/^\d /, ''))

/** `from` and `to` are columns of the table; 0 is the subtopic code. */
function mode(theme: string, id: string, title: string, hint: string, rows: string[][], from: number, to: number, reaction = false): Mode {
  const set: FactSet = { title, oneWay: true, facts: [] }
  const seen = new Set<string>()
  for (const row of rows) {
    const [code, front, back] = [row[0], row[from], row[to]]
    // A product that several reactions make is asked once, for the first of them.
    if (front === '-' || back === '-' || seen.has(front)) continue
    seen.add(front)
    set.facts.push({ id: `${code}:${hash(`${theme}|${id}|${front}`)}`, code, front, back, set })
  }
  if (reaction) {
    // A reaction that makes (part of) the same product would also be right, so it is never offered beside it.
    const productCol = Math.max(from, to)
    const product = new Map(rows.map((r) => [r[from], r[productCol]]))
    for (const f of set.facts) {
      const mine = parts(product.get(f.front)!)
      f.never = set.facts.filter((g) => g !== f && g.back !== f.back && parts(product.get(g.front)!).some((p) => mine.includes(p))).map((g) => g.back)
    }
  }
  return { id, title, hint, facts: set.facts }
}

/** Keeps two kinds of answers apart: a wrong choice is always of the same kind as the right one. */
function apart(m: Mode, kind: RegExp): Mode {
  for (const f of m.facts) f.never = m.facts.filter((g) => kind.test(g.back) !== kind.test(f.back)).map((g) => g.back)
  return m
}

/** Changes which wrong choices the cards with these left sides get. */
function adjust(m: Mode, fronts: string[], change: Pick<Fact, 'never' | 'lure'>): Mode {
  for (const f of m.facts) if (fronts.includes(f.front)) Object.assign(f, change)
  return m
}

/** Wrong choices come from the same group only, such as the same theorist's stages. */
function within(m: Mode, group: (f: Fact) => string): Mode {
  for (const f of m.facts) f.never = m.facts.filter((g) => group(g) !== group(f)).map((g) => g.back)
  return m
}
/**
 * Pairs where one could pass for the other. Two answers are never offered
 * together. A card and an answer: only that card goes without that answer.
 */
function clash(m: Mode, pairs: string[]): Mode {
  const sides = pairs.map((p) => p.split(' / '))
  const answers = new Set(m.facts.map((f) => f.back))
  const is = (f: Fact, name: string) => f.front === name || f.back === name
  /** Whether card f must go without `other`. An answer that clashes with one card only doesn't. */
  const applies = (f: Fact, name: string, other: string) => f.front === name || (f.back === name && answers.has(other))
  for (const f of m.facts) {
    const no = m.facts.filter((g) => g.back !== f.back && sides.some(([a, b]) => (applies(f, a, b) && is(g, b)) || (applies(f, b, a) && is(g, a)))).map((g) => g.back)
    if (no.length) f.never = [...(f.never ?? []), ...no]
  }
  return m
}

const theorist = (f: Fact) => f.front.split(':')[0]

/** A story and its term; the look-alike (last column) is always one of the choices. */
function twins(id: string, title: string, hint: string, table: string): Mode {
  const rows = rowsOf(table)
  const m = mode('lookalikes', id, title, hint, rows, 1, 2)
  m.facts.forEach((f, i) => (f.lure = rows[i][3]))
  return m
}

const TOPIC_CODE: Record<string, string> = {
  Kinematics: '4A.1', Forces: '4A.2', Energy: '4A.5', Fluids: '4B.1', Electricity: '4C.1', Circuits: '4C.2', Magnetism: '4C.3', Waves: '4A.6', Sound: '4D.1', Light: '4D.2',
  Optics: '4D.4', Thermodynamics: '5E.3', Nuclear: '4E.1', Gases: '4B.3', 'Acids & bases': '5A.1', Thermochemistry: '5E.3', Electrochemistry: '4C.4', Kinetics: '5E.4', Solutions: '5A.3', Spectroscopy: '4D.3',
}
const EQUATION_CODE: Record<string, string> = { torque: '4A.3', work: '4A.4', momentum: '4A.2', power: '4A.4', snell: '4D.4' }
/** Names that would fit two equations on their own. */
const EQUATION_NAME: Record<string, string> = { 'kin-v': 'Velocity after a time t', hydrostatic: 'Pressure at a depth in a fluid', power: 'Mechanical power', work: 'Work by a constant force', voltage: 'Electric potential of a point charge, and work' }
export const equationRows = () =>
  EQUATIONS.filter((e) => e.section === 'phys' || e.section === 'chem').map((e) => [EQUATION_CODE[e.id] ?? TOPIC_CODE[e.topic], EQUATION_NAME[e.id] ?? e.name, `$${e.tex}`])

const SETUPS: [Setup['device'], number[]][] = [
  ['convex-lens', [3, 2, 1.5, 1, 0.5]],
  ['concave-mirror', [3, 2, 1.5, 1, 0.5]],
  ['concave-lens', [3, 0.5]],
  ['convex-mirror', [3, 0.5]],
]
const imageRows = SETUPS.flatMap(([device, distances]) => distances.map((distance) => ['4D.4', `@${device},${distance}`, describeImage({ device, distance })]))

/** Every step as "start → product", for naming the enzyme. */
const stepRows = rowsOf(`${PATHWAY.trim()}\n${SIDE_STEPS.trim()}`).map(([code, from, to, enzyme]) => [code, `${from} → ${to}`, enzyme])

export const THEMES: Theme[] = [
  {
    id: 'groups',
    title: 'Functional groups',
    emoji: '🧩',
    tint: 10,
    blurb: 'Spot each group in a drawing, name it, and see what it turns into.',
    modes: [
      mode('groups', 'name', 'Structure → Name', 'See a drawing, tap the group', rowsOf(GROUPS), 2, 1),
      mode('groups', 'draw', 'Name → Structure', 'See the name, tap the drawing', rowsOf(GROUPS), 1, 2),
      mode('groups', 'iupac', 'Structure → IUPAC', 'Name the whole molecule', rowsOf(IUPAC), 1, 2),
      mode('groups', 'iupac-draw', 'IUPAC → Structure', 'Find the molecule for a name', rowsOf(IUPAC), 2, 1),
      mode('groups', 'product', 'Reactants → Product', 'What does it turn into?', rowsOf(GROUP_REACTIONS), 1, 2, true),
      mode('groups', 'reactants', 'Product → Reactants', 'What was it made from?', rowsOf(GROUP_REACTIONS), 2, 1, true),
    ],
  },
  {
    id: 'reactions',
    title: 'Organic reactions',
    emoji: '⚗️',
    tint: 3,
    blurb: 'Aldol, Claisen, Fischer, Strecker and more, with real molecules.',
    modes: [
      mode('reactions', 'product', 'Reactants → Product', 'Work out what forms', rowsOf(REACTIONS), 1, 2, true),
      mode('reactions', 'reactants', 'Product → Reactants', 'Think backwards', rowsOf(REACTIONS), 2, 1, true),
      mode('reactions', 'name', 'Reactants → Reaction name', 'Recognize the reaction', rowsOf(REACTIONS), 1, 3),
      mode('reactions', 'reagent', 'Reagent → What it does', 'PCC, NaBH₄, LiAlH₄…', rowsOf(REAGENTS), 1, 2),
      mode('reactions', 'which', 'Job → Reagent', 'Pick the right bottle', rowsOf(REAGENTS), 2, 1),
    ],
  },
  {
    id: 'amino',
    title: 'Amino acids',
    emoji: '🧬',
    tint: 5,
    blurb: 'All 20: structures, codes and side chains.',
    modes: [
      mode('amino', 'name', 'Structure → Name', 'The side chain is colored', rowsOf(AMINO), 4, 1),
      mode('amino', 'draw', 'Name → Structure', 'Find the drawing', rowsOf(AMINO), 1, 4),
      mode('amino', 'one', 'Name → One letter', 'Lysine is K', rowsOf(AMINO), 1, 3),
      mode('amino', 'from-one', 'One letter → Name', 'K is lysine', rowsOf(AMINO), 3, 1),
      mode('amino', 'three', 'Name → Three letters', 'Lysine is Lys', rowsOf(AMINO), 1, 2),
      mode('amino', 'type', 'Structure → Side chain type', 'Nonpolar, polar, acidic, basic…', rowsOf(AMINO), 4, 5),
    ],
  },
  {
    id: 'metabolism',
    title: 'Metabolism',
    emoji: '🔥',
    tint: 7,
    blurb: 'Glycolysis, the citric acid cycle, fat and glycogen: steps, enzymes, switches.',
    modes: [
      // Pyruvate can also become oxaloacetate directly, to refill the cycle or make glucose.
      adjust(mode('metabolism', 'next', 'What comes next?', 'Glycolysis, then the citric acid cycle', rowsOf(PATHWAY), 1, 2), ['Pyruvate'], { never: ['Oxaloacetate'] }),
      mode('metabolism', 'enzyme', 'Step → Enzyme', 'Who does this step?', stepRows, 1, 2),
      mode('metabolism', 'draw', 'Structure → Name', 'Know the molecules by sight', rowsOf(METABOLITES), 1, 2),
      mode('metabolism', 'limit', 'Pathway → Rate-limiting enzyme', 'The step that sets the speed', rowsOf(RATE_LIMITING), 1, 2),
      mode('metabolism', 'switch', 'On or off?', 'What each signal does to the enzyme', rowsOf(SWITCHES), 1, 2),
      mode('metabolism', 'place', 'Where in the cell?', 'Cytosol, matrix or membrane', rowsOf(PLACES), 1, 2),
      mode('metabolism', 'glucose', 'Can it become glucose?', 'A favorite MCAT trap', rowsOf(TO_GLUCOSE), 1, 2),
      mode('metabolism', 'block', 'Poison → What it blocks', 'Rotenone, cyanide, DNP…', rowsOf(BLOCKERS), 1, 2),
    ],
  },
  {
    id: 'hormones',
    title: 'Hormones',
    emoji: '📣',
    tint: 11,
    blurb: 'Where each one is made, what it does, what sets it off.',
    modes: [
      mode('hormones', 'job', 'Hormone → Job', 'What does it do?', rowsOf(HORMONES), 1, 4),
      mode('hormones', 'which', 'Job → Hormone', 'Who does this?', rowsOf(HORMONES), 4, 1),
      // The posterior pituitary only stores and releases these two.
      adjust(mode('hormones', 'source', 'Hormone → Where it’s mainly made', 'Careful with ADH and oxytocin', rowsOf(HORMONES), 1, 2), ['ADH (vasopressin)', 'Oxytocin'], { lure: 'Posterior pituitary' }),
      mode('hormones', 'type', 'Peptide, steroid or amino acid?', 'The type decides how it acts', rowsOf(HORMONES), 1, 3),
      mode('hormones', 'trigger', 'Trigger → Hormone', 'What rises when this happens?', rowsOf(TRIGGERS), 1, 2),
      mode('hormones', 'draw', 'Structure → Name', 'Steroids and amino acid hormones', rowsOf(HORMONE_DRAWINGS), 1, 2),
      mode('hormones', 'disease', 'Condition → What’s wrong', 'Too much, too little or ignored', rowsOf(ENDOCRINE_DISEASE), 1, 2),
    ],
  },
  {
    id: 'equations',
    title: 'Units and equations',
    emoji: '📐',
    tint: 1,
    blurb: 'The formulas and units you must know without a sheet.',
    modes: [
      mode('equations', 'formula', 'Name → Equation', 'Find the formula', equationRows(), 1, 2),
      mode('equations', 'name', 'Equation → Name', 'What is this formula for?', equationRows(), 2, 1),
      mode('equations', 'unit', 'Quantity → Unit', 'Pressure is in pascals', rowsOf(UNITS), 1, 2),
      mode('equations', 'made', 'Unit → What it’s made of', 'A volt is a joule per coulomb', rowsOf(UNITS), 2, 3),
      mode('equations', 'prefix', 'Prefix → Power of ten', 'nano is 10⁻⁹', rowsOf(PREFIXES), 1, 2),
    ],
  },
  {
    id: 'lab',
    title: 'Lab techniques',
    emoji: '🧪',
    tint: 2,
    blurb: 'Separations, gels and spectra: which one, how, and what you see.',
    modes: [
      mode('lab', 'job', 'Job → Technique', 'Pick the right tool', rowsOf(LAB), 1, 2),
      mode('lab', 'how', 'Technique → How it works', 'The idea behind it', rowsOf(LAB), 2, 3),
      // On SDS-PAGE every protein is negative, so charge is never offered beside size or polarity.
      apart(mode('lab', 'first', 'What comes out first?', 'Columns, plates and gels', rowsOf(FIRST_OUT), 1, 2), /charged|acidic|basic/),
      mode('lab', 'peak', 'Peak → What it is', 'IR and ¹H NMR', rowsOf(PEAKS), 1, 2),
    ],
  },
  {
    id: 'acids',
    title: 'Strong acids and bases',
    emoji: '🍋',
    tint: 6,
    blurb: 'Know the strong ones cold; the rest are weak.',
    modes: [
      mode('acids', 'strong', 'Strong or weak?', 'Sort by the formula', rowsOf(ACIDS_BASES), 1, 3),
      mode('acids', 'name', 'Formula → Name', 'HClO₄ is perchloric acid', rowsOf(ACIDS_BASES), 1, 2),
      mode('acids', 'formula', 'Name → Formula', 'The other way round', rowsOf(ACIDS_BASES), 2, 1),
      mode('acids', 'conjugate', 'Acid → Conjugate base', 'Take away one H⁺', rowsOf(CONJUGATES), 1, 2),
    ],
  },
  {
    id: 'optics',
    title: 'Lenses and mirrors',
    emoji: '🔍',
    tint: 4,
    blurb: 'Read the drawing: which image forms, and with which sign?',
    modes: [
      mode('optics', 'image', 'Drawing → Image', 'Real or virtual? Bigger or smaller?', imageRows, 1, 2),
      mode('optics', 'which', 'Which lens or mirror?', 'From a drawing or a use', rowsOf(DEVICES), 1, 2),
      mode('optics', 'sign', 'Plus or minus?', 'Signs of f, i and m', rowsOf(OPTICS_SIGNS), 1, 2),
    ],
  },
  {
    id: 'thinkers',
    psychSoc: true,
    title: 'Who said it?',
    emoji: '🎓',
    tint: 8,
    blurb: 'The names of Psych/Soc: thinkers, famous studies and what each theory claims.',
    modes: [
      clash(mode('thinkers', 'who', 'Idea → Person', 'Whose idea is it?', rowsOf(PEOPLE), 2, 1), ['Skinner / Thorndike']),
      clash(mode('thinkers', 'idea', 'Person → Idea', 'Skinner, Goffman, Durkheim…', rowsOf(PEOPLE), 1, 2), ['Skinner / Thorndike']),
      clash(mode('thinkers', 'study', 'Study → What it showed', 'Asch, Milgram, Bobo and more', rowsOf(STUDIES), 1, 2), ['Ordinary people obey an authority very far / Roles and setting change behavior fast', 'Expectations can make themselves come true / A bad stereotype can lower a score by itself']),
      mode('thinkers', 'claim', 'Theory → Its claim', 'James-Lange or Cannon-Bard?', rowsOf(CLAIMS), 1, 2),
      mode('thinkers', 'theory', 'Claim → Theory', 'The other way round', rowsOf(CLAIMS), 2, 1),
    ],
  },
  {
    id: 'stages',
    psychSoc: true,
    title: 'Ages and stages',
    emoji: '🪜',
    tint: 9,
    blurb: 'Erikson, Piaget, Freud, Kohlberg, Marcia and Selye, step by step.',
    modes: [
      within(mode('stages', 'story', 'Story → Stage', 'Which stage is this person in?', rowsOf(STAGE_STORIES), 1, 2), theorist),
      within(mode('stages', 'age', 'Age → Stage', 'Know the ages cold', rowsOf(STAGES), 1, 2), theorist),
      within(mode('stages', 'next', 'What comes next?', 'Climb the ladder', rowsOf(NEXT_STAGE), 1, 2), theorist),
      within(mode('stages', 'level', 'Words → Level', 'Morals, identity and stress', rowsOf(REASONS), 1, 2), theorist),
      mode('stages', 'whose', 'Whose stage is it?', 'Sort them by theorist', rowsOf(WHOSE), 1, 2),
    ],
  },
  {
    id: 'lookalikes',
    psychSoc: true,
    title: 'Look-alike terms',
    emoji: '👯',
    tint: 12,
    blurb: 'Read a tiny story and pick the term. Its look-alike is always there to fool you.',
    modes: [
      clash(twins('mind', 'Mind and memory', 'Proactive or retroactive?', MIND_TWINS), ['Recall / Episodic memory', 'Recall / Semantic memory', 'Recall / Context effect', 'Recall / State-dependent memory', 'Recognition / Episodic memory', 'Recognition / Semantic memory', 'Recognition / Context effect', 'Recognition / State-dependent memory', 'Episodic memory / Context effect', 'Episodic memory / State-dependent memory', 'Assimilation / Generalization', 'Accommodation / Discrimination', 'Generalization / Availability heuristic', 'Generalization / Representativeness heuristic', 'Top-down processing / Context effect', 'Assimilation / Representativeness heuristic', 'Repression / Retrograde amnesia']),
      clash(twins('people', 'People and groups', 'Role strain or role conflict?', PEOPLE_TWINS), ['Conformity / Normative influence', 'Conformity / Informational influence', 'Groupthink / Conformity', 'Groupthink / Normative influence', 'Ethnocentrism / Prejudice', 'Self-fulfilling prophecy / Discrimination', 'Self-fulfilling prophecy / Prejudice', 'Normative influence / Front stage', 'Peripheral route / Normative influence', 'Peripheral route / Conformity', 'Bystander effect / Informational influence']),
      clash(twins('society', 'Society', 'Medicare or Medicaid?', SOCIETY_TWINS), ['Ethnicity / Subculture', 'Gentrification / Push factor', 'Suburbanization / Push factor', 'Suburbanization / Pull factor', 'Manifest function / Cultural transmission', 'Sect / Counterculture']),
      mode('lookalikes', 'boxes', 'Reinforcement or punishment?', 'Add or remove? More or less?', rowsOf(FOUR_BOXES), 1, 2),
      clash(mode('lookalikes', 'schedule', 'Which reward schedule?', 'Ratio or interval, fixed or variable', rowsOf(SCHEDULES), 1, 2), ['A pause after each reward, then fast work again / Fixed interval']),
    ],
  },
  {
    id: 'disorders',
    psychSoc: true,
    title: 'Brain and disorders',
    emoji: '🧠',
    tint: 10,
    blurb: 'Diagnoses from short stories, brain areas, messengers, drugs and sleep.',
    modes: [
      adjust(adjust(mode('disorders', 'story', 'Story → Diagnosis', 'Time and detail decide', rowsOf(DIAGNOSES), 1, 2), ['Ten days after the crash: nightmares and flashbacks'], { lure: 'Post-traumatic stress disorder' }), ['Half a year after the war: nightmares, flashbacks, jumps at noise'], { lure: 'Acute stress disorder' }),
      mode('disorders', 'group', 'Disorder → Its group', 'Where does DSM-5 put it?', rowsOf(DISORDER_GROUPS), 1, 2),
      clash(mode('disorders', 'damage', 'What’s lost → Where', 'Find the damaged area', rowsOf(BRAIN_DAMAGE), 1, 2), ['Suprachiasmatic nucleus / Hypothalamus']),
      clash(mode('disorders', 'messenger', 'Messenger → Job', 'Dopamine, GABA, serotonin…', rowsOf(TRANSMITTERS), 1, 2), ['Melatonin / Mood, sleep and appetite']),
      clash(mode('disorders', 'drug', 'Drug → Kind', 'Stimulant, depressant, opioid…', rowsOf(DRUGS), 1, 2), ['Opioid / Depressant']),
      clash(mode('disorders', 'sleep', 'Sign → Sleep stage', 'Spindles, delta waves, dreams', rowsOf(SLEEP), 1, 2), ['Theta waves, slow rolling eyes / N2', 'Beta waves / REM']),
    ],
  },
  {
    id: 'society',
    psychSoc: true,
    title: 'Sociology',
    emoji: '🏙️',
    tint: 3,
    blurb: 'Which theory is talking? Plus deviance, norms and kinds of capital.',
    modes: [
      clash(mode('society', 'theory', 'Statement → Theory', 'Who would say this?', rowsOf(SOCIOLOGY), 1, 2), ['Feminist theory / Conflict theory', 'Symbolic interactionism / Social constructionism', '“Why is housework seen as a woman’s job?” / Social constructionism']),
      clash(mode('society', 'deviance', 'Why did they break the rule?', 'Four explanations of deviance', rowsOf(DEVIANCE), 1, 2), ['Growing up among honest people keeps you honest, and the reverse / Social control theory', 'Teens in sports teams break fewer rules, since they have ties / Differential association', 'After the arrest nobody hires her, and she goes back to crime / Strain theory']),
      clash(mode('society', 'norms', 'Norms and sanctions', 'Folkway, more, taboo; formal or not', rowsOf(NORMS), 1, 2), ['Law / Formal negative sanction', 'Taboo / More (plural: mores)', 'Taboo / Law']),
      clash(mode('society', 'capital', 'Which kind of capital?', 'What you own, know, or who you know', rowsOf(CAPITAL), 1, 2), ['Human capital / Cultural capital']),
    ],
  },
]

export const themeById = (id: string | null) => THEMES.find((t) => t.id === id)
export const THEME_FACTS: Fact[] = THEMES.flatMap((t) => t.modes.flatMap((m) => m.facts))
