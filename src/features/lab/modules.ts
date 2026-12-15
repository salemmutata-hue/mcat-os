import { aminoCharge } from './biochem/aminoAcids'
import { inhibition, lineweaverModule, michaelis } from './biochem/enzymes'
import { hemoglobin } from './biochem/hemoglobin'
import { metabolicRegulation } from './biochem/metabolic'
import { proteinStructure } from './biochem/protein'
import type { LabModule, LabSubject } from './types'

export const SUBJECTS: { id: LabSubject; label: string; emoji: string; tint: number; planned: string[] }[] = [
  { id: 'biochem', label: 'Biochemistry', emoji: '🧬', tint: 5, planned: [] },
  { id: 'genchem', label: 'General Chemistry', emoji: '⚗️', tint: 1, planned: ['Acid-base equilibrium', 'Titration curves', 'Buffers', 'Chemical equilibrium', "Le Chatelier's principle", 'Gas laws', 'Thermodynamics', 'Electrochemistry'] },
  { id: 'physics', label: 'Physics', emoji: '🧲', tint: 4, planned: ['Electrical circuits', 'Fluid dynamics', 'Optics', 'Lenses and mirrors', 'Waves and sound', 'Forces and motion', 'Work and energy', 'Pressure and buoyancy'] },
  { id: 'orgo', label: 'Organic Chemistry', emoji: '🧪', tint: 6, planned: ['Molecular geometry', 'Stereochemistry', 'Functional group identification', 'Reaction recognition', 'Spectroscopy interpretation', 'Acidity and basicity trends'] },
  { id: 'bio', label: 'Biology', emoji: '🫀', tint: 7, planned: ['Membrane transport', 'Osmosis', 'Cardiovascular physiology', 'Endocrine feedback', 'Respiratory physiology', 'Kidney physiology'] },
  { id: 'psychsoc', label: 'Psychology & Sociology', emoji: '🧠', tint: 3, planned: ['Classical conditioning', 'Operant conditioning', 'Memory', 'Cognitive biases', 'Research methods', 'Social interaction scenarios'] },
]

export const LAB_MODULES: LabModule[] = [michaelis, inhibition, lineweaverModule, proteinStructure, aminoCharge, metabolicRegulation, hemoglobin]

export const labModule = (id: string | undefined) => LAB_MODULES.find((m) => m.id === id)
export const modulesFor = (subject: LabSubject) => LAB_MODULES.filter((m) => m.subject === subject)
