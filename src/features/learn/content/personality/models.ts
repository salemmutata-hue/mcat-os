/** Personality: facts and small models for the 7A.2 lessons. Tested in src/__tests__/learn.test.tsx. */
export const DEFENSES = [
  { id: 'repression', name: 'Repression', scene: 'After a bad accident, Mia can’t recall the minutes before it, although nothing happened to her head.', why: 'The mind pushes the painful thing out of awareness, without meaning to.' },
  { id: 'denial', name: 'Denial', scene: 'The doctor says: diabetes. Tom says: “The lab mixed up the samples,” and eats cake.', why: 'The fact itself is not accepted.' },
  { id: 'projection', name: 'Projection', scene: 'Lena can’t stand her new coworker. She tells everyone: “He hates me!”', why: 'Her own feeling is pinned on someone else.' },
  { id: 'displacement', name: 'Displacement', scene: 'Ben is yelled at by his boss, says nothing, and at home yells at the dog.', why: 'Same feeling, safer target.' },
  { id: 'reaction', name: 'Reaction formation', scene: 'Sam is jealous of the baby and tells everyone, a bit too loudly, how much they adore it.', why: 'Showing the exact opposite.' },
  { id: 'regression', name: 'Regression', scene: 'Before the big exam, Ana hugs her old teddy bear and speaks in a baby voice.', why: 'Back to an earlier stage.' },
  { id: 'rationalization', name: 'Rationalization', scene: 'Not accepted at the dream school, Paul says: “The campus was ugly anyway.”', why: 'A reasonable excuse in place of the true reason.' },
  { id: 'sublimation', name: 'Sublimation', scene: 'Kai is full of anger, and becomes a boxer who trains children.', why: 'The urge is turned into something useful. It counts as the healthiest.' },
]

export const STAGES = [
  { name: 'Oral', age: '0–1', about: 'mouth: sucking, biting' },
  { name: 'Anal', age: '1–3', about: 'toilet, control' },
  { name: 'Phallic', age: '3–6', about: 'Oedipus and Electra conflict' },
  { name: 'Latent', age: '6–puberty', about: 'quiet: school, friends' },
  { name: 'Genital', age: 'from puberty', about: 'adult love' },
]

export const OCEAN = [
  { id: 'O', name: 'Openness', low: 'likes what is tried and true', high: 'curious, full of ideas', tint: 2 },
  { id: 'C', name: 'Conscientiousness', low: 'spontaneous, untidy', high: 'orderly, reliable', tint: 1 },
  { id: 'E', name: 'Extraversion', low: 'quiet, likes small groups', high: 'talkative, seeks company', tint: 4 },
  { id: 'A', name: 'Agreeableness', low: 'critical, competitive', high: 'warm, helpful', tint: 5 },
  { id: 'N', name: 'Neuroticism', low: 'calm, steady', high: 'worries easily, moody', tint: 7 },
]

/** Performance (0 to 100) at a noise level (0 to 10): best in the middle, extraverts need more. Schematic. */
export const noiseScore = (noise: number, extravert: boolean) => 100 * Math.exp(-((noise - (extravert ? 6.5 : 3)) ** 2) / 14)

/** How well the average of n observed situations agrees with the average of n others (Spearman–Brown), from one-to-one r. */
export const consistency = (n: number, r = 0.25) => (n * r) / (1 + (n - 1) * r)

/** The passage: words remembered out of 30. */
export const NOISE = [
  { id: 'Introverts', quiet: 21, loud: 13 },
  { id: 'Extraverts', quiet: 16, loud: 20 },
]

export const VIEWS = [
  { id: 'psy', name: 'Psychoanalytic', tint: 2, says: 'Underneath sits an old conflict she doesn’t know about. Perhaps strict parents: her superego punishes every mistake.' },
  { id: 'hum', name: 'Humanistic', tint: 3, says: 'She was only loved when she performed. So she hides who she is and can’t grow toward her ideal self.' },
  { id: 'trait', name: 'Trait', tint: 1, says: 'She scores low on extraversion and high on neuroticism. It has been so for years.' },
  { id: 'bio', name: 'Biological', tint: 7, says: 'Her nervous system is aroused easily, partly through her genes. A full classroom is soon too much.' },
  { id: 'beh', name: 'Behaviorist', tint: 4, says: 'Once she spoke up and was laughed at (punished). Silence brought peace (reinforced).' },
  { id: 'soc', name: 'Social cognitive', tint: 5, says: 'She thinks “I can’t do this,” so says nothing, so nobody asks her, and that confirms her thought. A circle.' },
  { id: 'sit', name: 'Situational', tint: 6, says: 'Is she shy at all? With her theater group she is the loudest. It is this classroom.' },
]
