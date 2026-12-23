/** Phenol and quinone data used by the 5D.11 lessons. Pure data and functions, tested in src/__tests__/learn.test.tsx. */

/** pKa values in water at 25 °C, rounded from standard tables. `at` lists the ring positions that carry the group. */
export const PHENOLS = [
  { id: 'none', name: 'Phenol', group: '', at: [], pKa: 10, note: 'The ring shares the charge at the ortho and para carbons.' },
  { id: 'meta', name: '3-Nitro', group: 'NO₂', at: [3], pKa: 8.4, note: 'Meta: the charge never reaches the carbon with the nitro group. It only pulls through the bonds.' },
  { id: 'ortho', name: '2-Nitro', group: 'NO₂', at: [2], pKa: 7.2, note: 'Ortho: the nitro group sits where the charge can go, and takes it in.' },
  { id: 'para', name: '4-Nitro', group: 'NO₂', at: [4], pKa: 7.1, note: 'Para: the nitro group sits where the charge can go, and takes it in.' },
  { id: 'two', name: '2,4-Dinitro', group: 'NO₂', at: [2, 4], pKa: 4.1, note: 'Two nitro groups help: as acidic as a carboxylic acid.' },
  { id: 'methyl', name: '4-Methyl', group: 'CH₃', at: [4], pKa: 10.3, note: 'Methyl pushes electrons, so the anion likes it a little less.' },
]

/** Standard reduction potentials at pH 7 in volts, rounded from textbook tables. */
export const REDOX = [
  { id: 'nad', name: 'NAD⁺ / NADH', e: -0.32 },
  { id: 'q', name: 'Ubiquinone / ubiquinol', e: 0.045 },
  { id: 'cyt', name: 'Cytochrome c, Fe³⁺ / Fe²⁺', e: 0.25 },
  { id: 'o2', name: 'O₂ / water', e: 0.82 },
]
/** Electrons flow by themselves toward the higher reduction potential. */
export const flows = (donor: number, acceptor: number) => acceptor > donor
/** Reduction potential of a quinone (2 e⁻, 2 H⁺) at a given pH, from its value at pH 7. */
export const quinoneE = (e7: number, pH: number) => e7 - 0.059 * (pH - 7)
