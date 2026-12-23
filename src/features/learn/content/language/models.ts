import type { SortCard } from '../../SortLab'
/** Language for the 6B.5 lessons. Tested in src/__tests__/learn.test.tsx. */
export const VOICES: SortCard[] = [
  { say: 'Mom beams at “mama”. The baby says it more often.', pick: 'Learning (Skinner)', why: 'Reinforcement.' },
  { say: 'A child says “I goed”. Nobody ever said that to them.', pick: 'Nativist (Chomsky)', why: 'It isn’t imitation. A rule has been found and applied.' },
  { say: 'Deaf children in a new school invent a full sign language together.', pick: 'Nativist (Chomsky)', why: 'Grammar arises where nobody had taught any.' },
  { say: 'A toddler points and babbles because it WANTS to share something with Dad.', pick: 'Interactionist (Vygotsky)', why: 'Biology plus the wish to be with people.' },
]
export const LADDER = [
  { id: 'thought rules', who: 'universalism', t: 2, l: 0, line: 'Thinking comes first and shapes language. Everyone sees the same colors, whatever the words.' },
  { id: 'thought first', who: 'Piaget', t: 1.5, l: 0.6, line: 'First the thought, then the word. Once a child understands “gone”, it says “gone”.' },
  { id: 'separate, then joined', who: 'Vygotsky', t: 1, l: 1, line: 'They start apart. Around age 3 talking to oneself aloud joins them; later it becomes inner speech.' },
  { id: 'language nudges', who: 'weak Whorf, relativity', t: 0.6, l: 1.5, line: 'Words make some thoughts easier. Two words for blue, and you tell the shades apart a bit faster.' },
  { id: 'language rules', who: 'strong Whorf, determinism', t: 0, l: 2, line: 'What you have no word for, you can’t think. Whorf claimed that of the Hopi and time; that turned out to be wrong.' },
] as const
export const APHASIA = [
  { id: 'none', name: 'no damage', fluent: 1, understands: 1, repeats: 1, says: 'I made coffee, and then I walked the dog.' },
  { id: 'Broca', name: 'Broca’s aphasia', fluent: 0, understands: 0.8, repeats: 0, says: 'Coffee… uh… dog… walk.' },
  { id: 'Wernicke', name: 'Wernicke’s aphasia', fluent: 1, understands: 0, repeats: 0, says: 'Well, the morning was lampy, and I went it over to the green, you know.' },
  { id: 'arcuate', name: 'conduction aphasia', fluent: 0.9, understands: 1, repeats: 0, says: 'I made coffee. (Asked to repeat “dog collar”: “log… dollar… no.”)' },
  { id: 'both', name: 'global aphasia', fluent: 0, understands: 0, repeats: 0, says: '…' },
] as const
/** Final grammar score by age of first contact with a language (percent): a rough picture of a sensitive period. */
export const grammar = (age: number) => Math.round(age <= 7 ? 98 : Math.max(62, 98 - (age - 7) * 3.2))
export const TALK = [{ m: 2, what: 'cooing', eg: '“ooo”' }, { m: 7, what: 'babbling', eg: '“bababa”' }, { m: 12, what: 'first words', eg: '“ball”' }, { m: 20, what: 'two words', eg: '“more juice”' }, { m: 30, what: 'short sentences', eg: '“me want go park”' }, { m: 48, what: 'grammar with slips', eg: '“I goed there”' }] as const
/** Passage: made-up data. Percent correct per patient. */
export const CASES = [{ id: 'P', fluent: 92, understand: 24, repeat: 20 }, { id: 'Q', fluent: 18, understand: 86, repeat: 22 }, { id: 'R', fluent: 88, understand: 95, repeat: 15 }] as const
