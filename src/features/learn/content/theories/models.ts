import type { SortCard } from '../../SortLab'
/** Sociology theories for the 9A.1 lessons. Tested in src/__tests__/learn.test.tsx. */
export const ZOOM = [
  { who: 'two friends at a table', level: 'micro', ask: 'What do they mean to each other when they talk?' },
  { who: 'a school class', level: 'micro', ask: 'Who gets listened to, who doesn’t?' },
  { who: 'a city', level: 'macro', ask: 'Which districts have good schools?' },
  { who: 'a whole country', level: 'macro', ask: 'How do income and health hang together?' },
] as const
/** Share of the cake for the top quarter (fair would be 25), and how much tension the conflict picture predicts (0 to 10). */
export const tension = (share: number) => Math.round((share - 25) / 7)
/** What a banknote buys when only some people still accept it (percent of its value). */
export const worth = (believers: number) => believers
/** Exchange: stay if rewards minus costs beat what else is on offer. */
export const stays = (reward: number, cost: number, other: number) => reward - cost >= other
export const LENSES = [
  { id: 'functionalism', level: 'macro', see: 'The clinic makes sick people fit for work again. So society stays in balance.', ask: 'What is it good for?' },
  { id: 'conflict theory', level: 'macro', see: 'Those with money get the better room and the earlier appointment.', ask: 'Who gains, who loses?' },
  { id: 'symbolic interactionism', level: 'micro', see: 'The white coat says “trust me”. The gown says “you’re a patient now”.', ask: 'What does it mean to these people?' },
  { id: 'social constructionism', level: 'both', see: 'Shyness became a diagnosis here once enough people agreed that it is one.', ask: 'What have we all agreed on?' },
  { id: 'feminist theory', level: 'both', see: 'Most nurses are women, most of the chiefs are men. Women’s pain is taken less seriously.', ask: 'Where does gender decide about power?' },
  { id: 'exchange / rational choice', level: 'micro', see: 'Is the visit worth the half day off and the co-pay?', ask: 'What does it bring, what does it cost?' },
] as const
export const MACHINE: SortCard[] = [
  { say: 'Schools teach reading.', pick: 'Manifest function', why: 'Intended and openly stated.' },
  { say: 'A soccer club gives lonely newcomers their first friends.', pick: 'Latent function', why: 'It was founded for playing soccer.' },
  { say: 'Hospitals spread resistant germs.', pick: 'Dysfunction', why: 'An effect that does harm.' },
  { say: 'Prisons keep dangerous people away.', pick: 'Manifest function', why: 'That’s the stated aim.' },
  { say: 'School keeps teenagers off the job market.', pick: 'Latent function', why: 'A side effect that is useful to society.' },
]
/** Passage: how four researchers study the same school. Practice material. */
export const STUDIES = [{ id: 'K', does: 'compares the budgets of rich and poor districts across 50 states and asks who benefits' }, { id: 'L', does: 'films two classes and notes what a raised hand means to pupils' }, { id: 'M', does: 'lists what schools do for the economy and for public order' }, { id: 'N', does: 'traces how “gifted child” became a category that everyone takes for granted' }] as const
