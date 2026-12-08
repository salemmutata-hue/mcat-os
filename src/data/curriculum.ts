/**
 * Official MCAT content outline structure (AAMC "What's on the MCAT Exam?").
 * Sources: students-residents.aamc.org/media/9261/download (Bio/Biochem, Chem/Phys)
 * and /media/9036/download (Psych/Soc). Foundational concept titles here are
 * short labels; category titles are AAMC wording.
 *
 * This list is mirrored by the `content_categories` seed in
 * supabase/migrations/20261208000300_curriculum_topics_notes.sql. A test
 * checks that both stay identical.
 */

export type SectionId = 'cp' | 'cars' | 'bb' | 'ps'

export interface FoundationalConcept {
  number: number
  section: SectionId
  title: string
}

export interface ContentCategory {
  code: string
  concept: number
  title: string
}

export const FOUNDATIONAL_CONCEPTS: FoundationalConcept[] = [
  { number: 1, section: 'bb', title: 'Biomolecules and their roles in cell structure, function and life processes' },
  { number: 2, section: 'bb', title: 'Molecules, cells and organs interacting to carry out the functions of living organisms' },
  { number: 3, section: 'bb', title: 'Organ systems that sense the environment and maintain a stable internal environment' },
  { number: 4, section: 'cp', title: 'Physical principles of transport, sensing, signalling and response' },
  { number: 5, section: 'cp', title: 'Chemical interactions and reactions underlying molecular dynamics' },
  { number: 6, section: 'ps', title: 'Perceiving, thinking about, and reacting to the world' },
  { number: 7, section: 'ps', title: 'Influences on behavior and behavior change' },
  { number: 8, section: 'ps', title: 'Thinking about ourselves and others, and interacting' },
  { number: 9, section: 'ps', title: 'Cultural and social differences and well-being' },
  { number: 10, section: 'ps', title: 'Social stratification and access to resources' },
]

export const CONTENT_CATEGORIES: ContentCategory[] = [
  { code: '1A', concept: 1, title: 'Structure and function of proteins and their constituent amino acids' },
  { code: '1B', concept: 1, title: 'Transmission of genetic information from the gene to the protein' },
  { code: '1C', concept: 1, title: 'Transmission of heritable information from generation to generation and the processes that increase genetic diversity' },
  { code: '1D', concept: 1, title: 'Principles of bioenergetics and fuel molecule metabolism' },
  { code: '2A', concept: 2, title: 'Assemblies of molecules, cells, and groups of cells within single cellular and multicellular organisms' },
  { code: '2B', concept: 2, title: 'The structure, growth, physiology, and genetics of prokaryotes and viruses' },
  { code: '2C', concept: 2, title: 'Processes of cell division, differentiation, and specialization' },
  { code: '3A', concept: 3, title: 'Structure and functions of the nervous and endocrine systems and ways these systems coordinate the organ systems' },
  { code: '3B', concept: 3, title: 'Structure and integrative functions of the main organ systems' },
  { code: '4A', concept: 4, title: 'Translational motion, forces, work, energy, and equilibrium in living systems' },
  { code: '4B', concept: 4, title: 'Importance of fluids for the circulation of blood, gas movement, and gas exchange' },
  { code: '4C', concept: 4, title: 'Electrochemistry and electrical circuits and their elements' },
  { code: '4D', concept: 4, title: 'How light and sound interact with matter' },
  { code: '4E', concept: 4, title: 'Atoms, nuclear decay, electronic structure, and atomic chemical behavior' },
  { code: '5A', concept: 5, title: 'Unique nature of water and its solutions' },
  { code: '5B', concept: 5, title: 'Nature of molecules and intermolecular interactions' },
  { code: '5C', concept: 5, title: 'Separation and purification methods' },
  { code: '5D', concept: 5, title: 'Structure, function, and reactivity of biologically relevant molecules' },
  { code: '5E', concept: 5, title: 'Principles of chemical thermodynamics and kinetics' },
  { code: '6A', concept: 6, title: 'Sensing the environment' },
  { code: '6B', concept: 6, title: 'Making sense of the environment' },
  { code: '6C', concept: 6, title: 'Responding to the world' },
  { code: '7A', concept: 7, title: 'Individual influences on behavior' },
  { code: '7B', concept: 7, title: 'Social processes that influence human behavior' },
  { code: '7C', concept: 7, title: 'Attitude and behavior change' },
  { code: '8A', concept: 8, title: 'Self-identity' },
  { code: '8B', concept: 8, title: 'Social thinking' },
  { code: '8C', concept: 8, title: 'Social interactions' },
  { code: '9A', concept: 9, title: 'Understanding social structure' },
  { code: '9B', concept: 9, title: 'Demographic characteristics and processes' },
  { code: '10A', concept: 10, title: 'Social inequality' },
]

/** CARS is skill-based rather than content-based. */
export const CARS_SKILLS = [
  { code: 'CARS-1', title: 'Foundations of Comprehension' },
  { code: 'CARS-2', title: 'Reasoning Within the Text' },
  { code: 'CARS-3', title: 'Reasoning Beyond the Text' },
] as const

export const ALL_CATEGORY_CODES = [...CONTENT_CATEGORIES.map((c) => c.code), ...CARS_SKILLS.map((s) => s.code)]

export function categoryTitle(code: string): string {
  return CONTENT_CATEGORIES.find((c) => c.code === code)?.title ?? CARS_SKILLS.find((s) => s.code === code)?.title ?? code
}

export function sectionOfCategory(code: string): SectionId | null {
  if (code.startsWith('CARS')) return 'cars'
  const cat = CONTENT_CATEGORIES.find((c) => c.code === code)
  return cat ? (FOUNDATIONAL_CONCEPTS.find((f) => f.number === cat.concept)?.section ?? null) : null
}
