/** Hormones and the whole body for the 1D.8 lessons. Tested in src/__tests__/learn.test.tsx. */
/** Where the blood glucose comes from, h hours after a meal, in % of the total supply. Smooth textbook-style curves, not measurements. */
export function supply(h: number) {
  const food = Math.exp(-((h / 3.2) ** 2.2))
  const glycogen = Math.exp(-((h / 16) ** 2)) * (1 - food)
  return { food: 100 * food, glycogen: 100 * glycogen, gluconeogenesis: 100 * (1 - food - glycogen) }
}
/** Insulin and glucagon, % of their highest value, h hours after a meal. Sketch. */
export const hormones = (h: number) => { const i = 8 + 92 * Math.exp(-((h / 3) ** 1.6)); return { insulin: i, glucagon: 105 - i } }
export const phase = (h: number) => (h < 4 ? 'fed' : h < 24 ? 'fasting' : 'starved')
export type Organ = 'liver' | 'muscle' | 'heart' | 'fat' | 'brain' | 'red cells'
export type State = 'fed' | 'fasting' | 'starved' | 'sprint'
export const MENU: Record<Organ, { note: string; eats: Record<State, string>; does: Record<State, string> }> = {
  liver: { note: 'The host: feeds the others first. Has glucokinase, glucose 6-phosphatase, and makes ketone bodies without using them.', eats: { fed: 'glucose, amino acids', fasting: 'fatty acids', starved: 'fatty acids', sprint: 'fatty acids' }, does: { fed: 'makes glycogen and fat', fasting: 'sends out glucose', starved: 'sends out ketone bodies and some glucose', sprint: 'sends out glucose, takes in lactate' } },
  muscle: { note: 'Keeps its glycogen for itself. No glucagon receptors. GLUT4 comes with insulin AND with exercise.', eats: { fed: 'glucose', fasting: 'fatty acids', starved: 'fatty acids, at first ketone bodies', sprint: 'its own glycogen' }, does: { fed: 'fills up glycogen, builds protein', fasting: 'spares glucose', starved: 'gives amino acids, less and less', sprint: 'makes lactate' } },
  heart: { note: 'Always beating, always with O₂, full of mitochondria. Hardly any stores.', eats: { fed: 'mostly fatty acids', fasting: 'fatty acids, ketone bodies', starved: 'fatty acids, ketone bodies', sprint: 'fatty acids, lactate' }, does: { fed: 'pumps', fasting: 'pumps', starved: 'pumps', sprint: 'pumps harder' } },
  fat: { note: 'Needs glucose to make the glycerol backbone. Insulin brings it in through GLUT4. Also a gland: leptin.', eats: { fed: 'glucose, fatty acids', fasting: 'fatty acids', starved: 'fatty acids', sprint: 'fatty acids' }, does: { fed: 'stores triglyceride', fasting: 'releases fatty acids and glycerol', starved: 'releases fatty acids and glycerol', sprint: 'releases fatty acids and glycerol' } },
  brain: { note: 'Fatty acids hardly get in. About 120 g of glucose a day. GLUT3 with low Km: gets its share even when there’s little.', eats: { fed: 'glucose', fasting: 'glucose', starved: 'up to two thirds ketone bodies, the rest glucose', sprint: 'glucose' }, does: { fed: 'thinks', fasting: 'thinks', starved: 'thinks', sprint: 'thinks' } },
  'red cells': { note: 'No mitochondria, so no choice, ever.', eats: { fed: 'glucose', fasting: 'glucose', starved: 'glucose', sprint: 'glucose' }, does: { fed: 'make lactate', fasting: 'make lactate', starved: 'make lactate', sprint: 'make lactate' } },
}
/** Respiratory quotient for burning CcHhOo completely. */
export const rq = (c: number, h: number, o: number) => c / (c + h / 4 - o / 2)
/** Share of energy from carbohydrate when only fat (0.70) and carbohydrate (1.0) are burned. */
export const carbShare = (q: number) => Math.min(1, Math.max(0, (q - 0.7) / 0.3))
export const bmi = (kg: number, m: number) => kg / (m * m)
/** Body mass over time when energy in stays fixed and use rises with mass. kcal per day; 7,700 kcal per kg. */
export function mass(days: number, eat: number, start = 80, perKg = 30) {
  const end = eat / perKg
  return end + (start - end) * Math.exp((-perKg * days) / 7700)
}
/** The passage: joined blood circulation in mice, change in food eaten after 3 weeks (%). Practice data. */
export const PAIRS = [{ id: 'normal + normal', a: 0, b: 1 }, { id: 'ob/ob + normal', a: -64, b: -3 }, { id: 'db/db + normal', a: 2, b: -71 }, { id: 'ob/ob + db/db', a: -78, b: 1 }]
