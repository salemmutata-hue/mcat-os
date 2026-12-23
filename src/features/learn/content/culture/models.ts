import type { SortCard } from '../../SortLab'
/** Culture for the 9A.3 lessons. Tested in src/__tests__/learn.test.tsx. */
export const BAG: SortCard[] = [
  { say: 'A wedding ring, as a piece of gold', pick: 'Material', why: 'You can hold it.' },
  { say: 'What the ring stands for: loyalty', pick: 'Symbolic', why: 'It exists in people’s heads.' },
  { say: 'Chopsticks', pick: 'Material', why: 'A tool.' },
  { say: '“You don’t point at people with chopsticks”', pick: 'Symbolic', why: 'A norm.' },
  { say: 'The language spoken at the table', pick: 'Symbolic', why: 'Signs with shared meaning.' },
]
/** Culture lag: a gadget spreads along an S curve; the rules follow years later. Percent at a given year. */
export const spread = (year: number, delay = 0) => Math.round(100 / (1 + Math.exp(-0.9 * (year - delay - 5))))
export const lag = (year: number, delay: number) => spread(year) - spread(year, delay)
/** Mood during a long stay abroad, in months (0 to 12), as the U-shaped idea draws it. 0 to 10. */
export const mood = (m: number) => { const P = [[0, 8.5], [1, 9], [3, 4], [4, 2.5], [6, 4.5], [9, 7.5], [12, 8.5]]; const i = Math.max(1, P.findIndex(([x]) => x >= m)); const [a, b] = [P[i - 1], P[i]]; return a[1] + ((b[1] - a[1]) * (m - a[0])) / (b[0] - a[0]) }
export const phase = (m: number) => (m < 2 ? 'honeymoon' : m < 5 ? 'shock' : m < 9 ? 'adjusting' : 'at home')
export const GROUPS: SortCard[] = [
  { say: 'Chess players have their own slang, heroes and jokes.', pick: 'Subculture', why: 'Different, but in step with the main norms.' },
  { say: 'In the 1960s, protesters reject war, career and consumption and live in communes.', pick: 'Counterculture', why: 'They OPPOSE central norms.' },
  { say: 'Skateboarders with their own style, words and heroes.', pick: 'Subculture', why: 'Own world, no struggle against the main one.' },
  { say: 'A crime ring with a code of its own that rejects the law.', pick: 'Counterculture', why: 'Its norms contradict those of society.' },
  { say: 'Almost all people in the country celebrate the new year.', pick: 'Main culture', why: 'Shared by most.' },
]
export const MOVES: SortCard[] = [
  { say: 'A grandmother teaches her grandson her dumpling recipe.', pick: 'Transmission', why: 'From old to young, within one culture.' },
  { say: 'Salsa dancing catches on in Finland.', pick: 'Diffusion', why: 'From one culture to another.' },
  { say: 'Children learn the anthem at school.', pick: 'Transmission', why: 'To the next generation.' },
  { say: 'Coffee travels from Ethiopia around the world.', pick: 'Diffusion', why: 'From people to people.' },
]
/** Share of adults who digest milk when herding gives an advantage s per generation. Allele frequency p, dominant. */
export const milk = (s: number, gens: number, p0 = 0.01) => { let p = p0; for (let i = 0; i < gens; i++) { const q = 1 - p, w = 1 + s * (1 - q * q); p = (p * (1 + s)) / w } return 1 - (1 - p) ** 2 }
/** Passage: a made-up survey after a new messaging device arrives. */
export const VILLAGE = [{ year: 2, own: 10, rule: 0 }, { year: 5, own: 50, rule: 5 }, { year: 8, own: 90, rule: 30 }, { year: 12, own: 95, rule: 90 }] as const
