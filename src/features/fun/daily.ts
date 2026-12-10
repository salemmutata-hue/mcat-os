import { parseDateKey } from '@/lib/dates'

/**
 * One line a day until exam day: a pep talk or a (bad) science joke. All
 * written for MCAT OS. The pick is fixed per day, so it doesn't change on
 * every visit, and the count is real days to your exam date.
 */
export const DAILY_LINES = [
  'Why did the enzyme break up with the substrate? It felt too induced to fit. 💔',
  'I told a chemistry joke once. There was no reaction. ⚗️',
  'Never trust an atom. They make up everything. ⚛️',
  'The mitochondria is the powerhouse of the cell, and you are the powerhouse of this study plan. 🔋',
  'Why are CARS passages like cats? They ignore you until you really pay attention. 🐈',
  'A photon checks into a hotel. "Any luggage?" "No, I’m traveling light." 💡',
  'Oxidation is losing electrons. Studying is gaining them. ⚡',
  'Sodium walked into a bar. The bartender said "Na." 🍹',
  'You’re not behind. You’re exactly one passage before your next breakthrough. 🚀',
  'Kidneys filter 180 L a day. You can filter one more practice set. 🫘',
  'If you’re not part of the solution, you’re part of the precipitate. 🧪',
  'Why did the neuron get invited everywhere? Great connections. 🧠',
  'Free energy is negative when it’s spontaneous. So is skipping review. Don’t. 📉',
  'Hemoglobin lets go when things get acidic. You don’t have to. 🩸',
  'A psych/soc term walks into a bar. It’s a case of social facilitation: it performs better with an audience. 🎤',
  'Your future patients don’t know you yet, but they’re rooting for you. 🩺',
  'What did the buffer say to the strong acid? "I can handle you." 🛡️',
  'Le Châtelier says: add stress, the system shifts. So will you. ⚖️',
  'Protons are positive. Be a proton today. ➕',
  'One passage at a time. Even Krebs takes eight steps. 🔄',
  'Why did the student bring a ladder to the MCAT? To reach the 99th percentile. 🪜',
  'Two ions are walking. One says "I lost an electron." "Are you sure?" "I’m positive." 🔋',
  'Hard days count double in your head, but only once on the score report. Keep going. 📊',
  'Your amygdala says panic. Your prefrontal cortex says practice set. Listen to the PFC. 🧘',
  'Glycolysis makes a little ATP fast. A short session still counts. ⏱️',
  'Why do physicists love the MCAT? It has so much potential. 🎢',
  'Sleep is when memories consolidate. Napping is technically studying. 😴',
  'Every expert was once a pre-med rookie with a flashcard deck. 🃏',
  'Organic chemistry tip: when in doubt, follow the electrons. Life tip: same. ➡️',
  'Don’t let one hard passage denature your whole day. 🌡️',
  'An optimist sees the glass half full. A chemist sees it completely full: half water, half air. 🥛',
  'Today’s goal: be 1% better than yesterday’s you. Compound interest works on brains too. 📈',
]

export function daysUntil(examDate: string, today: string): number {
  return Math.round((parseDateKey(examDate).getTime() - parseDateKey(today).getTime()) / 86_400_000)
}

export function lineFor(day: string): string {
  let h = 17
  for (const c of day) h = (h * 33 + c.charCodeAt(0)) >>> 0
  return DAILY_LINES[h % DAILY_LINES.length]
}

/** "23 days to test day", or null when there's no exam date or it has passed. */
export function countdownLabel(examDate: string | null | undefined, today: string): string | null {
  if (!examDate) return null
  const d = daysUntil(examDate, today)
  if (d < 0) return null
  if (d === 0) return 'Test day is today. You’ve got this. 🍀'
  if (d === 1) return '1 day to test day'
  return `${d} days to test day`
}
