import type { SortCard } from '../../SortLab'
/** Demographic change for the 9B.2 lessons. Simplified curves. Tested in src/__tests__/learn.test.tsx. */
const line = (t: number, pts: number[][]) => { for (let i = 1; i < pts.length; i++) if (t <= pts[i][0]) { const [a, b] = [pts[i - 1], pts[i]]; return a[1] + ((b[1] - a[1]) * (t - a[0])) / (b[0] - a[0]) } return pts[pts.length - 1][1] }
/** Births and deaths per 1,000 people; t runs 0 to 5, one unit per stage. */
export const births = (t: number) => line(t, [[0, 40], [2, 40], [3, 13], [4, 12], [5, 8]])
export const deaths = (t: number) => line(t, [[0, 38], [1, 38], [2, 14], [3, 10], [4, 11], [5, 12]])
export const STAGE = ['Many births, many deaths. Small, steady.', 'Clean water, food, medicine: deaths fall. The population EXPLODES.', 'Families have fewer children. Growth slows.', 'Few births, few deaths. Large, steady.', 'Fewer births than deaths. It may shrink.'] as const
/** Pyramid half-widths for the ages 0-9, 10-19 ... 70+. */
export const PYRAMID = [[100, 72, 52, 38, 27, 18, 10, 4], [100, 84, 68, 52, 38, 26, 15, 7], [78, 80, 74, 62, 48, 35, 22, 12], [62, 63, 63, 62, 60, 56, 47, 32], [40, 46, 54, 62, 68, 66, 56, 46]] as const
export const growth = (b: number, d: number, i: number, e: number) => b - d + i - e
export const TOWN = { people: 50000, women: 12000, births: 600 } as const
export const MOVES: SortCard[] = [
  { say: 'War in one’s own country', pick: 'Push', why: 'Drives people out.' },
  { say: 'Well-paid jobs elsewhere', pick: 'Pull', why: 'Draws them in.' },
  { say: 'Harvests fail for years', pick: 'Push', why: 'Drives people out.' },
  { say: 'The sister already lives there', pick: 'Pull', why: 'Networks draw people in.' },
  { say: 'Persecution for one’s faith', pick: 'Push', why: 'Drives people out.' },
  { say: 'Free universities over there', pick: 'Pull', why: 'Draws them in.' },
]
export const deprived = (have: number, expect: number) => Math.max(0, expect - have)
export const TACTICS: SortCard[] = [
  { say: 'Collect signatures and speak with representatives', pick: 'Within the system', why: 'Lobbying, petitions, lawsuits, voting.' },
  { say: 'Buy nothing from the firm for a month', pick: 'Economic pressure', why: 'Boycott and strike.' },
  { say: 'Sit down at a counter where you’re not allowed to sit, and stay', pick: 'Civil disobedience', why: 'Openly and peacefully breaking a rule held to be unjust.' },
  { say: 'Set off a bomb to spread fear', pick: 'Terrorism', why: 'Violence against civilians for a political aim. Not a legitimate tool.' },
  { say: 'All workers lay down their tools', pick: 'Economic pressure', why: 'Strike.' },
]
export const GLOBAL: SortCard[] = [
  { say: '“Nations are fading. Soon there will be ONE world market.”', pick: 'Hyperglobalist', why: 'Borders lose their meaning.' },
  { say: '“Nonsense. Most trade stays in the region, and states remain strong.”', pick: 'Skeptical', why: 'Rather regional blocs than one world.' },
  { say: '“Something new is coming into being. States don’t vanish, they change.”', pick: 'Transformationalist', why: 'The end is open.' },
  { say: '“A rich core lives off cheap labor and raw materials from the periphery.”', pick: 'World systems', why: 'Core, semi-periphery, periphery.' },
  { say: '“All countries follow the same path to industry and wealth.”', pick: 'Modernization', why: 'Critics: this overlooks colonialism and dependence.' },
]
/** Gentrification: share of newcomers (0 to 100) sets the rent, and who of the old residents can stay. */
export const rent = (n: number) => Math.round(600 + 12 * n)
export const stay = (n: number) => Math.round(100 * Math.exp(-n / 45))
/** Passage: made-up data. Per 1,000 inhabitants in a year. */
export const LANDS = [{ id: 'Arda', b: 38, d: 12, i: 1, e: 5 }, { id: 'Belo', b: 12, d: 10, i: 6, e: 2 }, { id: 'Cira', b: 8, d: 12, i: 5, e: 1 }] as const
