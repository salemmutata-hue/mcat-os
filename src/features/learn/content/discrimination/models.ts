import type { SortCard } from '../../SortLab'
/** Discrimination for the 8C.4 lessons. Invented groups only (blue, red). Tested in src/__tests__/learn.test.tsx. */
export const KINDS: SortCard[] = [
  { say: 'A landlord hangs up as soon as he hears a red accent.', pick: 'Individual', why: 'One person, one act.' },
  { say: 'By law reds may not own land.', pick: 'Institutional', why: 'Built into rules, whoever applies them.' },
  { say: 'The bus line to the red district was cut to save money. Now many can’t get to work.', pick: 'Side-effect', why: 'A decision in one area harms chances in another.' },
  { say: 'The firm only takes children of members. Fifty years ago reds couldn’t become members.', pick: 'Past-in-present', why: 'The rule sounds neutral, but carries old injustice forward.' },
  { say: 'A shop clerk follows only the red customers around.', pick: 'Individual', why: 'It becomes institutional if the shop orders it.' },
  { say: 'A test for the job asks for words that are only used in blue districts, although the job doesn’t need them.', pick: 'Institutional', why: 'Nobody has to mean harm. What counts is the effect.' },
]
/** Merton's four types: does the person have prejudice, and do they discriminate? */
export const merton = (feels: boolean, acts: boolean) =>
  feels ? (acts ? { e: '😠🚫', t: 'Feels it and does it', say: '“I don’t like reds, and I don’t hire them.”' } : { e: '😠🤐', t: 'Feels it, but doesn’t do it', say: 'Law or colleagues hold the person back: “I’d get into trouble.”' })
  : acts ? { e: '😶🚫', t: 'Doesn’t feel it, but does it', say: '“I’ve nothing against reds. But my customers…” Pressure from the group, or following a rule.' }
  : { e: '😊✅', t: 'Neither', say: 'Treats everybody the same, and speaks up.' }
/** Two groups with equal dislike: doors (of 20) closed to the other group depend on who holds the posts (% blue). */
export const closed = (blue: number, dislike: number) => ({ red: Math.round((20 * blue * dislike) / 10000), blue: Math.round((20 * (100 - blue) * dislike) / 10000) })
/** Passage: made-up data. Invitations per 100 equal applications. */
export const MAIL = [{ how: 'with a name', blue: 24, red: 15 }, { how: 'without a name', blue: 20, red: 19 }] as const
