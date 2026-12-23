/** Motivation: simple schematic models for the 7A.4 lessons. Tested in src/__tests__/learn.test.tsx. */

/** Performance (0 to 100) at an arousal from 0 to 10: best in the middle, lower for hard tasks. */
export const BEST = { easy: 6.8, middle: 5, hard: 3.2 }
export const performance = (arousal: number, task: keyof typeof BEST) => 100 * Math.exp(-((arousal - BEST[task]) ** 2) / 9)

/** Water balance: need grows with hours without water; drive follows the need. 0 to 100. */
export const thirst = (hours: number) => Math.min(100, hours * 12.5)

/** Expectancy theory (Vroom): the three beliefs are multiplied. Each 0 to 10, result 0 to 100. */
export const drive3 = (expectancy: number, instrumentality: number, value: number) => (expectancy * instrumentality * value) / 10

export const LEVELS = [
  { id: 'esteem', name: 'Esteem', tint: 2, eg: 'respect, success, being good at something' },
  { id: 'love', name: 'Love and belonging', tint: 3, eg: 'friends, family, a team' },
  { id: 'safety', name: 'Safety', tint: 5, eg: 'a home, health, steady income' },
  { id: 'body', name: 'Physiological', tint: 7, eg: 'food, water, sleep, warmth' },
]
export const TOP = { id: 'self', name: 'Self-actualization', tint: 6, eg: 'becoming everything you can be' }

/** Hunger signals, 0 to 100. */
export const HUNGER = [
  { id: 'before', name: 'Before a meal', ghrelin: 90, insulin: 15, leptin: 50, say: 'The empty stomach sends ghrelin: eat!' },
  { id: 'after', name: 'After a meal', ghrelin: 20, insulin: 85, leptin: 55, say: 'Ghrelin falls. A full stomach, CCK, PYY and insulin say: enough.' },
  { id: 'diet', name: 'After losing much weight', ghrelin: 95, insulin: 20, leptin: 12, say: 'Less fat makes less leptin, so the hypothalamus reads “famine”. That is why keeping weight off is so hard. It isn’t a lack of will.' },
]

/** Opponent process: feeling over time; the drug works from t = 0 to 10. uses = 1 to 20. */
export function feeling(t: number, uses: number) {
  const k = 0.3 + (0.62 * (Math.min(uses, 20) - 1)) / 19
  const speed = 3.2 - (2.1 * (Math.min(uses, 20) - 1)) / 19
  if (t <= 0) return 0
  if (t <= 10) return 10 * ((1 - Math.exp(-t / 0.5)) - k * (1 - Math.exp(-t / speed)))
  const b = k * (1 - Math.exp(-10 / speed))
  return 10 * (Math.exp(-(t - 10) / 0.4) - b * Math.exp(-(t - 10) / 6))
}

/** The passage: minutes of free drawing in one hour. */
export const DRAW = [
  { id: 'Expected prize', before: 18, after: 9 },
  { id: 'Surprise prize', before: 18, after: 18 },
  { id: 'No prize', before: 17, after: 17 },
]
