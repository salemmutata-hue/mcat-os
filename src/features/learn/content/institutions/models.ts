import type { SortCard } from '../../SortLab'
/** Institutions for the 9A.2 lessons. Tested in src/__tests__/learn.test.tsx. */
/** One pupil's score over the years: same start, but the teacher's belief (-10 to 10) nudges it. A picture of the idea. */
export const path = (belief: number) => Array.from({ length: 7 }, (_, i) => 50 + i * belief * 0.4)
/** School budget per pupil: local property tax (home value in thousands) plus an equal state share (in thousands). */
export const budget = (homeValue: number, state: number) => homeValue * 20 + state * 1000
export const TOWN = [
  { id: 'school', icon: '🏫', need: 'passing on knowledge', open: 'Reading, math, history.', hidden: 'Being on time, waiting in line, obeying: the hidden curriculum.' },
  { id: 'family', icon: '🏠', need: 'raising children, closeness', open: 'Care, food, a home.', hidden: 'Passes on money, accent and connections.' },
  { id: 'religion', icon: '🛐', need: 'meaning and community', open: 'Worship, rites, morals.', hidden: 'Babysitters, jobs and friends are found there.' },
  { id: 'government', icon: '🏛️', need: 'order and protection', open: 'Laws, police, roads.', hidden: 'Creates a feeling of “us”.' },
  { id: 'economy', icon: '🏭', need: 'making and sharing goods', open: 'Work and goods.', hidden: 'Your job decides who you meet.' },
  { id: 'medicine', icon: '🏥', need: 'health', open: 'Healing, prevention.', hidden: 'Decides who counts as sick.' },
] as const
export const FAMILY: SortCard[] = [
  { say: 'Two parents and their children live together.', pick: 'Nuclear family', why: 'The core only.' },
  { say: 'Grandmother, aunt and cousins live under the same roof.', pick: 'Extended family', why: 'More than the core.' },
  { say: 'One man is married to three women.', pick: 'Polygyny', why: 'Several wives. Polygamy is the umbrella term.' },
  { say: 'One woman is married to two brothers.', pick: 'Polyandry', why: 'Several husbands. Rare, but it exists.' },
  { say: 'Someone divorces and marries again, always one spouse at a time.', pick: 'Serial monogamy', why: 'Several marriages, never at the same time.' },
]
export const FAITH = [
  { id: 'ecclesia', friction: 5, say: 'Nearly the whole country belongs to it, often as the state religion. You’re usually born into it.' },
  { id: 'church', friction: 15, say: 'Large, established, at peace with the society around it.' },
  { id: 'sect', friction: 60, say: 'Broke away from a larger group, often to return to an “original” form.' },
  { id: 'cult', friction: 90, say: 'New and small, at odds with society, often around one charismatic leader.' },
] as const
export const AUTHORITY: SortCard[] = [
  { say: 'A king rules because his mother was the queen.', pick: 'Traditional', why: 'It has always been like this.' },
  { say: 'A speaker without any office moves a whole nation.', pick: 'Charismatic', why: 'The person convinces.' },
  { say: 'A judge decides because the law gives the office that right.', pick: 'Rational-legal', why: 'The office counts, not the person.' },
  { say: 'A robber gets the money because of the knife.', pick: 'Power without authority', why: 'You obey, but nobody finds it rightful.' },
  { say: 'You follow a surgeon’s advice because of the training and the license.', pick: 'Rational-legal', why: 'Rules and qualification.' },
]
/** Division of labor: output grows with specialization, variety drops. A picture of the idea, in arbitrary units. */
export const output = (steps: number) => steps * steps
export const variety = (steps: number) => 11 - steps
export const SICK: SortCard[] = [
  { say: 'You may stay home from work.', pick: 'Right', why: 'You’re excused from normal duties.' },
  { say: 'You should see a doctor and follow the advice.', pick: 'Duty', why: 'Seek help and cooperate.' },
  { say: 'You aren’t blamed for your pneumonia.', pick: 'Right', why: 'Nobody chooses to be sick.' },
  { say: 'You should want to get well.', pick: 'Duty', why: 'Being sick isn’t meant to be permanent.' },
]
export const HEALTH: SortCard[] = [
  { say: 'Ordinary shyness is now treated with a pill.', pick: 'Medicalization', why: 'Something ordinary becomes a medical matter.' },
  { say: 'A dancer with arthritis asks: “Who am I now?”', pick: 'Illness experience', why: 'What the illness means for the person: biographical work.' },
  { say: 'A study compares asthma in rich and poor districts.', pick: 'Social epidemiology', why: 'How position in society and health go together.' },
  { say: 'A man with the flu is excused from work, as long as he tries to get well.', pick: 'Sick role', why: 'Parsons: rights and duties of the sick.' },
  { say: 'Sorting pills, getting to dialysis three times a week.', pick: 'Illness experience', why: 'Illness work: the everyday labor of being ill.' },
]
/** Passage: two made-up schools. Practice numbers. */
export const SCHOOLS = [
  { id: 'North', spend: 14000, note: false, gain: 8 },
  { id: 'North, with note', spend: 14000, note: true, gain: 14 },
  { id: 'South', spend: 8000, note: false, gain: 4 },
  { id: 'South, with note', spend: 8000, note: true, gain: 10 },
] as const
/** Passage: made-up clinic interviews. */
export const VOICES = [
  { id: 'Ana', q: 'They tested me, found the germ, gave me the pill. Nobody asked about the mold in my flat.' },
  { id: 'Ben', q: 'My boss let me stay home, but only because I showed that I was going to therapy.' },
  { id: 'Cleo', q: 'Since the diagnosis I’ve had to work out anew who I am.' },
] as const
