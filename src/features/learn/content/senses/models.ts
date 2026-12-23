/** Thresholds and yes-or-no decisions for the 6A.1 lessons. Tested in src/__tests__/learn.test.tsx. */
/** Firing (per second) of a sensor that gets used to a steady stimulus. Example values. */
export const firing = (t: number, on: number, off: number, slow: boolean) => (t < on || t > off ? 4 : slow ? 40 + 40 * Math.exp(-(t - on) / 3) : 4 + 76 * Math.exp(-(t - on) / 0.5))
/** Chance (%) of noticing a stimulus. Exactly 50 at the threshold. */
export const notice = (strength: number, threshold: number) => 100 / (1 + Math.exp(-(strength - threshold) * 1.2))
/** Weber: the change just noticed half the time. */
export const jnd = (k: number, base: number) => k * base
export const WEBER = [{ id: 'weight', k: 0.02, unit: 'g', base: 200 }, { id: 'light', k: 0.08, unit: 'units', base: 100 }, { id: 'tone', k: 0.003, unit: 'Hz', base: 1000 }]

/** Area under the normal curve to the left of z (Zelen and Severo). */
export function phi(z: number): number {
  if (z < 0) return 1 - phi(-z)
  const t = 1 / (1 + 0.2316419 * z)
  return 1 - (Math.exp((-z * z) / 2) / Math.sqrt(2 * Math.PI)) * t * (0.31938153 + t * (-0.356563782 + t * (1.781477937 + t * (-1.821255978 + t * 1.330274429))))
}
/** Per 100 nights with and 100 without a cry. bar: how sure you want to be. */
export function detect(signal: number, bar: number) {
  const hit = 100 * (1 - phi(bar - signal)), falseAlarm = 100 * (1 - phi(bar))
  return { hit, miss: 100 - hit, falseAlarm, correct: 100 - falseAlarm }
}
/** The passage: 100 rounds with and 100 without a tone. Practice data. */
export const RULES = [
  { id: 'A', rule: '1 point per hit', tone: 'soft', hit: 88, fa: 40 }, { id: 'B', rule: '1 point per hit, −3 per false alarm', tone: 'soft', hit: 52, fa: 7 }, { id: 'C', rule: '1 point per hit', tone: 'louder', hit: 98, fa: 40 },
]
