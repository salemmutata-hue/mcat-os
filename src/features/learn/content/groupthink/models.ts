/** Group decisions for the 7B.2 lessons. Tested in src/__tests__/learn.test.tsx. */
/** Group polarization as a simple model on a scale from −10 (careful) to +10 (daring). */
export const polarize = (lean: number, talk: number) => Math.max(-10, Math.min(10, lean * (1 + 0.25 * talk)))
export const SIGNS = [
  { say: '“We’ve never been wrong before.”', bad: true, why: 'Feeling unbeatable.' },
  { say: '“Who could tear this plan apart? Please try.”', bad: false, why: 'Inviting criticism is the best protection.' },
  { say: '“I have doubts, but I’d rather not spoil the mood.”', bad: true, why: 'Self-censorship.' },
  { say: '“If you’re against it, are you even one of us?”', bad: true, why: 'Pressure on doubters.' },
  { say: '“Let’s ask someone from outside.”', bad: false, why: 'Outsiders see what the group overlooks.' },
  { say: '“Nobody objects, so everybody agrees.”', bad: true, why: 'Illusion of agreement: silence isn’t a yes.' },
]
/** The passage: average willingness to take a risk (0 to 10) before and after talking. Practice data. */
export const JURY = [
  { id: 'Group A', before: 6.8, after: 8.1 },
  { id: 'Group B', before: 3.1, after: 1.9 },
  { id: 'Group C (mixed)', before: 5.0, after: 5.1 },
  { id: 'No talking', before: 6.7, after: 6.6 },
]
