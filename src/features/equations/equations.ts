/**
 * Equations to know cold for the MCAT, by section, with what each symbol
 * means and its SI units. General physics/chemistry knowledge, written for
 * MCAT OS. Drills are built from this list (no AI).
 */
export type EqSection = 'phys' | 'chem' | 'bio' | 'psych'

export interface Equation {
  id: string
  section: EqSection
  topic: string
  name: string
  /** LaTeX, typeset with KaTeX. */
  tex: string
  vars: string
  /** One-line tip for remembering or using it. */
  tip?: string
  /** Yours: uploaded from a file (its name), not part of the built-in sheet. */
  from?: string
}

export const SECTION_LABEL: Record<EqSection, { label: string; emoji: string; tint: string }> = {
  phys: { label: 'Physics', emoji: '⚛️', tint: 'bg-tint-1-soft text-tint-1' },
  chem: { label: 'Chemistry', emoji: '⚗️', tint: 'bg-tint-2-soft text-tint-2' },
  bio: { label: 'Bio/Biochem', emoji: '🧬', tint: 'bg-tint-5-soft text-tint-5' },
  psych: { label: 'Stats & research', emoji: '📊', tint: 'bg-tint-4-soft text-tint-4' },
}

type Row = [id: string, section: EqSection, topic: string, name: string, tex: string, vars: string, tip?: string]

