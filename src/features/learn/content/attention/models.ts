import type { SortCard } from '../../SortLab'
/** Attention for the 6B.1 lessons. Tested in src/__tests__/learn.test.tsx. */
export const STREAMS = { follow: ['The', 'gray', 'cat', 'climbs', 'over', 'the', 'garden', 'wall', 'at', 'night'], ignore: ['seven', 'spoon', 'river', 'nine', 'YOU', 'paper', 'candle', 'four', 'window', 'boat'] } as const
export const QUIZ = [{ w: 'candle', in: true }, { w: 'YOU', in: true }, { w: 'horse', in: false }, { w: 'river', in: true }] as const
/** Where each theory filters, and what gets through to meaning (0 to 1). */
export const FILTERS = [
  { id: 'Broadbent', kind: 'early filter', name: 0, noise: 0, line: 'Blocks BEFORE meaning: only the chosen voice (left ear, high pitch) gets on. Weak spot: it can’t explain why you hear your name.' },
  { id: 'Deutsch and Deutsch', kind: 'late filter', name: 1, noise: 1, line: 'Everything is understood. Only AFTER that does a filter choose what you notice. Weak spot: that would be a lot of wasted work.' },
  { id: 'Treisman', kind: 'attenuator', name: 0.5, noise: 0.25, line: 'Nothing is blocked, only turned down. Your name needs so little volume that it still gets through.' },
] as const
/** Two tasks at once: how well each goes (percent). Load 1 to 10, room for 10; practice halves the load; the same channel costs extra. */
export const TASKS = [
  { id: 'driving in traffic', ch: 'see', load: 6 }, { id: 'texting', ch: 'see', load: 6 }, { id: 'music without words', ch: 'hear', load: 1 }, { id: 'a hard phone call', ch: 'words', load: 6 }, { id: 'reading', ch: 'see words', load: 6 }, { id: 'folding laundry', ch: 'hands', load: 2 },
] as const
export const share = (a: number, b: number) => TASKS[a].ch.split(' ').some((c) => TASKS[b].ch.split(' ').includes(c))
export const together = (a: number, b: number, practiced: boolean) => { const A = TASKS[a], B = TASKS[b], need = (A.load + B.load) * (practiced ? 0.6 : 1) + (share(a, b) ? 5 : 0); return Math.round(Math.min(1, 10 / need) * 100) }
export const BLIND: SortCard[] = [
  { say: 'You search for your keys and overlook the friend who’s waving.', pick: 'Inattentional blindness', why: 'In plain view, but your attention was elsewhere.' },
  { say: 'After a cut in the film, the actor wears a different tie. You don’t notice.', pick: 'Change blindness', why: 'Something CHANGED.' },
  { say: 'At a party you hear only your friend, although twenty people are talking.', pick: 'Selective attention', why: 'It’s working as it should.' },
  { say: 'Across the room someone says your name, and you turn around.', pick: 'Cocktail party effect', why: 'What matters to you gets through.' },
]
/** Passage: a made-up simulator study. Braking time in ms. */
export const DRIVE = [{ id: 'just driving', novice: 620, pro: 540 }, { id: 'with instrumental music', novice: 630, pro: 545 }, { id: 'with a hard phone call', novice: 910, pro: 700 }, { id: 'with a hands-free call, just as hard', novice: 905, pro: 695 }] as const
