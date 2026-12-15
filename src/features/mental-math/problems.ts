/**
 * Mental math problem generators for MCAT-style calculation drills. Every
 * problem is built from fixed rules (no AI), so the answer is always exact:
 * the right choice is computed, and wrong choices are the classic slips
 * (exponent off by one, ratio flipped, power forgotten…).
 *
 * Text may hold $…$ formulas; it is shown with MathText.
 */

export type SkillId =
  | 'sci' | 'logs' | 'exponents' | 'fractions' | 'estimate' | 'percent' | 'ratios'
  | 'units' | 'dimensions' | 'roots' | 'proportion' | 'graphs' | 'rearrange' | 'shortcuts'

export type Level = 1 | 2 | 3

export interface Graph {
  points: [number, number][]
  xLabel: string
  yLabel: string
}

export interface Problem {
  skill: SkillId
  level: Level
  prompt: string
  choices: string[]
  /** Index of the right choice. */
  answer: number
  /** How to get there fast. */
  explain: string
  graph?: Graph
}

export interface SkillInfo {
  id: SkillId
  label: string
  emoji: string
  /** Tailwind classes from the design tokens. */
  tint: string
  /** Seconds a quick, confident answer should take at level 1 (levels 2 and 3 get more). */
  seconds: number
}

export const SKILLS: SkillInfo[] = [
  { id: 'sci', label: 'Scientific notation', emoji: '🔬', tint: 'bg-tint-1-soft text-tint-1', seconds: 15 },
  { id: 'logs', label: 'Logarithms', emoji: '📉', tint: 'bg-tint-2-soft text-tint-2', seconds: 15 },
  { id: 'exponents', label: 'Exponents', emoji: '🚀', tint: 'bg-tint-3-soft text-tint-3', seconds: 12 },
  { id: 'fractions', label: 'Fractions', emoji: '🍕', tint: 'bg-tint-4-soft text-tint-4', seconds: 15 },
  { id: 'estimate', label: 'Estimation', emoji: '🎯', tint: 'bg-tint-5-soft text-tint-5', seconds: 15 },
  { id: 'percent', label: 'Percentages', emoji: '💯', tint: 'bg-tint-6-soft text-tint-6', seconds: 15 },
  { id: 'ratios', label: 'Ratios', emoji: '⚖️', tint: 'bg-tint-7-soft text-tint-7', seconds: 15 },
  { id: 'units', label: 'Unit conversions', emoji: '📏', tint: 'bg-tint-8-soft text-tint-8', seconds: 12 },
  { id: 'dimensions', label: 'Dimensional analysis', emoji: '🧩', tint: 'bg-tint-9-soft text-tint-9', seconds: 15 },
  { id: 'roots', label: 'Square roots', emoji: '🌱', tint: 'bg-tint-10-soft text-tint-10', seconds: 12 },
  { id: 'proportion', label: 'Proportional reasoning', emoji: '📐', tint: 'bg-tint-11-soft text-tint-11', seconds: 15 },
  { id: 'graphs', label: 'Graph reading', emoji: '📈', tint: 'bg-tint-12-soft text-tint-12', seconds: 20 },
  { id: 'rearrange', label: 'Equation rearranging', emoji: '🔀', tint: 'bg-tint-1-soft text-tint-1', seconds: 15 },
  { id: 'shortcuts', label: 'MCAT shortcuts', emoji: '⚡', tint: 'bg-tint-3-soft text-tint-3', seconds: 12 },
]

export const SKILL_IDS = SKILLS.map((s) => s.id)
export const skillInfo = (id: SkillId) => SKILLS.find((s) => s.id === id)!

export type Rand = () => number

