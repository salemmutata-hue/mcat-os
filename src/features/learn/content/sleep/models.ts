import type { SortCard } from '../../SortLab'
/** Sleep, consciousness and drugs for the 6B.3 lessons. Tested in src/__tests__/learn.test.tsx. */
export const LEVELS = ['awake', 'REM', 'N1', 'N2', 'N3'] as const
export type Level = (typeof LEVELS)[number]
/** A typical 7.5-hour night: five cycles of 90 minutes. [stage, minutes] */
export const NIGHT: (readonly [Level, number])[] = [
  ['N1', 5], ['N2', 25], ['N3', 50], ['REM', 10],
  ['N2', 35], ['N3', 40], ['REM', 15],
  ['N2', 55], ['N3', 15], ['REM', 20],
  ['N1', 5], ['N2', 60], ['REM', 25],
  ['N1', 5], ['N2', 55], ['REM', 30],
]
export const total = (l: Level) => NIGHT.reduce((s, [k, m]) => s + (k === l ? m : 0), 0)
export const nightAt = (min: number): { stage: Level; cycle: number } => { let t = 0; for (const [stage, m] of NIGHT) { t += m; if (min < t) return { stage, cycle: Math.floor(min / 90) + 1 } } return { stage: 'awake', cycle: 5 } }
export const INFO: Record<Level, { wave: string; line: string }> = {
  awake: { wave: 'beta', line: 'Good morning. The alarm hardly matters if you wake up from light sleep.' },
  REM: { wave: 'like awake', line: 'Vivid dreams. The brain is awake, the muscles are off. Only the eyes and breathing go on.' },
  N1: { wave: 'theta', line: 'Drifting off. You twitch and swear you weren’t asleep.' },
  N2: { wave: 'theta with spindles', line: 'Half of the night. Spindles and K-complexes shield you from noise.' },
  N3: { wave: 'delta', line: 'Slow-wave sleep. Hard to wake. Growth hormone, repair, facts are filed.' },
}
/** Brain waves as numbers per second (rough middle) and height. */
export const WAVES = [
  { id: 'beta', hz: 20, amp: 6, who: 'awake and alert' }, { id: 'alpha', hz: 10, amp: 12, who: 'relaxed, eyes closed' }, { id: 'theta', hz: 6, amp: 18, who: 'N1' },
  { id: 'theta + spindle + K-complex', hz: 6, amp: 18, who: 'N2' }, { id: 'delta', hz: 1.5, amp: 44, who: 'N3' }, { id: 'fast, as if awake', hz: 20, amp: 7, who: 'REM' },
] as const
/** Melatonin over the day (percent), body clock `late` hours behind local time. Peak at 3 a.m. body time. */
export const melatonin = (local: number, late: number) => { const d = Math.abs(((local - late - 3 + 36) % 24) - 12); return Math.round(100 * Math.exp(-(d * d) / 14)) }
/** After a flight 6 hours east the clock catches up about 1 hour a day. */
export const lag = (days: number) => Math.max(0, 6 - days)
export const NIGHTS: SortCard[] = [
  { say: 'Lies awake for hours, several nights a week, for months.', pick: 'Insomnia', why: 'Trouble falling or staying asleep. The most common.' },
  { say: 'Laughs at a joke, the knees give way, falls asleep at once.', pick: 'Narcolepsy', why: 'Sudden REM sleep and loss of muscle tone (cataplexy). Orexin is missing.' },
  { say: 'Snores, stops breathing, gasps, is exhausted all day.', pick: 'Sleep apnea', why: 'The airway closes, or the brain forgets the signal. CO₂ rises, O₂ falls: hypoventilation.' },
  { say: 'A 6-year-old walks through the hallway, knows nothing in the morning.', pick: 'Sleepwalking', why: 'Comes from N3, mostly early in the night.' },
  { say: 'A child screams at 11 p.m., can’t be calmed, remembers nothing.', pick: 'Night terror', why: 'NREM, too. A nightmare comes from REM and IS remembered.' },
]
export const DRUGS: SortCard[] = [
  { say: 'Alcohol', pick: 'Depressant', why: 'Strengthens GABA. The brakes in your judgment fail first, that’s why it seems stimulating.' },
  { say: 'Benzodiazepines (against panic)', pick: 'Depressant', why: 'GABA channels open more often. Dangerous with alcohol.' },
  { say: 'Cocaine', pick: 'Stimulant', why: 'Mainly blocks dopamine’s REUPTAKE.' },
  { say: 'Caffeine', pick: 'Stimulant', why: 'Blocks adenosine, the signal for “tired”.' },
  { say: 'Heroin', pick: 'Opioid', why: 'Sits on endorphin receptors. Slows breathing.' },
  { say: 'LSD', pick: 'Hallucinogen', why: 'Acts on serotonin receptors and distorts perception.' },
  { say: 'Nicotine', pick: 'Stimulant', why: 'Opens acetylcholine receptors. Faster pulse, less appetite.' },
]
/** Effect (percent) of a dose after some weeks of daily use. Tolerance moves the curve to the right. */
export const effect = (dose: number, weeks: number) => (100 * dose ** 2) / (dose ** 2 + (3 * (1 + weeks * 0.25)) ** 2)
/** The body braces when it sees the usual cues. Same dose, different place. */
export const net = (dose: number, usual: boolean) => Math.max(0, dose - (usual ? 4 : 0))
/** Passage: made-up data. Words remembered out of 40 and seconds saved on a finger task. */
export const STUDY = [{ id: 'slept normally', words: 28, finger: 9 }, { id: 'woken in every N3', words: 19, finger: 8 }, { id: 'woken in every REM', words: 27, finger: 4 }] as const
