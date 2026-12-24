/**
 * Guided problem solving: the same kind of calculation three times, with less
 * help each time (watch it, fill in the missing steps, do it alone). Problems
 * are templates filled with chosen numbers, so every step, answer and "common
 * slip" is computed from the same numbers and can't disagree.
 */

/** A wrong answer we recognise, and what it says about the setup. */
export interface Slip {
  value: number | string
  say: string
}

export type Ask =
  /** The first option is the right one; `why` runs beside the options. */
  | { kind: 'pick'; q: string; options: string[]; why: string[] }
  /** `tol` is the accepted relative error (default 4%, for mental-math rounding). */
  | { kind: 'number'; q: string; value: number; show: string; unit?: string; tol?: number; slips?: Slip[] }
  | { kind: 'text'; q: string; accept: string[]; show: string; example: string; slips?: Slip[] }

export interface Step {
  title: string
  /** The worked line, with the numbers in it. */
  work: string
  /** Why you do this. Also the hint after a wrong try. */
  why: string
  /** On the arrow into the next stop, e.g. "÷ 18 g/mol". */
  op: string
  /** What you have after this step: the next stop on the route. */
  gives: string
  /** Asked in the fill-in stage. A step without one is shown there already done. */
  ask?: Ask
}

export interface Problem {
  text: string
  /** The first stop on the route: what the question hands you. */
  have: string
  steps: Step[]
  answer: Exclude<Ask, { kind: 'pick' }>
  /** A quick way to see that the answer makes sense. */
  sense: string
}

export interface Skill {
  id: string
  /** AAMC subtopic, and the Learn lesson that teaches it. */
  code: string
  lesson: string
  title: string
  emoji: string
  /** How to recognise this kind of problem. */
  spot: string
  /** The opening move, asked before anything is calculated. */
  first: Extract<Ask, { kind: 'pick' }>
  /** One to watch, one to fill in, and at least three to do alone. */
  problems: Problem[]
}

/** Problems before this one are the watched and the filled-in one. */
export const SOLO_FROM = 2