/** Small seeded random generator (mulberry32), so tests and replays are repeatable. */
export function seeded(seed: number): Rand {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

const int = (r: Rand, lo: number, hi: number) => lo + Math.floor(r() * (hi - lo + 1))
const pick = <T,>(r: Rand, list: readonly T[]): T => list[Math.floor(r() * list.length)]

function gcd(a: number, b: number): number {
  a = Math.abs(a)
  b = Math.abs(b)
  while (b) [a, b] = [b, a % b]
  return a || 1
}

/** A number with at most `sig` significant figures, no trailing zeros, no "e" notation. */
export function num(v: number, sig = 3): string {
  if (!Number.isFinite(v)) return String(v)
  if (v === 0) return '0'
  const s = Number(v.toPrecision(sig))
  const out = Math.abs(s) >= 1e-6 && Math.abs(s) < 1e15 ? s.toFixed(Math.max(0, sig - 1 - Math.floor(Math.log10(Math.abs(s))))) : String(s)
  return (out.includes('.') ? out.replace(/0+$/, '').replace(/\.$/, '') : out).replace('-', '−')
}

/** "$3.2 \times 10^{5}$". */
export function sci(coef: number, exp: number): string {
  return `$${num(coef).replace('−', '-')} \\times 10^{${exp}}$`
}

/** A value in scientific notation with `sig` significant figures. */
export function sciOf(v: number, sig = 2): string {
  if (v === 0) return '0'
  let e = Math.floor(Math.log10(Math.abs(v)))
  let c = Number((v / 10 ** e).toPrecision(sig))
  if (Math.abs(c) >= 10) {
    c /= 10
    e += 1
  }
  return sci(c, e)
}

/** Plain decimals in the readable range, scientific notation outside it. */
export function readable(v: number, sig = 3): string {
  const a = Math.abs(v)
  return a === 0 || (a >= 1e-3 && a < 1e5) ? num(v, sig) : sciOf(v, sig)
}

/** "$\frac{3}{4}$", reduced; whole numbers stay whole. */
export function frac(p: number, q: number): string {
  if (q < 0) [p, q] = [-p, -q]
  const g = gcd(p, q)
  p /= g
  q /= g
  if (q === 1) return `$${p}$`
  return `$${p < 0 ? '-' : ''}\\frac{${Math.abs(p)}}{${q}}$`
}

/** Shuffles the right answer in with three distinct wrong ones. */
export function choose(r: Rand, right: string, wrongs: string[]): { choices: string[]; answer: number } {
  const seen = new Set([right])
  const pool: string[] = []
  for (const w of wrongs) if (!seen.has(w)) { seen.add(w); pool.push(w) }
  if (pool.length < 3) throw new Error(`Not enough wrong choices for ${right}: ${wrongs.join(' | ')}`)
  const choices = [right, ...pool.slice(0, 3)]
  for (let i = choices.length - 1; i > 0; i--) {
    const j = Math.floor(r() * (i + 1))
    ;[choices[i], choices[j]] = [choices[j], choices[i]]
  }
  return { choices, answer: choices.indexOf(right) }
}

type Make = (r: Rand, level: Level) => Omit<Problem, 'skill' | 'level'>

/** Builds a problem from a right value and candidate wrong values, deduped by what is shown. */
function fromValues(r: Rand, prompt: string, right: number, wrongs: number[], show: (v: number) => string, explain: string, graph?: Graph) {
  const shown = show(right)
  const ws = wrongs.filter((w) => Number.isFinite(w)).map(show).filter((w) => w !== shown)
  return { prompt, ...choose(r, shown, ws), explain, ...(graph ? { graph } : {}) }
}

const sci1: Make = (r, level) => {
  const m = int(r, -6, 8)
  const n = int(r, -6, 6)
  if (level === 1) {
    const a = int(r, 1, 4)
    const b = int(r, 1, 2)
    return { prompt: `${sci(a, m)} × ${sci(b, n)} = ?`, ...choose(r, sci(a * b, m + n), [sci(a * b, m + n + 1), sci(a * b, m - n), sci(a + b, m + n), sci(a * b, m * n), sci(a * b, m + n - 1)]), explain: 'Multiply the numbers in front, add the exponents.' }
  }
  if (level === 2) {
    const q = int(r, 2, 4)
    const b = int(r, 2, 4)
    const a = q * b
    return { prompt: `${sci(a, m)} ÷ ${sci(b, n)} = ?`, ...choose(r, sci(q, m - n), [sci(q, m + n), sci(q, m - n - 1), sci(q, m - n + 1), sci(a - b, m - n)]), explain: 'Divide the numbers in front, subtract the exponents (top minus bottom).' }
  }
  const a = int(r, 2, 9)
  const b = int(r, Math.ceil(10 / a), 9)
  const c = (a * b) / 10
  return { prompt: `${sci(a, m)} × ${sci(b, n)} = ? (in proper scientific notation)`, ...choose(r, sci(c, m + n + 1), [sci(c, m + n), sci(c, m + n + 2), sci(c, m - n + 1), sci(c, m + n - 1)]), explain: `${a} × ${b} = ${a * b}, which is ${num(c)} × 10, so the exponent goes up by one.` }
}

const LOGS: Record<number, number> = { 2: 0.3, 3: 0.48, 5: 0.7 }

const logs: Make = (r, level) => {
  const n = int(r, 2, 12)
  if (level === 1) {
    return fromValues(r, `pH of a solution with $[\\text{H}^+] = 1 \\times 10^{-${n}}$ M?`, n, [-n, n + 1, 14 - n, n - 1], (v) => num(v), 'pH = −log[H⁺]. For 1 × 10⁻ⁿ, pH is just n.')
  }
  const a = pick(r, [2, 3, 5] as const)
  const L = LOGS[a]
  if (level === 2) {
    const what = pick(r, ['pH', 'pKa'] as const)
    const q = what === 'pH' ? `pH when $[\\text{H}^+] = ${a} \\times 10^{-${n}}$ M ≈ ?` : `pKa of an acid with $K_a = ${a} \\times 10^{-${n}}$ ≈ ?`
    return fromValues(r, q, n - L, [n + L, n - 1 + L, n - 1 - L, n], (v) => num(v, 3), `−log(${a} × 10⁻${n}) = ${n} − log ${a} ≈ ${n} − ${L}. The answer sits between ${n - 1} and ${n}.`)
  }
  const t = pick(r, ['factor', 'log', 'ln'] as const)
  if (t === 'factor') {
    const k = int(r, 1, 4)
    const up = r() < 0.5
    const right = up ? `pH falls by ${k}` : `pH rises by ${k}`
    return { prompt: `$[\\text{H}^+]$ ${up ? 'rises' : 'falls'} by a factor of ${10 ** k}. What happens to pH?`, ...choose(r, right, [up ? `pH rises by ${k}` : `pH falls by ${k}`, `${up ? 'pH falls' : 'pH rises'} by ${10 ** k}`, `${up ? 'pH falls' : 'pH rises'} by ${k + 1}`, `pH changes by ${k * 10}`]), explain: 'Each factor of 10 in [H⁺] moves pH by 1, in the opposite direction.' }
  }
  const e = int(r, 2, 6)
  if (t === 'log') return fromValues(r, `$\\log(${a} \\times 10^{${e}})$ ≈ ?`, e + L, [e - L, e + 1 + L, e * L, e], (v) => num(v, 3), `log(a × 10ⁿ) = n + log a = ${e} + ${L}.`)
  return fromValues(r, `$\\ln(10^{${e}})$ ≈ ? (use ln 10 ≈ 2.3)`, 2.3 * e, [e, e / 2.3, 2.3 + e, 10 * e], (v) => num(v, 3), 'ln x ≈ 2.3 × log x.')
}

const FRACTIONAL: [string, string, string[]][] = [
  ['8^{2/3}', '$4$', ['$16/3$', '$2$', '$64$', '$5.3$']],
  ['27^{2/3}', '$9$', ['$18$', '$3$', '$81$']],
  ['16^{3/4}', '$8$', ['$12$', '$4$', '$64$']],
  ['4^{-1/2}', '$\\frac{1}{2}$', ['$-2$', '$2$', '$-\\frac{1}{2}$', '$\\frac{1}{16}$']],
  ['9^{3/2}', '$27$', ['$13.5$', '$81$', '$3$']],
  ['32^{1/5}', '$2$', ['$6.4$', '$5$', '$\\frac{1}{2}$']],
  ['100^{-3/2}', '$10^{-3}$', ['$-1000$', '$10^{3}$', '$10^{-6}$', '$-150$']],
  ['125^{2/3}', '$25$', ['$5$', '$83$', '$625$']],
  ['1000^{1/3}', '$10$', ['$100$', '$333$', '$30$']],
  ['(\\tfrac{1}{4})^{-2}', '$16$', ['$\\frac{1}{16}$', '$-8$', '$8$']],
]

const exponents: Make = (r, level) => {
  if (level === 1) {
    if (r() < 0.5) {
      const n = int(r, 3, 10)
      return fromValues(r, `$2^{${n}}$ = ?`, 2 ** n, [2 * n, 2 ** (n - 1), 2 ** (n + 1), n ** 2], (v) => num(v, 4), `Count up by doubling: 2, 4, 8, 16, 32, 64, 128, 256, 512, 1024.`)
    }
    const a = int(r, -5, 9)
    const b = int(r, -5, 9)
    return { prompt: `$10^{${a}} \\times 10^{${b}}$ = ?`, ...choose(r, `$10^{${a + b}}$`, [`$10^{${a * b}}$`, `$10^{${a - b}}$`, `$100^{${a + b}}$`, `$10^{${a + b + 1}}$`]), explain: 'Same base: add the exponents.' }
  }
  if (level === 2) {
    const a = int(r, 2, 6)
    const b = int(r, 2, 5)
    if (r() < 0.5) return { prompt: `$(x^{${a}})^{${b}}$ = ?`, ...choose(r, `$x^{${a * b}}$`, [`$x^{${a + b}}$`, `$x^{${a ** b}}$`, `$x^{${a * b + 1}}$`, `$${b}x^{${a}}$`]), explain: 'Power of a power: multiply the exponents.' }
    return { prompt: `$\\dfrac{x^{${a + b}}}{x^{${b}}}$ = ?`, ...choose(r, `$x^{${a}}$`, [`$x^{${a + 2 * b}}$`, `$x^{${b}}$`, `$x^{${-a}}$`, `$x^{${(a + b) * b}}$`]), explain: 'Dividing with the same base: subtract the exponents.' }
  }
  const [expr, right, wrongs] = pick(r, FRACTIONAL)
  return { prompt: `$${expr}$ = ?`, ...choose(r, right, wrongs), explain: 'The bottom of a fractional exponent is a root, the top is a power; a minus sign means 1 over it. Take the root first to keep numbers small.' }
}

const fractions: Make = (r, level) => {
  const b = int(r, 2, 6)
  const d = int(r, 2, 7)
  const a = int(r, 1, b - 1)
  const c = int(r, 1, d - 1)
  const val = (p: number, q: number) => p / q
  const fromPairs = (prompt: string, right: [number, number], wrongs: [number, number][], explain: string) => {
    const rv = val(...right)
    const ok = wrongs.filter(([p, q]) => q !== 0 && Math.abs(val(p, q) - rv) > 1e-9)
    return { prompt, ...choose(r, frac(...right), ok.map(([p, q]) => frac(p, q))), explain }
  }
  if (level === 1) {
    return fromPairs(`$\\frac{${a}}{${b}} + \\frac{${c}}{${d}}$ = ?`, [a * d + c * b, b * d], [[a + c, b + d], [a + c, b * d], [a * c, b * d], [a * d + c * b + 1, b * d], [a * d + c * b, b * d + 1]], 'Common denominator: (a·d + c·b) / (b·d), then reduce.')
  }
  if (level === 2) {
    return fromPairs(`$\\frac{${a}}{${b}} \\div \\frac{${c}}{${d}}$ = ?`, [a * d, b * c], [[a * c, b * d], [b * c, a * d], [a * d + 1, b * c], [a + d, b + c]], 'Dividing by a fraction = multiplying by its flip.')
  }
  const pair = pick(r, [[3, 6], [2, 2], [4, 12], [6, 12], [10, 15], [20, 30], [5, 20], [2, 3], [4, 6]] as const)
  const [r1, r2] = pair
  return fromPairs(`Resistors of ${r1} Ω and ${r2} Ω in parallel. Total resistance in Ω?`, [r1 * r2, r1 + r2], [[r1 + r2, 1], [r1 + r2, 2], [Math.min(r1, r2), 1], [1, r1 + r2], [r1 * r2, Math.abs(r1 - r2) || 1]], 'Product over sum: R₁R₂/(R₁+R₂). It must be smaller than the smallest resistor.')
}

const estimate: Make = (r, level) => {
  const spread = (v: number) => [v * 2.5, v / 2.5, v * 1.6, v / 1.6, v * 10]
  if (level === 1) {
    const a = int(r, 11, 99)
    const b = int(r, 11, 99)
    return fromValues(r, `Closest to ${a} × ${b}?`, a * b, spread(a * b), (v) => num(v, 2), `Round first: about ${Math.round(a / 10) * 10} × ${Math.round(b / 10) * 10}.`)
  }
  if (level === 2) {
    const a = int(r, 21, 98) / 1000
    const b = int(r, 110, 990)
    const c = int(r, 12, 89) / 10
    return fromValues(r, `Closest to $\\dfrac{${num(a)} \\times ${b}}{${num(c)}}$?`, (a * b) / c, spread((a * b) / c), (v) => num(v, 2), 'Round each number to one digit, multiply, divide, then fix the decimal place.')
  }
  const x = int(r, 11, 99) / 10
  const y = int(r, 11, 99) / 10
  const z = int(r, 11, 99) / 10
  const ex = int(r, 2, 6)
  const ey = -int(r, 2, 8)
  const ez = -int(r, 1, 4)
  const v = (x * 10 ** ex * y * 10 ** ey) / (z * 10 ** ez)
  return fromValues(r, `Closest to $\\dfrac{(${num(x)} \\times 10^{${ex}})(${num(y)} \\times 10^{${ey}})}{${num(z)} \\times 10^{${ez}}}$?`, v, [v * 3, v / 3, v * 10, v / 10], (w) => sciOf(w, 1), 'Handle the powers of ten separately: add the top exponents, subtract the bottom one. Then estimate the front numbers.')
}

const percent: Make = (r, level) => {
  if (level === 1) {
    const p = pick(r, [5, 10, 15, 20, 25, 30, 40, 50, 75])
    const y = 20 * int(r, 1, 20)
    const ans = (p * y) / 100
    return fromValues(r, `${p}% of ${y} = ?`, ans, [ans * 10, y - ans, ans + p, ans / 10, ans * 2], (v) => num(v, 4), `10% of ${y} is ${y / 10}; build ${p}% from that.`)
  }
  if (level === 2) {
    const a = pick(r, [20, 40, 50, 80, 200, 250, 400])
    const c = pick(r, [10, 20, 25, 40, 50, 60, 75]) * (r() < 0.5 ? -1 : 1)
    const b = (a * (100 + c)) / 100
    const show = (v: number) => `${v > 0 ? '+' : ''}${num(v, 3)}%`
    return fromValues(r, `A value goes from ${a} to ${num(b, 4)}. Percent change?`, c, [-c, (100 * (b - a)) / b, 2 * c, c / 2], show, 'Percent change = (new − old) / old × 100. Always divide by the starting value.')
  }
  const x = pick(r, [10, 20, 30, 50])
  const net = -(x * x) / 100
  return fromValues(r, `A value rises ${x}%, then falls ${x}%. Net change?`, net, [0, -x, x * x / 100, -2 * x], (v) => `${v > 0 ? '+' : ''}${num(v, 3)}%`, `(1 + ${x / 100})(1 − ${x / 100}) = 1 − ${(x / 100) ** 2}: a net loss of ${num(-net)}%. Up then down by the same % never returns to the start.`)
}

const ratios: Make = (r, level) => {
  const coprime = (): [number, number] => {
    for (;;) {
      const p = int(r, 1, 9)
      const q = int(r, 1, 9)
      if (p !== q && gcd(p, q) === 1) return [p, q]
    }
  }
  const ratio = (p: number, q: number) => {
    const g = gcd(p, q)
    return `${p / g} : ${q / g}`
  }
  if (level === 1) {
    const [p, q] = coprime()
    const k = int(r, 2, 12)
    return { prompt: `Simplify ${p * k} : ${q * k}`, ...choose(r, `${p} : ${q}`, [`${q} : ${p}`, `${p + 1} : ${q}`, `${p} : ${q + 1}`, `${p * 2} : ${q * 3}`]), explain: `Divide both sides by ${k}.` }
  }
  if (level === 2) {
    const [p, q] = coprime()
    const k = int(r, 2, 15)
    const total = (p + q) * k
    return fromValues(r, `Split ${total} in the ratio ${p} : ${q}. The larger share?`, Math.max(p, q) * k, [total / 2, Math.min(p, q) * k, Math.max(p, q) * k + k, (total * Math.max(p, q)) / Math.min(p, q)], (v) => num(v, 4), `${p} + ${q} = ${p + q} parts, each part is ${total} ÷ ${p + q} = ${k}.`)
  }
  const [p, q] = coprime()
  const [s, t] = coprime()
  return { prompt: `A : B = ${p} : ${q} and B : C = ${s} : ${t}. What is A : C?`, ...choose(r, ratio(p * s, q * t), [ratio(p, t), ratio(p * t, q * s), ratio(q, s), ratio(p + s, q + t)].filter((w) => w !== ratio(p * s, q * t))), explain: `Make B the same in both: A : B : C = ${p * s} : ${q * s} : ${q * t}.` }
}

interface Conversion { from: string; to: string; factor: number; range: [number, number]; tip: string }
const CONVERSIONS: Record<Level, Conversion[]> = {
  1: [
    { from: 'mg', to: 'g', factor: 1e-3, range: [5, 900], tip: '1 g = 1000 mg' },
    { from: 'mL', to: 'L', factor: 1e-3, range: [5, 900], tip: '1 L = 1000 mL' },
    { from: 'cm', to: 'm', factor: 1e-2, range: [5, 900], tip: '1 m = 100 cm' },
    { from: 'km', to: 'm', factor: 1e3, range: [2, 90], tip: '1 km = 1000 m' },
    { from: 'kg', to: 'g', factor: 1e3, range: [2, 90], tip: '1 kg = 1000 g' },
  ],
  2: [
    { from: 'µm', to: 'nm', factor: 1e3, range: [2, 90], tip: '1 µm = 1000 nm' },
    { from: 'nm', to: 'm', factor: 1e-9, range: [200, 800], tip: 'nano = 10⁻⁹' },
    { from: 'kPa', to: 'Pa', factor: 1e3, range: [2, 300], tip: 'kilo = 10³' },
    { from: 'ms', to: 's', factor: 1e-3, range: [5, 900], tip: 'milli = 10⁻³' },
    { from: 'cm³', to: 'm³', factor: 1e-6, range: [5, 900], tip: '1 m³ = (100 cm)³ = 10⁶ cm³' },
    { from: 'L', to: 'm³', factor: 1e-3, range: [2, 90], tip: '1 m³ = 1000 L' },
  ],
  3: [
    { from: 'atm', to: 'mmHg', factor: 760, range: [1, 5], tip: '1 atm = 760 mmHg = 760 torr' },
    { from: 'km/h', to: 'm/s', factor: 1 / 3.6, range: [18, 180], tip: 'Divide km/h by 3.6 (36 km/h = 10 m/s)' },
    { from: 'eV', to: 'J', factor: 1.6e-19, range: [1, 9], tip: '1 eV = 1.6 × 10⁻¹⁹ J' },
    { from: 'cal', to: 'J', factor: 4.184, range: [10, 500], tip: '1 cal ≈ 4.18 J' },
    { from: 'atm', to: 'kPa', factor: 101.3, range: [1, 5], tip: '1 atm ≈ 101 kPa' },
  ],
}

const units: Make = (r, level) => {
  if (level === 3 && r() < 0.2) {
    const c = int(r, -40, 120)
    return fromValues(r, `${c} °C in kelvin?`, c + 273, [c - 273, c + 373, c + 100, 273 - c], (v) => num(v, 4), 'K = °C + 273.')
  }
  const conv = pick(r, CONVERSIONS[level])
  const [lo, hi] = conv.range
  const x = conv.range[1] <= 9 ? int(r, lo, hi) : int(r, lo, hi)
  const right = x * conv.factor
  return fromValues(r, `${x} ${conv.from} = ? ${conv.to}`, right, [right * 1000, right / 1000, right * 10, right / 10, x / conv.factor], (v) => readable(v, 3), conv.tip)
}

interface UnitFact { q: string; right: string; wrongs: string[]; explain: string }
const DIMENSIONS: Record<Level, UnitFact[]> = {
  1: [
    { q: '$\\text{kg·m/s}^2$ is a…', right: 'newton (N)', wrongs: ['joule (J)', 'watt (W)', 'pascal (Pa)'], explain: 'F = ma: kg × m/s².' },
    { q: '$\\text{kg·m}^2\\text{/s}^2$ is a…', right: 'joule (J)', wrongs: ['newton (N)', 'watt (W)', 'pascal (Pa)'], explain: 'Energy = force × distance: N·m.' },
    { q: '$\\text{J/s}$ is a…', right: 'watt (W)', wrongs: ['newton (N)', 'volt (V)', 'ampere (A)'], explain: 'Power is energy per time.' },
    { q: '$\\text{N/m}^2$ is a…', right: 'pascal (Pa)', wrongs: ['joule (J)', 'newton (N)', 'watt (W)'], explain: 'Pressure is force per area.' },
    { q: '$\\text{C/s}$ is an…', right: 'ampere (A)', wrongs: ['volt (V)', 'ohm (Ω)', 'farad (F)'], explain: 'Current is charge per time.' },
    { q: '$\\text{J/C}$ is a…', right: 'volt (V)', wrongs: ['ampere (A)', 'watt (W)', 'ohm (Ω)'], explain: 'Voltage is energy per charge.' },
    { q: '$\\text{V/A}$ is an…', right: 'ohm (Ω)', wrongs: ['watt (W)', 'farad (F)', 'joule (J)'], explain: 'R = V/I.' },
    { q: '$\\text{C/V}$ is a…', right: 'farad (F)', wrongs: ['ohm (Ω)', 'ampere (A)', 'tesla (T)'], explain: 'C = Q/V.' },
  ],
  2: [
    { q: 'Which has units of energy?', right: '$PV$', wrongs: ['$F/A$', '$mv$', '$IV$', '$\\rho g h$'], explain: 'Pa × m³ = (N/m²)(m³) = N·m = J. Also qV, mgh, ½mv², Fd.' },
    { q: 'Which has units of energy?', right: '$qV$', wrongs: ['$qE$', '$IV$', '$mv$', '$F/A$'], explain: 'C × J/C = J.' },
    { q: 'Which has units of pressure?', right: '$\\rho g h$', wrongs: ['$mgh$', '$Fd$', '$mv$', '$PV$'], explain: '(kg/m³)(m/s²)(m) = kg/(m·s²) = N/m².' },
    { q: 'Which has units of pressure?', right: '$\\tfrac{1}{2}\\rho v^2$', wrongs: ['$\\tfrac{1}{2}mv^2$', '$\\rho v$', '$Fv$'], explain: '(kg/m³)(m²/s²) = N/m². Energy per volume = pressure.' },
    { q: 'Which has units of power?', right: '$I^2R$', wrongs: ['$IR$', '$qV$', '$Fd$', '$mv$'], explain: 'A² × Ω = A × (A·Ω) = A × V = W.' },
    { q: 'Which has units of power?', right: '$Fv$', wrongs: ['$Fd$', '$mv$', '$ma$', '$PV$'], explain: 'N × m/s = J/s = W.' },
    { q: 'Which has units of force?', right: '$qE$', wrongs: ['$qV$', '$Ed$', '$IR$'], explain: 'C × N/C = N.' },
    { q: 'Which has units of momentum?', right: '$F\\Delta t$', wrongs: ['$Fd$', '$ma$', '$\\tfrac{1}{2}mv^2$'], explain: 'Impulse N·s = kg·m/s, same as mv.' },
  ],
  3: [
    { q: 'In $F = kx$ (spring), the units of $k$ are…', right: 'N/m', wrongs: ['N·m', 'J/m²', 'kg·m/s'], explain: 'k = F/x.' },
    { q: 'In $F = Gm_1m_2/r^2$, the units of $G$ are…', right: '$\\text{N·m}^2\\text{/kg}^2$', wrongs: ['$\\text{N/kg}^2$', '$\\text{N·kg}^2\\text{/m}^2$', '$\\text{m/s}^2$'], explain: 'G = Fr²/(m₁m₂).' },
    { q: 'In $PV = nRT$, the units of $R$ are…', right: 'J/(mol·K)', wrongs: ['J·mol/K', 'Pa·K/mol', 'mol·K/J'], explain: 'R = PV/(nT); PV is energy (J).' },
    { q: 'In $F = kq_1q_2/r^2$, the units of $k$ are…', right: '$\\text{N·m}^2\\text{/C}^2$', wrongs: ['$\\text{N·C}^2\\text{/m}^2$', '$\\text{N/C}$', '$\\text{V/m}$'], explain: 'k = Fr²/(q₁q₂).' },
    { q: 'In $E = hf$, the units of $h$ are…', right: 'J·s', wrongs: ['J/s', 'J/Hz²', 'W'], explain: 'h = E/f, and 1/Hz = s.' },
    { q: 'In $R = \\rho L/A$, the units of resistivity $\\rho$ are…', right: 'Ω·m', wrongs: ['Ω/m', 'Ω·m²', 'Ω/m²'], explain: 'ρ = RA/L = Ω·m²/m.' },
    { q: 'In $v = \\sqrt{T/\\mu}$ (string wave), the units of $\\mu$ are…', right: 'kg/m', wrongs: ['kg·m', 'N/m', 'kg/m³'], explain: 'μ is mass per length.' },
    { q: 'In rate $= k[\\text{A}]^2$ (rate in M/s), the units of $k$ are…', right: '$\\text{M}^{-1}\\text{s}^{-1}$', wrongs: ['$\\text{s}^{-1}$', '$\\text{M·s}^{-1}$', '$\\text{M}^{-2}\\text{s}^{-1}$'], explain: 'k = rate/[A]² = (M/s)/M².' },
  ],
}

const dimensions: Make = (r, level) => {
  const f = pick(r, DIMENSIONS[level])
  return { prompt: f.q, ...choose(r, f.right, f.wrongs), explain: f.explain }
}

const SQUARES = [4, 9, 16, 25, 36, 49, 64, 81]

const roots: Make = (r, level) => {
  if (level === 1) {
    const n = int(r, 4, 20)
    return fromValues(r, `$\\sqrt{${n * n}}$ = ?`, n, [n + 1, n - 1, (n * n) / 2, n + 2], (v) => num(v, 4), 'Know the squares up to 20² = 400.')
  }
  if (level === 2) {
    const a = pick(r, SQUARES)
    const k = int(r, -5, 5)
    const s = Math.sqrt(a)
    return { prompt: `$\\sqrt{${a} \\times 10^{${2 * k}}}$ = ?`, ...choose(r, sci(s, k), [sci(s, 2 * k), sci(s, k + 1), sci(s, -k), sci(s, k - 1)]), explain: 'Take the root of each part: √a × 10^(exponent ÷ 2). Make the exponent even first.' }
  }
  let n = int(r, 2, 99)
  while (SQUARES.includes(n) || n === 1) n = int(r, 2, 99)
  const v = Math.round(Math.sqrt(n) * 10) / 10
  const lo = Math.floor(Math.sqrt(n))
  return fromValues(r, `$\\sqrt{${n}}$ is closest to?`, v, [v + 0.4, v - 0.4, v + 0.8, v - 0.8, v + 1.2], (x) => x.toFixed(1), `${lo}² = ${lo * lo} and ${lo + 1}² = ${(lo + 1) ** 2}; ${n} sits ${n - lo * lo} of the way past ${lo * lo}. (√2 ≈ 1.41, √3 ≈ 1.73.)`)
}

interface Law { name: string; tex: string; vars: { v: string; power: number; label: string }[] }
const LAWS: Law[] = [
  { name: 'Kinetic energy', tex: 'KE = \\tfrac{1}{2}mv^2', vars: [{ v: 'v', power: 2, label: 'speed' }, { v: 'm', power: 1, label: 'mass' }] },
  { name: 'Gravity', tex: 'F = \\dfrac{Gm_1m_2}{r^2}', vars: [{ v: 'r', power: -2, label: 'distance' }, { v: 'm_1', power: 1, label: 'one mass' }] },
  { name: "Coulomb's law", tex: 'F = \\dfrac{kq_1q_2}{r^2}', vars: [{ v: 'r', power: -2, label: 'distance' }, { v: 'q_1', power: 1, label: 'one charge' }] },
  { name: "Poiseuille's law", tex: 'Q = \\dfrac{\\pi r^4 \\Delta P}{8\\eta L}', vars: [{ v: 'r', power: 4, label: 'radius' }, { v: 'L', power: -1, label: 'length' }, { v: '\\eta', power: -1, label: 'viscosity' }] },
  { name: 'Electric power', tex: 'P = \\dfrac{V^2}{R}', vars: [{ v: 'V', power: 2, label: 'voltage' }, { v: 'R', power: -1, label: 'resistance' }] },
  { name: 'Light intensity', tex: 'I \\propto \\dfrac{1}{r^2}', vars: [{ v: 'r', power: -2, label: 'distance' }] },
  { name: 'Pendulum period', tex: 'T = 2\\pi\\sqrt{L/g}', vars: [{ v: 'L', power: 0.5, label: 'length' }, { v: 'g', power: -0.5, label: 'gravity' }] },
  { name: 'Photon energy', tex: 'E = \\dfrac{hc}{\\lambda}', vars: [{ v: '\\lambda', power: -1, label: 'wavelength' }] },
  { name: "Boyle's law", tex: 'P = \\dfrac{nRT}{V}', vars: [{ v: 'V', power: -1, label: 'volume' }, { v: 'T', power: 1, label: 'temperature (K)' }] },
  { name: 'Capacitor energy', tex: 'U = \\tfrac{1}{2}CV^2', vars: [{ v: 'V', power: 2, label: 'voltage' }, { v: 'C', power: 1, label: 'capacitance' }] },
]

/** A change factor as a fraction [p, q]. */
type Ratio = [number, number]
const mul = (a: Ratio, b: Ratio): Ratio => [a[0] * b[0], a[1] * b[1]]
function pow(c: Ratio, power: number): Ratio {
  if (power === 0.5 || power === -0.5) {
    const s: Ratio = [Math.sqrt(c[0]), Math.sqrt(c[1])]
    return power > 0 ? s : [s[1], s[0]]
  }
  const base: Ratio = power < 0 ? [c[1], c[0]] : c
  return [base[0] ** Math.abs(power), base[1] ** Math.abs(power)]
}
const factorText = ([p, q]: Ratio) => {
  const g = gcd(p, q)
  const [a, b] = [p / g, q / g]
  return b === 1 ? `$\\times ${a}$` : `$\\times \\frac{${a}}{${b}}$`
}
const changeWord = ([p, q]: Ratio) => (q === 1 ? (p === 2 ? 'doubled' : p === 3 ? 'tripled' : `multiplied by ${p}`) : p === 1 ? (q === 2 ? 'halved' : `divided by ${q}`) : `multiplied by ${p}/${q}`)

const proportion: Make = (r, level) => {
  const laws = level === 2 ? LAWS.filter((l) => l.vars.some((v) => Math.abs(v.power) === 4 || Math.abs(v.power) === 0.5)) : LAWS
  const law = pick(r, laws)
  const changes = (power: number): Ratio[] => (Math.abs(power) === 0.5 ? [[4, 1], [1, 4], [9, 1]] : [[2, 1], [3, 1], [1, 2], [1, 3]])
  const picked = level === 3 && law.vars.length > 1 ? law.vars.slice(0, 2) : [level === 2 ? law.vars.find((v) => Math.abs(v.power) === 4 || Math.abs(v.power) === 0.5) ?? law.vars[0] : law.vars[0]]
  const steps = picked.map((v) => ({ v, c: pick(r, changes(v.power)) }))
  const right = steps.reduce<Ratio>((acc, s) => mul(acc, pow(s.c, s.v.power)), [1, 1])
  const noPower = steps.reduce<Ratio>((acc, s) => mul(acc, pow(s.c, Math.sign(s.v.power))), [1, 1])
  const flipped: Ratio = [right[1], right[0]]
  const squared = mul(right, right)
  const firstOnly = pow(steps[0].c, steps[0].v.power)
  const wrongs = [flipped, noPower, squared, firstOnly, mul(right, [2, 1])].map(factorText)
  const what = steps.map((s) => `$${s.v.v}$ (${s.v.label}) is ${changeWord(s.c)}`).join(' and ')
  return { prompt: `$${law.tex}$. If ${what}, the result is…`, ...choose(r, factorText(right), wrongs), explain: `${law.name}: raise each change to its power (${steps.map((s) => `${s.v.v.replace(/\\/g, '')}: power ${s.v.power}`).join(', ')}), then multiply.` }
}

interface Context { x: string; y: string; slope: string; slopeUnits: string }
const CONTEXTS: Context[] = [
  { x: 'time (s)', y: 'position (m)', slope: 'velocity', slopeUnits: 'm/s' },
  { x: 'time (s)', y: 'velocity (m/s)', slope: 'acceleration', slopeUnits: 'm/s²' },
  { x: 'current (A)', y: 'voltage (V)', slope: 'resistance', slopeUnits: 'Ω' },
  { x: 'stretch (m)', y: 'force (N)', slope: 'spring constant', slopeUnits: 'N/m' },
  { x: 'time (min)', y: 'product (µM)', slope: 'reaction rate', slopeUnits: 'µM/min' },
]

const graphs: Make = (r, level) => {
  const xs = [0, 1, 2, 3, 4, 5]
  if (level < 3) {
    const ctx = pick(r, CONTEXTS)
    const m = pick(r, [1, 2, 3, 4, 5, 10])
    const b = m * int(r, 0, 4)
    const graph: Graph = { points: xs.map((x) => [x, m * x + b]), xLabel: ctx.x, yLabel: ctx.y }
    if (level === 1) {
      const x = int(r, 1, 5)
      const yUnit = ctx.y.match(/\((.+)\)/)?.[1] ?? ''
      return fromValues(r, `Read the graph: ${ctx.y.replace(/ \(.+\)/, '')} when ${ctx.x.replace(/ \(.+\)/, '')} = ${x}?`, m * x + b, [m * x, m * (x + 1) + b, m * (x - 1) + b, b + x], (v) => `${num(v, 4)} ${yUnit}`.trim(), 'Go up from the x value to the line, then across to the y axis.', graph)
    }
    const right = `${num(m)} ${ctx.slopeUnits}`
    const inverse = ctx.slopeUnits.includes('/') ? ctx.slopeUnits.split('/').reverse().join('/') : `1/${ctx.slopeUnits}`
    return { prompt: `What is the slope, and what does it represent?`, ...choose(r, `${right} (${ctx.slope})`, [`${num(1 / m, 2)} ${ctx.slopeUnits} (${ctx.slope})`, `${num(m)} ${inverse} (${ctx.slope})`, `${num(b + m)} ${ctx.slopeUnits} (${ctx.slope})`, `${num(m)} ${ctx.slopeUnits} (${ctx.y.replace(/ \(.+\)/, '')})`]), explain: `Rise over run: Δy/Δx. Units of the slope are y units ÷ x units: ${ctx.slopeUnits}.`, graph }
  }
  const kind = pick(r, ['linear', 'square', 'inverse', 'decay'] as const)
  const k = pick(r, [2, 4, 8])
  const fx = { linear: (x: number) => k * x, square: (x: number) => (k * x * x) / 4, inverse: (x: number) => (k * 6) / x, decay: (x: number) => k * 8 * 0.5 ** x }[kind]
  const pts = (kind === 'inverse' ? [1, 1.5, 2, 3, 4, 6] : xs).map((x) => [x, Math.round(fx(x) * 100) / 100] as [number, number])
  const label = { linear: '$y \\propto x$', square: '$y \\propto x^2$', inverse: '$y \\propto 1/x$', decay: 'exponential decay (constant half-life)' }
  const tips = { linear: 'Equal steps in x give equal steps in y.', square: 'Doubling x makes y four times bigger.', inverse: 'Doubling x halves y: x × y stays constant.', decay: 'Each step in x halves y: a constant half-life, and it never reaches zero.' }
  return { prompt: 'Which relationship fits these data?', ...choose(r, label[kind], Object.values(label).filter((l) => l !== label[kind])), explain: tips[kind], graph: { points: pts, xLabel: 'x', yLabel: 'y' } }
}

const REARRANGE: Record<Level, [string, string, string, string[]][]> = {
  1: [
    ['F = ma', 'a', 'a = \\dfrac{F}{m}', ['a = Fm', 'a = \\dfrac{m}{F}', 'a = F - m']],
    ['V = IR', 'R', 'R = \\dfrac{V}{I}', ['R = VI', 'R = \\dfrac{I}{V}', 'R = V - I']],
    ['v = f\\lambda', '\\lambda', '\\lambda = \\dfrac{v}{f}', ['\\lambda = vf', '\\lambda = \\dfrac{f}{v}', '\\lambda = v - f']],
    ['E = \\dfrac{hc}{\\lambda}', '\\lambda', '\\lambda = \\dfrac{hc}{E}', ['\\lambda = \\dfrac{E}{hc}', '\\lambda = Ehc', '\\lambda = \\dfrac{h}{Ec}']],
    ['P = \\rho g h', 'h', 'h = \\dfrac{P}{\\rho g}', ['h = P\\rho g', 'h = \\dfrac{\\rho g}{P}', 'h = \\dfrac{P\\rho}{g}']],
    ['q = mc\\Delta T', 'c', 'c = \\dfrac{q}{m\\Delta T}', ['c = qm\\Delta T', 'c = \\dfrac{m\\Delta T}{q}', 'c = \\dfrac{qm}{\\Delta T}']],
  ],
  2: [
    ['PV = nRT', 'T', 'T = \\dfrac{PV}{nR}', ['T = \\dfrac{nR}{PV}', 'T = PVnR', 'T = \\dfrac{P}{VnR}']],
    ['\\Delta G = \\Delta H - T\\Delta S \\text{ with } \\Delta G = 0', 'T', 'T = \\dfrac{\\Delta H}{\\Delta S}', ['T = \\dfrac{\\Delta S}{\\Delta H}', 'T = \\Delta H - \\Delta S', 'T = \\Delta H\\,\\Delta S']],
    ['n_1\\sin\\theta_1 = n_2\\sin\\theta_2', '\\sin\\theta_2', '\\sin\\theta_2 = \\dfrac{n_1\\sin\\theta_1}{n_2}', ['\\sin\\theta_2 = \\dfrac{n_2\\sin\\theta_1}{n_1}', '\\sin\\theta_2 = n_1n_2\\sin\\theta_1', '\\sin\\theta_2 = \\dfrac{n_1}{n_2\\sin\\theta_1}']],
    ['Q = \\dfrac{\\pi r^4\\Delta P}{8\\eta L}', '\\Delta P', '\\Delta P = \\dfrac{8\\eta LQ}{\\pi r^4}', ['\\Delta P = \\dfrac{\\pi r^4 Q}{8\\eta L}', '\\Delta P = \\dfrac{8\\eta L}{\\pi r^4 Q}', '\\Delta P = 8\\eta LQ\\pi r^4']],
    ['F = \\dfrac{kq_1q_2}{r^2}', 'q_2', 'q_2 = \\dfrac{Fr^2}{kq_1}', ['q_2 = \\dfrac{kq_1}{Fr^2}', 'q_2 = \\dfrac{Fr}{kq_1}', 'q_2 = Fr^2kq_1']],
  ],
  3: [
    ['KE = \\tfrac{1}{2}mv^2', 'v', 'v = \\sqrt{\\dfrac{2KE}{m}}', ['v = \\dfrac{2KE}{m}', 'v = \\sqrt{\\dfrac{KE}{2m}}', 'v = \\sqrt{\\dfrac{m}{2KE}}']],
    ['F = \\dfrac{kq_1q_2}{r^2}', 'r', 'r = \\sqrt{\\dfrac{kq_1q_2}{F}}', ['r = \\dfrac{kq_1q_2}{F}', 'r = \\sqrt{\\dfrac{F}{kq_1q_2}}', 'r = \\left(\\dfrac{kq_1q_2}{F}\\right)^2']],
    ['\\dfrac{1}{f} = \\dfrac{1}{o} + \\dfrac{1}{i}', 'i', 'i = \\dfrac{fo}{o - f}', ['i = f - o', 'i = \\dfrac{fo}{f - o}', 'i = \\dfrac{o - f}{fo}']],
    ['\\text{pH} = \\text{p}K_a + \\log\\dfrac{[\\text{A}^-]}{[\\text{HA}]}', '\\dfrac{[\\text{A}^-]}{[\\text{HA}]}', '10^{\\,\\text{pH} - \\text{p}K_a}', ['10^{\\,\\text{p}K_a - \\text{pH}}', '\\text{pH} - \\text{p}K_a', '\\log(\\text{pH} - \\text{p}K_a)']],
    ['T = 2\\pi\\sqrt{L/g}', 'L', 'L = \\dfrac{gT^2}{4\\pi^2}', ['L = \\dfrac{gT}{2\\pi}', 'L = \\dfrac{T^2}{4\\pi^2 g}', 'L = 4\\pi^2 gT^2']],
    ['\\Delta G^\\circ = -RT\\ln K', 'K', 'K = e^{-\\Delta G^\\circ/RT}', ['K = e^{\\Delta G^\\circ/RT}', 'K = -\\dfrac{\\Delta G^\\circ}{RT}', 'K = \\ln\\left(-\\dfrac{\\Delta G^\\circ}{RT}\\right)']],
  ],
}

const rearrange: Make = (r, level) => {
  const [eq, v, right, wrongs] = pick(r, REARRANGE[level])
  return { prompt: `$${eq}$. Solve for $${v}$.`, ...choose(r, `$${right}$`, wrongs.map((w) => `$${w}$`)), explain: 'Undo operations in reverse order: move what is added, then what multiplies, then roots/powers/logs last. Check units at the end.' }
}

const shortcuts: Make = (r, level) => {
  if (level === 1) {
    const t = pick(r, ['half', 'pOH', 'quarter', 'fall'] as const)
    if (t === 'half') {
      const n = int(r, 1, 5)
      return fromValues(r, `After ${n} half-li${n === 1 ? 'fe' : 'ves'}, what percent of a sample is left?`, 100 / 2 ** n, [100 / (2 * n), 100 - 100 / 2 ** n, 100 / 2 ** (n + 1), 100 / 2 ** (n - 1) || 75], (v) => `${num(v, 4)}%`, 'Halve once per half-life: 50, 25, 12.5, 6.25, 3.125 %.')
    }
    if (t === 'pOH') {
      const n = int(r, 1, 13)
      return fromValues(r, `pOH = ${n} at 25 °C. pH = ?`, 14 - n, [n, n - 14, 7 + n, 14 + n], (v) => num(v), 'pH + pOH = 14 at 25 °C.')
    }
    if (t === 'quarter') {
      const x = int(r, 2, 40)
      const d = pick(r, [0.25, 0.2, 0.5] as const)
      return fromValues(r, `${x} ÷ ${d} = ?`, x / d, [x * d, x / (d * 10), x + 1 / d, (x / d) * 2], (v) => num(v, 4), `Dividing by ${d} is multiplying by ${1 / d}.`)
    }
    const t2 = int(r, 1, 6)
    return fromValues(r, `A ball is dropped from rest (g ≈ 10 m/s²). Speed after ${t2} s?`, 10 * t2, [5 * t2, 5 * t2 * t2, 10 * t2 * t2, 9.8], (v) => `${num(v, 3)} m/s`, 'v = gt ≈ 10t. (Distance fallen is 5t².)')
  }
  if (level === 2) {
    const t = pick(r, ['hh', 'drop', 'db', 'kw', 'stp'] as const)
    if (t === 'hh') {
      const k = pick(r, [-2, -1, 0, 1, 2])
      const pKa = int(r, 3, 9)
      return fromValues(r, `A buffer with p$K_a$ = ${pKa} has $[\\text{A}^-]/[\\text{HA}] = ${num(10 ** k)}$. pH = ?`, pKa + k, [pKa - k, pKa + 10 ** k, pKa + k * 10, pKa + k + 1], (v) => num(v), 'Henderson–Hasselbalch: each factor of 10 in base/acid adds 1 to pH; equal amounts give pH = pKa.')
    }
    if (t === 'drop') {
      const s = int(r, 1, 5)
      return fromValues(r, `An object falls from rest through ${5 * s * s} m (g ≈ 10 m/s²). Time to fall?`, s, [s * s, 2 * s, (5 * s * s) / 10, s + 1], (v) => `${num(v)} s`, 'h = ½gt² = 5t², so t = √(h/5).')
    }
    if (t === 'db') {
      const k = int(r, 1, 5)
      return fromValues(r, `Sound intensity rises ${10 ** k}-fold. Change in sound level?`, 10 * k, [10 ** k, k, 20 * k, 3 * k], (v) => `+${num(v, 4)} dB`, 'Every ×10 in intensity adds 10 dB.')
    }
    if (t === 'kw') {
      const n = int(r, 2, 12)
      return { prompt: `At 25 °C, $[\\text{OH}^-] = 10^{-${n}}$ M. $[\\text{H}^+]$ = ?`, ...choose(r, `$10^{-${14 - n}}$ M`, [`$10^{-${n}}$ M`, `$10^{-${14 + n}}$ M`, `$10^{${14 - n}}$ M`, `$10^{-${15 - n}}$ M`]), explain: '[H⁺][OH⁻] = 10⁻¹⁴, so the exponents add to −14.' }
    }
    const n = pick(r, [0.5, 2, 3, 0.25, 4])
    return fromValues(r, `${num(n)} mol of an ideal gas at STP takes up about how many liters?`, 22.4 * n, [22.4 / n, 22.4, 8.31 * n, 22.4 * n * 2], (v) => `${num(v, 3)} L`, '1 mol of ideal gas at STP (0 °C, 1 atm) ≈ 22.4 L.')
  }
  const facts: UnitFact[] = [
    { q: '$2^{10}$ is about…', right: '$10^3$', wrongs: ['$10^2$', '$10^4$', '$2 \\times 10^2$'], explain: '2¹⁰ = 1024 ≈ 10³. So 2²⁰ ≈ 10⁶.' },
    { q: '$2^{20}$ is about…', right: '$10^6$', wrongs: ['$10^4$', '$2 \\times 10^{3}$', '$10^{20}$'], explain: '(2¹⁰)² ≈ (10³)² = 10⁶.' },
    { q: 'About how many half-lives until less than 1% is left?', right: '7', wrongs: ['3', '5', '10', '100'], explain: '2⁷ = 128, so 1/128 ≈ 0.8% remains after 7 half-lives.' },
    { q: 'About how many half-lives until less than 10% is left?', right: '4', wrongs: ['2', '3', '10'], explain: '2⁴ = 16 → 6.25% left; after 3 half-lives 12.5% is still left.' },
    { q: 'A weak acid is 50% dissociated. pH − p$K_a$ = ?', right: '0', wrongs: ['1', '−1', '0.5'], explain: 'Half dissociated = equal [A⁻] and [HA], so pH = pKa.' },
    { q: 'Doubling the absolute temperature of a gas at constant P changes the rms speed by…', right: '$\\times\\sqrt{2}$ (≈ 1.41)', wrongs: ['$\\times 2$', '$\\times 4$', 'no change'], explain: 'v_rms ∝ √T.' },
    { q: '1 atm is about…', right: '$10^5$ Pa', wrongs: ['$10^3$ Pa', '$760$ Pa', '$10^7$ Pa'], explain: '1 atm ≈ 101 kPa ≈ 10⁵ Pa = 760 mmHg.' },
    { q: 'Molar mass of water ≈ 18 g/mol. 9 g of water is how many molecules?', right: '$3 \\times 10^{23}$', wrongs: ['$6 \\times 10^{23}$', '$1.2 \\times 10^{24}$', '$3 \\times 10^{22}$'], explain: '9/18 = 0.5 mol × 6 × 10²³.' },
  ]
  const f = pick(r, facts)
  return { prompt: f.q, ...choose(r, f.right, f.wrongs), explain: f.explain }
}

const MAKERS: Record<SkillId, Make> = { sci: sci1, logs, exponents, fractions, estimate, percent, ratios, units, dimensions, roots, proportion, graphs, rearrange, shortcuts }

/** One problem for a skill at a level. */
export function makeProblem(skill: SkillId, level: Level, r: Rand): Problem {
  // A rare draw can lack three distinct wrong choices; draw again.
  for (let tries = 0; ; tries++) {
    try {
      return { skill, level, ...MAKERS[skill](r, level) }
    } catch (e) {
      if (tries > 20) throw e
    }
  }
}
