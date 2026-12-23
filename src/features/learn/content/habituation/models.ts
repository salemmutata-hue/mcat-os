import type { SortCard } from '../../SortLab'
/** Habituation for the 7C.1 lesson. Tested in src/__tests__/learn.test.tsx. */
export const WHICH: SortCard[] = [
  { say: 'After a week you no longer hear the clock in the new flat.', pick: 'Habituation', why: 'Repeated and harmless: the response fades.' },
  { say: 'Then the clock STOPS for a day and starts again. Now you hear it.', pick: 'Dishabituation', why: 'After a break the response to the OLD stimulus returns.' },
  { say: 'After a burglary you jump at every creak, more each night.', pick: 'Sensitization', why: 'The response grows with repetition.' },
  { say: 'Months later the jumping fades step by step.', pick: 'Desensitization', why: 'A sensitized response goes back down.' },
  { say: 'A dog ignores the doorbell. A loud bang, and it barks at the bell again.', pick: 'Dishabituation', why: 'A strong different stimulus brings the old response back.' },
  { say: 'You no longer feel your watch after a minute.', pick: 'Sensory adaptation', why: 'Here the SENSE CELLS fire less (6A.1). No learning in the brain is needed.' },
]
/** Response (0 to 100) to the nth sound. `news`: at sound 9 something else happens (or a break). */
export const respond = (n: number, kind: 'mild' | 'strong', news: boolean) => { if (kind === 'strong') return Math.min(100, 45 + 7 * (n - 1)); const k = news && n >= 9 ? n - 9 : n - 1, top = news && n >= 9 ? 78 : 95; return Math.max(8, top * Math.exp(-k / 2.6)) }
/** Passage: made-up data. Looking time of babies in seconds. */
export const LOOK = [{ id: 'picture A, 1st time', s: 14 }, { id: 'picture A, 8th time', s: 5 }, { id: 'then picture B', s: 13 }, { id: 'then picture A again', s: 9 }] as const
