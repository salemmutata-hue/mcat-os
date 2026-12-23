/** Carboxylic acid data and small calculations used by the 5D.9 lessons. Pure data and functions, tested in src/__tests__/learn.test.tsx. */

/** pKa values in water at 25 °C, rounded from standard tables. */
export const ACIDS = [
  { id: 'acetic', name: 'Acetic acid', formula: 'CH₃–COOH', pKa: 4.8, note: 'The normal case: vinegar.' },
  { id: 'chloro', name: 'Chloroacetic acid', formula: 'Cl–CH₂–COOH', pKa: 2.9, note: 'One chlorine pulls electrons through the bonds.' },
  { id: 'dichloro', name: 'Dichloroacetic acid', formula: 'Cl₂CH–COOH', pKa: 1.3, note: 'Two pull harder.' },
  { id: 'trifluoro', name: 'Trifluoroacetic acid', formula: 'F₃C–COOH', pKa: 0.2, note: 'Fluorine pulls hardest.' },
  { id: 'c2', name: '2-Chlorobutanoic acid', formula: 'CH₃CH₂CHCl–COOH', pKa: 2.9, note: 'Chlorine next to the carboxyl group.' },
  { id: 'c3', name: '3-Chlorobutanoic acid', formula: 'CH₃CHClCH₂–COOH', pKa: 4.0, note: 'One carbon farther away: much weaker effect.' },
  { id: 'c4', name: '4-Chlorobutanoic acid', formula: 'ClCH₂CH₂CH₂–COOH', pKa: 4.5, note: 'Farther still: almost gone.' },
]
export const ionized = (pH: number, pKa: number) => 1 / (1 + 10 ** (pKa - pH))

/** Moles of ester at equilibrium from 1 mol acid and `alcohol` mol of alcohol, for K = [ester][water]/[acid][alcohol]. */
export function esterYield(alcohol: number, K = 4): number {
  let lo = 0
  let hi = Math.min(1, alcohol)
  for (let i = 0; i < 60; i++) { const x = (lo + hi) / 2; if (x * x < K * (1 - x) * (alcohol - x)) lo = x; else hi = x }
  return (lo + hi) / 2
}

export const LOSERS = [
  { id: 'acetoacetic', name: 'Acetoacetic acid', formula: 'CH₃–CO–CH₂–COOH', loses: true, product: 'acetone + CO₂', why: 'A C=O sits two carbons from the COOH carbon: a β-keto acid.' },
  { id: 'malonic', name: 'Malonic acid', formula: 'HOOC–CH₂–COOH', loses: true, product: 'acetic acid + CO₂', why: 'The second COOH plays the part of the helping C=O.' },
  { id: 'butanoic', name: 'Butanoic acid', formula: 'CH₃–CH₂–CH₂–COOH', loses: false, product: 'nothing', why: 'There is no second C=O to help.' },
  { id: 'levulinic', name: '4-Oxopentanoic acid', formula: 'CH₃–CO–CH₂–CH₂–COOH', loses: false, product: 'nothing', why: 'The C=O is one carbon too far away for the ring of six.' },
]
