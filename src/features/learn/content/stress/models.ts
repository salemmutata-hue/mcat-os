import type { SortCard } from '../../SortLab'
/** Stress for the 6C.2 lessons. Tested in src/__tests__/learn.test.tsx. */
export const STRESSORS: SortCard[] = [
  { say: 'An earthquake destroys the city', pick: 'Catastrophe', why: 'Large, sudden, hits many. AAMC calls these cataclysmic events.' },
  { say: 'A wedding, a divorce, a new job', pick: 'Life change', why: 'Good ones count, too: everything has to be rearranged.' },
  { say: 'Lost keys, a full inbox, a jam every morning', pick: 'Daily hassle', why: 'Each small. Together they often harm health more than one big event.' },
  { say: 'A motorway behind the house, noise day and night', pick: 'Ambient', why: 'Always in the background; you hardly notice it, your body does.' },
  { say: 'A close person dies', pick: 'Life change', why: 'A personal stressor of the heaviest kind.' },
  { say: 'You love the city AND the job elsewhere, and have to choose', pick: 'Conflict', why: 'Approach against approach. There’s also avoid-avoid, and one thing that attracts and repels.' },
]
/** Lazarus: primary (0 irrelevant, 1 good, 2 threat) and secondary appraisal (can I cope?). */
export const appraise = (primary: number, cope: boolean) =>
  primary === 0 ? { e: '😌', t: 'No stress', say: 'It has nothing to do with me. The second question isn’t even asked.' }
  : primary === 1 ? { e: '😊', t: 'Pleasant', say: 'It’s good for me. A little arousal, no distress.' }
  : cope ? { e: '💪', t: 'Challenge', say: 'It’s hard, and I have what it takes: eustress. The heart beats faster, but the vessels stay wide.' }
  : { e: '😰', t: 'Threat: distress', say: 'More is asked of me than I have. That’s what stress feels like.' }
/** Hormones after a stressor at hour 0: quick and slow wave, and Selye's resistance over weeks. 0 to 100, typical shapes. */
export const adrenaline = (min: number) => 8 + (min < 0 ? 0 : 88 * (1 - Math.exp(-min / 0.7)) * Math.exp(-min / 14))
export const cortisol = (min: number) => 15 + (min < 0 ? 0 : 230 * (1 - Math.exp(-min / 30)) * Math.exp(-min / 34))
export const resist = (w: number) => (w < 1 ? 50 - 22 * Math.sin(Math.PI * w * 0.5) : w < 2 ? 28 + 52 * (w - 1) : w < 8 ? 80 : Math.max(8, 80 - 24 * (w - 8)))
export const gas = (w: number) => (w < 1 ? 'alarm' : w < 8 ? 'resistance' : 'exhaustion')
export const SPOTS = [
  { icon: '❤️', t: 'Heart and vessels', a: 'More power for running.', c: 'High blood pressure, artery disease.' },
  { icon: '🍬', t: 'Sugar', a: 'Fuel for muscles.', c: 'High blood sugar, belly fat, type 2 diabetes.' },
  { icon: '🛡️', t: 'Defense', a: 'Some defenses are briefly raised.', c: 'More colds, slower wound healing.' },
  { icon: '🧠', t: 'Brain', a: 'Alert, remembers the event.', c: 'Hippocampus and frontal lobe suffer: worse memory and planning.' },
  { icon: '🍼', t: 'Reproduction', a: 'Pauses.', c: 'Less GnRH: irregular cycles, fewer sperm.' },
  { icon: '🍽️', t: 'Gut', a: 'Pauses.', c: 'Stomach ache, irritable bowel.' },
] as const
export const COPE: SortCard[] = [
  { say: 'You draw up a study plan for the exam.', pick: 'Problem-focused', why: 'Acts on the cause.' },
  { say: 'You go running to get your head free.', pick: 'Emotion-focused', why: 'Acts on the feeling. The exam is as hard as before.' },
  { say: 'You ask your boss for a later deadline.', pick: 'Problem-focused', why: 'Changes the situation.' },
  { say: 'You tell a friend how sad you are.', pick: 'Emotion-focused', why: 'Support for the feeling.' },
  { say: '“Maybe there’s something good in it.”', pick: 'Emotion-focused', why: 'Reappraisal: another view of the same thing.' },
  { say: 'You drink so as not to think about it.', pick: 'Avoidance', why: 'Helps for one evening, and brings a second problem. (Your class guide counts avoiding as a kind of emotion-focused coping.)' },
]
/** Passage: made-up data. Mistakes missed (%), cortisol rise (nmol/L), tries at an unsolvable puzzle. */
export const NOISE = [{ id: 'quiet', miss: 11, cort: 1, tries: 24 }, { id: 'noise, no button', miss: 20, cort: 8, tries: 9 }, { id: 'noise, with a button (never pressed)', miss: 13, cort: 3, tries: 21 }] as const
