import { ELEMENTS, splitMath } from '@/lib/math'

/**
 * Turns lesson text into words a computer voice can say. Voices skip or
 * mangle most of what science text is made of ("Ca²⁺", "ΔG°′", "½mv²",
 * "5′ → 3′"), so those become words here. The text on screen stays as it is.
 */

const SUP = '⁰¹²³⁴⁵⁶⁷⁸⁹'
const SUB = '₀₁₂₃₄₅₆₇₈₉'
const plainDigits = (s: string) => [...s].map((c) => (SUP.includes(c) ? SUP.indexOf(c) : SUB.includes(c) ? SUB.indexOf(c) : c)).join('')

const GREEK: Record<string, string> = {
  α: 'alpha', β: 'beta', γ: 'gamma', δ: 'delta', ε: 'epsilon', η: 'eta', θ: 'theta', κ: 'kappa', λ: 'lambda', μ: 'mu', µ: 'mu', ν: 'nu', π: 'pi', ρ: 'rho', σ: 'sigma', τ: 'tau', φ: 'phi', χ: 'chi', ψ: 'psi', ω: 'omega',
  Δ: 'delta', Σ: 'the sum of', Φ: 'phi', Ω: 'omega', ħ: 'h bar',
}

// ---------- LaTeX ----------

/** The part between a brace at `i` and its partner, and where it ends. */
function braces(s: string, i: number): [string, number] {
  let depth = 0
  for (let k = i; k < s.length; k++) {
    if (s[k] === '{') depth++
    if (s[k] === '}' && --depth === 0) return [s.slice(i + 1, k), k + 1]
  }
  return [s.slice(i + 1), s.length]
}

const TEX: Record<string, string> = {
  times: ' × ', cdot: ' · ', approx: ' ≈ ', ge: ' ≥ ', geq: ' ≥ ', le: ' ≤ ', leq: ' ≤ ', rightarrow: ' → ', to: ' → ', rightleftharpoons: ' ⇌ ', pm: ' ± ', propto: ' ∝ ', circ: '°', ln: ' ln ', log: ' log ', sin: ' sin ', cos: ' cos ', tan: ' tan ',
  qquad: ', ', quad: ', ', left: '', right: '', bar: 'anti-', hbar: 'ħ', nu: 'ν',
  alpha: 'α', beta: 'β', gamma: 'γ', delta: 'δ', epsilon: 'ε', theta: 'θ', kappa: 'κ', lambda: 'λ', mu: 'μ', pi: 'π', rho: 'ρ', sigma: 'σ', tau: 'τ', phi: 'φ', omega: 'ω', Delta: 'Δ', Sigma: 'Σ', Phi: 'Φ', Omega: 'Ω',
}
const toSup = (s: string) => ([...s].every((c) => /[\d+−-]/.test(c)) ? [...s].map((c) => (c === '+' ? '⁺' : c === '-' || c === '−' ? '⁻' : SUP[Number(c)])).join('') : null)

/** LaTeX → the same kind of plain text the rest of the lesson uses, with fractions and roots as words. */
export function texToLine(tex: string): string {
  // Nuclides: ^{226}_{88}Ra is "radium-226" to a listener; the lower number follows from the element.
  const s = tex.replace(/(?:\{\})?\^\{(\d+)\}_\{([^{}]*)\}\s*(?:\\mathrm\{([A-Za-z]+)\}|(?=\\(?:alpha|beta)))/g, (_m, a: string, _z: string, el: string | undefined) => (el ? ` ${ELEMENT_NAMES[el] ?? el} ${a} ` : ' '))
  let out = ''
  for (let i = 0; i < s.length; ) {
    const c = s[i]
    if (c === '\\') {
      const name = /^\\([A-Za-z]+)/.exec(s.slice(i))?.[1]
      if (!name) {
        out += s[i + 1] === '%' ? '%' : ' '
        i += 2
        continue
      }
      i += name.length + 1
      if (/^[dt]?frac$/.test(name)) {
        const [a, end] = braces(s, i)
        const [b, end2] = braces(s, end)
        out += a === '1' && b === '2' ? ' ½ ' : ` ${texToLine(a)} over ${texToLine(b)} `
        i = end2
      } else if (name === 'sqrt') {
        const [a, end] = braces(s, i)
        out += ` √(${texToLine(a)}) `
        i = end
      } else if (['text', 'mathrm', 'mathbf', 'mathit', 'operatorname'].includes(name)) {
        const [a, end] = braces(s, i)
        out += name === 'mathrm' ? texToLine(a) : a
        i = end
      } else out += TEX[name] ?? ` ${name} `
    } else if (c === '^' || c === '_') {
      const [a, end] = s[i + 1] === '{' ? braces(s, i + 1) : [s[i + 1] ?? '', i + 2]
      if (c === '^') out += toSup(a) ?? ` to the ${texToLine(a)} `
      else out += /^\d+$/.test(a) ? [...a].map((d) => SUB[Number(d)]).join('') : ` ${texToLine(a)} `
      i = end
    } else {
      if (c !== '{' && c !== '}') out += c === '-' ? '−' : c
      i++
    }
  }
  return out.replace(/\s+/g, ' ').trim()
}

