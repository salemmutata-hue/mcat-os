import { aminoCharge } from './biochem/aminoAcids'
import { inhibition, lineweaverModule, michaelis } from './biochem/enzymes'
import { hemoglobin } from './biochem/hemoglobin'
import { metabolicRegulation } from './biochem/metabolic'
import { proteinStructure } from './biochem/protein'
import { acidBase, buffers, titration } from './genchem/acidbase'
import { equilibrium, leChatelier } from './genchem/equilibrium'
import { electrochemistry, gasLaws, thermodynamics } from './genchem/gasThermoElectro'
import { cardiovascular, membrane, osmosis } from './bio/cellsHeart'
import { endocrine, kidneyModule, respiratory } from './bio/systems'
import { classical, memory, operant } from './psych/learning'
import { biases, research, social } from './psych/society'
import { circuits, fluids, buoyancy } from './physics/circuitsFluids'
import { forces, waves, workEnergy } from './physics/motion'
import { lenses, optics } from './physics/optics'
import { functionalGroups, reactions } from './orgo/reactions'
import { acidity, spectroscopy } from './orgo/spectraAcidity'
import { geometry, stereochemistry } from './orgo/structure'
import type { LabModule, LabSubject } from './types'

export const SUBJECTS: { id: LabSubject; label: string; emoji: string; tint: number; planned: string[] }[] = [
  { id: 'biochem', label: 'Biochemistry', emoji: '🧬', tint: 5, planned: [] },
  { id: 'genchem', label: 'General Chemistry', emoji: '⚗️', tint: 1, planned: [] },
  { id: 'physics', label: 'Physics', emoji: '🧲', tint: 4, planned: [] },
  { id: 'orgo', label: 'Organic Chemistry', emoji: '🧪', tint: 6, planned: [] },
  { id: 'bio', label: 'Biology', emoji: '🫀', tint: 7, planned: [] },
  { id: 'psychsoc', label: 'Psychology & Sociology', emoji: '🧠', tint: 3, planned: [] },
]

export const LAB_MODULES: LabModule[] = [michaelis, inhibition, lineweaverModule, proteinStructure, aminoCharge, metabolicRegulation, hemoglobin, acidBase, titration, buffers, equilibrium, leChatelier, gasLaws, thermodynamics, electrochemistry, circuits, fluids, buoyancy, optics, lenses, waves, forces, workEnergy, geometry, stereochemistry, functionalGroups, reactions, spectroscopy, acidity, membrane, osmosis, cardiovascular, endocrine, respiratory, kidneyModule, classical, operant, memory, biases, research, social]

export const labModule = (id: string | undefined) => LAB_MODULES.find((m) => m.id === id)
export const modulesFor = (subject: LabSubject) => LAB_MODULES.filter((m) => m.subject === subject)
