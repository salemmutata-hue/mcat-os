/**
 * Math in AI text: the tutor writes formulas in LaTeX ($\Delta G$, $$K_{eq}$$,
 * \(...\), \[...\]). These helpers find them so they can be typeset with
 * KaTeX, or turned into readable plain text where typesetting isn't possible
 * (mind-map boxes drawn in SVG, voices reading aloud).
 */
export type MathPart = { kind: 'text'; text: string } | { kind: 'math'; tex: string; display: boolean }

// $$…$$, \[…\], \(…\), then $…$ (not "$5 and $6": the inside can't start or end with a space).
const MATH = /\$\$([\s\S]+?)\$\$|\\\[([\s\S]+?)\\\]|\\\(([\s\S]+?)\\\)|\$(?!\s)((?:\\\$|[^$\n])+?)(?<!\s)\$(?!\d)/g

export function splitMath(s: string): MathPart[] {
  const out: MathPart[] = []
  let last = 0
  for (const m of s.matchAll(MATH)) {
    const tex = (m[1] ?? m[2] ?? m[3] ?? m[4] ?? '').trim()
    // "$5 to $10" style money: plain numbers are not math.
    if (m[4] !== undefined && /^[\d.,\s]+$/.test(tex)) continue
    if (m.index! > last) out.push({ kind: 'text', text: s.slice(last, m.index) })
    out.push({ kind: 'math', tex, display: m[1] !== undefined || m[2] !== undefined })
    last = m.index! + m[0].length
  }
  if (last < s.length) out.push({ kind: 'text', text: s.slice(last) })
  return out
}

export const hasMath = (s: string) => splitMath(s).some((p) => p.kind === 'math')

const SYMBOLS: Record<string, string> = {
  alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ε', theta: 'θ', lambda: 'λ', mu: 'μ', pi: 'π', rho: 'ρ', sigma: 'σ', tau: 'τ', phi: 'φ', omega: 'ω',
  Delta: 'Δ', Gamma: 'Γ', Lambda: 'Λ', Sigma: 'Σ', Omega: 'Ω', Phi: 'Φ', Pi: 'Π',
  circ: '°', degree: '°', times: '×', cdot: '·', div: '÷', pm: '±', mp: '∓', approx: '≈', neq: '≠', ne: '≠', leq: '≤', le: '≤', geq: '≥', ge: '≥', propto: '∝', infty: '∞',
  rightarrow: '→', to: '→', leftarrow: '←', leftrightarrow: '↔', rightleftharpoons: '⇌', Rightarrow: '⇒', uparrow: '↑', downarrow: '↓', partial: '∂', sqrt: '√',
}
const WORDS = new Set(['ln', 'log', 'sin', 'cos', 'tan', 'exp', 'min', 'max'])
const SUP: Record<string, string> = { '0': '⁰', '1': '¹', '2': '²', '3': '³', '4': '⁴', '5': '⁵', '6': '⁶', '7': '⁷', '8': '⁸', '9': '⁹', '+': '⁺', '-': '⁻', '−': '⁻', '=': '⁼', '(': '⁽', ')': '⁾', n: 'ⁿ', i: 'ⁱ', '°': '°' }
const SUB: Record<string, string> = { '0': '₀', '1': '₁', '2': '₂', '3': '₃', '4': '₄', '5': '₅', '6': '₆', '7': '₇', '8': '₈', '9': '₉', '+': '₊', '-': '₋', '=': '₌', '(': '₍', ')': '₎', a: 'ₐ', e: 'ₑ', o: 'ₒ', x: 'ₓ', h: 'ₕ', k: 'ₖ', m: 'ₘ', n: 'ₙ', p: 'ₚ', s: 'ₛ', t: 'ₜ' }
const script = (s: string, map: Record<string, string>, mark: string) => ([...s].every((c) => map[c]) ? [...s].map((c) => map[c]).join('') : `${mark}(${s})`)

/** A readable plain-text version of a LaTeX formula: "\Delta G^\circ" → "ΔG°". */
export function texToText(tex: string): string {
  let s = tex
    .replace(/\\(?:text|mathrm|mathbf|mathit|operatorname)\{([^{}]*)\}/g, '$1')
    .replace(/\\frac\{([^{}]*)\}\{([^{}]*)\}/g, '($1)/($2)')
    .replace(/\\sqrt\{([^{}]*)\}/g, '√($1)')
    .replace(/\\left|\\right|\\,|\\;|\\!|\\quad/g, ' ')
    // A space after a symbol command only separates it ("\Delta G" is ΔG); word commands keep theirs ("\ln K").
    .replace(/\\([A-Za-z]+)( (?=[A-Za-z]))?/g, (_m, name: string, sp: string | undefined) => (WORDS.has(name) ? `${name}${sp ?? ''}` : SYMBOLS[name] ?? name))
  s = s.replace(/\^\{([^{}]*)\}|\^(\S)/g, (_m, a: string | undefined, b: string | undefined) => script(a ?? b ?? '', SUP, '^'))
  s = s.replace(/_\{([^{}]*)\}|_(\S)/g, (_m, a: string | undefined, b: string | undefined) => script(a ?? b ?? '', SUB, '_'))
  return s.replace(/[{}]/g, '').replace(/\s+/g, ' ').trim()
}

/** Plain text with every formula turned into readable text. */
export function mathToText(s: string): string {
  return splitMath(s).map((p) => (p.kind === 'math' ? texToText(p.tex) : p.text)).join('')
}

export const ELEMENTS = new Set('H He Li Be B C N O F Ne Na Mg Al Si P S Cl Ar K Ca Sc Ti V Cr Mn Fe Co Ni Cu Zn Ga Ge As Se Br Kr Rb Sr Y Zr Mo Ag Cd Sn Sb I Xe Cs Ba Pt Au Hg Pb Bi Rn Ra U'.split(' '))
const SUB_DIGITS = (d: string) => [...d].map((c) => SUB[c]).join('')
const SUP_TEXT = (d: string) => [...d].map((c) => SUP[c === '-' ? '−' : c] ?? SUP[c]).join('')

/**
 * Book and AI text often loses subscripts ("H2O", "CO2", "CH3COOH") and
 * powers ("10^-7"). This writes them with Unicode sub/superscripts. A word
 * only counts as a formula when every piece is a real element symbol and it
 * has at least two pieces, so "B12", "PE1" or "A2" are left alone.
 */
export function prettyChem(s: string): string {
  return s
    .replace(/\b(?:[A-Z][a-z]?\d*|\((?:[A-Z][a-z]?\d*)+\)\d*){2,}\b/g, (word) => {
      if (!/\d/.test(word)) return word
      const pieces = word.match(/[A-Z][a-z]?|\d+|[()]/g) ?? []
      if (!pieces.every((p) => /^\d+$/.test(p) || p === '(' || p === ')' || ELEMENTS.has(p))) return word
      return word.replace(/(?<=[A-Za-z)])(\d+)/g, (d) => SUB_DIGITS(d))
    })
    .replace(/(\d|\b[a-zA-Z])\^\(?([-−+]?\d{1,3})\)?/g, (_m, base: string, exp: string) => base + SUP_TEXT(exp.replace('−', '-')))
}
