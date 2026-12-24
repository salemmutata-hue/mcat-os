import type { Ask } from './types'

const DIGITS: Record<string, string> = { '⁰': '0', '¹': '1', '²': '2', '³': '3', '⁴': '4', '⁵': '5', '⁶': '6', '⁷': '7', '⁸': '8', '⁹': '9', '⁻': '-', '⁺': '' }
const NUM = String.raw`[-+]?(?:\d+\.?\d*|\.\d+)`

/**
 * Reads a typed number: 0.25, 1,200, 1/8, 12.5%, 1.2e24, 1.2 x 10^24,
 * 1.2 × 10²⁴, 10^-3, with or without a unit after it. Null when it isn't one.
 */
export function readNumber(raw: string): number | null {
  let s = raw.trim().replace(/[−–]/g, '-').replace(/10([⁻⁺]?[⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g, (_, e: string) => `10^${[...e].map((c) => DIGITS[c]).join('')}`)
  s = s.replace(/(\d),(?=\d{3}(?!\d))/g, '$1').replace(/^([-+]?\d+),(\d+)/, '$1.$2').replace(/^[~≈=]\s*/, '').replace(/^([-+])\s+/, '$1')
  const power = new RegExp(`^(?:(${NUM})\\s*[x×*·]\\s*)?10\\s*\\^\\s*\\(?([-+]?\\d+)\\)?`, 'i').exec(s)
  if (power) return end(s, power[0], Number(power[1] ?? 1) * 10 ** Number(power[2]))
  const e = new RegExp(`^(${NUM})e([-+]?\\d+)`, 'i').exec(s)
  if (e) return end(s, e[0], Number(e[1]) * 10 ** Number(e[2]))
  const frac = new RegExp(`^(${NUM})\\s*/\\s*(\\d+\\.?\\d*)`).exec(s)
  if (frac) return Number(frac[2]) ? end(s, frac[0], Number(frac[1]) / Number(frac[2])) : null
  const plain = new RegExp(`^${NUM}`).exec(s)
  return plain && end(s, plain[0], Number(plain[0]))
}

/** Only a unit may follow the number ("9.6 g", "20 kJ/mol"), not more digits or operators. */
function end(s: string, used: string, v: number): number | null {
  const rest = s.slice(used.length).trim()
  if (rest === '%') return v / 100
  return Number.isFinite(v) && /^(?:[a-zµμΩ°Å%][^\d+=]*(?:[²³⁻¹]|\^-?\d)*[^\d+=]*)?$/i.test(rest) ? v : null
}

const near = (a: number, b: number, tol: number) => Math.abs(a - b) <= Math.max(Math.abs(b) * tol, 1e-300)
const SUBS = '₀₁₂₃₄₅₆₇₈₉'
/** Formulas and nuclides compared without case, spaces, dashes or subscripts. */
export const plainText = (s: string) => s.replace(/[₀-₉]/g, (c) => String(SUBS.indexOf(c))).replace(/[⁰¹²³⁴-⁹]/g, (c) => DIGITS[c]).toLowerCase().replace(/[^a-z0-9]/g, '')

export const TOL = 0.04
export type Verdict = { ok: true } | { ok: false; say: string | null; unreadable?: true }

/** Checks a typed answer. A wrong one says what probably happened, when we can tell. */
export function judge(ask: Exclude<Ask, { kind: 'pick' }>, typed: string): Verdict {
  if (ask.kind === 'text') {
    const t = plainText(typed)
    if (!t) return { ok: false, say: `Type an answer like ${ask.example}.`, unreadable: true }
    if (ask.accept.some((a) => plainText(a) === t)) return { ok: true }
    return { ok: false, say: ask.slips?.find((s) => plainText(String(s.value)) === t)?.say ?? null }
  }
  let v = readNumber(typed)
  if (v === null) return { ok: false, say: 'Type a number, such as 0.25, 1/8 or 1.2e24.', unreadable: true }
  if (ask.unit === '%' && /%\s*$/.test(typed)) v *= 100
  const tol = ask.tol ?? TOL
  if (ask.value === 0 ? v === 0 : near(v, ask.value, tol)) return { ok: true }
  const slip = ask.slips?.find((s) => near(v, Number(s.value), Math.min(tol, 0.02)))
  if (slip) return { ok: false, say: slip.say }
  if (ask.value !== 0 && v !== 0) {
    if (near(v, -ask.value, tol)) return { ok: false, say: 'The size is right, but the sign is wrong.' }
    const tens = Math.log10(v / ask.value)
    if (Math.abs(tens) > 0.5 && near(v, ask.value * 10 ** Math.round(tens), tol)) return { ok: false, say: 'Your digits are right, but the power of ten is off. Count the zeros and check the units.' }
  }
  return { ok: false, say: null }
}