const ROWS: Row[] = [
  // Kinematics & forces
  ['kin-v', 'phys', 'Kinematics', 'Velocity with constant acceleration', 'v = v_0 + at', 'v, v₀ in m/s; a in m/s²; t in s'],
  ['kin-x', 'phys', 'Kinematics', 'Displacement with constant acceleration', '\\Delta x = v_0 t + \\tfrac{1}{2}at^2', 'Δx in m'],
  ['kin-v2', 'phys', 'Kinematics', 'Velocity without time', 'v^2 = v_0^2 + 2a\\Delta x', 'Use when time is not given'],
  ['newton2', 'phys', 'Forces', "Newton's second law", 'F_{net} = ma', 'F in N (kg·m/s²)'],
  ['weight', 'phys', 'Forces', 'Weight', 'W = mg', 'g ≈ 9.8 m/s² (use 10 on the MCAT)'],
  ['friction', 'phys', 'Forces', 'Friction', 'f = \\mu N', 'μ unitless; static μₛ ≥ kinetic μₖ'],
  ['incline', 'phys', 'Forces', 'Force down an incline', 'F_{\\parallel} = mg\\sin\\theta', 'Normal force on the incline is mg cos θ'],
  ['centripetal', 'phys', 'Forces', 'Centripetal acceleration', 'a_c = \\frac{v^2}{r}', 'Points toward the center'],
  ['gravity', 'phys', 'Forces', "Newton's law of gravitation", 'F = \\frac{Gm_1m_2}{r^2}', 'Inverse square: double r, quarter F'],
  ['torque', 'phys', 'Forces', 'Torque', '\\tau = rF\\sin\\theta', 'τ in N·m'],
  // Work & energy
  ['work', 'phys', 'Energy', 'Work', 'W = Fd\\cos\\theta', 'W in J'],
  ['ke', 'phys', 'Energy', 'Kinetic energy', 'KE = \\tfrac{1}{2}mv^2', 'Double v, four times KE'],
  ['pe', 'phys', 'Energy', 'Gravitational potential energy', 'PE = mgh', 'h above a reference level'],
  ['spring', 'phys', 'Energy', "Hooke's law / spring energy", 'F = -kx,\\ \\ PE = \\tfrac{1}{2}kx^2', 'k in N/m'],
  ['power', 'phys', 'Energy', 'Power', 'P = \\frac{W}{t} = Fv', 'P in W (J/s)'],
  ['momentum', 'phys', 'Energy', 'Momentum and impulse', 'p = mv,\\ \\ J = F\\Delta t = \\Delta p', 'Conserved in all collisions'],
  // Fluids
  ['density', 'phys', 'Fluids', 'Density and specific gravity', '\\rho = \\frac{m}{V},\\ \\ SG = \\frac{\\rho}{\\rho_{water}}', 'ρ water = 1000 kg/m³ = 1 g/cm³'],
  ['pressure', 'phys', 'Fluids', 'Pressure', 'P = \\frac{F}{A}', 'P in Pa (N/m²); 1 atm ≈ 101 kPa'],
  ['hydrostatic', 'phys', 'Fluids', 'Hydrostatic (gauge) pressure', 'P = P_0 + \\rho g h', 'Depends on depth, not container shape'],
  ['buoyancy', 'phys', 'Fluids', "Buoyant force (Archimedes)", 'F_B = \\rho_{fluid} V_{sub} g', 'Equals the weight of fluid displaced'],
  ['continuity', 'phys', 'Fluids', 'Continuity equation', 'A_1v_1 = A_2v_2', 'Narrower tube, faster flow'],
  ['bernoulli', 'phys', 'Fluids', "Bernoulli's equation", 'P + \\tfrac{1}{2}\\rho v^2 + \\rho g h = \\text{const}', 'Faster flow, lower pressure'],
  ['poiseuille', 'phys', 'Fluids', "Poiseuille's law", 'Q = \\frac{\\pi r^4 \\Delta P}{8\\eta L}', 'Flow scales with r⁴: halve r, 1/16 flow'],
  // Electricity & magnetism
  ['coulomb', 'phys', 'Electricity', "Coulomb's law", 'F = \\frac{kq_1q_2}{r^2}', 'k = 9×10⁹ N·m²/C²'],
  ['efield', 'phys', 'Electricity', 'Electric field', 'E = \\frac{F}{q} = \\frac{kQ}{r^2}', 'E in N/C or V/m'],
  ['voltage', 'phys', 'Electricity', 'Potential and work', 'V = \\frac{kQ}{r},\\ \\ W = q\\Delta V', 'V in volts (J/C)'],
  ['ohm', 'phys', 'Circuits', "Ohm's law", 'V = IR', 'I in A, R in Ω'],
  ['epower', 'phys', 'Circuits', 'Electric power', 'P = IV = I^2R = \\frac{V^2}{R}', 'P in W'],
  ['resist', 'phys', 'Circuits', 'Resistance of a wire', 'R = \\frac{\\rho L}{A}', 'Longer wire, more R; thicker wire, less R'],
  ['series', 'phys', 'Circuits', 'Resistors in series and parallel', 'R_s = R_1 + R_2,\\ \\ \\frac{1}{R_p} = \\frac{1}{R_1} + \\frac{1}{R_2}', 'Capacitors are the opposite'],
  ['capacitor', 'phys', 'Circuits', 'Capacitance and stored energy', 'C = \\frac{Q}{V},\\ \\ U = \\tfrac{1}{2}CV^2', 'C in F; C = ε₀A/d for plates'],
  ['magforce', 'phys', 'Magnetism', 'Magnetic force on a charge', 'F = qvB\\sin\\theta', 'Right-hand rule for direction; B in T'],
  // Waves, sound, light
  ['wave', 'phys', 'Waves', 'Wave speed', 'v = f\\lambda', 'f in Hz; λ in m'],
  ['period', 'phys', 'Waves', 'Period and frequency', 'T = \\frac{1}{f}', 'T in s'],
  ['decibel', 'phys', 'Sound', 'Sound level', '\\beta = 10\\log\\frac{I}{I_0}', '+10 dB = 10× intensity'],
  ['doppler', 'phys', 'Sound', 'Doppler effect', "f' = f\\,\\frac{v \\pm v_{d}}{v \\mp v_{s}}", 'Moving closer: higher f (top sign)'],
  ['photon', 'phys', 'Light', 'Photon energy', 'E = hf = \\frac{hc}{\\lambda}', 'h = 6.6×10⁻³⁴ J·s'],
  ['snell', 'phys', 'Light', "Snell's law and index of refraction", 'n = \\frac{c}{v},\\ \\ n_1\\sin\\theta_1 = n_2\\sin\\theta_2', 'Into higher n, bends toward the normal'],
  ['lens', 'phys', 'Optics', 'Thin lens / mirror equation', '\\frac{1}{f} = \\frac{1}{o} + \\frac{1}{i}', 'Real images: i positive'],
  ['magnif', 'phys', 'Optics', 'Magnification and power', 'm = -\\frac{i}{o},\\ \\ P = \\frac{1}{f}', 'P in diopters with f in m'],
  ['mirror', 'phys', 'Optics', 'Focal length of a mirror', 'f = \\frac{r}{2}', 'r = radius of curvature'],
  // Thermo & nuclear
  ['heat', 'phys', 'Thermodynamics', 'Heat with temperature change', 'q = mc\\Delta T', 'No ΔT during a phase change'],
  ['latent', 'phys', 'Thermodynamics', 'Heat of a phase change', 'q = mL', 'L = latent heat'],
  ['firstlaw', 'phys', 'Thermodynamics', 'First law of thermodynamics', '\\Delta U = Q - W', 'W = work done BY the system'],
  ['pvwork', 'phys', 'Thermodynamics', 'Work by a gas', 'W = P\\Delta V', 'Area under a P–V curve'],
  ['halflife', 'phys', 'Nuclear', 'Radioactive decay', 'N = N_0\\left(\\tfrac{1}{2}\\right)^{t/t_{1/2}}', 'After 3 half-lives, 1/8 is left'],
  ['massenergy', 'phys', 'Nuclear', 'Mass–energy equivalence', 'E = mc^2', 'c = 3×10⁸ m/s'],
  // Chemistry
  ['idealgas', 'chem', 'Gases', 'Ideal gas law', 'PV = nRT', 'R = 0.0821 L·atm/(mol·K) = 8.314 J/(mol·K); T in K'],
  ['combinedgas', 'chem', 'Gases', 'Combined gas law', '\\frac{P_1V_1}{T_1} = \\frac{P_2V_2}{T_2}', 'Boyle, Charles and Gay-Lussac in one'],
  ['dalton', 'chem', 'Gases', "Dalton's law of partial pressures", 'P_A = X_A P_{total}', 'X = mole fraction'],
  ['graham', 'chem', 'Gases', "Graham's law of effusion", '\\frac{r_1}{r_2} = \\sqrt{\\frac{M_2}{M_1}}', 'Lighter gas effuses faster'],
  ['ph', 'chem', 'Acids & bases', 'pH and pOH', 'pH = -\\log[H^+],\\ \\ pH + pOH = 14', 'At 25 °C'],
  ['kw', 'chem', 'Acids & bases', 'Water autoionization', 'K_w = [H^+][OH^-] = 10^{-14}', 'At 25 °C'],
  ['hh', 'chem', 'Acids & bases', 'Henderson–Hasselbalch', 'pH = pK_a + \\log\\frac{[A^-]}{[HA]}', 'pH = pKa at half-equivalence'],
  ['kaKb', 'chem', 'Acids & bases', 'Ka and Kb of a conjugate pair', 'K_aK_b = K_w,\\ \\ pK_a + pK_b = 14', 'Stronger acid, weaker conjugate base'],
  ['gibbs', 'chem', 'Thermochemistry', 'Gibbs free energy', '\\Delta G = \\Delta H - T\\Delta S', 'ΔG < 0: spontaneous'],
  ['gibbsK', 'chem', 'Thermochemistry', 'Free energy and equilibrium', '\\Delta G^\\circ = -RT\\ln K', 'K > 1 means ΔG° < 0'],
  ['gibbsQ', 'chem', 'Thermochemistry', 'Free energy away from equilibrium', '\\Delta G = \\Delta G^\\circ + RT\\ln Q', 'Q < K: reaction runs forward'],
  ['hess', 'chem', 'Thermochemistry', 'Enthalpy from bond energies', '\\Delta H = \\sum\\text{bonds broken} - \\sum\\text{bonds formed}', 'Breaking bonds costs energy'],
  ['nernst', 'chem', 'Electrochemistry', 'Nernst equation', 'E = E^\\circ - \\frac{0.0592}{n}\\log Q', 'At 25 °C'],
  ['gibbsE', 'chem', 'Electrochemistry', 'Free energy and cell potential', '\\Delta G^\\circ = -nFE^\\circ', 'F = 96,485 C/mol; E° > 0: galvanic'],
  ['ecell', 'chem', 'Electrochemistry', 'Standard cell potential', 'E^\\circ_{cell} = E^\\circ_{cathode} - E^\\circ_{anode}', 'Both as reduction potentials'],
  ['molarity', 'chem', 'Solutions', 'Molarity and dilution', 'M = \\frac{mol}{L},\\ \\ M_1V_1 = M_2V_2', ''],
  ['bpe', 'chem', 'Solutions', 'Boiling point elevation / freezing point depression', '\\Delta T = iK m', 'i = van ’t Hoff factor; m = molality'],
  ['osmotic', 'chem', 'Solutions', 'Osmotic pressure', '\\Pi = iMRT', 'Drives water toward higher solute'],
  ['raoult', 'chem', 'Solutions', "Raoult's law", 'P_A = X_A P^\\circ_A', 'Solute lowers vapor pressure'],
  ['beer', 'chem', 'Spectroscopy', 'Beer–Lambert law', 'A = \\varepsilon b c', 'Absorbance rises linearly with concentration'],
  ['rate', 'chem', 'Kinetics', 'Rate law', 'rate = k[A]^x[B]^y', 'Orders come from experiments, not coefficients'],
  ['arrhenius', 'chem', 'Kinetics', 'Arrhenius equation', 'k = Ae^{-E_a/RT}', 'Higher T or lower Ea, faster'],
  // Bio/biochem
  ['mm', 'bio', 'Enzymes', 'Michaelis–Menten', 'v = \\frac{V_{max}[S]}{K_m + [S]}', 'At [S] = Km, v = Vmax/2'],
  ['lb', 'bio', 'Enzymes', 'Lineweaver–Burk', '\\frac{1}{v} = \\frac{K_m}{V_{max}}\\frac{1}{[S]} + \\frac{1}{V_{max}}', 'y-intercept 1/Vmax; x-intercept −1/Km'],
  ['kcat', 'bio', 'Enzymes', 'Turnover and efficiency', 'V_{max} = k_{cat}[E]_T,\\ \\ \\text{efficiency} = \\frac{k_{cat}}{K_m}', ''],
  ['nernstmem', 'bio', 'Neurons', 'Nernst potential for one ion', 'E = \\frac{61.5}{z}\\log\\frac{[ion]_{out}}{[ion]_{in}}\\ \\text{mV}', 'At body temperature'],
  ['co', 'bio', 'Physiology', 'Cardiac output', 'CO = HR \\times SV', 'About 5 L/min at rest'],
  ['map', 'bio', 'Physiology', 'Mean arterial pressure', 'MAP = CO \\times TPR', 'TPR = total peripheral resistance'],
  ['gfr', 'bio', 'Physiology', 'Filtration and clearance', 'C = \\frac{U \\times V}{P}', 'Inulin clearance ≈ GFR'],
  ['hardy', 'bio', 'Genetics', 'Hardy–Weinberg', 'p + q = 1,\\ \\ p^2 + 2pq + q^2 = 1', '2pq = carriers'],
  ['recomb', 'bio', 'Genetics', 'Recombination frequency', '\\text{map units} = \\%\\ \\text{recombinant offspring}', '1% = 1 centimorgan'],
  ['popgrowth', 'bio', 'Populations', 'Exponential growth', 'N = N_0 e^{rt}', ''],
  // Research & statistics
  ['mean', 'psych', 'Statistics', 'Mean', '\\bar{x} = \\frac{\\sum x}{n}', 'Pulled toward the tail by outliers'],
  ['sd', 'psych', 'Statistics', 'Standard deviation', 's = \\sqrt{\\frac{\\sum (x - \\bar{x})^2}{n - 1}}', 'Normal curve: 68–95–99.7 within 1–2–3 SD'],
  ['z', 'psych', 'Statistics', 'z-score', 'z = \\frac{x - \\mu}{\\sigma}', 'How many SDs from the mean'],
  ['sens', 'psych', 'Research', 'Sensitivity and specificity', '\\text{Sens} = \\frac{TP}{TP + FN},\\ \\ \\text{Spec} = \\frac{TN}{TN + FP}', 'SnNout, SpPin'],
  ['ppv', 'psych', 'Research', 'Predictive values', 'PPV = \\frac{TP}{TP + FP},\\ \\ NPV = \\frac{TN}{TN + FN}', 'Depend on prevalence'],
  ['rr', 'psych', 'Research', 'Relative risk', 'RR = \\frac{\\text{risk if exposed}}{\\text{risk if unexposed}}', 'RR > 1: exposure raises risk'],
]

