/** Mendelian crosses for the 1C.2 lessons. Tested in src/__tests__/learn.test.tsx. */
/** All four children of a one-gene cross, for example cross('Aa', 'Aa'). Capital letter first. */
export const cross = (a: string, b: string) => [...a].flatMap((x) => [...b].map((y) => [x, y].sort().join('')))
export const share = (list: string[], g: string) => list.filter((x) => x === g).length / list.length

export type Dom = 'complete' | 'incomplete' | 'codominant'
export const LOOK: Record<Dom, string> = { complete: 'red', incomplete: 'pink', codominant: 'red and white spots' }

/** ABO: O gives nothing to see, A and B both show. */
export const bloodType = (g: string) => (g.includes('A') ? (g.includes('B') ? 'AB' : 'A') : g.includes('B') ? 'B' : 'O')
/** Labrador coat: without a working E no dark pigment reaches the hair, whatever B says. */
export const coat = (b: string, e: string) => (!e.includes('E') ? 'yellow' : b.includes('B') ? 'black' : 'brown')
/** Coats among the 16 squares of a two-gene cross. */
export const litter = (b1: string, e1: string, b2: string, e2: string) => {
  const n: Record<string, number> = { black: 0, brown: 0, yellow: 0 }
  for (const b of cross(b1, b2)) for (const e of cross(e1, e2)) n[coat(b, e)]++
  return n
}
export type Sex = 'm' | 'f'
export interface Member { s: Sex; a: boolean }
export interface Family { id: string; answer: string; first: [Member, Member]; kids: Member[]; married: number; spouse: Member; grand: Member[]; why: string }
const M = (a = 0): Member => ({ s: 'm', a: !!a }), F = (a = 0): Member => ({ s: 'f', a: !!a })
export const MODES = ['Autosomal recessive', 'Autosomal dominant', 'X-linked recessive', 'Mitochondrial']
export const FAMILIES: Family[] = [
  { id: 'ar', answer: MODES[0], first: [M(), F()], kids: [M(), F(1), M(), F()], married: 0, spouse: F(), grand: [M(), F(), M()], why: 'Unaffected parents with an affected child: recessive. It’s a DAUGHTER, and her father is unaffected, so it isn’t on the X.' },
  { id: 'ad', answer: MODES[1], first: [M(1), F()], kids: [M(1), F(), F(1), M()], married: 0, spouse: F(), grand: [M(1), F(), F(1)], why: 'Someone in every generation, and from father to SON. A father gives his son no X, so it lies on an autosome.' },
  { id: 'xr', answer: MODES[2], first: [M(1), F()], kids: [F(), M(), F(), M()], married: 0, spouse: M(), grand: [M(1), F(), M()], why: 'From the affected grandfather through a healthy daughter to a grandson. No son got it from his father. That fits an X best.' },
  { id: 'mt', answer: MODES[3], first: [M(), F(1)], kids: [M(1), F(1), M(1), F(1)], married: 0, spouse: F(), grand: [M(), F(), M()], why: 'All children of the affected mother, but none of the affected father: mitochondria come from the egg.' },
]
/** The passage: 160 puppies of black parents. Practice data. */
export const PUPS = [{ id: 'black', n: 88 }, { id: 'brown', n: 31 }, { id: 'yellow', n: 41 }]
