import type { SortCard } from '../../SortLab'
/** Health care disparities for the 10A.4 lessons. Invented numbers. Tested in src/__tests__/learn.test.tsx. */
export const HURDLES = [
  { id: 'no insurance', icon: '💳', pass: 0.6, fix: 'Insurance for all, fees by income' },
  { id: 'clinic 2 hours away', icon: '🚌', pass: 0.75, fix: 'Mobile clinic, video visits' },
  { id: 'no leave from work', icon: '⏰', pass: 0.8, fix: 'Evening hours, paid sick leave' },
  { id: 'another language', icon: '💬', pass: 0.85, fix: 'Interpreters (not the child!)' },
  { id: 'bad experiences', icon: '😶', pass: 0.8, fix: 'Respect, a diverse team, checking one’s data' },
] as const
/** How many of 100 who need care get good treatment, with these hurdles in the way. */
export const reach = (on: readonly string[]) => 100 * HURDLES.filter((x) => on.includes(x.id)).reduce((s, x) => s * x.pass, 1)
export const WHY: SortCard[] = [
  { say: '“I’d lose a day’s pay.”', pick: 'Access', why: 'Time and money are hurdles, too.' },
  { say: 'The new heart drug was tested on men only. Women got the wrong dose.', pick: 'Research gap', why: 'Whoever is missing from studies is treated by guesswork.' },
  { say: 'The doctor thinks “they exaggerate”, and prescribes less for pain.', pick: 'Bias in treatment', why: 'Often not on purpose.' },
  { say: '“Real men don’t go to the doctor.”', pick: 'Norms', why: 'Gender roles keep people from prevention.' },
  { say: 'The nearest hospital closed last year.', pick: 'Access', why: 'Supply and distance.' },
  { say: '“Last time they laughed at my partner.” They don’t come back.', pick: 'Bias in treatment', why: 'Rejection leads to avoiding care, frequent among LGBTQ patients.' },
]
/** Passage: made-up data. Percent with timely heart catheter among patients with a clear infarct. */
export const CATH = [{ id: 'before', men: 78, women: 59 }, { id: 'after the checklist', men: 82, women: 79 }] as const
