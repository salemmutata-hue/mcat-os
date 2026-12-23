import type { SortCard } from '../../SortLab'
/** Processes related to stereotypes for the 8B.3 lessons. Tested in src/__tests__/learn.test.tsx. */
export const WHICH: SortCard[] = [
  { say: 'A teacher thinks Ada is gifted, gives her harder tasks and more time. A year later Ada is ahead.', pick: 'Prophecy', why: 'It began in the TEACHER’s head. Ada needn’t know anything.' },
  { say: 'Before a chess game a red is reminded: “Reds are bad at chess.” They worry, and play worse.', pick: 'Threat', why: 'The person KNOWS the stereotype about their own group and fears confirming it.' },
  { say: 'Before a chess game a red is told: “Reds are strong at chess.” They play better.', pick: 'Boost', why: 'A positive stereotype can help. It can also put on pressure.' },
  { say: '“Nobody will talk to me at the party.” So you stand in the corner with your phone, and nobody does.', pick: 'Prophecy', why: 'Works with beliefs about yourself, too.' },
  { say: 'Rumor says that a bank is failing. Everyone withdraws their money, and it fails.', pick: 'Prophecy', why: 'False at first, true because people believed it.' },
  { say: 'Blues know that “blues can’t sing”. In front of a jury of reds one of them loses their voice.', pick: 'Threat', why: 'Fear of confirming what’s said about one’s own group.' },
]
/** The loop: 0 belief, 1 my behavior, 2 their behavior, 3 “proof”. `cut` = where it's broken (-1: not at all). */
export const LOOP = ['I believe it', 'I act that way', 'they react to it', '“See? I knew it!”'] as const
export const strength = (rounds: number, cut: number) => (cut < 0 ? Math.min(100, 20 + rounds * 16) : Math.max(0, 20 - rounds * 4))
/** Working memory: four places; worry takes some. Score (%) for easy and hard tasks. Simple model. */
export const score = (worry: number, hard: boolean) => { const free = 4 - worry, need = hard ? 4 : 1; return Math.round(50 + 45 * Math.min(1, free / need)) }
/** Passage: made-up data. Mean score, 0 to 100. */
export const TEST = [{ g: 'group A', said: '“shows differences between groups”', x: 61 }, { g: 'group A', said: '“shows no differences between groups”', x: 78 }, { g: 'group B', said: '“shows differences between groups”', x: 80 }, { g: 'group B', said: '“shows no differences between groups”', x: 79 }] as const
