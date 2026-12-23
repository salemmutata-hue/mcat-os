/** Organelles: data for the 2A.2 lessons. Tested in src/__tests__/learn.test.tsx. */
export interface Organelle { id: string; name: string; tint: number; job: string; more: string }

export const ORGANELLES: Organelle[] = [
  { id: 'nucleus', name: 'Nucleus', tint: 2, job: 'Library', more: 'Keeps the DNA. Two membranes with pores. RNA is made and spliced here.' },
  { id: 'nucleolus', name: 'Nucleolus', tint: 7, job: 'Ribosome workshop', more: 'A dense spot in the nucleus, without a membrane. Makes rRNA and assembles ribosome subunits.' },
  { id: 'rer', name: 'Rough ER', tint: 5, job: 'Factory hall', more: 'Studded with ribosomes. Proteins for export, membranes and lysosomes are made and folded here.' },
  { id: 'ser', name: 'Smooth ER', tint: 4, job: 'Oil mill and detox', more: 'No ribosomes. Makes lipids, breaks down poisons, stores Ca²⁺ in muscle.' },
  { id: 'golgi', name: 'Golgi', tint: 6, job: 'Post office', more: 'Receives at the cis side, changes sugars, sorts, packs, ships from the trans side.' },
  { id: 'mito', name: 'Mitochondrion', tint: 7, job: 'Power plant', more: 'Two membranes, own DNA, own ribosomes. Makes most of the ATP.' },
  { id: 'lyso', name: 'Lysosome', tint: 12, job: 'Recycling yard', more: 'Acid inside. Enzymes that take everything apart.' },
  { id: 'perox', name: 'Peroxisome', tint: 1, job: 'Bomb squad', more: 'Makes hydrogen peroxide and destroys it at once with catalase. Shortens very long fatty acids.' },
]

/** Stations a protein passes, by its destination. */
export const ROUTES: Record<string, { label: string; stops: string[]; why: string }> = {
  out: { label: 'Out of the cell', stops: ['ribosome', 'rer', 'golgi', 'membrane'], why: 'Example: insulin. A signal sequence takes the ribosome to the rough ER.' },
  wall: { label: 'Plasma membrane', stops: ['ribosome', 'rer', 'golgi', 'membrane'], why: 'Example: a receptor. The same way, but it stays stuck in the membrane.' },
  lyso: { label: 'Lysosome', stops: ['ribosome', 'rer', 'golgi', 'lyso'], why: 'The Golgi attaches a tag: mannose-6-phosphate. Without the tag the enzymes are shipped outside by mistake.' },
  cytosol: { label: 'Cytosol', stops: ['ribosome'], why: 'Example: an enzyme of glycolysis. It is made on a free ribosome and just stays.' },
  nucleus: { label: 'Nucleus', stops: ['ribosome', 'nucleus'], why: 'Example: a histone. Made on a free ribosome, then in through a pore, folded, with an entry signal.' },
  perox: { label: 'Peroxisome', stops: ['ribosome', 'perox'], why: 'Example: catalase. Made on a free ribosome, brought in folded.' },
  mito: { label: 'Mitochondrion', stops: ['ribosome', 'mito'], why: 'Made on a free ribosome, then threaded in. Only 13 of its proteins are made inside.' },
}

/** The passage: radioactive amino acids given for 3 minutes, then chased. Percent of the label at each place. */
export const PULSE = [
  { t: 3, rer: 86, golgi: 3, granule: 3, out: 0 },
  { t: 20, rer: 34, golgi: 46, granule: 11, out: 0 },
  { t: 90, rer: 16, golgi: 11, granule: 58, out: 7 },
]
