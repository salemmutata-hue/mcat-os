/** Identity helpers for the 8A.2 lessons. Tested in src/__tests__/learn.test.tsx. */
export const FREUD = [{ name: 'oral', age: '0 to 1', where: 'mouth' }, { name: 'anal', age: '1 to 3', where: 'toilet training' }, { name: 'phallic', age: '3 to 6', where: 'parents' }, { name: 'latency', age: '6 to puberty', where: 'school and friends' }, { name: 'genital', age: 'from puberty', where: 'mature love' }] as const
export const ERIKSON = [
  { age: '0 to 1', good: 'trust', bad: 'mistrust', virtue: 'hope', icon: '🍼', scene: 'I cry. Does someone come?' },
  { age: '1 to 3', good: 'autonomy', bad: 'shame and doubt', virtue: 'will', icon: '👟', scene: '“Do it MYSELF!” The shoe takes ten minutes.' },
  { age: '3 to 6', good: 'initiative', bad: 'guilt', virtue: 'purpose', icon: '🏴‍☠️', scene: '“We’re playing pirates, and I’m the captain.”' },
  { age: '6 to 12', good: 'industry', bad: 'inferiority', virtue: 'competence', icon: '🎒', scene: 'Am I as good at math as the others?' },
  { age: '12 to 18', good: 'identity', bad: 'role confusion', virtue: 'fidelity', icon: '🎸', scene: 'Three hairstyles in a year. Who am I, really?' },
  { age: 'young adult', good: 'intimacy', bad: 'isolation', virtue: 'love', icon: '💞', scene: 'Do I let someone really close?' },
  { age: 'middle age', good: 'generativity', bad: 'stagnation', virtue: 'care', icon: '🌳', scene: 'What do I pass on to those who come after me?' },
  { age: '65 on', good: 'integrity', bad: 'despair', virtue: 'wisdom', icon: '🪑', scene: 'Looking back: was it a good life?' },
] as const
/** Marcia: two questions, four statuses. */
export const status = (explored: boolean, committed: boolean) => (explored ? (committed ? 'achievement' : 'moratorium') : committed ? 'foreclosure' : 'diffusion')
export const ROOMS = {
  achievement: 'Tried things out, then chose. “I looked into three jobs. Nursing is mine.”',
  moratorium: 'In the middle of searching, still open. “This year I’m trying everything.”',
  foreclosure: 'Chose without searching. “I’ll take over the shop, like my mother. Never thought about it.”',
  diffusion: 'Neither searching nor settled. “No idea. Whatever.”',
} as const
export const LEVELS = ['Preconventional', 'Conventional', 'Postconventional'] as const
/** Heinz: the same six reasons, for stealing and against it. */
export const KOHLBERG = [
  { name: 'obedience', steal: 'If his wife dies, he’ll be in trouble.', not: 'He’d go to prison.' },
  { name: 'self-interest', steal: 'He needs his wife at home.', not: 'He’d get nothing out of it: she may die before he’s free again.' },
  { name: 'good boy, good girl', steal: 'A good husband does that. What would people think?', not: 'Decent people don’t steal.' },
  { name: 'law and order', steal: 'He has a duty to her. He must then take his punishment.', not: 'If everyone stole, nothing would work.' },
  { name: 'social contract', steal: 'Laws are there for people. This one should be changed.', not: 'The rules we agreed on protect everyone. Change them together.' },
  { name: 'universal principles', steal: 'A life is worth more than property, always and for anyone.', not: 'Others may need the drug just as badly. Every life counts the same.' },
] as const
/** Level 0 to 2 for stage 1 to 6. */
export const levelOf = (stage: number) => Math.floor((stage - 1) / 2)
/** Cooley: my feeling follows what I imagine, not what they really think. */
export const feeling = (_real: number, imagined: number) => imagined
export const CROWDS = [
  { id: 'the top of the class', feel: '“I should study more.”', effect: 'Spurs you on, may also dent your self-esteem.' },
  { id: 'friends who never study', feel: '“I’m doing great!”', effect: 'Comforting, but you see no reason to change.' },
  { id: 'doctors you admire', feel: '“How do they talk? How do they work?”', effect: 'You don’t belong yet, and still already copy them.' },
] as const
/** Practice data for the passage: stage of each person's reason. */
export const HEINZ = [{ id: 'A', does: 'steal', why: '“Otherwise her family would think I’m a bad husband.”' }, { id: 'B', does: 'not steal', why: '“Then my friends would think badly of me.”' }, { id: 'C', does: 'not steal', why: '“They’d lock me up.”' }, { id: 'D', does: 'steal', why: '“A law that costs lives doesn’t serve the people who made it.”' }] as const