export const EQUATIONS: Equation[] = ROWS.map(([id, section, topic, name, tex, vars, tip]) => ({ id, section, topic, name, tex, vars, tip: tip || undefined }))

export interface EqStat { right: number; seen: number; last: string }
export type EqHistory = Record<string, EqStat>

export function cleanEqHistory(x: unknown, all: Equation[] = EQUATIONS): EqHistory {
  if (!x || typeof x !== 'object') return {}
  const out: EqHistory = {}
  for (const [k, v] of Object.entries(x as Record<string, unknown>)) {
    const s = v as EqStat
    if (all.some((e) => e.id === k) && typeof s?.right === 'number' && typeof s?.seen === 'number' && typeof s?.last === 'string') out[k] = s
  }
  return out
}

/** Known: seen at least twice and 80%+ right. */
export function isKnown(s: EqStat | undefined): boolean {
  return !!s && s.seen >= 2 && s.right / s.seen >= 0.8
}

function rng(seed: number) {
  let t = seed >>> 0
  return () => {
    t = (t + 0x6d2b79f5) >>> 0
    let r = Math.imul(t ^ (t >>> 15), 1 | t)
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296
  }
}

export interface EqItem {
  eq: Equation
  /** Show the name, pick the formula. */
  choices: Equation[]
  answer: number
}

