import type { SortCard } from '../../SortLab'
/** Thinking, development and intelligence for the 6B.2 lessons. Tested in src/__tests__/learn.test.tsx. */
export const STAGES = ['Sensorimotor', 'Preoperational', 'Concrete operational', 'Formal operational'] as const
export const CHILD: SortCard[] = [
  { say: 'A baby looks for the ball under the blanket for the first time.', pick: STAGES[0], why: 'Object permanence arises at the end of this stage (0 to 2).' },
  { say: 'A banana is a phone.', pick: STAGES[1], why: 'Pretend play: one thing stands for another (2 to 7).' },
  { say: 'A girl nods into the phone and thinks Grandma can see it.', pick: STAGES[1], why: 'Egocentric: she can’t yet take the other’s viewpoint.' },
  { say: '“It’s the same juice, you only poured it.”', pick: STAGES[2], why: 'Conservation (7 to 11).' },
  { say: '“If all people lived forever, what would change?”', pick: STAGES[3], why: 'Thinking about what doesn’t exist (from about 12).' },
]
/** Water in a glass: height in cm for a volume (mL) and a diameter (cm). */
export const height = (ml: number, d: number) => ml / (Math.PI * (d / 2) ** 2)
/** Vygotsky: what happens with a task of difficulty d (1 to 10), if a child can do 4 alone and 7 with help. */
export const zone = (d: number, help: boolean) => (d <= 4 ? 'alone' : d <= 7 ? (help ? 'with help' : 'not yet') : 'too hard')
/** Rough course over a lifetime (percent of the peak). A picture of many studies, not a measurement. */
export const fluid = (age: number) => (age < 25 ? 60 + (age - 10) * 2.67 : Math.max(40, 100 - (age - 25) * 0.9))
export const crystal = (age: number) => (age < 60 ? 40 + (age - 10) * 1.2 : Math.max(85, 100 - (age - 60) * 0.3))
export const factorial = (n: number): number => (n < 2 ? 1 : n * factorial(n - 1))
export const TRAPS: SortCard[] = [
  { say: 'After news of a shark attack, she thinks swimming is more dangerous than driving there.', pick: 'Availability', why: 'What comes to mind easily seems frequent.' },
  { say: '“He wears glasses and loves poetry. Surely a professor, not a truck driver.”', pick: 'Representativeness', why: 'Judged by likeness, although there are far more truck drivers.' },
  { say: 'He reads only articles that share his view.', pick: 'Confirmation bias', why: 'Looking only for support.' },
  { say: 'The study was withdrawn as a fake. She goes on believing it.', pick: 'Belief perseverance', why: 'The belief outlives the evidence.' },
  { say: '“I’m 95% sure” and he’s right half the time.', pick: 'Overconfidence', why: 'Surer than right.' },
  { say: 'Five times heads in a row. “Now tails is due!”', pick: 'Representativeness', why: 'Short runs should “look random”. The coin has no memory.' },
]
/** Share of bank tellers in town and share of those who are active in politics (percent). */
export const both = (teller: number, active: number) => (teller * active) / 100
/** Normal curve, mean 100, SD 15. */
export const phi = (z: number) => { const t = 1 / (1 + 0.2316419 * Math.abs(z)), d = 0.3989423 * Math.exp((-z * z) / 2), p = d * t * (0.3193815 + t * (-0.3565638 + t * (1.781478 + t * (-1.821256 + t * 1.330274)))); return z > 0 ? 1 - p : p }
export const percentile = (iq: number) => Math.round(phi((iq - 100) / 15) * 100)
export const oldIQ = (mental: number, actual: number) => Math.round((mental / actual) * 100)
/** Two fields from one seed bag. Within a field genes decide, between fields the soil. */
const SEEDS = [0.7, 0.85, 1, 1.1, 1.25]
export const plants = (soil: 'good' | 'poor') => SEEDS.map((g) => Math.round(g * (soil === 'good' ? 60 : 36)))
/** Passage: made-up study. Share of children who solve a puzzle (%). */
export const PUZZLE = [{ id: '4 years', alone: 8, hint: 15 }, { id: '6 years', alone: 30, hint: 71 }, { id: '8 years', alone: 74, hint: 80 }] as const