// ---------- Chemistry ----------

const ELEMENT_NAMES: Record<string, string> = {
  H: 'hydrogen', C: 'carbon', N: 'nitrogen', O: 'oxygen', F: 'fluorine', P: 'phosphorus', S: 'sulfur', I: 'iodine', K: 'potassium', U: 'uranium',
  Li: 'lithium', Na: 'sodium', Mg: 'magnesium', Al: 'aluminum', Si: 'silicon', Cl: 'chlorine', Ca: 'calcium', Cr: 'chromium', Mn: 'manganese', Fe: 'iron', Co: 'cobalt', Ni: 'nickel', Cu: 'copper', Zn: 'zinc', Br: 'bromine', Ag: 'silver', Cd: 'cadmium', Sn: 'tin', Ba: 'barium', Pt: 'platinum', Au: 'gold', Hg: 'mercury', Pb: 'lead', Ra: 'radium', Rn: 'radon', Se: 'selenium', Sr: 'strontium', Xe: 'xenon', Kr: 'krypton', Rb: 'rubidium', Cs: 'cesium',
}
/** Ions with a name of their own; the name already says the charge. */
const ION_NAMES: Record<string, string> = {
  'OH⁻': 'hydroxide', 'HO⁻': 'hydroxide', 'H₃O⁺': 'hydronium', 'NH₄⁺': 'ammonium', 'HCO₃⁻': 'bicarbonate', 'CO₃²⁻': 'carbonate', 'PO₄³⁻': 'phosphate', 'HPO₄²⁻': 'hydrogen phosphate', 'H₂PO₄⁻': 'dihydrogen phosphate', 'SO₄²⁻': 'sulfate', 'NO₃⁻': 'nitrate', 'NO₂⁻': 'nitrite', 'MnO₄⁻': 'permanganate', 'ClO₄⁻': 'perchlorate', 'Cr₂O₇²⁻': 'dichromate',
  'CN⁻': 'cyanide', 'F⁻': 'fluoride', 'Cl⁻': 'chloride', 'Br⁻': 'bromide', 'I⁻': 'iodide', 'H⁻': 'hydride', 'O₂⁻': 'superoxide',
}
/** Ions everyone knows by the element alone, as in "sodium flows in". */
const BODY_IONS = new Set(['Na⁺', 'K⁺', 'Ca²⁺', 'Mg²⁺'])

/** "²⁺" → "2 plus". */
const charge = (s: string) => plainDigits(s).replace('⁺', ' plus').replace('⁻', ' minus').trim()
const letters = (s: string) => [...s].join(' ').toUpperCase()

/** "CH₃" → "C H 3", "Ca(OH)₂" → "C A O H 2" the way chemists read it aloud. */
const spellFormula = (s: string) => (s.match(/[A-Z][a-z]?|[₀-₉]+/g) ?? []).map((p) => (/[A-Z]/.test(p) ? letters(p) : plainDigits(p))).join(' ')

/** Memory hooks that happen to read as formulas ("ONe" is not oxygen and neon). */
const HOOKS = new Set(['ONe', 'PRo', 'PRos', 'INo', 'SNoW', 'COs', 'UN', 'TsCl', 'MsCl', 'OTs', 'OMs', 'SINe', 'ClOSe', 'CoA', 'NaOH', 'NaCl', 'RNAs'])
const isFormula = (s: string) => !HOOKS.has(s) && (s.match(/[A-Z][a-z]?/g) ?? []).every((e) => ELEMENTS.has(e) || e === 'R' || e === 'X' || e === 'M' || e === 'A')

