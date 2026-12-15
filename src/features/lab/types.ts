import type { ReactNode } from 'react'

/** A random source in [0, 1). Tests pass a fixed one. */
export type Rng = () => number

export type LabSubject = 'biochem' | 'genchem' | 'physics' | 'orgo' | 'bio' | 'psychsoc'

/** "Predict before you see it": the answer is worked out by the module's own model. */
export interface PredictItem {
  /** What is set up and what will change. */
  setup: string
  question: string
  options: string[]
  answer: number
  /** Why, in a sentence or two, from the model. */
  why: string
  /** The outcome drawn after you commit (before vs after). */
  reveal?: () => ReactNode
}

interface ChallengeBase {
  prompt: string
  /** Worked solution shown after you answer. */
  steps: string[]
  visual?: () => ReactNode
}

export type ChallengeItem =
  | (ChallengeBase & { kind: 'number'; answer: number; unit: string; /** Relative tolerance, e.g. 0.05 = 5%. */ tolerance: number })
  | (ChallengeBase & { kind: 'choice'; options: string[]; answer: number })

export interface LabModule {
  id: string
  subject: LabSubject
  title: string
  emoji: string
  /** Which study tint (1–12) the module card uses. */
  tint: number
  blurb: string
  /** AAMC Content Map subtopic codes (e.g. 1A.4). */
  codes: string[]
  /** Links to the research and math skills mnemonics (for modules without a content code). */
  skills?: boolean
  /** Equations in TeX, each with a plain label. */
  equations: { label: string; tex: string }[]
  assumptions: string[]
  sources: string[]
  Explore: () => ReactNode
  predict: (rng: Rng) => PredictItem
  challenge: (rng: Rng) => ChallengeItem
}

export const pick = <T,>(rng: Rng, list: readonly T[]): T => list[Math.floor(rng() * list.length) % list.length]
export const between = (rng: Rng, lo: number, hi: number, step = 1) => lo + Math.round((rng() * (hi - lo)) / step) * step

/** Shuffles options and returns the new index of the right one. */
export function shuffled(rng: Rng, options: string[], answer: number): { options: string[]; answer: number } {
  const order = options.map((_, i) => i)
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1))
    ;[order[i], order[j]] = [order[j], order[i]]
  }
  return { options: order.map((i) => options[i]), answer: order.indexOf(answer) }
}

/** Rounds for display without trailing noise (3 significant figures). */
export function fmt(x: number, sig = 3): string {
  if (!Number.isFinite(x)) return '—'
  if (x === 0) return '0'
  const v = Number(x.toPrecision(sig))
  return Math.abs(v) >= 1e5 || Math.abs(v) < 1e-3 ? v.toExponential(sig - 1) : String(v)
}

/** True when `given` is within the relative tolerance of `answer`. */
export function closeEnough(given: number, answer: number, tolerance: number): boolean {
  if (!Number.isFinite(given)) return false
  if (answer === 0) return Math.abs(given) <= tolerance
  return Math.abs(given - answer) <= Math.abs(answer) * tolerance
}
