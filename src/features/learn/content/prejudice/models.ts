import type { SortCard } from '../../SortLab'
/** Prejudice and bias for the 8B.2 lessons. Invented groups only (blue, red). Tested in src/__tests__/learn.test.tsx. */
export const TFD: SortCard[] = [
  { say: '“Reds are bad at cooking.”', pick: 'Stereotype', why: 'A belief about a whole group: a THOUGHT.' },
  { say: 'A blue feels uneasy as soon as a red sits down beside them.', pick: 'Prejudice', why: 'An attitude with a FEELING, before knowing the person.' },
  { say: 'A blue landlord doesn’t rent to reds.', pick: 'Discrimination', why: 'An ACT that treats people unequally.' },
  { say: '“All reds are good at chess.”', pick: 'Stereotype', why: 'It sounds nice. It’s still a belief about everyone in a group.' },
  { say: 'The boss likes reds less, but treats all staff strictly alike.', pick: 'Prejudice', why: 'Feeling without the act. The three can come apart.' },
  { say: 'A shop follows a rule that nobody meant badly, but that keeps reds out.', pick: 'Discrimination', why: 'Unequal treatment even without a bad feeling: institutional discrimination (8C.4).' },
]
export const ROOTS: SortCard[] = [
  { say: 'The blues own the land, and say reds “can’t handle money”.', pick: 'Power and class', why: 'The belief justifies the gap from which one benefits.' },
  { say: 'The harvest fails. The village chases away the reds.', pick: 'Emotion', why: 'Frustration looks for a scapegoat who can’t fight back.' },
  { say: 'You remember the one loud red, not the twenty quiet ones.', pick: 'Cognition', why: 'What’s rare AND noticeable sticks together in memory: illusory correlation.' },
  { say: '“We blues are all different. The reds are all the same.”', pick: 'Cognition', why: 'Out-group homogeneity: you know fewer of them, and less well.' },
  { say: 'You have enough, but your neighbors got more, and you feel cheated.', pick: 'Emotion', why: 'Relative deprivation: what counts is the comparison, not what you own.' },
  { say: 'Blues and reds compete for the same few jobs, and dislike grows.', pick: 'Power and class', why: 'Conflict over scarce goods.' },
]
export const STIGMA: SortCard[] = [
  { say: 'Colleagues avoid someone after a stay in a psychiatric clinic.', pick: 'Social stigma', why: 'The disapproval comes from others.' },
  { say: '“I’m weak because I need pills.”', pick: 'Self-stigma', why: 'The judgment of others has been taken inside. Many then don’t look for help.' },
  { say: 'Friends stay away from the brother of a prisoner.', pick: 'Social stigma', why: 'It rubs off on family: stigma by association.' },
  { say: 'Someone hides their epilepsy and feels ashamed.', pick: 'Self-stigma', why: 'Shame, turned inward.' },
]
export const CUSTOMS = [
  { icon: '🥢', what: 'People in the next country eat noodles loudly.', ethno: '“How rude! They have no manners.”', rel: '“There, slurping says: it tastes good.”' },
  { icon: '🛏️', what: 'Whole families sleep in one room.', ethno: '“Poor children, that can’t be healthy.”', rel: '“There, being close at night is part of a good childhood.”' },
  { icon: '⏰', what: 'Guests come an hour after the time agreed.', ethno: '“Unreliable people.”', rel: '“There, the time says: from then on, come when it suits you.”' },
] as const
/** Sorting time (ms) in an implicit test: `fit` = the pairing matches what's been learned. Example numbers. */
export const iat = (link: number, fit: boolean) => 650 + (fit ? 0 : link * 25)
/** Passage: made-up data. Dislike (0 to 100) before and after three months, and sorting gap (ms). */
export const WORK = [{ id: 'separate', a: 50, b: 51, g0: 180, g1: 178 }, { id: 'together, against each other', a: 50, b: 62, g0: 180, g1: 196 }, { id: 'together, one shared goal', a: 50, b: 34, g0: 180, g1: 150 }] as const
