import type { SortCard } from '../../SortLab'
/** Attribution for the 8B.1 lessons. Tested in src/__tests__/learn.test.tsx. */
export const CAUSES: SortCard[] = [
  { say: '“They’re late because they’re unreliable.”', pick: 'Person', why: 'A trait: dispositional.' },
  { say: '“They’re late because the bridge was up.”', pick: 'Situation', why: 'From outside: situational.' },
  { say: '“She won because the others were ill.”', pick: 'Situation', why: 'Luck is outside.' },
  { say: '“He passed because he’s got a feel for numbers.”', pick: 'Person', why: 'Ability is inside.' },
  { say: '“I did badly because I didn’t study.”', pick: 'Person', why: 'Effort is inside too, even though you can change it.' },
]
export const BIASES: SortCard[] = [
  { say: 'The waiter is short with you. “What a grump.” You don’t see that the kitchen is on fire.', pick: 'Attribution error', why: 'Somebody ELSE’s act, and the situation is overlooked.' },
  { say: '“I was speeding because I was late. The one behind me speeds because they’re reckless.”', pick: 'Actor-observer', why: 'Two people, one act, two kinds of explanation.' },
  { say: '“A in chemistry: I’m good. D in physics: unfair test.”', pick: 'Self-serving', why: 'Success is me, failure is outside. It protects self-esteem.' },
  { say: '“Whoever gets robbed must have been careless.”', pick: 'Just-world', why: 'Everyone gets what they deserve. That’s how victims get blamed.' },
  { say: 'The team wins: “We’re great.” It loses: “The referee!”', pick: 'Self-serving', why: 'Also works for a group you belong to.' },
]
/** Kelley's three cues give a verdict. */
export const kelley = (consistent: boolean, distinct: boolean, consensus: boolean) =>
  !consistent ? { who: 'the circumstances of that day', why: 'She usually doesn’t. So it was something about that day: a good mood, a friend beside her.' }
  : distinct && consensus ? { who: 'the film', why: 'Always, only here, and everyone does: the film is funny. Situational.' }
  : !distinct && !consensus ? { who: 'Mia', why: 'She always laughs, at every film, while the others don’t: that’s Mia. Dispositional.' }
  : distinct ? { who: 'Mia and this film together', why: 'Only at this one, and only she does: the two fit each other. A mixed case.' }
  : { who: 'not clear', why: 'She laughs at everything, but so does everyone. Person and situation can’t be told apart.' }
/** Impression (0 to 100) from two good and two bad words; a pause of `days` shifts weight from first to last. */
export const impression = (goodFirst: boolean, days: number) => { const w = 0.68 - 0.36 * (1 / (1 + Math.exp(-(days - 7) / 1.4))); return 100 * (goodFirst ? w : 1 - w) }
export const ROOMS = [
  { id: 'lab', icons: ['🔬', '🧪', '📈', '📚'], guess: 'smart and careful.', maybe: 'they’re only repairing the lamp.' },
  { id: 'park', icons: ['🌳', '🐕', '☀️', '🧺'], guess: 'relaxed and friendly.', maybe: 'they’re waiting for a hard phone call.' },
  { id: 'messy room', icons: ['🧦', '🍕', '📦', '🎮'], guess: 'lazy.', maybe: 'they moved in yesterday, or work two jobs.' },
  { id: 'gym', icons: ['🏋️', '🎽', '💧', '⏱️'], guess: 'disciplined.', maybe: 'it’s their first time in a year.' },
] as const
/** Passage: made-up data. Blame for a car accident, 0 to 10. */
export const CRASH = [{ c: 'individualist', r: 'in peace', p: 6.8, s: 4.1 }, { c: 'individualist', r: 'distracted', p: 7.9, s: 2.4 }, { c: 'collectivist', r: 'in peace', p: 4.9, s: 6.6 }, { c: 'collectivist', r: 'distracted', p: 6.6, s: 4 }] as const
