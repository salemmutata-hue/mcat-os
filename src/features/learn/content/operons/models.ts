/** Operons for the 1B.8 lessons. Tested in src/__tests__/learn.test.tsx. */
export type Mutant = 'none' | 'operator' | 'noRepressor' | 'deaf' | 'cap'
export const MUTANTS: { id: Mutant; name: string; say: string }[] = [
  { id: 'none', name: 'Healthy', say: 'Lactose removes the brake, missing glucose steps on the gas. Only both together give a lot.' },
  { id: 'operator', name: 'Broken operator', say: 'The repressor finds no place to sit. The brake is gone, even without lactose. With glucose it still stays low, because CAP is missing.' },
  { id: 'noRepressor', name: 'No repressor', say: 'lacI is broken: no brake at all. Looks just like a broken operator, and here too glucose keeps it low.' },
  { id: 'deaf', name: 'Deaf repressor', say: 'It can’t bind allolactose, so it never lets go. Never on.' },
  { id: 'cap', name: 'Broken CAP', say: 'No gas pedal. The brake works, but it never gets better than low.' },
]
/** One cell with the given sugars and mutation. Output in rough units of enzyme, for comparison only. */
export function lac(glucose: boolean, lactose: boolean, mutant: Mutant = 'none') {
  const cap = !glucose && mutant !== 'cap'
  const repressor = mutant === 'deaf' ? true : mutant === 'operator' || mutant === 'noRepressor' ? false : !lactose
  const units = repressor ? 1 : cap ? 1000 : 50
  return { cap, repressor, units, level: repressor ? 'off' : cap ? 'high' : 'low' }
}
/** trp: the repressor works only together with tryptophan. */
export const trp = (tryptophan: boolean) => ({ repressor: tryptophan, on: !tryptophan })

/** Growth on glucose, then lactose: doublings after t hours. Schematic. glucose = doublings the glucose allows. */
export function doublings(t: number, glucose: number, total = 9) {
  const g = glucose * 0.5
  const lag = glucose > 0 && glucose < total ? 1 : 0
  if (t <= g) return t / 0.5
  if (t <= g + lag) return glucose
  return Math.min(total, glucose + (t - g - lag) / 0.75)
}

/** The passage: enzyme units for no sugar, lactose, lactose + glucose. */
export const STRAINS: { id: string; units: [number, number, number]; plasmid: number }[] = [
  { id: 'Healthy', units: [1, 1000, 50], plasmid: 1 },
  { id: 'Strain 1', units: [1000, 1000, 50], plasmid: 1000 },
  { id: 'Strain 2', units: [1000, 1000, 50], plasmid: 1 },
  { id: 'Strain 3', units: [1, 50, 50], plasmid: 1 },
]
