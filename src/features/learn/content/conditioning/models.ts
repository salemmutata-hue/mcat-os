import type { SortCard } from '../../SortLab'
/** Associative learning for the 7C.2 lessons. Tested in src/__tests__/learn.test.tsx. */
/** Simple learning model: `link` = learned link, `brake` = learned "no longer true". Response = link − brake. */
export interface Pet { link: number; brake: number }
export type Act = 'pair' | 'alone' | 'rest'
export const START: Pet = { link: 0, brake: 0 }
export const step = (p: Pet, a: Act): Pet => (a === 'pair' ? { link: p.link + 0.32 * (100 - p.link), brake: p.brake * 0.5 } : a === 'alone' ? { link: p.link, brake: p.brake + 0.38 * (p.link - p.brake) } : { link: p.link, brake: p.brake * 0.55 })
export const answer = (p: Pet) => Math.max(0, p.link - p.brake)
export const ROLES: SortCard[] = [
  { say: 'The dentist’s drill HURTS', pick: 'Unconditioned stimulus', why: 'Pain works without any learning.' },
  { say: 'You flinch from the pain', pick: 'Unconditioned response', why: 'Inborn.' },
  { say: 'The WHIRR of the drill, before you’d ever been there', pick: 'Neutral stimulus', why: 'It didn’t mean anything yet.' },
  { say: 'The WHIRR of the drill, after three visits', pick: 'Conditioned stimulus', why: 'The same sound, now with a meaning.' },
  { say: 'You flinch at the whirr', pick: 'Conditioned response', why: 'The same flinch, but in answer to the learned signal.' },
]
export const PROCESS: SortCard[] = [
  { say: 'The dog learns: bell means food', pick: 'Acquisition', why: 'Works best when the bell comes just before the food.' },
  { say: 'The bell keeps ringing, but no food comes. The drooling fades.', pick: 'Extinction', why: 'New learning (“not any more”), not erasing.' },
  { say: 'After two days’ rest the bell rings: a bit of drool', pick: 'Spontaneous recovery', why: 'Weaker than before. It proves that the link was still there.' },
  { say: 'A child bitten by a poodle is afraid of all dogs', pick: 'Generalization', why: 'Similar signals work, too.' },
  { say: 'The dog drools at the high tone, but not at the low one', pick: 'Discrimination', why: 'Only one tone brought food. (Nothing to do with 8C.4.)' },
]
/** Response (%) to a tone `d` steps away from the trained one. */
export const gradient = (d: number, trained: boolean) => 100 * Math.exp(-((d / (trained ? 0.9 : 3)) ** 2))
export const BOXES: SortCard[] = [
  { say: 'The dog sits, you give it a treat. It sits more often.', pick: 'Positive reinforcement', why: 'Something ADDED, behavior UP.' },
  { say: 'You buckle up, the beeping stops. You buckle up more often.', pick: 'Negative reinforcement', why: 'Something TAKEN AWAY, behavior UP.' },
  { say: 'The cat jumps on the table and gets squirted. It jumps less often.', pick: 'Positive punishment', why: 'Something ADDED, behavior DOWN. “Positive” isn’t “nice”.' },
  { say: 'Home late, phone gone for a week. Late less often.', pick: 'Negative punishment', why: 'Something TAKEN AWAY, behavior DOWN.' },
  { say: 'You take a painkiller, the headache goes. Next time you take one sooner.', pick: 'Negative reinforcement', why: 'The pain is taken away, taking pills goes UP. That’s how some addictions last.' },
  { say: 'A speeding ticket. You drive more slowly.', pick: 'Positive punishment', why: 'If you look at the ticket: added. If you look at the money: taken away. On the exam, look at what’s described.' },
]
export const PLANS = [
  { id: 'fixed ratio', ex: 'Every tenth coffee is free.', shape: 'Fast, with a short break after each reward.' },
  { id: 'variable ratio', ex: 'Slot machine: after 5, 3, 7… games.', shape: 'Fast and steady. Hardest to extinguish.' },
  { id: 'fixed interval', ex: 'Looking into the oven: only after 30 minutes is anything ready.', shape: 'Hardly anything at first, then more and more just before the time.' },
  { id: 'variable interval', ex: 'Checking for a message that comes at some point.', shape: 'Slow and steady.' },
] as const
/** Cumulative responses after t minutes (0 to 30) for each schedule; typical shapes. */
export const presses = (k: number, t: number) => {
  if (k === 0) { const c = Math.floor(t / 5), r = t - c * 5; return c * 40 + 40 * Math.min(1, Math.max(0, (r - 1.4) / 3.6)) }
  if (k === 1) return t * 11
  if (k === 2) { const c = Math.floor(t / 10), r = (t - c * 10) / 10; return c * 40 + 40 * r ** 3.2 }
  return t * 3
}
/** Rewards for n presses over m minutes. */
export const ratio = (n: number, per: number) => Math.floor(n / per)
/** Maze errors by day: 0 = food each day, 1 = never, 2 = food from day 11. Typical shape after Tolman. */
export const maze = (d: number, g: number) => (g === 0 ? 2 + 8 * Math.exp(-(d - 1) / 5) : g === 1 ? 7 + 3 * Math.exp(-(d - 1) / 6) : d < 12 ? 7 + 3 * Math.exp(-(d - 1) / 6) : 2 + 1.2 * Math.exp(-(d - 12) / 1.5))
/** Passage: made-up data. Milliliters of the marked water drunk the next day (before: 20). */
export const TASTE = [{ sig: 'sweet taste', then: 'nausea hours later', ml: 4 }, { sig: 'light and click', then: 'nausea hours later', ml: 18 }, { sig: 'sweet taste', then: 'mild shock', ml: 17 }, { sig: 'light and click', then: 'mild shock', ml: 5 }] as const
