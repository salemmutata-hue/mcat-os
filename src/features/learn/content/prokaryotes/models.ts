/** Prokaryote helpers for the 2B.2 lessons. Tested in src/__tests__/learn.test.tsx. */
export type Step = 'violet' | 'iodine' | 'alcohol' | 'safranin'
export const STEPS: { id: Step; label: string }[] = [{ id: 'violet', label: 'Crystal violet' }, { id: 'iodine', label: 'Iodine' }, { id: 'alcohol', label: 'Alcohol' }, { id: 'safranin', label: 'Safranin' }]
/** What a cell looks like after the Gram stain with the chosen steps. */
export function gram(wall: 'thick' | 'thin', done: Record<Step, boolean>): 'purple' | 'red' | 'colorless' {
  const keeps = done.violet && (!done.alcohol || (done.iodine && wall === 'thick'))
  return keeps ? 'purple' : done.safranin ? 'red' : 'colorless'
}
export const PARTS = [
  { id: 'nucleoid', x: 235, y: 118, text: 'One **circular** chromosome, lying free. No nuclear envelope.' },
  { id: 'plasmid', x: 330, y: 140, text: 'A small extra ring of DNA. Often carries resistance.' },
  { id: 'ribosomes', x: 170, y: 150, text: '70S (30S + 50S). They start while the mRNA is still being made.' },
  { id: 'membrane', x: 128, y: 92, text: 'Does the mitochondrion’s job too: electron transport and ATP.' },
  { id: 'wall', x: 320, y: 70, text: 'Peptidoglycan. Holds against bursting.' },
  { id: 'capsule', x: 208, y: 48, text: 'A slimy coat. Phagocytes slide off.' },
  { id: 'fimbriae', x: 96, y: 150, text: 'Short hairs for sticking. A longer one, the **sex pilus**, joins two cells.' },
  { id: 'flagellum', x: 452, y: 112, text: 'A propeller with a motor in the membrane.' },
] as const
export const DOMAINS = ['Bacteria', 'Archaea', 'Eukarya'] as const
export const TRAITS: { say: string; who: string[]; why: string }[] = [
  { say: 'No nucleus', who: ['Bacteria', 'Archaea'], why: 'Both are prokaryotes.' },
  { say: 'Peptidoglycan in the wall', who: ['Bacteria'], why: 'Only bacteria. So penicillin leaves archaea cold.' },
  { say: 'DNA wrapped on histones', who: ['Archaea', 'Eukarya'], why: 'Here archaea resemble us.' },
  { say: 'One circular chromosome', who: ['Bacteria', 'Archaea'], why: 'Eukaryotes have several, linear ones.' },
  { say: 'Mitochondria', who: ['Eukarya'], why: 'No prokaryote has membrane-bound organelles.' },
  { say: 'Starts proteins with plain methionine', who: ['Archaea', 'Eukarya'], why: 'Bacteria start with formyl-methionine.' },
]
/** Passage: three unknown strains. Practice data. */
export const STRAINS = [{ id: 'X', gram: 'purple', penicillin: 'dies', wall: 'thick peptidoglycan', rna: '70S' }, { id: 'Y', gram: 'red', penicillin: 'survives', wall: 'thin peptidoglycan, outer membrane', rna: '70S' }, { id: 'Z', gram: 'red', penicillin: 'survives', wall: 'no peptidoglycan; histones', rna: '70S' }] as const
