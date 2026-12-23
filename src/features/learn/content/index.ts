import { MAP_ENTRIES, type MapEntry } from '@/features/content-map/contentMap'
import { CONTENT_CATEGORIES } from '@/data/curriculum'
import { roadmapOrder } from '@/features/planner/schedule'
import type { LearnSubtopic } from '../types'
import { electronicStructure } from './electrons'
import { periodicGroups } from './groups'
import { atomicNucleus } from './nucleus'
import { aminoAcids } from './aminoacids'
import { nucleotides } from './nucleotides'
import { intermolecularForces } from './forces'
import { covalentBond } from './covalent'
import { proteinFunction } from './binding'
import { lipids } from './lipids'
import { sugars } from './sugars'
import { carbonyls } from './carbonyls'
import { alcohols } from './alcohols'
import { acids } from './acids'
import { derivatives } from './derivatives'
import { phenols } from './phenols'
import { heterocycles } from './heterocycles'
import { amino1a } from './amino1a'
import { structure1a } from './structure1a'
import { function1a } from './function1a'
import { enzymes } from './enzymes'
import { kinetics } from './kinetics'
import { electrostatics } from './electrostatics'
import { circuitElements } from './circuits'
import { magnetism } from './magnetism'
import { electrochem } from './electrochem'
import { nerve } from './nerve'
import { plasmaMembrane } from './membrane'
import { organelles } from './organelles'
import { cytoskeleton } from './cytoskeleton'
import { tissues } from './tissues'
import { motion } from './motion'
import { force } from './force'
import { equilibrium } from './equilibrium'
import { workTopic } from './work'
import { energy } from './energy'
import { waves } from './waves'
import { nervous } from './nervous'
import { neuron } from './neuron'
import { ionBattery } from './ionbattery'
import { signals } from './signals'
import { steroids } from './steroids'
import { glands } from './glands'
import { hormones } from './hormones'
import { acidbase } from './acidbase'
import { ions } from './ions'
import { solubilityTopic } from './solubility'
import { titration } from './titration'
import { biobehavior } from './biobehavior'
import { personality } from './personality'
import { disorders } from './disorders'
import { motivation } from './motivation'
import { attitudes } from './attitudes'
import { dna } from './dna'
import { repair } from './repair'
import { replication } from './replication'
import { geneticCode } from './code'
import { transcription } from './transcription'
import { translation } from './translation'
import { chromosomes } from './chromosomes'
import { operons } from './operons'
import { eukcontrol } from './eukcontrol'
import { biotech } from './biotech'
import { fluids } from './fluids'
import { circulation } from './circulation'
import { gases } from './gases'
import { protein3d } from './protein3d'
import { stoichiometry } from './stoichiometry'
import { periodicTrends } from './trends'

/** Every AAMC science subtopic in the order the course teaches it: the Knowledge Map's roadmap, starting with 4E. */
export const COURSE: MapEntry[] = roadmapOrder(CONTENT_CATEGORIES.map((c) => c.code)).flatMap((c) => MAP_ENTRIES.filter((e) => e.category === c))

/** Subtopics that have lessons. Add a new one here; the pages pick it up. */
const BUILT: LearnSubtopic[] = [atomicNucleus, electronicStructure, periodicGroups, periodicTrends, stoichiometry, covalentBond, intermolecularForces, nucleotides, aminoAcids, protein3d, proteinFunction, lipids, sugars, carbonyls, alcohols, acids, derivatives, phenols, heterocycles, amino1a, structure1a, function1a, enzymes, kinetics, electrostatics, circuitElements, magnetism, electrochem, nerve, plasmaMembrane, organelles, cytoskeleton, tissues, motion, force, equilibrium, workTopic, energy, waves, nervous, neuron, ionBattery, signals, steroids, glands, hormones, acidbase, ions, solubilityTopic, titration, biobehavior, personality, disorders, motivation, attitudes, dna, replication, repair, geneticCode, transcription, translation, chromosomes, operons, eukcontrol, biotech, fluids, circulation, gases]

const place = (code: string) => COURSE.findIndex((e) => e.code === code)
export const SUBTOPICS: LearnSubtopic[] = [...BUILT].sort((a, b) => place(a.code) - place(b.code))
export const learnSubtopic = (code: string | undefined) => SUBTOPICS.find((s) => s.code === code)
export const findLesson = (id: string | undefined) => {
  for (const sub of SUBTOPICS) {
    const i = sub.lessons.findIndex((l) => l.id === id)
    if (i >= 0) return { sub, lesson: sub.lessons[i], index: i }
  }
  return undefined
}
