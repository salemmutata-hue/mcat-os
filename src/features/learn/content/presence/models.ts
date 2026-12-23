/** The presence of others, for the 7B.1 lessons. Tested in src/__tests__/learn.test.tsx. */
export { ASCH_ALLY, ASCH_GROUP, DARLEY_LATANE, MILGRAM } from '@/features/lab/psych/models'

/** Social facilitation as a simple model: watchers raise arousal, arousal strengthens the dominant response. 0 to 100. */
export const performance = (practiced: boolean, watchers: number) => {
  const arousal = 1 - 0.6 ** watchers
  return practiced ? 70 + 25 * arousal : 55 - 30 * arousal
}
/** Share of the responsibility each onlooker feels, if it is split evenly. */
export const responsibility = (people: number) => 100 / people

/** Latané, Williams and Harkins (1979): shouting per person, percent of what the same person does alone. */
export const LOAFING: [number, number][] = [[1, 100], [2, 71], [4, 51], [6, 40]]

/** The line test: how long each line is drawn. B is the right answer. */
export const TARGET_LINE = 62
export const LINES = [38, 62, 78]

export type Kind = 'Conformity' | 'Compliance' | 'Obedience'
export const CASES: { say: string; kind: Kind; why: string }[] = [
  { say: 'Everyone on the elevator faces the door. Without a word, you turn around too.', kind: 'Conformity', why: 'Nobody asked. You matched the group.' },
  { say: 'A stranger asks: “Would you hold my bag for a minute?” You do.', kind: 'Compliance', why: 'A request, from someone without power over you.' },
  { say: 'A police officer orders you to move your car. You move it.', kind: 'Obedience', why: 'An order from an authority.' },
  { say: 'Your friends all buy white sneakers. A week later, you have a pair.', kind: 'Conformity', why: 'Nobody asked and nobody ordered.' },
  { say: 'The head physician says: “Give the drug now.” The nurse gives it, with doubts.', kind: 'Obedience', why: 'Authority and an order.' },
  { say: 'You sign a petition because the person at the table asks so nicely.', kind: 'Compliance', why: 'A request again.' },
]
/** The passage: seconds until help and share who helped. Practice data. */
export const SMOKE = [{ n: 1, sec: 52, pct: 85 }, { n: 3, sec: 94, pct: 58 }, { n: 6, sec: 168, pct: 34 }]
