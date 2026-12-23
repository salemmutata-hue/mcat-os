import type { SortCard } from '../../SortLab'
/** Social class for the 10A.2 lessons. Tested in src/__tests__/learn.test.tsx. */
export const CAPITAL: SortCard[] = [
  { say: 'Your uncle knows the head of the hospital.', pick: 'Social capital', why: 'WHO you know.' },
  { say: 'You know which fork comes first, and how to write to a professor.', pick: 'Cultural capital', why: 'WHAT you know: language, taste, manners, degrees.' },
  { say: 'Your parents pay for the test course and the rent.', pick: 'Economic capital', why: 'WHAT you own.' },
  { say: 'At the club you hear about a job before it’s advertised.', pick: 'Social capital', why: 'Networks pass on chances.' },
  { say: 'You grew up with books, museums and three languages.', pick: 'Cultural capital', why: 'It’s rewarded at school as if it were talent.' },
]
export const RANK: SortCard[] = [
  { say: 'A judge can send you to prison.', pick: 'Power', why: 'Getting one’s way, even against resistance.' },
  { say: 'At a party everyone turns to the astronaut.', pick: 'Prestige', why: 'Honor and respect.' },
  { say: 'The security guard never follows YOU through the shop.', pick: 'Privilege', why: 'An unearned advantage. You rarely notice your own.' },
  { say: 'A lottery winner has millions, and nobody invites them to the golf club.', pick: 'Class without prestige', why: 'Money and honor aren’t the same (Max Weber).' },
]
export const AUTH: SortCard[] = [
  { say: 'You obey the king because it’s always been so.', pick: 'Traditional', why: 'By custom.' },
  { say: 'You’d follow this speaker anywhere.', pick: 'Charismatic', why: 'By personality.' },
  { say: 'You stop for the policewoman, whoever she is.', pick: 'Rational-legal', why: 'By law and office.' },
  { say: 'You hand over your purse at knifepoint.', pick: 'Power without authority', why: 'You don’t find it rightful.' },
]
export const MOVE: SortCard[] = [
  { say: 'From nurse’s aide to head doctor', pick: 'Vertical, within one life', why: 'Up. Intragenerational.' },
  { say: 'From math teacher to history teacher', pick: 'Horizontal', why: 'Another job, the same level.' },
  { say: 'The mother cleans, the daughter becomes a lawyer', pick: 'Vertical, between generations', why: 'Up. Intergenerational.' },
  { say: 'The manager loses everything and drives a taxi', pick: 'Vertical, within one life', why: 'Vertical also means DOWN.' },
  { say: 'The father is a professor, the son a waiter', pick: 'Vertical, between generations', why: 'Down, compared with the father.' },
]
/** Poverty lines (thousand dollars): relative = 50% of the median; absolute = fixed basket. */
export const BASKET = 20
export const poor = (income: number, median: number) => ({ line: median / 2, relative: income < median / 2, absolute: income < BASKET })
/** Health score (invented scale) by rung 0 to 9: rises with every rung. */
export const health = (r: number) => 40 + 50 * (1 - Math.exp(-(r + 1) / 4))
/** Passage: made-up data. Percent of children (now adults) in each third of incomes, by parents' third. */
export const FLOW = [{ from: 'lower third', low: 54, mid: 32, top: 14 }, { from: 'middle third', low: 28, mid: 42, top: 30 }, { from: 'upper third', low: 18, mid: 26, top: 56 }] as const
