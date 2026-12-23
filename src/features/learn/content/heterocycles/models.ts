/** Aromatic ring data used by the 5D.12 lessons. Pure data and functions, tested in src/__tests__/learn.test.tsx. */

export interface Ring { id: string; name: string; pi: number; conjugated: boolean; flat: boolean; note: string }
export const RINGS: Ring[] = [
  { id: 'benzene', name: 'Benzene', pi: 6, conjugated: true, flat: true, note: 'Three C=C bonds.' },
  { id: 'cyclobutadiene', name: 'Cyclobutadiene', pi: 4, conjugated: true, flat: true, note: 'Two C=C bonds. With 4n electrons a flat ring is even less stable than an open chain: antiaromatic.' },
  { id: 'cot', name: 'Cyclooctatetraene', pi: 8, conjugated: true, flat: false, note: 'It bends into a tub and so avoids being antiaromatic.' },
  { id: 'cyclohexadiene', name: '1,3-Cyclohexadiene', pi: 4, conjugated: false, flat: false, note: 'Two CH₂ groups break the circle.' },
  { id: 'pyridine', name: 'Pyridine', pi: 6, conjugated: true, flat: true, note: 'Three double bonds. The lone pair of N is not counted.' },
  { id: 'pyrrole', name: 'Pyrrole', pi: 6, conjugated: true, flat: true, note: 'Two C=C bonds and the lone pair of N.' },
  { id: 'naphthalene', name: 'Naphthalene', pi: 10, conjugated: true, flat: true, note: 'Two rings share one side: five double bonds.' },
]
export const huckel = (pi: number) => pi >= 2 && (pi - 2) % 4 === 0
export const isAromatic = (r: Ring) => r.flat && r.conjugated && huckel(r.pi)

/** pKa of the protonated form in water, rounded from standard tables. */
export const BASES = [
  { id: 'piperidine', name: 'Piperidine', pKa: 11.1, note: 'Not aromatic, sp³ nitrogen: its lone pair is free and held loosely.' },
  { id: 'imidazole', name: 'Imidazole', pKa: 7, note: 'One N takes the H⁺. The charge is shared with the other N, so it is a better base than pyridine.' },
  { id: 'pyridine', name: 'Pyridine', pKa: 5.2, note: 'The lone pair is free, but in an sp² orbital, which holds it more tightly.' },
  { id: 'pyrrole', name: 'Pyrrole', pKa: -3.8, note: 'Its lone pair belongs to the ring. Taking an H⁺ would destroy the aromaticity.' },
]
export const freeBase = (pH: number, pKa: number) => 1 / (1 + 10 ** (pKa - pH))
