import type { SortCard } from '../../SortLab'
/** Observational learning for the 7C.3 lessons. Tested in src/__tests__/learn.test.tsx. */
export const NEEDS = [
  { id: 'attention', q: 'Did you watch closely?', miss: 'You were looking at your phone. Nothing came in.' },
  { id: 'retention', q: 'Do you still remember it?', miss: 'Seen, but forgotten by the evening.' },
  { id: 'reproduction', q: 'Can your body do it?', miss: 'You know exactly how a backflip goes. Your legs don’t.' },
  { id: 'motivation', q: 'Is it worth it?', miss: 'You could. But why? Learned, but not shown.' },
] as const
/** Index of the first missing step, or -1 when the behavior appears. */
export const missing = (on: readonly boolean[]) => on.findIndex((x) => !x)
export const WHICH: SortCard[] = [
  { say: 'Your sister is praised for tidying up. You tidy up, too.', pick: 'Vicarious reinforcement', why: 'SHE got the reward, YOUR behavior goes up.' },
  { say: 'A classmate gets detention for cheating. You put your notes away.', pick: 'Vicarious punishment', why: 'The other one is punished, your behavior goes down.' },
  { say: 'A toddler holds a banana to its ear like a phone.', pick: 'Modeling', why: 'Copied from watching. Nobody rewarded anybody.' },
  { say: 'You watch a video three times, and then tie the knot.', pick: 'Modeling', why: 'The model can be on a screen.' },
  { say: 'You burn your own finger and never touch the stove again.', pick: 'Own experience', why: 'That’s operant: YOUR consequence.' },
  { say: 'You see someone win at the slot machine, and put in a coin.', pick: 'Vicarious reinforcement', why: 'That’s why winning is so loud there.' },
]
/** Firing (% of maximum) of a motor cell and a mirror cell. */
export const fire = (what: 'do' | 'see' | 'still', mirror: boolean) => (what === 'do' ? 90 : what === 'see' && mirror ? 62 : 6)
/** Passage: made-up data. Copied acts of the model (0 to 6). */
export const FILM = [{ id: 'model is praised', free: 3.6, sticker: 4.6 }, { id: 'model is scolded', free: 1.4, sticker: 4.5 }, { id: 'nothing happens', free: 3.2, sticker: 4.7 }] as const
