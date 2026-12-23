/** Norms and deviance for the 7B.3 lessons. Tested in src/__tests__/learn.test.tsx. */
export type Rung = 'Folkway' | 'More' | 'Law' | 'Taboo'
export const RUNGS: { id: Rung; reaction: string }[] = [
  { id: 'Folkway', reaction: 'a raised eyebrow' },
  { id: 'More', reaction: 'strong disapproval' },
  { id: 'Law', reaction: 'a formal penalty' },
  { id: 'Taboo', reaction: 'disgust, unthinkable' },
]
export const BREAKS: { say: string; rung: Rung; why: string }[] = [
  { say: 'You slurp your soup loudly.', rung: 'Folkway', why: 'Bad manners. Someone looks over, and it’s forgotten.' },
  { say: 'Someone cheats on their partner.', rung: 'More', why: 'A moral matter: many are outraged, but there’s usually no penalty from the state.' },
  { say: 'Someone drives 60 in a school zone.', rung: 'Law', why: 'Written down, with a fixed penalty.' },
  { say: 'Someone eats human flesh.', rung: 'Taboo', why: 'So unthinkable that merely imagining it causes disgust.' },
  { say: 'You stand facing the back wall of the elevator.', rung: 'Folkway', why: 'Odd, but nobody gets hurt.' },
  { say: 'Someone abandons a friend in great need.', rung: 'More', why: 'It hurts the moral sense deeply, but no law forbids it.' },
]
export const SANCTIONS: { id: string; formal: boolean; positive: boolean; example: string }[] = [
  { id: 'pf', formal: true, positive: true, example: 'a medal, a scholarship, a promotion' },
  { id: 'pi', formal: false, positive: true, example: 'a smile, “well done!”, a pat on the back' },
  { id: 'nf', formal: true, positive: false, example: 'a fine, a suspension, prison' },
  { id: 'ni', formal: false, positive: false, example: 'a dirty look, gossip, not being invited' },
]
/** Schematic popularity, 0 to 100, over weeks: a fad rises and falls fast, a lasting change stays. */
export const fad = (week: number) => 100 * Math.exp(-((week - 6) ** 2) / 8)
export const trend = (week: number) => 75 / (1 + Math.exp(-(week - 12) / 3))
/** The passage: teens with the same first offense, two years later. Practice data. */
export const FOLLOW = [
  { id: 'Warned, no record', again: 18, job: 71 },
  { id: 'Convicted, record sealed', again: 22, job: 67 },
  { id: 'Convicted, record public', again: 37, job: 42 },
]
