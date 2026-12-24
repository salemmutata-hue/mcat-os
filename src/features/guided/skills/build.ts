import { n3, sci } from '../format'
import type { Ask, Skill, Slip } from '../types'

/** Short ways to write the parts every kind of problem needs. */

type NumberAsk = Extract<Ask, { kind: 'number' }>

/** A readable number at any size: 0.25, 450, 1.6 × 10⁻¹². */
export const nice = (v: number, sig = 3) => (v !== 0 && (Math.abs(v) >= 1e5 || Math.abs(v) < 1e-3) ? sci(v, 2) : n3(v, sig))

/** Brackets around a negative number or a power of ten inside a longer calculation. */
export const paren = (s: string) => (/^−|×/.test(s) ? `(${s})` : s)

/** Drops slips that land on the right answer, or on an earlier slip, with these numbers. */
export function apart(value: number, slips: Slip[], gap = 0.05): Slip[] {
  const same = (a: number, b: number) => Math.abs(a - b) <= Math.abs(b) * gap
  return slips.filter((s, i) => Number.isFinite(Number(s.value)) && !same(Number(s.value), value) && slips.findIndex((x) => same(Number(x.value), Number(s.value))) === i)
}

/** Asks for a number with its unit. */
export const ask = (q: string, value: number, unit = '', slips: Slip[] = [], more: { show?: string; tol?: number } = {}): NumberAsk => ({
  kind: 'number', q, value, show: `${more.show ?? nice(value)}${unit && ` ${unit}`}`, ...(unit && { unit }), ...(more.tol && { tol: more.tol }), slips: apart(value, slips, Math.min(0.05, more.tol ?? 1)),
})

/** The opening move: right option first, each with its reason. */
export const first = (...options: [option: string, why: string][]): Skill['first'] => ({ kind: 'pick', q: 'What is the first move?', options: options.map((o) => o[0]), why: options.map((o) => o[1]) })
