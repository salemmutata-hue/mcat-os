/** Self-concept helpers for the 8A.1 lessons. Tested in src/__tests__/learn.test.tsx. */
export type Term = 'esteem' | 'efficacy' | 'locus'
export const TERMS: Record<Term, string> = { esteem: 'Self-esteem', efficacy: 'Self-efficacy', locus: 'Locus of control' }
export const QUOTES: { say: string; term: Term; why: string }[] = [
  { say: '“I can parallel park. Give me a gap and I’ll show you.”', term: 'efficacy', why: 'One task, and I trust myself to do it.' },
  { say: '“All in all, I like who I am.”', term: 'esteem', why: 'A verdict on my worth as a whole.' },
  { say: '“Whether I pass depends on how the examiner slept.”', term: 'locus', why: 'Who steers the outcome? Here: something outside.' },
  { say: '“I win every debate, but deep down I feel worthless.”', term: 'esteem', why: 'The word “worthless” gives it away. The efficacy is high, the esteem is low.' },
  { say: '“If I practice, I get better. It’s up to me.”', term: 'locus', why: 'I steer: internal locus of control.' },
  { say: '“Math? No problem. Soccer? No chance.”', term: 'efficacy', why: 'It changes from task to task.' },
]
/** How much of the real self and the ideal self overlap, 0 to 100, for two equal circles of radius r a distance d apart. */
export function overlap(d: number, r = 80) {
  if (d <= 0) return 100
  if (d >= 2 * r) return 0
  const area = 2 * r * r * Math.acos(d / (2 * r)) - (d / 2) * Math.sqrt(4 * r * r - d * d)
  return (100 * area) / (Math.PI * r * r)
}
export const THOUGHTS = {
  'good-internal': { say: '“I studied hard.”', next: 'I’ll do it like that again.' },
  'good-external': { say: '“Lucky. Easy questions.”', next: 'Next time it may go wrong. Nothing I can do.' },
  'bad-internal': { say: '“I started too late.”', next: 'I’ll start earlier next time.' },
  'bad-external': { say: '“They had it in for me.”', next: 'Why study at all?' },
} as const
export const PLACES = [
  { id: 'classroom', loud: 'student', why: 'Everyone here has a school role.' },
  { id: 'abroad', loud: 'nationality', why: 'At home nobody notices it. Here you stand out.' },
  { id: 'family party', loud: 'eldest child', why: 'Everyone knows you by your place in the family.' },
  { id: 'chess club', loud: 'age', why: 'You’re 22, all the others are over 70.' },
] as const
export const BADGES = ['student', 'nationality', 'eldest child', 'age', 'gender'] as const
/** Halloween mirror study (Beaman and colleagues): percent of children who took more than one candy. */
export const MIRROR = [{ who: 'Boys', without: 35.8, with: 15.6 }, { who: 'Girls', without: 13.2, with: 8.4 }] as const
export const AGES = [{ who: '1 to 4 years', took: 6.5 }, { who: '5 to 8', took: 9.7 }, { who: '9 to 12', took: 23.6 }, { who: '13 and up', took: 41.9 }] as const
export const relativeDrop = (from: number, to: number) => (100 * (from - to)) / from
