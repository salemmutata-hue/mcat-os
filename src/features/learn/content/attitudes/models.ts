/** Attitudes: facts and simple models for the 7A.5 lessons. Tested in src/__tests__/learn.test.tsx. */
export type Part = 'A' | 'B' | 'C'
export const ABC: { say: string; part: Part; why: string }[] = [
  { say: '“Spiders eat mosquitoes.”', part: 'C', why: 'A thought about facts, true or false.' },
  { say: '“Spiders give me the creeps.”', part: 'A', why: 'A feeling.' },
  { say: 'She carries the spider outside in a glass.', part: 'B', why: 'Something you can see her do.' },
  { say: '“I love the smell of coffee.”', part: 'A', why: 'Love is a feeling.' },
  { say: '“I think coffee is bad for the heart.”', part: 'C', why: 'A belief, even if “bad” sounds like a feeling.' },
  { say: 'He orders tea every time.', part: 'B', why: 'An action.' },
  { say: '“I believe that voting changes something.”', part: 'C', why: '“I believe that…” nearly always introduces a thought.' },
  { say: '“I get angry when nobody votes.”', part: 'A', why: 'Anger is a feeling.' },
]

/** Theory of planned behavior: rough strength of intention, 0 to 100. Each part 0 to 10; control caps the act. */
export const intention = (attitude: number, norm: number, control: number) => ((attitude + norm) / 2) * control

/** Festinger and Carlsmith (1959): how enjoyable the dull task was rated, from -5 to +5. */
export const FESTINGER = [
  { id: 'none', name: 'No lie told', rating: -0.45, tint: 12 },
  { id: 'one', name: 'Lied for $1', rating: 1.35, tint: 5 },
  { id: 'twenty', name: 'Lied for $20', rating: -0.05, tint: 7 },
]

export const WAYS = [
  { id: 'act', name: 'Change the act', say: '“I’m quitting.”', left: 0 },
  { id: 'belief', name: 'Change the belief', say: '“The studies aren’t so clear.”', left: 25 },
  { id: 'add', name: 'Add a reason', say: '“But it calms me, and stress is unhealthy too.”', left: 40 },
  { id: 'shrink', name: 'Shrink its importance', say: '“You have to die of something.”', left: 40 },
  { id: 'deny', name: 'Deny it', say: '“I don’t really smoke. Only at parties.”', left: 30 },
  { id: 'both', name: 'Leave both as they are', say: '“I smoke, it’s bad for me, and that matters to me.”', left: 100 },
]

/** The passage: agreement with a fee increase after writing an essay for it, 1 to 7. */
export const ESSAY = [
  { id: 'Free choice, $2', score: 4.6 },
  { id: 'Free choice, $50', score: 2.4 },
  { id: 'Ordered to, $2', score: 2.3 },
  { id: 'No essay', score: 2.2 },
]