/**
 * A round of `count` items from the chosen sections: least-known equations
 * first, then shuffled. Each has 4 formula choices from the same section.
 */
export function buildRound(sections: EqSection[], history: EqHistory, count: number, seed = Date.now(), all: Equation[] = EQUATIONS): EqItem[] {
  const rand = rng(seed)
  const pool = all.filter((e) => sections.includes(e.section))
  const score = (e: Equation) => {
    const s = history[e.id]
    return (s ? s.right / Math.max(1, s.seen) + Math.min(s.seen, 5) * 0.05 : -1) + rand() * 0.3
  }
  const picked = [...pool].sort((a, b) => score(a) - score(b)).slice(0, count)
  return picked.map((eq) => {
    const same = all.filter((e) => e.id !== eq.id && e.section === eq.section && e.tex !== eq.tex)
    const others = [...same].sort(() => rand() - 0.5).slice(0, 3)
    const choices = [...others, eq].sort(() => rand() - 0.5)
    return { eq, choices, answer: choices.indexOf(eq) }
  })
}

export function recordAnswer(history: EqHistory, id: string, right: boolean, day: string): EqHistory {
  const s = history[id] ?? { right: 0, seen: 0, last: day }
  return { ...history, [id]: { right: s.right + (right ? 1 : 0), seen: s.seen + 1, last: day } }
}

