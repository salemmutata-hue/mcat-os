/** Binding and motor numbers used by the 5D.4 lessons. Pure functions, tested in src/__tests__/learn.test.tsx. */

/** Share of binding sites that are filled, for free ligand L, half-saturation level K and Hill number n. */
export const bound = (L: number, K: number, n = 1) => (L <= 0 ? 0 : L ** n / (K ** n + L ** n))
/** How many times more ligand it takes to go from 10% to 90% filled. */
export const span = (n: number) => 81 ** (1 / n)

/** Kinesin: one ATP for each step of 8 nm. */
export const STEP_NM = 8
export const SPEED_UM_S = 0.8
export const atpFor = (um: number) => (um * 1000) / STEP_NM
export const seconds = (um: number) => um / SPEED_UM_S
export const ROUTES = [
  { id: 'cell', label: 'Across a cell', um: 20, note: 'About 20 µm' },
  { id: 'brain', label: 'Inside the brain', um: 10000, note: 'About 1 cm' },
  { id: 'toe', label: 'Spine to toe', um: 1000000, note: 'About 1 m' },
]
export function timeText(s: number): string {
  if (s < 90) return `${Math.round(s)} seconds`
  if (s < 5400) return `${Math.round(s / 60)} minutes`
  if (s < 172800) return `${(s / 3600).toFixed(1)} hours`
  return `${(s / 86400).toFixed(1)} days`
}
