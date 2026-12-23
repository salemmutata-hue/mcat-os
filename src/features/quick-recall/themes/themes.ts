import { EQUATIONS } from '@/features/equations/equations'
import { hash, type Fact, type FactSet } from '../facts'
import { describeImage, type Setup } from './optics'
import { ACIDS_BASES, AMINO, CONJUGATES, DEVICES, FIRST_OUT, GROUP_REACTIONS, GROUPS, IUPAC, LAB, OPTICS_SIGNS, PEAKS, PREFIXES, REACTIONS, REAGENTS, UNITS } from './tables'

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

const TOPIC_CODE: Record<string, string> = {
  Kinematics: '4A.1', Forces: '4A.2', Energy: '4A.5', Fluids: '4B.1', Electricity: '4C.1', Circuits: '4C.2', Magnetism: '4C.3', Waves: '4A.6', Sound: '4D.1', Light: '4D.2',
  Optics: '4D.4', Thermodynamics: '5E.3', Nuclear: '4E.1', Gases: '4B.3', 'Acids & bases': '5A.1', Thermochemistry: '5E.3', Electrochemistry: '4C.4', Kinetics: '5E.4', Solutions: '5A.3', Spectroscopy: '4D.3',
}
const EQUATION_CODE: Record<string, string> = { torque: '4A.3', work: '4A.4', power: '4A.4', snell: '4D.4' }
/** Names that would fit two equations on their own. */
const EQUATION_NAME: Record<string, string> = { hydrostatic: 'Pressure at a depth in a fluid', power: 'Mechanical power', work: 'Work by a constant force', voltage: 'Electric potential of a point charge, and work' }
export const equationRows = () =>
  EQUATIONS.filter((e) => e.section === 'phys' || e.section === 'chem').map((e) => [EQUATION_CODE[e.id] ?? TOPIC_CODE[e.topic], EQUATION_NAME[e.id] ?? e.name, `$${e.tex}`])

const SETUPS: [Setup['device'], number[]][] = [
  ['convex-lens', [3, 2, 1.5, 1, 0.5]],
  ['concave-mirror', [3, 2, 1.5, 1, 0.5]],
  ['concave-lens', [3, 0.5]],
  ['convex-mirror', [3, 0.5]],
]
const imageRows = SETUPS.flatMap(([device, distances]) => distances.map((distance) => ['4D.4', `@${device},${distance}`, describeImage({ device, distance })]))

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
      mode('lab', 'first', 'What comes out first?', 'Columns, plates and gels', rowsOf(FIRST_OUT), 1, 2),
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
]

export const themeById = (id: string | null) => THEMES.find((t) => t.id === id)
export const THEME_FACTS: Fact[] = THEMES.flatMap((t) => t.modes.flatMap((m) => m.facts))