// ---------- Your own equations (uploaded), kept in profiles.preferences.myEquations ----------

export const MY_EQ_MAX = 150
/** Keeps the saved list well inside the 60 kB preferences limit. */
export const MY_EQ_MAX_CHARS = 40000
const SECTIONS_ALL: EqSection[] = ['phys', 'chem', 'bio', 'psych']

/** Your saved equations, with anything malformed dropped. */
export function cleanMyEquations(x: unknown): Equation[] {
  if (!Array.isArray(x)) return []
  const text = (v: unknown, max: number) => (typeof v === 'string' ? v.trim().slice(0, max) : '')
  return x
    .map((e: Record<string, unknown>) => ({
      id: text(e?.id, 60),
      section: (SECTIONS_ALL.includes(e?.section as EqSection) ? e.section : 'phys') as EqSection,
      topic: text(e?.topic, 60) || 'Yours',
      name: text(e?.name, 120),
      tex: text(e?.tex, 300),
      vars: text(e?.vars, 200),
      tip: text(e?.tip, 200) || undefined,
      from: text(e?.from, 200) || 'your file',
    }))
    .filter((e) => e.id.startsWith('my-') && e.name && e.tex)
    .slice(0, MY_EQ_MAX)
}

/** The list to save after adding `added`; throws a plain-language error when it would be too big. */
export function withAdded(mine: Equation[], added: Equation[]): Equation[] {
  const have = new Set(mine.map((e) => texKey(e.tex)))
  const next = [...mine, ...added.filter((e) => !have.has(texKey(e.tex)))]
  if (next.length > MY_EQ_MAX) throw new Error(`You can keep up to ${MY_EQ_MAX} of your own equations. Untick some, or delete ones you no longer need.`)
  if (JSON.stringify(next).length > MY_EQ_MAX_CHARS) throw new Error('These equations are too long to save all at once. Untick some and try again.')
  return next
}