function chemistry(s: string): string {
  // With electrons or a reaction arrow in the line, charges are the point, so they are said.
  const redox = /e⁻|[→⇌]/.test(s)
  return s
    .replace(/(\d)(?=[A-Z][a-z]?[₀-₉]|e⁻)/g, '$1 ')
    .replace(/(?<![\w])([⁰¹²³⁴⁵⁶⁷⁸⁹]+)([A-Z][a-z]?)([₀-₉]*)/g, (m, n: string, el: string, sub: string) => (ELEMENT_NAMES[el] ? `${ELEMENT_NAMES[el]} ${plainDigits(n)}${sub ? ` ${plainDigits(sub)}` : ''}` : m))
    .replace(/(?<=[₀-₉⁺⁻)]|[A-Z][a-z]?)\((s|l|g|aq)\)/g, (_m, p: string) => ` ${{ s: 'solid', l: 'liquid', g: 'gas', aq: 'aqueous' }[p]}`)
    .replace(/(?<![A-Za-z])((?:[A-Z][a-z]?[₀-₉]*|\((?:[A-Z][a-z]?[₀-₉]*)+\)[₀-₉]*)+)([⁰¹²³⁴⁵⁶⁷⁸⁹]*[⁺⁻](?![⁰¹²³⁴⁵⁶⁷⁸⁹]))?(?![a-zA-Z])/g, (m, f: string, q: string | undefined) => {
      if (ION_NAMES[m]) return ION_NAMES[m]
      if (!isFormula(f)) return m
      if (!q) return /[₀-₉]/.test(f) || (/[a-z]/.test(f) && /[A-Z].*[A-Z]/.test(f)) ? spellFormula(f) : m
      const name = /^[A-Z][a-z]?$/.test(f) && !/^[HAM]$/.test(f) && !(f === 'F' && q === '⁺') ? ELEMENT_NAMES[f] : undefined
      if (name) return BODY_IONS.has(m) && !redox ? name : `${name} ${charge(q)}`
      return `${spellFormula(f)} ${charge(q)}`
    })
    .replace(/(?<![\w])(Na|Mg|Al|Cl|Ca|Cr|Mn|Fe|Ni|Cu|Zn|Br|Ag|Sn|Ba|Pt|Au|Hg|Pb|Li|Cd)(?![\w₀-₉'’])/g, (el) => ELEMENT_NAMES[el])
    .replace(/(?<![\w])(\d+ )?e⁻/g, (_m, n: string | undefined) => (n && n.trim() !== '1' ? `${n}electrons` : `${n ?? ''}electron`))
    .replace(/([A-Za-z\d)₀-₉ α-ω])([⁰¹²³⁴⁵⁶⁷⁸⁹]*[⁺⁻])(?![⁰¹²³⁴⁵⁶⁷⁸⁹])/g, (_m, a: string, q: string) => `${a} ${charge(q)}`)
}

// ---------- Units ----------

/** symbol → [one, many] */
const UNITS: Record<string, [string, string]> = {
  m: ['meter', 'meters'], cm: ['centimeter', 'centimeters'], mm: ['millimeter', 'millimeters'], km: ['kilometer', 'kilometers'], nm: ['nanometer', 'nanometers'], pm: ['picometer', 'picometers'], 'µm': ['micrometer', 'micrometers'], Å: ['angstrom', 'angstroms'],
  g: ['gram', 'grams'], mg: ['milligram', 'milligrams'], 'µg': ['microgram', 'micrograms'], kg: ['kilogram', 'kilograms'], u: ['atomic mass unit', 'atomic mass units'], Da: ['dalton', 'daltons'], kDa: ['kilodalton', 'kilodaltons'],
  L: ['liter', 'liters'], mL: ['milliliter', 'milliliters'], dL: ['deciliter', 'deciliters'],
  s: ['second', 'seconds'], ms: ['millisecond', 'milliseconds'], 'µs': ['microsecond', 'microseconds'], ns: ['nanosecond', 'nanoseconds'], min: ['minute', 'minutes'], h: ['hour', 'hours'],
  mol: ['mole', 'moles'], mmol: ['millimole', 'millimoles'], M: ['molar', 'molar'], mM: ['millimolar', 'millimolar'], 'µM': ['micromolar', 'micromolar'], nM: ['nanomolar', 'nanomolar'], mOsm: ['milliosmole', 'milliosmoles'],
  N: ['newton', 'newtons'], J: ['joule', 'joules'], kJ: ['kilojoule', 'kilojoules'], MJ: ['megajoule', 'megajoules'], kcal: ['kilocalorie', 'kilocalories'], cal: ['calorie', 'calories'], eV: ['electron volt', 'electron volts'], MeV: ['mega electron volt', 'mega electron volts'], W: ['watt', 'watts'], kW: ['kilowatt', 'kilowatts'], kWh: ['kilowatt hour', 'kilowatt hours'],
  V: ['volt', 'volts'], mV: ['millivolt', 'millivolts'], A: ['ampere', 'amperes'], mA: ['milliampere', 'milliamperes'], C: ['coulomb', 'coulombs'], nC: ['nanocoulomb', 'nanocoulombs'], 'µC': ['microcoulomb', 'microcoulombs'], F: ['farad', 'farads'], 'µF': ['microfarad', 'microfarads'], Ω: ['ohm', 'ohms'], T: ['tesla', 'tesla'],
  Pa: ['pascal', 'pascals'], kPa: ['kilopascal', 'kilopascals'], atm: ['atmosphere', 'atmospheres'], mmHg: ['millimeter of mercury', 'millimeters of mercury'], K: ['kelvin', 'kelvin'],
  Hz: ['hertz', 'hertz'], kHz: ['kilohertz', 'kilohertz'], MHz: ['megahertz', 'megahertz'], dB: ['decibel', 'decibels'], D: ['D', 'D'], ppm: ['P P M', 'P P M'], rad: ['radian', 'radians'],
}
const POWER: Record<string, [string, string]> = { '²': ['square', 'squared'], '³': ['cubic', 'cubed'] }
const U = `(?:${Object.keys(UNITS).sort((a, b) => b.length - a.length).join('|')})[²³]?`
const COMPOUND = `${U}(?:[/·]${U})*`

function unitWords(u: string, one: boolean): string {
  const say = (x: string, single: boolean) => {
    const p = POWER[x.at(-1)!]
    const [a, b] = UNITS[p ? x.slice(0, -1) : x]
    const name = single ? a : b
    // Square meters, but seconds squared.
    return !p ? name : /m$/.test(x.slice(0, -1)) ? `${p[0]} ${name}` : `${name} ${p[1]}`
  }
  return u.split('/').map((side, i) => (i ? 'per ' : '') + side.split('·').map((x, k, all) => say(x, one || i > 0 || k < all.length - 1)).join(' ')).join(' ')
}

function units(s: string): string {
  // "30 C" is thirty carbons in a chemistry list and thirty coulombs next to currents and voltages.
  const electric = /[=÷×Vµ]|charge|current|coulomb|force|10[⁻⁰-⁹]/.test(s)
  return s
    .replace(/(\d)\s?°C\b/g, '$1 degrees Celsius')
    .replace(/°C\b/g, 'degrees Celsius')
    .replace(/(\d)\s?°F\b/g, '$1 degrees Fahrenheit')
    .replace(/\b1 degrees/g, '1 degree')
    .replace(new RegExp(`(\\d[\\d.,]*|\\d[⁻⁰¹²³⁴⁵⁶⁷⁸⁹]+|[½¼¾]) (${COMPOUND})(?![\\w⁺⁻⁰-⁹₀-₉′’=]|–[A-Z]| \\+ | in(?![\\w ])|-)`, 'g'), (m, n: string, u: string) => {
      if (u === 'C' && !electric) return `${n} ${n === '1' ? 'carbon' : 'carbons'}`
      if (/^[ACM]$/.test(u) && /[→⇌]/.test(s) && !electric) return m
      if (u === 'u' && !/\d\.\d/.test(n)) return m
      return `${n} ${unitWords(u, n === '1')}`
    })
    .replace(new RegExp(`(?<![\\w/₀-₉⁺⁻)])(${U}(?:·${U})*/${U}(?:·${U})*)(?![\\w/⁺⁻₀-₉])`, 'g'), (_m, u: string) => (u === 'L/g' ? 'L over g' : unitWords(u, false)))
    .replace(/(?<![\w/])(MHz|kHz|Hz|kDa|mg|mL|mV|kg|nm|cm|eV|nC|µC)(?![\w/·⁻])/g, (u, _u: string, at: number, all: string) => (/\d[\d.,]* $/.test(all.slice(0, at)) ? u : UNITS[u][1]))
    .replace(/\b(cm|m|s|nm)⁻¹/g, (_m, u: string) => `per ${UNITS[u][0]}`)
}

// ---------- Words in capitals ----------

/** Short capitals that are words (said) and not abbreviations (spelled). */
const WORDS = new Set('NOT AND AN ONE OR ON OFF CAT OIL RIG THE MORE LEFT HIGH CUT MY TWO TO LESS OUT DOWN SAME YOU NEW BOTH DINE TRI OX RED HAT UP SLOW PAGE BYE PRO NET MUCH ATE AIDS OLD LOW SIX CORN HIS HILL HOME CAPS COPS FREE GES DAVE ARE FLAT TOP ACID PEN CAN RAT INFO OK FIX FEEL OUCH MAPS PRE BODY FEET ALL OWN KICK PAWS ION SNAP BIG SICK NON KIND ROAM ROD TIP GEE CIS TUBE CUBE COS HOLD ROOT HALF WHOLE NEXT GONE BASE GAS THEM TRAP ARC SEMI PETE NOW HAS THIS ONLY LAST FALL DARK HOMO LUMO THESE TIE ROME INTO WITH AGE FAST BIDE WHO ZERO SON WIDE FACE FOOT TAG DISC MASS SAD BATS GABA DOPA RAS COX GLUT SIDS REM CARS SERCA TATA AHED MIN MAX SNOW DROP KIN HIPPO TORCH MYO COULD PARA HYPER UNDER ANTI AMPA CRISPR IF IS HELD'.split(' '))
/** Longer ones that are spelled all the same. */
const SPELLED = new Set('NADPH GAPDH PEPCK RCOOH TFIID ABCDEF ABEDCF GHRH NREM IPTG HMG PCNA IRS LUMO'.split(' '))
const SAID: Record<string, string> = { GABA: 'gabba', DOPA: 'dopa', TATA: 'tata', CRISPR: 'crisper', SERCA: 'serca', REM: 'rem', VSEPR: 'vesper', NMDA: 'N M D A', cAMP: 'cyclic A M P', cGMP: 'cyclic G M P', CoA: 'co A', ACh: 'acetylcholine', NaOH: 'sodium hydroxide', NaCl: 'sodium chloride', kcat: 'K cat', Vmax: 'V max', AIDS: 'aids' }

/** Three-letter amino acid codes. "His" and "Met" are left out: they are also ordinary words. */
const AMINO: Record<string, string> = { Lys: 'lysine', Arg: 'arginine', Asp: 'aspartate', Glu: 'glutamate', Asn: 'asparagine', Gln: 'glutamine', Cys: 'cysteine', Tyr: 'tyrosine', Trp: 'tryptophan', Phe: 'phenylalanine', Ser: 'serine', Thr: 'threonine', Gly: 'glycine', Ala: 'alanine', Val: 'valine', Leu: 'leucine', Ile: 'isoleucine' }

function capitals(s: string): string {
  return s
    .replace(/(?<!\w)(Lys|Arg|Asp|Glu|Asn|Gln|Cys|Tyr|Trp|Phe|Ser|Thr|Gly|Ala|Val|Leu|Ile)(?![A-Za-z])/g, (a) => AMINO[a])
    .replace(/(?<![\w₀-₉])(CoA|cAMP|cGMP|ACh|NaOH|NaCl|kcat|Vmax)(?!\w)/g, (w) => SAID[w])
    .replace(/(?<![\w])K(m|M|d|a|b|w|f|sp|eq)(?!\w)/g, (_m, x: string) => `K ${letters(x)}`)
    .replace(/(?<!\w)p(H|OH|I|Ka|Kb)(?!\w)/g, (_m, x: string) => `P ${letters(x)}`)
    .replace(/(?<!\w)Ea(?!\w)/g, 'E A')
    // Genotypes: "Aa" and "AA" sound the same unless the case is said.
    .replace(/(?<![\w-])(?:AA|Aa|aa|BB|Bb|bb|TT|Tt|tt|RR|Rr|rr|SS|Ss|DD|Dd|dd|EE|Ee|ee)+(?![\w-])/g, (g) => [...g].map((c) => `${/[A-Z]/.test(c) ? 'big' : 'little'} ${c.toUpperCase()}`).join(' '))
    .replace(/\b([A-Z])_(?!\w)/g, 'big $1, blank')
    // Roman numerals behind a name: complex IV, angiotensin II.
    .replace(/(?<=[a-z,] )(II|III|IV|VI|VII|VIII|IX|XIV)(?!\w)/g, (r) => String({ II: 2, III: 3, IV: 4, VI: 6, VII: 7, VIII: 8, IX: 9, XIV: 14 }[r]))
    .replace(/\b(complex|meiosis|type|class|polymerase|angiotensin|collagen|factor|topoisomerase) I(?!\w)/gi, '$1 1')
    .replace(/(?<!\w)(DN|RN|ATP|GTP)ase(s?)(?!\w)/g, (_m, a: string, end: string) => `${letters(a)} ${a.length === 2 ? 'ace' : 'ase'}${end}`)
    .replace(/(?<!\w)Ig([AEGMD])(?!\w)/g, 'I G $1')
    // Capitals inside a word mark a memory hook (PARAmagnetic, alkENe): say the plain word.
    .replace(/(?<![\w])(?=[A-Za-z]*[a-z])(?=[A-Za-z]*[A-Z][A-Za-z]*[A-Z]|[a-z]+[A-Z])[A-Za-z]{3,}(?![\w])/g, (w) => (/^(Mc|Mac)[A-Z]|^[a-z]{1,3}[A-Z]{2,}s?$|^[A-Z]{2,}s$|^(GnRH|HbA|HIn|CpG|TsCl|MsCl)$/.test(w) ? w : w.toLowerCase()))
    .replace(/(?<![A-Za-z])([a-z]{0,2})([A-Z]{2,})(s?)(?![a-z])/g, (m, pre: string, w: string, end: string) => {
      if (!pre && SAID[w]) return SAID[w] + end
      if (!pre && (WORDS.has(w) || (w.length >= 5 && /[AEIOUY]/.test(w) && !SPELLED.has(w) && !/^[ACGTU]+$/.test(w)))) return w.toLowerCase() + end
      if (w === 'US' || w === 'USA') return m
      return `${pre ? `${[...pre].join(' ')} ` : ''}${letters(w)}${end ? 's' : ''}`
    })
}

// ---------- Symbols ----------

const FRACTIONS: Record<string, string> = { '½': 'one half', '¼': 'one quarter', '¾': 'three quarters', '⅓': 'one third', '⅔': 'two thirds', '⅛': 'one eighth' }

function power(sup: string): string {
  const v = sup.replace(/[⁰¹²³⁴⁵⁶⁷⁸⁹]/g, plainDigits).replace('⁻', 'minus ').replace('ⁿ', 'n').replace('ᵃ', 'a').replace('ᵇ', 'b').replace('ᶜ', 'c').replace('ᵈ', 'd').replace('ᵐ', 'm')
  return v === '2' ? ' squared' : v === '3' ? ' cubed' : ` to the ${v}`
}

/** "→" is "to" between short codes, "gives" in a reaction and "leads to" in a chain of events. */
function arrows(s: string, reaction: boolean): string {
  return s.replace(/\s*→\s*/g, (_m, at: number) => {
    const before = s.slice(0, at)
    const after = s.slice(at).replace(/^\s*→\s*/, '')
    if (!before.trim() || !after.trim()) return ' '
    if (/[?:.,]$/.test(before)) return ' '
    if (/(\d|\d prime)$/.test(before) && /^\d/.test(after) && !reaction) return ' to '
    if (/\d prime$/.test(before)) return ' to '
    if (/(^|[(“.,:;→]\s*)(\S{1,2} ){0,3}\S{1,3}$/.test(before) && /^(\S{1,2} ){0,3}\S{1,3}(?=$|[.,;:)”]|\s*→)/.test(after) && !reaction) return ' to '
    if (/[=<>][^.,;]*$/.test(before) && /^[^.,;→]*[=<>]/.test(after)) return ' means '
    return reaction ? ' gives ' : ' leads to '
  })
}

function symbols(s: string, reaction: boolean): string {
  const math = /[=÷√½≈∝<>]| × /.test(s)
  let t = s
    .replace(/\]\[/g, '] × [')
    .replace(/\+\s*…(?=\s+[A-Z])/g, 'and so on.').replace(/\+\s*…/g, 'and so on')
    .replace(/(?<=\bk)\[/g, ' × [')
    // Shell notation: 2p⁴ is "2 p 4", not a power.
    .replace(/(?<![\w.])(\d)([spdf])([⁰¹²³⁴⁵⁶⁷⁸⁹]+)/g, (_m, n: string, o: string, e: string) => `${n} ${o} ${plainDigits(e)}`)
    .replace(/\bsp([²³])/g, (_m, e: string) => `S P ${plainDigits(e)}`)
    .replace(/\bln\b/g, 'natural log of').replace(/\bsin\b/g, 'sine').replace(/\bcos\b/g, 'cosine').replace(/\btan\b/g, 'tangent')
    .replace(/°′/g, ' naught prime')
    .replace(/(\d)\s?°/g, '$1 degrees')
    .replace(/°/g, ' naught ')
    .replace(/′/g, ' prime ')
    .replace(/\|\|/g, ', then ').replace(/^\|\s/, 'One line ').replace(/\s\|\s/g, ', ').replace(/\|([^|]+)\|/g, 'the size of $1')
    .replace(/\^\(?([−-]?[\d.]+)\)?/g, (_m, e: string) => ` to the ${e.replace(/[−-]/, 'minus ')}`).replace(/\^/g, ' to the ').replace(/~/g, ' goes as ').replace(/\[a\](?=\w)/g, ' A ')
    .replace(/(\d)([½¼¾⅓⅔⅛])/g, (_m, n: string, f: string) => `${n} and ${FRACTIONS[f].replace('one half', 'a half').replace('one quarter', 'a quarter')}`)
    .replace(/[½¼¾⅓⅔⅛]/g, (f) => ` ${FRACTIONS[f]} `)
    .replace(/\[([^\][]{1,14})\](?!\w)|(?<=k|k )\[([^\][]+)\]/g, (m, a: string | undefined, b: string | undefined) => (/^\s*(α|alpha|Ar)\s*$/.test(a ?? '') ? ` ${a} ` : ` the concentration of ${a ?? b} `) || m)
  if (math) {
    // One product is "times"; a dot between several equations only separates them.
    if ((s.match(/=/g) ?? []).length < 2) t = t.replace(/\s·\s/g, ' × ')
    t = t
      .replace(/(\d)(?!(?:st|nd|rd|th|s)\b)([a-zα-ωπ])/g, '$1 $2')
      .replace(/(?<![A-Za-z])(mgh|gh|mg|mv|hf|hc|qvB|qv|qV|kx|gt|pq|nRT|NkT|kT|RT|qB|mx|ma|PV|nFE|vt|ad|at(?=[²)]))(?![A-Za-z])/g, (w) => [...w].join(' '))
  }
  t = arrows(t, reaction)
    .replace(/[₀](?!\w)/g, ' naught')
    .replace(/[₀-₉]+/g, (d) => ` ${plainDigits(d)} `)
    .replace(/[ᵢₛₗₓₖₐₙ]/g, (c) => ` ${'islxkan'['ᵢₛₗₓₖₐₙ'.indexOf(c)]} `)
    .replace(/[⁻⁰¹²³⁴⁵⁶⁷⁸⁹ⁿᵃᵇᶜᵈᵐ]+/g, (p) => `${power(p)} `)
    .replace(/\s*⇌\s*/g, ' in balance with ')
    // C=O is a double bond, C≡C a triple one; C–H is just "C H".
    .replace(/(?<=[A-Z\d]\s?)=(?=[A-Z])/g, ' double bond ')
    .replace(/(?<=\w\s?)≡(?=\s?\w)/g, ' triple bond ')
    .replace(/(\d)\s?–\s?(\d)/g, '$1 to $2')
    .replace(/(?<=\w)–(?=\w)/g, ' ')
    .replace(/\s–\s|–/g, ', ')
    .replace(/\(\+\)/g, 'positive').replace(/\(−\)/g, 'negative').replace(/\+\/−/g, 'plus and minus')
    .replace(/×/g, ' times ').replace(/÷/g, ' divided by ').replace(/≈/g, ' is about ')
    .replace(/≠/g, ' is not ').replace(/≤/g, ' is at most ').replace(/≥/g, ' is at least ').replace(/≪/g, ' is much less than ').replace(/≫/g, ' is much greater than ')
    .replace(/</g, ' is less than ').replace(/>/g, ' is greater than ')
    .replace(/=/g, ' equals ').replace(/∝/g, ' is proportional to ').replace(/±|∓/g, ' plus or minus ')
    .replace(/√/g, ' the square root of ').replace(/↔/g, ' or ').replace(/⊙|⊗|⊣/g, ' ')
    .replace(/\+/g, ' plus ').replace(/−/g, ' minus ')
    .replace(/(\d)\s·\s|\s·\s(?=\d)(?!\d[a-z]* equals)/g, '$1 times ').replace(/(?<=\S)\s?·\s?/g, ', ')
    .replace(/(\d)[/⁄](\d)/g, '$1 over $2')
    .replace(/(?<![A-Za-z])([a-zA-Z\d]|[a-z]+|\))\s?\/\s?(?=[a-z\d(]{1,2}(?![a-z]))/g, '$1 over ')
    .replace(/(\d)\s?\/\s?(?=[A-Za-zα-ωΑ-Ω√([])/g, '$1 over ')
    .replace(/([α-ωΑ-Ω]|squared|cubed)\s?\/\s?/g, '$1 over ')
    .replace(/\s\/\s/g, ' over ').replace(/\//g, ', ')
    .replace(/\*+/g, ' star ')
  for (const [g, w] of Object.entries(GREEK)) t = t.replaceAll(g, ` ${w} `)
  return t
}

const EMOJI = /[\p{Extended_Pictographic}\u{FE0F}\u{200D}]/gu

/** One piece of lesson text as words to say. */
export function speakable(text: string): string {
  let s = splitMath(text).map((p) => (p.kind === 'math' ? ` ${texToLine(p.tex)} ` : p.text)).join('')
  s = s
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/\*([^*\s](?:[^*]*[^*\s])?)\*/g, '$1')
    .replace(EMOJI, '')
    .replace(/^\s*•\s*/, '')
    .replace(/\b(N|K|k|v)_([A-Za-z]+)/g, (_m, a: string, b: string) => `${a.toUpperCase()} ${b.length < 2 ? b.toUpperCase() : b}`)
    .replace(/μ(?=(?:[mgsMCF]|mol)\b)/g, 'µ')
  s = symbols(capitals(chemistry(units(s))), / \+ /.test(s) && /[₀-₉⁺⁻]|\b[A-Z]{2,}|\b[A-Z]\b/.test(s))
  s = s
    // Short names with a number: "C1", "S N2".
    .replace(/(?<![A-Za-z\d])([A-Z]|glut|rem|cox)(\d)/g, '$1 $2')
    .replace(/[“”"]/g, '').replace(/’/g, "'").replace(/…/g, ', ')
    .replace(/moles electrons?/g, 'moles of electrons')
    .replace(/\s+/g, ' ').replace(/\s+([.,;:?!)])/g, '$1').replace(/\(\s+/g, '(').replace(/,(\s*,)+/g, ',').replace(/([.:?!]),/g, '$1')
    .trim()
    .replace(/^[,;:]\s*/, '')
    .replace(/[,;:]$/, '.')
  return s && !/[.?!)]$/.test(s) ? `${s}.` : s
}

/** Voices cut long passages off (Chrome after about 15 seconds), so they get a few sentences at a time. */
export function pieces(text: string, max = 180): string[] {
  const out: string[] = []
  for (const part of text.match(/[^.?!]+(?:[.?!]+(?=\s|$)|[.?!](?=\S)[^.?!\s]*)*\s*|[.?!]+/g) ?? []) {
    let rest = part.trim()
    while (rest.length > max) {
      const cut = Math.max(rest.lastIndexOf(', ', max), rest.lastIndexOf('; ', max), rest.lastIndexOf(': ', max))
      const at = cut > 40 ? cut + 1 : rest.lastIndexOf(' ', max) > 0 ? rest.lastIndexOf(' ', max) : max
      out.push(rest.slice(0, at).trim())
      rest = rest.slice(at).trim()
    }
    if (!rest) continue
    if (out.length && out[out.length - 1].length + rest.length < max) out[out.length - 1] += ` ${rest}`
    else out.push(rest)
  }
  return out
}
