import type { SortCard } from '../../SortLab'
/** Attitude and behavior change for the 7C.4 lessons. Tested in src/__tests__/learn.test.tsx. */
/** Attitude (0 to 10, start 5) right after an ad and four weeks later. Simple model of the two routes. */
export const persuade = (involved: boolean, strong: boolean, star: boolean) => { const now = 5 + (involved ? (strong ? 2.6 : -1.6) + (star ? 0.2 : 0) : (strong ? 0.3 : 0) + (star ? 1.9 : 0)); return { now, later: 5 + (now - 5) * (involved ? 0.85 : 0.2) } }
export const FACTORS: SortCard[] = [
  { say: 'A heart doctor speaks about salt.', pick: 'Source', why: 'Expert knowledge and trust: credibility.' },
  { say: 'The leaflet names both sides and refutes the other one.', pick: 'Message', why: 'Works better with people who know the subject than a one-sided one.' },
  { say: 'The audience is tired and distracted.', pick: 'Target', why: 'Then the peripheral route counts.' },
  { say: 'All your friends have already signed.', pick: 'Social factors', why: 'Norms and belonging push along.' },
  { say: 'The ad scares, and says exactly what you can do.', pick: 'Message', why: 'Fear works mainly WITH a way out. Without one people look away.' },
  { say: 'The speaker is likable and similar to you.', pick: 'Source', why: 'Liking persuades, especially on the peripheral route.' },
  { say: 'The listener has high self-esteem and a firm opinion.', pick: 'Target', why: 'Firm, important attitudes are hard to move.' },
]
export const TRICKS: SortCard[] = [
  { say: 'First: “Will you wear our pin?” A week later: “Will you help all Saturday?”', pick: 'Foot in the door', why: 'Small yes, then big yes. You see yourself as a helper now.' },
  { say: 'First: “Will you give $500?” “No!” “Then $10?”', pick: 'Door in the face', why: 'Big no, then small yes. The other one gave way, so you do, too.' },
  { say: 'The car is a bargain. You say yes. Then come fees.', pick: 'Low ball', why: 'Once you’ve said yes you stick to it.' },
  { say: '“Just watch one video of ours.” Then: “Subscribe for a year.”', pick: 'Foot in the door', why: 'A small step first.' },
  { say: '“May I borrow your car for a month?” “No.” “Then just for today?”', pick: 'Door in the face', why: 'The second request looks small beside the first.' },
]
export const EFFICACY: SortCard[] = [
  { say: '“I’ve already run 5 km three times.”', pick: 'Own success', why: 'The strongest source.' },
  { say: '“My aunt is 60 and did it.”', pick: 'Seeing others', why: 'A similar model.' },
  { say: 'The coach: “You’ve got it in you.”', pick: 'Encouragement', why: 'Helps when it’s believable.' },
  { say: '“My pulse is up, I’m ready!”', pick: 'Body signals', why: 'The same pulse can also mean “I can’t”. It’s the reading that counts (6C.1).' },
]
/** Festinger: attitude change (0 to 10) toward a boring task after lying for `pay` dollars. Typical shape. */
export const dissonance = (pay: number) => 0.6 + 5.4 * Math.exp(-pay / 6)
/** Bandura's triangle: what a push at one corner does to the other two. */
export const PUSH = [
  { id: 'person', icon: '💭', what: '“I’m someone who runs.”', then: 'You run more often (behavior), and you look for a park and running friends (environment).' },
  { id: 'behavior', icon: '🏃', what: 'You simply run once.', then: 'You feel proud (person), and a neighbor asks to join you (environment).' },
  { id: 'environment', icon: '🏞️', what: 'A lit path is built next to your home.', then: 'You run more often (behavior), and running seems doable (person).' },
] as const
/** Passage: made-up data. Agreement (0 to 10) with a new final exam. */
export const EXAM = [{ rel: 'concerns them next year', arg: 'strong', x: 7.4, y: 7.6 }, { rel: 'concerns them next year', arg: 'weak', x: 3.2, y: 3.5 }, { rel: 'only in ten years', arg: 'strong', x: 4.6, y: 6.4 }, { rel: 'only in ten years', arg: 'weak', x: 4.3, y: 6.1 }] as const