/** Same formula, ignoring spaces and case. */
export function texKey(tex: string): string {
  return tex.replace(/\s+/g, '').toLowerCase()
}

/** A guess at the section from the formula's words and symbols (you can change it before saving). */
export function guessSection(name: string, tex: string): EqSection {
  const t = `${name} ${tex}`
  if (/\b(mean|median|standard deviation|variance|z ?score|correlation|probability|p-value|chi)\b/i.test(t)) return 'psych'
  if (/\b(pH|pKa|pOH|K_?a|K_?b|K_?sp|K_?eq|molarity|mol|Gibbs|enthalpy|entropy|Nernst|Henderson|Michaelis|V_?max|K_?m|Arrhenius|rate law|Beer)\b|ΔG|ΔH|ΔS|\\Delta [GHS]/i.test(t)) return 'chem'
  if (/\b(Hardy|Weinberg|allele|cardiac output|GFR|filtration|Fick)\b/i.test(t)) return 'bio'
  return 'phys'
}

/** An uploaded equation as saved in your list. */
export function toMyEquation(e: { name: string; tex: string; vars: string; tip: string; section: EqSection; topic: string }, fileName: string, id: string): Equation {
  return { id: `my-${id}`, section: e.section, topic: e.topic.trim() || 'Yours', name: e.name.trim(), tex: e.tex.trim(), vars: e.vars.trim(), tip: e.tip.trim() || undefined, from: fileName.slice(0, 200) }
}

/**
 * A no-AI scan for equation sheets laid out as "Name: formula",
 * "Name – formula", or a name on one line and the formula under it.
 * Formulas keep the file's own text; the AI turns them into proper LaTeX.
 */
export function equationQuickScan(text: string): { name: string; tex: string; vars: string; tip: string; section: EqSection; topic: string }[] {
  const lines = text.split(/\n/).map((l) => l.trim()).filter(Boolean)
  const out: { name: string; tex: string; vars: string; tip: string; section: EqSection; topic: string }[] = []
  const seen = new Set<string>()
  const add = (name: string, tex: string) => {
    name = name.replace(/^[•·*\-–\d.)\s]+/, '').replace(/[:\-–—\s]+$/, '').trim().slice(0, 120)
    tex = tex.replace(/^\$+|\$+$/g, '').trim().slice(0, 300)
    if (!name || !tex || !tex.includes('=') || seen.has(texKey(tex))) return
    seen.add(texKey(tex))
    out.push({ name, tex, vars: '', tip: '', section: guessSection(name, tex), topic: 'Yours' })
  }
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]
    const eq = line.indexOf('=')
    if (eq < 0) continue
    const head = line.slice(0, eq)
    const m = /^(.{3,80}?)(?::\s+|\s[-–—]\s)(.+)$/.exec(line)
    if (m && !m[1].includes('=') && /[a-z]{3}/i.test(m[1]) && m[2].includes('=')) add(m[1], m[2])
    else if (!/[a-z]{4}\s+[a-z]{4}/i.test(head) && i > 0 && !lines[i - 1].includes('=') && lines[i - 1].length <= 80 && /[a-z]{3}/i.test(lines[i - 1])) add(lines[i - 1], line)
  }
  return out
}
