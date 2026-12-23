import type { SortCard } from '../../SortLab'
/** Elements of social interaction for the 8C.1 lessons. Tested in src/__tests__/learn.test.tsx. */
export const STATUS: SortCard[] = [
  { say: 'Daughter', pick: 'Ascribed', why: 'You were born into it.' },
  { say: 'Paramedic', pick: 'Achieved', why: 'Training and effort.' },
  { say: 'Teenager', pick: 'Ascribed', why: 'Age comes by itself.' },
  { say: 'Olympic champion, in a town where everyone only ever talks about the medal', pick: 'Master', why: 'Achieved as well. But it outshines all the others: that’s what “master” says.' },
  { say: 'Someone in a wheelchair is seen by strangers ONLY as “the one in the wheelchair”', pick: 'Master', why: 'One status dominates how others treat them, often through stigma (8B.2).' },
  { say: 'Ex-prisoner', pick: 'Achieved', why: 'By one’s own acts. “Achieved” doesn’t mean “good”.' },
]
export const HATS: SortCard[] = [
  { say: 'As a nurse you’re to spend time with each patient AND finish quickly.', pick: 'Role strain', why: 'ONE hat, two demands.' },
  { say: 'The exam is on the day of your sister’s wedding.', pick: 'Role conflict', why: 'TWO hats: student and sibling.' },
  { say: 'After 40 years a teacher retires and wonders who they are now.', pick: 'Role exit', why: 'A hat comes off, and a new identity is needed.' },
  { say: 'The boss is also your best friend and has to criticize your work.', pick: 'Role conflict', why: 'Two hats on one head: boss and friend.' },
  { say: 'As a student you have five essays due in the same week.', pick: 'Role strain', why: 'All from the ONE role of student.' },
]
export const GROUPS: SortCard[] = [
  { say: 'Family around the kitchen table', pick: 'Primary group', why: 'Small, close, lasting, an end in itself.' },
  { say: 'Project team for one semester', pick: 'Secondary group', why: 'Task-based, for a time.' },
  { say: 'Doctors, for a pre-med student who compares themselves with them', pick: 'Reference group', why: 'A yardstick. You needn’t belong to it.' },
  { say: 'Fans of the other club', pick: 'Out-group', why: '“Them.” Your own club is the in-group.' },
  { say: 'Friends since kindergarten', pick: 'Primary group', why: 'It’s about the people, not a purpose.' },
]
/** Possible ties in a group of n. */
export const ties = (n: number) => (n * (n - 1)) / 2
export const RULES = [
  { id: 'hierarchy', icon: '🪜', good: 'Everybody knows who decides.', bad: 'Slow; bad news gets stuck on the way up.' },
  { id: 'division of labor', icon: '🧩', good: 'Everyone gets good at one thing.', bad: '“Not my department.”' },
  { id: 'written rules', icon: '📜', good: 'Predictable, checkable.', bad: 'Red tape: the rule becomes more important than the goal (goal displacement).' },
  { id: 'impersonality', icon: '⚖️', good: 'The same for all, no favors.', bad: 'You feel like a number.' },
  { id: 'hiring on skill', icon: '🎓', good: 'Not by birth or friendship.', bad: 'Whoever does well is promoted, until the job is too big for them: the Peter principle.' },
] as const
export const ORGS: SortCard[] = [
  { say: 'A company that pays wages', pick: 'Utilitarian', why: 'You’re there for the pay (or the diploma).' },
  { say: 'A prison', pick: 'Coercive', why: 'Nobody chose it.' },
  { say: 'A food bank with volunteers', pick: 'Normative', why: 'A shared goal. You’re there because you think it’s right.' },
  { say: 'The same burger, in the same number of seconds, all over the world', pick: 'McDonaldization', why: 'Efficiency, calculability, predictability, control.' },
  { say: 'In a club founded by equals the same five decide everything after ten years', pick: 'Iron law of oligarchy', why: 'Robert Michels: power drifts to a few.' },
]
/** Passage: made-up data. How 200 people found their job, by how often they met the person who told them. */
export const JOBS = [{ id: 'often (close friend, family)', n: 32, fresh: 22 }, { id: 'now and then (acquaintance)', n: 104, fresh: 71 }, { id: 'rarely', n: 64, fresh: 66 }] as const
