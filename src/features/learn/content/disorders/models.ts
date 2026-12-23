/** Psychological disorders: facts and simple models for the 7A.3 lessons. Tested in src/__tests__/learn.test.tsx. */

/** Rounded shares of US adults in one year (general reference numbers, "about"). */
export const RATES = [
  { id: 'any', name: 'Any mental illness', of100: 23, tint: 5 },
  { id: 'anxiety', name: 'Anxiety disorders', of100: 19, tint: 4 },
  { id: 'depression', name: 'Major depression', of100: 8, tint: 1 },
  { id: 'serious', name: 'Serious mental illness', of100: 6, tint: 7 },
  { id: 'bipolar', name: 'Bipolar disorders', of100: 3, tint: 2 },
]

/** Diathesis-stress: vulnerability plus stress, softened by support. All 0 to 10, threshold 10. */
export const load = (vulnerability: number, stress: number, support: number) => Math.max(0, vulnerability + stress - support / 2)
export const LIMIT = 10

export const WORRY = [
  { id: 'gad', name: 'Generalized anxiety', group: 'anxiety disorder', tint: 4, story: 'Worry about work, health, money, the car, everything, on most days for at least six months.', clue: 'MANY topics, all the time' },
  { id: 'panic', name: 'Panic disorder', group: 'anxiety disorder', tint: 7, story: 'Out of the blue: racing heart, short of breath, the feeling of dying. Over in minutes. Then the fear of the next one.', clue: 'SUDDEN attacks, and fear of the next' },
  { id: 'phobia', name: 'Specific phobia', group: 'anxiety disorder', tint: 6, story: 'Only spiders. But a picture of one is enough, and the cellar has been off limits for years.', clue: 'ONE trigger' },
  { id: 'social', name: 'Social anxiety', group: 'anxiety disorder', tint: 3, story: 'Eating in front of others, giving a talk: always the thought that everyone sees the hands shaking.', clue: 'fear of being JUDGED' },
  { id: 'ocd', name: 'Obsessive-compulsive', group: 'its own group', tint: 2, story: 'The thought “the stove is on” keeps coming back. Only checking helps, twenty times, for a short while.', clue: 'THOUGHT plus ACT' },
  { id: 'ptsd', name: 'Posttraumatic stress', group: 'trauma and stressor group', tint: 1, story: 'Months after the crash: nightmares, detours around the crossing, jumping at every horn.', clue: 'a TRAUMA, and signs for more than a month' },
]

/** Somatic group: which name fits? */
export function somatic(purpose: 'no' | 'yes', what: 'symptom' | 'fear' | 'loss', reward: 'no' | 'yes') {
  if (purpose === 'yes') return reward === 'yes' ? 'malingering' : 'factitious'
  return { symptom: 'somatic', fear: 'illness', loss: 'conversion' }[what] as 'somatic' | 'illness' | 'conversion'
}

/** Mood over one year (0 to 12 months), -10 to +10. Schematic courses. */
const bump = (t: number, at: number, w: number, h: number) => h * Math.exp(-(((t - at) / w) ** 4))
export const MOODS = [
  { id: 'mdd', name: 'Major depression', tint: 1, mood: (t: number) => bump(t, 6, 1.7, -8), say: 'At least TWO WEEKS, at least five signs, one of them low mood or loss of interest.' },
  { id: 'pdd', name: 'Persistent depressive', tint: 5, mood: (t: number) => -3.6 + 0.5 * Math.sin(t * 2), say: 'Less deep, but at least TWO YEARS long.' },
  { id: 'bp1', name: 'Bipolar I', tint: 7, mood: (t: number) => bump(t, 3, 0.9, 9) + bump(t, 8, 1.5, -8), say: 'At least one MANIC episode (a week or longer, or hospital). Depression is common, but not required.' },
  { id: 'bp2', name: 'Bipolar II', tint: 4, mood: (t: number) => bump(t, 3, 0.7, 5) + bump(t, 8, 1.7, -8), say: 'HYPOmania (milder, at least four days) PLUS major depression. Never full mania.' },
  { id: 'cyc', name: 'Cyclothymic', tint: 2, mood: (t: number) => 3.4 * Math.sin(t * 1.9), say: 'Two years of small ups and downs that never reach the full criteria.' },
]

export const CLUSTERS = [
  { id: 'A', name: 'A: odd', tint: 2, who: ['Paranoid: distrusts everyone', 'Schizoid: wants no closeness', 'Schizotypal: strange beliefs, magical thinking'] },
  { id: 'B', name: 'B: dramatic', tint: 7, who: ['Antisocial: ignores the rights of others', 'Borderline: unstable relationships, mood and self', 'Histrionic: needs to be seen', 'Narcissistic: feels grand, lacks empathy'] },
  { id: 'C', name: 'C: anxious', tint: 1, who: ['Avoidant: wants closeness, fears rejection', 'Dependent: can’t be alone, leans on others', 'Obsessive-compulsive PERSONALITY: order and rules, and finds that right'] },
]

/** Movement (0 to 100) by share of dopamine cells left (0 to 100): the rest make up for losses for a long time. Schematic. */
export const movement = (left: number) => Math.min(100, 100 * (left / 100) ** 0.35 / 0.55 ** 0.35)

/** The passage: symptom score, 0 to 40. */
export const TRIAL = [
  { id: 'Exposure with response prevention', before: 26, after: 13 },
  { id: 'Medicine (serotonin reuptake blocker)', before: 26, after: 17 },
  { id: 'Pill without active substance', before: 26, after: 22 },
]
export const drop = (b: number, a: number) => ((b - a) / b) * 100
