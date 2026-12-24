import { n3, sci } from '../format'
import type { Problem, Skill, Step } from '../types'
import { ask, first, nice, paren } from './build'

/** 5A and 5E: acids, solubility, titration, heat, rates and equilibrium. Original problems with friendly numbers. */

const one = (v: number) => Number(v.toFixed(2))
/** Logs the way you do them in your head. */
const LOGS = 'log 2 ≈ 0.3, log 5 ≈ 0.7.'

function strong(p: { name: string; M: number; per?: number; base?: boolean; hint?: boolean }): Problem {
  const per = p.per ?? 1
  const c = p.M * per
  const minus = one(-Math.log10(c))
  const pH = p.base ? one(14 - minus) : minus
  const ion = p.base ? 'OH⁻' : 'H⁺'
  const P = p.base ? 'pOH' : 'pH'
  const steps: Step[] = [
    { title: `Find [${ion}]`, op: per > 1 ? `× ${per}` : 'splits fully', gives: `${sci(c, 1)} M ${ion}`, work: `${p.name} splits completely${per > 1 ? ` and gives ${per} ${ion} each` : ''}, so [${ion}] = **${sci(c, 1)} M**`, why: `Strong means every single one splits. ${per > 1 ? 'Read the formula: how many come out of one?' : 'So the ion is as concentrated as the label says.'}`, ask: ask(`What is [${ion}], in M?`, c, 'M', [{ value: p.M, say: `Each ${p.name} gives ${per} ${ion}.` }]) },
    { title: `Take −log`, op: '−log', gives: `${P} = ${n3(minus)}`, work: `${P} = −log(${sci(c, 1)}) = **${n3(minus)}**`, why: 'The exponent gives the whole number. A front number above 1 pulls the result down a little.', ask: p.base ? ask('What is the pOH?', minus, '', [], { tol: 0.02 }) : undefined },
  ]
  if (p.base) steps.push({ title: 'From pOH to pH', op: '14 −', gives: `pH = ${n3(pH)}`, work: `14 − ${n3(minus)} = **${n3(pH)}**`, why: 'In water at 25 °C, pH and pOH always add up to 14.' })
  return {
    text: `What is the pH of ${n3(p.M)} M ${p.name}, a strong ${p.base ? 'base' : 'acid'}?${p.hint ? ` (${LOGS})` : ''}`,
    have: `${n3(p.M)} M ${p.name}`,
    steps,
    answer: ask('What is the pH?', pH, '', [...(p.base ? [{ value: minus, say: 'That is the pOH. The pH is 14 minus that.' }] : [{ value: 14 - minus, say: 'That is the pOH. An acid has a pH below 7.' }]), ...(per > 1 ? [{ value: one(14 + Math.log10(p.M)), say: `Each ${p.name} gives ${per} OH⁻. Count them first.` }] : []), { value: Math.ceil(minus), say: 'You used only the exponent. The front number counts too.' }], { tol: 0.01 }),
    sense: p.base ? 'A base must come out above 7.' : 'An acid must come out below 7.',
  }
}

function weak(p: { text: string; Ka: number; C: number; hint?: boolean }): Problem {
  const x2 = p.Ka * p.C
  const x = Math.sqrt(x2)
  const pH = one(-Math.log10(x))
  return {
    text: `${p.text} What is the pH? (Kₐ = ${sci(p.Ka, 1)}.${p.hint ? ` ${LOGS}` : ''})`,
    have: `${n3(p.C)} M, Kₐ = ${sci(p.Ka, 1)}`,
    steps: [
      { title: 'Set up Kₐ', op: 'x splits', gives: 'x² = Kₐ × C', work: `$$K_a = \\frac{[H^+][A^-]}{[HA]} \\approx \\frac{x^2}{${n3(p.C)}}$$`, why: 'Each molecule that splits gives one H⁺ and one A⁻, so both are x. So few split that the acid stays about as it was.', ask: { kind: 'pick', q: 'Which equation do you get?', options: ['x² ÷ C = Kₐ', 'x ÷ C = Kₐ', 'x = C'], why: ['H⁺ and A⁻ are both x, so x is squared.', 'There are two products, H⁺ and A⁻. Both are x.', 'That is for a strong acid. A weak one splits only a little.'] } },
      { title: 'Multiply', op: 'Kₐ × C', gives: `x² = ${sci(x2, 1)}`, work: `x² = ${sci(p.Ka, 1)} × ${n3(p.C)} = **${sci(x2, 1)}**`, why: 'Solve for x².', ask: ask('What is x²?', x2) },
      { title: 'Take the root', op: '√', gives: `[H⁺] = ${sci(x, 1)} M`, work: `x = √(${sci(x2, 1)}) = **${sci(x, 1)} M**`, why: 'Halve the exponent and take the root of the front number.', ask: ask('What is [H⁺], in M?', x, 'M', [{ value: x2, say: 'That is x². Take the root.' }]) },
      { title: 'Take −log', op: '−log', gives: `pH = ${n3(pH)}`, work: `−log(${sci(x, 1)}) = **${n3(pH)}**`, why: 'The last step is the same as for every acid.' },
    ],
    answer: ask('What is the pH?', pH, '', [{ value: -Math.log10(p.C), say: 'That is for a strong acid. A weak one splits only a little, so use Kₐ.' }, { value: -Math.log10(x2), say: 'You forgot the root: x² = Kₐ × C.' }, { value: -Math.log10(p.Ka), say: 'That is the pKₐ. The concentration matters too.' }], { tol: 0.012 }),
    sense: `It must be higher than for a strong acid of the same concentration (pH ${n3(-Math.log10(p.C))}), and below 7.`,
  }
}

function buffer(p: { text: string; pKa: number; A: number; HA: number; base: string; acid: string; unit: string; log: number; hint?: string }): Problem {
  const ratio = p.A / p.HA
  const pH = one(p.pKa + p.log)
  return {
    text: `${p.text} What is the pH? (pKₐ = ${p.pKa}.${p.hint ? ` ${p.hint}` : ''})`,
    have: `${n3(p.A)} ${p.unit} ${p.base}, ${n3(p.HA)} ${p.unit} ${p.acid}`,
    steps: [
      { title: 'Base over acid', op: 'base ÷ acid', gives: `ratio ${n3(ratio)}`, work: `[${p.base}] ÷ [${p.acid}] = ${n3(p.A)} ÷ ${n3(p.HA)} = **${n3(ratio)}**`, why: 'The base is the one that is missing an H⁺. It goes on top.', ask: ask('What is base ÷ acid?', ratio, '', [{ value: 1 / ratio, say: 'It is upside down. The base, which is missing an H⁺, goes on top.' }]) },
      { title: 'Take the log', op: 'log', gives: `log = ${n3(p.log)}`, work: `log ${n3(ratio)} = **${n3(p.log)}**`, why: 'More base than acid gives plus. More acid than base gives minus.', ask: ask('What is the log of that?', p.log) },
      { title: 'Shift the pKₐ', op: `${p.pKa} +`, gives: `pH = ${n3(pH)}`, work: `pH = pKₐ + log(base ÷ acid) = ${p.pKa} + ${paren(n3(p.log))} = **${n3(pH)}**`, why: 'Henderson–Hasselbalch: at equal amounts the pH is the pKₐ. Everything else is a small shift from there.' },
    ],
    answer: ask('What is the pH?', pH, '', [{ value: p.pKa - p.log, say: 'It moved the wrong way. The base goes on top.' }, { value: p.pKa, say: 'That is only true with equal amounts of acid and base.' }, { value: p.pKa + ratio, say: 'Add the log of the ratio, not the ratio itself.' }], { tol: 0.01 }),
    sense: p.log > 0 ? 'More base than acid, so the pH must be above the pKₐ.' : 'More acid than base, so the pH must be below the pKₐ.',
  }
}

function titrate(p: { text: string; known: string; M: number; mL: number; unknown: string; at: number; per: number; ion: string }): Problem {
  const mmol = p.M * p.mL
  const got = mmol / p.per
  const c = got / p.at
  return {
    text: p.text,
    have: `${n3(p.mL)} mL of ${p.M} M ${p.known}`,
    steps: [
      { title: 'Count what you added', op: 'M × mL', gives: `${n3(mmol)} mmol ${p.known}`, work: `${p.M} M × ${n3(p.mL)} mL = **${n3(mmol)} mmol**`, why: 'Molarity × milliliters gives millimoles. That saves you the zeros.', ask: ask(`How many millimoles of ${p.known} went in?`, mmol, 'mmol') },
      { title: 'Match it with the other side', op: p.per > 1 ? `÷ ${p.per}` : '1 : 1', gives: `${n3(got)} mmol ${p.unknown}`, work: p.per > 1 ? `Each ${p.unknown} has ${p.per} ${p.ion}, so ${n3(mmol)} ÷ ${p.per} = **${n3(got)} mmol**` : `One to one, so **${n3(got)} mmol** ${p.unknown}`, why: 'At the equivalence point, H⁺ and OH⁻ are equal in number. That is not always the same as acid and base being equal.', ask: ask(`How many millimoles of ${p.unknown} were there?`, got, 'mmol', [{ value: mmol * p.per, say: `Each ${p.unknown} uses up ${p.per}, so you need fewer. Divide.` }, { value: mmol, say: `Each ${p.unknown} has ${p.per} ${p.ion} to give.` }]) },
      { title: 'Divide by its volume', op: `÷ ${p.at} mL`, gives: `${n3(c)} M`, work: `${n3(got)} mmol ÷ ${p.at} mL = **${n3(c)} M**`, why: 'Use the volume of the sample, not the volume you added.' },
    ],
    answer: ask(`What is the concentration of the ${p.unknown}, in M?`, c, 'M', [{ value: mmol / p.at, say: `Each ${p.unknown} has ${p.per} ${p.ion}. Divide by ${p.per}.` }, { value: got / p.mL, say: `You divided by the volume of ${p.known}. Use the volume of the sample.` }, { value: got / (p.mL + p.at), say: 'Use the volume of the sample alone. That is where it was before you added anything.' }]),
    sense: `Work backwards: ${p.at} mL × ${n3(c)} M${p.per > 1 ? ` × ${p.per}` : ''} must give ${n3(mmol)} mmol again.`,
  }
}

function solubility(p: { f: string; note?: string; ions: string; K: number; two?: boolean }): Problem {
  const s = p.two ? Math.cbrt(p.K / 4) : Math.sqrt(p.K)
  const steps: Step[] = [
    { title: 'Write what dissolves', op: 'let s dissolve', gives: p.two ? 's and 2s' : 's and s', work: `${p.f} → ${p.ions}. If s dissolves, you get **s** of the metal and **${p.two ? '2s' : 's'}** of the other ion.`, why: 'Read the formula. The numbers in front become the amounts, and later the powers.', ask: { kind: 'pick', q: 'What does Kₛₚ become?', options: p.two ? ['s × (2s)² = 4s³', 's × s = s²', 's × 2s = 2s²'] : ['s × s = s²', 's + s = 2s', 's × (2s)² = 4s³'], why: p.two ? ['The 2 counts twice: as an amount and as a power.', 'There are two negative ions for each metal ion.', 'The 2 in front is also a power: (2s)².'] : ['One of each, multiplied.', 'Kₛₚ is a product, not a sum.', 'That is for a salt with two of one ion.'] } },
    { title: p.two ? 'Divide by 4' : 'Put in the number', op: p.two ? '÷ 4' : 'Kₛₚ = s²', gives: `${p.two ? 's³' : 's²'} = ${sci(p.two ? p.K / 4 : p.K, 2)}`, work: p.two ? `4s³ = ${sci(p.K)}, so s³ = **${sci(p.K / 4)}**` : `s² = **${sci(p.K)}**`, why: p.two ? 'Get s³ alone before you take the root.' : 'Solids don’t appear in Kₛₚ, so nothing else is needed.', ask: p.two ? ask('What is s³?', p.K / 4) : undefined },
    { title: 'Take the root', op: p.two ? '∛' : '√', gives: `s = ${sci(s)} M`, work: `s = **${sci(s)} M**`, why: `${p.two ? 'For a cube root, divide the exponent by 3' : 'For a square root, halve the exponent'}. Shift the decimal point first if it doesn’t divide evenly.` },
  ]
  return {
    text: `How many moles of ${p.f}${p.note ?? ''} dissolve in one liter of pure water? (Kₛₚ = ${sci(p.K)}.)`,
    have: `Kₛₚ = ${sci(p.K)}`,
    steps,
    answer: ask('What is the molar solubility, in M?', s, 'M', p.two ? [{ value: Math.sqrt(p.K), say: `${p.f} gives three ions. Kₛₚ = 4s³, not s².` }, { value: Math.cbrt(p.K), say: 'You forgot to divide by 4 first: (2s)² is 4s².' }, { value: Math.cbrt(p.K / 2), say: 'The 2 gets squared as well: (2s)² = 4s².' }] : [{ value: p.K, say: 'That is Kₛₚ itself. It equals s², so take the root.' }, { value: Math.cbrt(p.K / 4), say: 'This salt gives one of each ion, so Kₛₚ = s².' }, { value: p.K / 2, say: 'Take the root, don’t halve it. Only the exponent is halved.' }], { show: sci(s) }),
    sense: `Put it back: ${p.two ? '4s³' : 's²'} must give ${sci(p.K)} again.`,
  }
}

function crowded(p: { f: string; from: string; ion: string; c: number; K: number; two?: boolean }): Problem {
  const pow = p.two ? p.c ** 2 : p.c
  const s = p.K / pow
  return {
    text: `How much ${p.f} dissolves in water that already holds ${n3(p.c)} M ${p.ion} from ${p.from}? (Kₛₚ = ${sci(p.K)}.)`,
    have: `Kₛₚ = ${sci(p.K)}, ${n3(p.c)} M ${p.ion}`,
    steps: [
      { title: 'Who is already there?', op: 'ignore the tiny extra', gives: `[${p.ion}] ≈ ${n3(p.c)} M`, work: `The salt adds next to nothing, so [${p.ion}] stays **${n3(p.c)} M**`, why: 'So little dissolves that you can’t see the difference. That turns a hard equation into a division.', ask: ask(`What do you use for [${p.ion}], in M?`, p.c, 'M') },
      { title: 'Raise it to its power', op: p.two ? 'squared' : 'power 1', gives: nice(pow), work: p.two ? `Each ${p.f} gives two ${p.ion}, so square it: ${n3(p.c)}² = **${nice(pow)}**` : `Each ${p.f} gives one ${p.ion}, so it stays **${nice(pow)}**`, why: 'The number of ions in the formula is the power in Kₛₚ.', ask: ask(`What stands for ${p.ion} in Kₛₚ?`, pow, '', p.two ? [{ value: p.c, say: `There are two ${p.ion} in the formula, so square it.` }, { value: 4 * p.c ** 2, say: `This ${p.ion} comes from ${p.from}. Don’t double it, only square it.` }] : []) },
      { title: 'Divide', op: `Kₛₚ ÷ ${nice(pow)}`, gives: `s = ${sci(s)} M`, work: `s = ${paren(sci(p.K))} ÷ ${paren(nice(pow))} = **${sci(s)} M**`, why: 'What is left for the metal ion is the amount that dissolved.' },
    ],
    answer: ask('How much dissolves, in M?', s, 'M', [{ value: p.two ? Math.cbrt(p.K / 4) : Math.sqrt(p.K), say: `That is in pure water. Here ${p.ion} is already present.` }, ...(p.two ? [{ value: p.K / p.c, say: `Square [${p.ion}]: there are two in the formula.` }] : []), { value: p.K * pow, say: 'You multiplied. s × [ion] = Kₛₚ, so divide.' }], { show: sci(s) }),
    sense: `It must be less than in pure water, which would be about ${sci(p.two ? Math.cbrt(p.K / 4) : Math.sqrt(p.K))} M.`,
  }
}

function melt(p: { text: string; g: number; to: number }): Problem {
  const a = p.g * 330
  const b = p.g * 4.2 * p.to
  return {
    text: `${p.text} (Melting takes 330 J/g. Water needs 4.2 J per g and °C.)`,
    have: `${p.g} g ice at 0 °C`,
    steps: [
      { title: 'Melt it first', op: '× 330 J/g', gives: `${n3(a)} J`, work: `${p.g} g × 330 J/g = **${n3(a)} J**`, why: 'While ice melts, the temperature stands still. So there is no ΔT in this step.', ask: ask('How much heat melts the ice, in joules?', a, 'J', [], { show: n3(a) }) },
      { title: 'Then warm the water', op: 'm × c × ΔT', gives: `${n3(b)} J`, work: `${p.g} × 4.2 × ${p.to} = **${n3(b)} J**`, why: 'Now the heat goes into speed, and the temperature climbs.', ask: ask('How much heat warms the water, in joules?', b, 'J', [], { show: n3(b) }) },
      { title: 'Add the two', op: '+', gives: `${n3(a + b)} J`, work: `${n3(a)} + ${n3(b)} = **${n3(a + b)} J**`, why: 'Every flat part and every slope of the heating curve is its own small bill.' },
    ],
    answer: ask('How much heat in all, in joules?', a + b, 'J', [{ value: b, say: 'You forgot to melt the ice.' }, { value: a, say: 'That only melts it. The water still has to get warm.' }], { show: n3(a + b), tol: 0.02 }),
    sense: `Melting ice costs as much as warming the water by about 80 °C. So for ${p.to} °C, melting is the ${p.to < 79 ? 'bigger' : 'smaller'} part.`,
  }
}

function drop(p: { m: number; hot: number; water: number; from: number; to: number }): Problem {
  const q = p.water * 4.2 * (p.to - p.from)
  const dT = p.hot - p.to
  const c = q / (p.m * dT)
  return {
    text: `A ${p.m} g piece of metal at ${p.hot} °C is dropped into ${p.water} g of water at ${p.from} °C. Both end at ${p.to} °C. What is the specific heat of the metal? (Water: 4.2 J per g and °C.)`,
    have: 'water and metal, before and after',
    steps: [
      { title: 'Heat the water gained', op: 'm × c × ΔT', gives: `${n3(q)} J`, work: `${p.water} × 4.2 × ${p.to - p.from} = **${n3(q)} J**`, why: 'You know everything about the water, so start there.', ask: ask('How much heat did the water gain, in joules?', q, 'J', [{ value: p.water * 4.2 * p.to, say: 'Use the change in temperature, not the end temperature.' }], { show: n3(q) }) },
      { title: 'The metal lost the same', op: 'ΔT of the metal', gives: `cooled by ${dT} °C`, work: `The metal gave the same ${n3(q)} J and cooled by ${p.hot} − ${p.to} = **${dT} °C**`, why: 'No heat gets lost in a good calorimeter. What one loses, the other gains.', ask: ask('By how many °C did the metal cool?', dT, '°C', [{ value: p.hot - p.from, say: 'The metal only cools to the shared end temperature.' }]) },
      { title: 'Solve for c', op: `÷ (${p.m} × ${dT})`, gives: `${n3(c)} J/(g·°C)`, work: `${n3(q)} ÷ (${p.m} × ${dT}) = **${n3(c)} J/(g·°C)**`, why: 'q = mcΔT, turned around.' },
    ],
    answer: ask('What is the metal’s specific heat, in J/(g·°C)?', c, 'J/(g·°C)', [{ value: q / (p.m * (p.to - p.from)), say: 'You used the water’s temperature change. The metal has its own.' }, { value: q / (p.m * (p.hot - p.from)), say: 'The metal cools only to the end temperature, not to where the water began.' }]),
    sense: 'Metals come out far below water’s 4.2. That is why they heat up so fast.',
  }
}

type Sp = [n: number, f: string, H: number]
function formation(p: { eq: string; make: Sp[]; use: Sp[] }): Problem {
  const sum = (l: Sp[]) => l.reduce((s, [n, , H]) => s + n * H, 0)
  const show = (l: Sp[]) => l.map(([n, , H]) => (n > 1 ? `${n} × ${paren(n3(H))}` : paren(n3(H)))).join(' + ')
  const a = sum(p.make)
  const b = sum(p.use)
  const dH = a - b
  const elements = b === 0
  return {
    text: `What is ΔH° for ${p.eq}, in kJ? Heats of formation in kJ/mol: ${[...p.make, ...p.use.filter((u) => u[2])].map(([, f, H]) => `${f} ${n3(H)}`).join(', ')}.`,
    have: 'heats of formation',
    steps: [
      { title: 'Add up the products', op: '× coefficients', gives: `products ${n3(a, 4)} kJ`, work: `${show(p.make)} = **${n3(a, 4)} kJ**`, why: 'The table is per mole, so multiply each by its coefficient.', ask: ask('What do the products add up to, in kJ?', a, 'kJ', [{ value: p.make.reduce((s, x) => s + x[2], 0), say: 'Multiply each by its coefficient.' }], { show: n3(a, 4), tol: 0.01 }) },
      { title: 'Add up the reactants', op: 'elements = 0', gives: `reactants ${n3(b, 4)} kJ`, work: elements ? 'Only elements in their normal form: **0 kJ**' : `${p.use.filter((u) => u[2]).map((u) => u[1]).join(', ')}: **${n3(b, 4)} kJ**${p.use.some((u) => !u[2]) ? '. O₂ is an element, so it counts 0' : ''}`, why: 'Making an element from itself costs nothing.', ask: ask('What do the reactants add up to, in kJ?', b, 'kJ', [], { show: n3(b, 4) }) },
      { title: 'Products minus reactants', op: '−', gives: `${n3(dH, 4)} kJ`, work: `${n3(a, 4)} − ${paren(n3(b, 4))} = **${n3(dH, 4)} kJ**`, why: 'End minus start, as with every Δ. Watch the double minus.' },
    ],
    answer: ask('What is ΔH°, in kJ?', dH, 'kJ', [{ value: a + b, say: 'You added the reactants. Subtract them, and watch the double minus.' }, { value: p.make.reduce((s, x) => s + x[2], 0) - b, say: 'Multiply each heat of formation by its coefficient.' }], { show: n3(dH, 4), tol: 0.005 }),
    sense: dH < 0 ? 'Negative means heat is given off.' : 'Positive means it takes in heat. This one only runs in a hot kiln.',
  }
}

function gibbs(p: { text: string; H: number; S: number; T: number }): Problem {
  const kS = p.S / 1000
  const TS = p.T * kS
  const G = Number((p.H - TS).toFixed(3))
  return {
    text: `${p.text} ΔH is ${n3(p.H)} kJ/mol and ΔS is ${n3(p.S)} J/(mol·K). What is ΔG at ${n3(p.T)} K?`,
    have: `ΔH = ${n3(p.H)} kJ, ΔS = ${n3(p.S)} J/K`,
    steps: [
      { title: 'Make the units match', op: '÷ 1,000', gives: `ΔS = ${n3(kS)} kJ/K`, work: `${n3(p.S)} J/K = **${n3(kS)} kJ/K**`, why: 'ΔH comes in kilojoules and ΔS in joules. This is the most popular trap.', ask: ask('What is ΔS in kJ/K?', kS, 'kJ/K', [], { show: n3(kS) }) },
      { title: 'Find TΔS', op: `× ${n3(p.T)} K`, gives: `TΔS = ${n3(TS)} kJ`, work: `${n3(p.T)} × ${paren(n3(kS))} = **${n3(TS)} kJ**`, why: 'The hotter it is, the more disorder counts.', ask: ask('What is TΔS, in kJ?', TS, 'kJ') },
      { title: 'Subtract', op: 'ΔH − TΔS', gives: `${n3(G)} kJ/mol`, work: `${n3(p.H)} − ${paren(n3(TS))} = **${n3(G)} kJ/mol**`, why: G < 0 ? 'Negative: it can run by itself.' : 'Positive: at this temperature it doesn’t run by itself.' },
    ],
    answer: ask('What is ΔG, in kJ/mol?', G, 'kJ/mol', [{ value: p.H + TS, say: 'It is ΔH minus TΔS. Watch the sign of ΔS.' }, { value: p.H - p.T * p.S, say: 'ΔS is in joules. Divide by 1,000 first.' }], { tol: 0.02 }),
    sense: p.H < 0 && p.S < 0 ? 'Both negative: it runs only when it is cold enough.' : 'Both positive: it runs only when it is hot enough.',
  }
}

function rate(p: { r: number; a: 0 | 1 | 2; b: 0 | 1 | 2 }): Problem {
  const k = p.r / 0.1 ** (p.a + p.b)
  const times = (o: number) => 2 ** o
  const power = (x: string, o: number) => (o === 0 ? '' : `[${x}]${o === 2 ? '²' : ''}`)
  const law = `k${power('A', p.a)}${power('B', p.b)}`
  const order = (x: string, o: number): Step => ({ title: `Order in ${x}`, op: `[${x}] × 2`, gives: `${x}: order ${o}`, work: `Doubling [${x}] alone makes the rate ${o ? `**× ${times(o)}**` : '**stay the same**'}, and 2${'⁰¹²'[o]} = ${times(o)}. So the order is **${o}**`, why: `Compare the two runs in which only [${x}] changes. Ask: 2 to which power gives the change?`, ask: ask(`What is the order in ${x}?`, o, '', o === 2 ? [{ value: 4, say: 'The rate became 4 times as fast. 2 to which power is 4?' }] : []) })
  const units = (0.1 ** (p.a + p.b)).toFixed(p.a + p.b)
  return {
    text: `Three runs of A + B → C. Run 1: 0.1 M A and 0.1 M B, rate ${n3(p.r)} M/s. Run 2: 0.2 M A and 0.1 M B, rate ${n3(p.r * times(p.a))} M/s. Run 3: 0.1 M A and 0.2 M B, rate ${n3(p.r * times(p.b))} M/s. What is the number k?`,
    have: 'three runs',
    steps: [order('A', p.a), order('B', p.b), { title: 'Write the law and solve for k', op: 'rate ÷ [ ]', gives: `k = ${n3(k)}`, work: `rate = **${law}**. Run 1: ${n3(p.r)} = k × ${units}, so k = **${n3(k)}**`, why: 'Any run gives the same k. Take the one with the easiest numbers.' }],
    answer: ask('What is k? (just the number)', k, '', [{ value: p.r / 0.01, say: 'You used order 1 for both. Compare the runs again.' }, { value: p.r / 0.1, say: 'Check the orders: you used only one concentration.' }, { value: p.r / 0.001, say: 'Check the orders: the powers add up to something else.' }]),
    sense: 'Test k on another run. It must give that rate as well.',
  }
}

type Prod = [n: number, f: string]
function balance(p: { eq: string; f: string; n: number; start: number; known: number; make: Prod[] }): Problem {
  const [k0] = p.make
  const x = p.known / k0[0]
  const left = p.start - p.n * x
  const c = p.make.map(([n]) => n * x)
  const pow = (v: number, n: number) => `${n3(v)}${n === 2 ? '²' : ''}`
  const top = p.make.reduce((s, [n], i) => s * c[i] ** n, 1)
  const K = top / left ** p.n
  const num = p.make.map(([n], i) => pow(c[i], n)).join(' × ')
  const others = p.make.slice(1)
  return {
    text: `You put ${n3(p.start)} M ${p.f} into an empty flask: ${p.eq}. At equilibrium there is ${n3(p.known)} M ${k0[1]}. What is K?`,
    have: `${n3(p.start)} M ${p.f}, then ${n3(p.known)} M ${k0[1]}`,
    steps: [
      { title: 'How far did it go?', op: `÷ ${k0[0]}`, gives: `x = ${n3(x)} M`, work: `${k0[0] > 1 ? `Each step makes ${k0[0]} ${k0[1]}, so x = ${n3(p.known)} ÷ ${k0[0]}` : `Each step makes one ${k0[1]}, so x`} = **${n3(x)} M**${others.length ? `. ${others.map(([, f], i) => `${f} is ${n3(c[i + 1])} M`).join(', ')}` : ''}`, why: 'x is the size of the change. The coefficients say how each amount moves with it.', ask: ask('What is x, in M?', x, 'M', [{ value: p.known, say: `Each step makes ${k0[0]} ${k0[1]}. Divide.` }]) },
      { title: 'What is left?', op: `− ${p.n > 1 ? `${p.n}x` : 'x'}`, gives: `${n3(left)} M ${p.f}`, work: `${n3(p.start)} − ${p.n > 1 ? `${p.n} × ` : ''}${n3(x)} = **${n3(left)} M**`, why: 'K wants the amounts at the end, not at the start.', ask: ask(`How much ${p.f} is left, in M?`, left, 'M', [{ value: p.start - p.known, say: 'Subtract according to the coefficients, using x.' }, { value: p.start - x, say: `${p.n} ${p.f} are used up in each step.` }]) },
      { title: 'Put them into K', op: 'products ÷ reactants', gives: `K = ${n3(K)}`, work: `$$K = \\frac{${num.replace(/²/g, '^2').replace(/×/g, '\\times')}}{${pow(left, p.n).replace('²', '^2')}} = ${n3(K)}$$`, why: 'Products on top. Coefficients become powers.' },
    ],
    answer: ask('What is K?', K, '', [{ value: 1 / K, say: 'It is upside down. Products go on top.' }, { value: top / p.start ** p.n, say: `Use what is left of ${p.f}, not the start.` }, { value: c.reduce((s, v) => s * v, 1) / left, say: 'The coefficients become powers.' }]),
    sense: K < 1 ? 'K below 1: at the end the reactant side is favored.' : 'K above 1: at the end the product side is favored.',
  }
}

const CO2 = -394
const H2O = -286

export const SOLUTIONS: Skill[] = [
  {
    id: 'strong-ph', code: '5A.1', lesson: '5A.1-2', title: 'pH of a strong acid or base', emoji: '🍋',
    spot: 'You get a concentration and an acid or base that splits completely.',
    first: first(['Find the concentration of H⁺ or OH⁻', 'For a strong one you can read it from the label.'], ['Look up Kₐ', 'A strong acid splits completely, so there is no Kₐ to use.'], ['Take 14 minus the concentration', '14 belongs with pH and pOH, not with molarity.'], ['Divide by the molar mass', 'You already have moles per liter.']),
    problems: [strong({ name: 'HCl', M: 0.001 }), strong({ name: 'NaOH', M: 0.01, base: true }), strong({ name: 'HNO₃', M: 0.0005, hint: true }), strong({ name: 'KOH', M: 0.002, base: true, hint: true }), strong({ name: 'Ba(OH)₂', M: 0.005, per: 2, base: true })],
  },
  {
    id: 'weak-ph', code: '5A.1', lesson: '5A.1-3', title: 'pH of a weak acid', emoji: '🍶',
    spot: 'You get a concentration together with a small Kₐ.',
    first: first(['Set up Kₐ with x for H⁺', 'x² = Kₐ × C does the rest.'], ['Take −log of the concentration', 'That is for a strong acid. This one splits only a little.'], ['Take −log of Kₐ', 'That gives the pKₐ, not the pH.'], ['Divide the concentration by Kₐ', 'Kₐ × C is x². Multiply, then take the root.']),
    problems: [
      weak({ text: 'A weak acid is dissolved at 0.1 M.', Ka: 1e-5, C: 0.1 }),
      weak({ text: 'A weak acid is dissolved at 0.01 M.', Ka: 1e-6, C: 0.01 }),
      weak({ text: 'A medicine is a weak acid at 0.1 M.', Ka: 4e-5, C: 0.1, hint: true }),
      weak({ text: 'A cleaning product holds a weak acid at 0.1 M.', Ka: 4e-7, C: 0.1, hint: true }),
      weak({ text: 'A very weak acid is dissolved at 0.1 M.', Ka: 1e-9, C: 0.1 }),
    ],
  },
  {
    id: 'buffer-ph', code: '5A.1', lesson: '5A.1-5', title: 'pH of a buffer', emoji: '🛡️',
    spot: 'A weak acid and its own base are both in the glass.',
    first: first(['Divide the base by the acid', 'Its log tells you how far the pH sits from the pKₐ.'], ['Use x² = Kₐ × C', 'That is for the acid alone. Here its base is present too.'], ['Add the two concentrations', 'Only their ratio matters.'], ['Take −log of the acid', 'The acid is weak and hardly splits.']),
    problems: [
      buffer({ text: 'A buffer holds 0.5 M acetate and 0.05 M acetic acid.', pKa: 4.8, A: 0.5, HA: 0.05, base: 'acetate', acid: 'acetic acid', unit: 'M', log: 1 }),
      buffer({ text: 'Blood holds 24 mM HCO₃⁻ and 1.2 mM CO₂.', pKa: 6.1, A: 24, HA: 1.2, base: 'HCO₃⁻', acid: 'CO₂', unit: 'mM', log: 1.3, hint: 'log 20 ≈ 1.3.' }),
      buffer({ text: 'A buffer holds 0.1 M HPO₄²⁻ and 0.2 M H₂PO₄⁻.', pKa: 7.2, A: 0.1, HA: 0.2, base: 'HPO₄²⁻', acid: 'H₂PO₄⁻', unit: 'M', log: -0.3, hint: 'log 0.5 ≈ −0.3.' }),
      buffer({ text: 'A buffer holds 0.3 M NH₃ and 0.03 M NH₄⁺.', pKa: 9.2, A: 0.3, HA: 0.03, base: 'NH₃', acid: 'NH₄⁺', unit: 'M', log: 1 }),
      buffer({ text: 'A buffer holds 0.02 M formate and 0.2 M formic acid.', pKa: 3.8, A: 0.02, HA: 0.2, base: 'formate', acid: 'formic acid', unit: 'M', log: -1 }),
    ],
  },
  {
    id: 'molar-solubility', code: '5A.3', lesson: '5A.3-2', title: 'From Kₛₚ to solubility', emoji: '🧂',
    spot: 'You get a Kₛₚ and pure water.',
    first: first(['Write which ions form, and how many', 'Those numbers decide between s² and 4s³.'], ['Take the root of Kₛₚ', 'That only fits a salt with one of each ion. Look at the formula first.'], ['Divide Kₛₚ by the molar mass', 'Kₛₚ is a product of concentrations, not a mass.'], ['Take −log of Kₛₚ', 'That gives pKₛₚ. Nobody asked for it.']),
    problems: [
      solubility({ f: 'BaSO₄', ions: 'Ba²⁺ + SO₄²⁻', K: 1e-10 }),
      solubility({ f: 'CaF₂', ions: 'Ca²⁺ + 2 F⁻', K: 3.2e-11, two: true }),
      solubility({ f: 'CaCO₃', ions: 'Ca²⁺ + CO₃²⁻', K: 4.9e-9 }),
      solubility({ f: 'Mg(OH)₂', ions: 'Mg²⁺ + 2 OH⁻', K: 4e-12, two: true }),
      solubility({ f: 'MX₂', note: ' (a made-up salt)', ions: 'M²⁺ + 2 X⁻', K: 3.2e-8, two: true }),
    ],
  },
  {
    id: 'common-ion', code: '5A.3', lesson: '5A.3-3', title: 'Solubility when an ion is already there', emoji: '🚌',
    spot: 'A salt dissolves in water that already holds one of its ions.',
    first: first(['Note which ion is already there', 'Its concentration is known, so Kₛₚ turns into one division.'], ['Set Kₛₚ = s²', 'That is for pure water.'], ['Add the concentration to Kₛₚ', 'Kₛₚ is a product. Put the ion inside it.'], ['Assume that nothing dissolves', 'A little always does. That little is the question.']),
    problems: [
      crowded({ f: 'BaSO₄', from: 'Na₂SO₄', ion: 'SO₄²⁻', c: 0.01, K: 1e-10 }),
      crowded({ f: 'CaF₂', from: 'NaF', ion: 'F⁻', c: 0.04, K: 3.2e-11, two: true }),
      crowded({ f: 'CaCO₃', from: 'Na₂CO₃', ion: 'CO₃²⁻', c: 0.07, K: 4.9e-9 }),
      crowded({ f: 'Mg(OH)₂', from: 'NaOH', ion: 'OH⁻', c: 0.02, K: 4e-12, two: true }),
      crowded({ f: 'AgCl', from: 'NaCl', ion: 'Cl⁻', c: 0.1, K: 1.8e-10 }),
    ],
  },
  {
    id: 'titration', code: '5A.4', lesson: '5A.4-1', title: 'Find a concentration by titration', emoji: '💧',
    spot: 'You get two volumes, one molarity and an equivalence point.',
    first: first(['Find the moles of what you know', 'Molarity × volume, then match H⁺ with OH⁻.'], ['Divide the two volumes', 'That skips the concentration and the number of H⁺.'], ['Find the pH', 'The concentration comes from counting moles. No pH is needed.'], ['Add the two volumes', 'You would need that for a pH, not for this.']),
    problems: [
      titrate({ text: '25 mL of HCl needs 50 mL of 0.1 M NaOH to reach the equivalence point. How concentrated is the HCl?', known: 'NaOH', M: 0.1, mL: 50, unknown: 'HCl', at: 25, per: 1, ion: 'H⁺' }),
      titrate({ text: '20 mL of H₂SO₄ needs 40 mL of 0.1 M NaOH to lose both of its H⁺. How concentrated is the H₂SO₄?', known: 'NaOH', M: 0.1, mL: 40, unknown: 'H₂SO₄', at: 20, per: 2, ion: 'H⁺' }),
      titrate({ text: '10 mL of vinegar (acetic acid, one H⁺ to give) needs 30 mL of 0.2 M NaOH. How concentrated is the acetic acid?', known: 'NaOH', M: 0.2, mL: 30, unknown: 'acetic acid', at: 10, per: 1, ion: 'H⁺' }),
      titrate({ text: '10 mL of H₃PO₄ needs 60 mL of 0.1 M NaOH to lose all three of its H⁺. How concentrated is the H₃PO₄?', known: 'NaOH', M: 0.1, mL: 60, unknown: 'H₃PO₄', at: 10, per: 3, ion: 'H⁺' }),
      titrate({ text: '25 mL of limewater, Ca(OH)₂, needs 20 mL of 0.1 M HCl. How concentrated is the Ca(OH)₂?', known: 'HCl', M: 0.1, mL: 20, unknown: 'Ca(OH)₂', at: 25, per: 2, ion: 'OH⁻' }),
    ],
  },
  {
    id: 'heating-curve', code: '5E.3', lesson: '5E.3-3', title: 'Melt it, then warm it', emoji: '🧊',
    spot: 'Something changes state and also changes temperature.',
    first: first(['Split it into melting and warming', 'Each part has its own formula, and you add them.'], ['Use mcΔT for everything', 'While ice melts, the temperature doesn’t change. That part has no ΔT.'], ['Multiply 330 by the temperature', '330 J/g is only for melting, which happens at one temperature.'], ['Average the two constants', 'They belong to different processes.']),
    problems: [
      melt({ text: 'How much heat turns 10 g of ice at 0 °C into water at 30 °C?', g: 10, to: 30 }),
      melt({ text: 'How much heat turns 20 g of ice at 0 °C into water at 50 °C?', g: 20, to: 50 }),
      melt({ text: 'How much heat turns 5 g of ice at 0 °C into water at 100 °C (not yet steam)?', g: 5, to: 100 }),
      melt({ text: 'A cold pack holds 100 g of ice at 0 °C. How much heat does it take up until it is water at 10 °C?', g: 100, to: 10 }),
      melt({ text: 'You swallow 50 g of ice at 0 °C. How much heat does your body give until it is water at 37 °C?', g: 50, to: 37 }),
    ],
  },
  {
    id: 'calorimeter', code: '5E.3', lesson: '5E.3-3', title: 'Hot metal into cold water', emoji: '🥣',
    spot: 'Two things at different temperatures end up at the same one.',
    first: first(['Find the heat the water gained', 'The metal lost exactly that much.'], ['Average the two temperatures', 'Water holds much more heat than metal, so the end isn’t in the middle.'], ['Set the two ΔT equal', 'The heats are equal, not the temperature changes.'], ['Add up the two masses', 'Each has its own c, so keep them apart.']),
    problems: [drop({ m: 100, hot: 100, water: 100, from: 20, to: 25 }), drop({ m: 200, hot: 80, water: 100, from: 20, to: 30 }), drop({ m: 70, hot: 100, water: 100, from: 15, to: 20 }), drop({ m: 100, hot: 84, water: 100, from: 21, to: 24 }), drop({ m: 60, hot: 95, water: 100, from: 20, to: 25 })],
  },
  {
    id: 'reaction-heat', code: '5E.3', lesson: '5E.3-4', title: 'Heat of a reaction from a table', emoji: '🔥',
    spot: 'You get heats of formation and a balanced equation.',
    first: first(['Add up the products, times their coefficients', 'Then subtract the same sum for the reactants.'], ['Add everything in the table', 'Reactants are subtracted, not added.'], ['Look up O₂', 'An element in its normal form counts 0.'], ['Start with the reactants minus the products', 'That gives the right size with the wrong sign.']),
    problems: [
      formation({ eq: 'CH₄ + 2 O₂ → CO₂ + 2 H₂O(l)', make: [[1, 'CO₂', CO2], [2, 'H₂O', H2O]], use: [[1, 'CH₄', -75], [2, 'O₂', 0]] }),
      formation({ eq: 'C₂H₄ + 3 O₂ → 2 CO₂ + 2 H₂O(l)', make: [[2, 'CO₂', CO2], [2, 'H₂O', H2O]], use: [[1, 'C₂H₄', 52], [3, 'O₂', 0]] }),
      formation({ eq: 'N₂ + 3 H₂ → 2 NH₃', make: [[2, 'NH₃', -46]], use: [[1, 'N₂', 0], [3, 'H₂', 0]] }),
      formation({ eq: 'CaCO₃ → CaO + CO₂', make: [[1, 'CaO', -635], [1, 'CO₂', CO2]], use: [[1, 'CaCO₃', -1207]] }),
      formation({ eq: 'C₃H₈ + 5 O₂ → 3 CO₂ + 4 H₂O(l)', make: [[3, 'CO₂', CO2], [4, 'H₂O', H2O]], use: [[1, 'C₃H₈', -104], [5, 'O₂', 0]] }),
    ],
  },
  {
    id: 'free-energy', code: '5E.3', lesson: '5E.3-5', title: 'Does it run by itself? ΔG', emoji: '🎲',
    spot: 'You get ΔH, ΔS and a temperature in kelvin.',
    first: first(['Put ΔS into kJ', 'Then ΔG = ΔH − TΔS works without a slip.'], ['Add ΔH and ΔS', 'One is an energy and the other an energy per kelvin.'], ['Turn kelvin into °C', 'ΔG needs kelvin. Leave it.'], ['Look only at the sign of ΔH', 'Heat alone doesn’t decide. Entropy and temperature count too.']),
    problems: [
      gibbs({ text: 'Ammonia is made from N₂ and H₂.', H: -92, S: -200, T: 300 }),
      gibbs({ text: 'Limestone breaks apart in a kiln.', H: 178, S: 160, T: 1000 }),
      gibbs({ text: 'Ice melts in a warm room.', H: 6, S: 22, T: 300 }),
      gibbs({ text: 'A liquid evaporates on a hot plate.', H: 40, S: 100, T: 500 }),
      gibbs({ text: 'Two strands of a made-up molecule pair up.', H: -20, S: -100, T: 300 }),
    ],
  },
  {
    id: 'rate-law', code: '5E.4', lesson: '5E.4-1', title: 'Rate law from a table', emoji: '⏱️',
    spot: 'You get several runs with different starting concentrations and rates.',
    first: first(['Find two runs in which only one thing changes', 'Then the change in the rate belongs to that one.'], ['Take the powers from the coefficients', 'The orders come from experiments, not from the balanced equation.'], ['Average the three rates', 'Each run has its own concentrations. The comparison is what counts.'], ['Divide the rate by all the concentrations', 'You need the orders first.']),
    problems: [rate({ r: 0.002, a: 1, b: 1 }), rate({ r: 0.003, a: 2, b: 1 }), rate({ r: 0.005, a: 1, b: 0 }), rate({ r: 0.004, a: 0, b: 2 }), rate({ r: 0.006, a: 1, b: 2 })],
  },
  {
    id: 'find-k', code: '5E.4', lesson: '5E.4-4', title: 'Find K from one measurement', emoji: '⚖️',
    spot: 'You get a start amount and one amount at equilibrium.',
    first: first(['Find x, how far the reaction went', 'The coefficients turn x into every other amount.'], ['Put the start amounts into K', 'K only takes amounts at equilibrium.'], ['Set all amounts equal', 'At equilibrium the rates are equal, not the amounts.'], ['Divide the start by the end', 'K has its own form: products over reactants, with powers.']),
    problems: [
      balance({ eq: 'N₂O₄ ⇌ 2 NO₂', f: 'N₂O₄', n: 1, start: 1, known: 0.4, make: [[2, 'NO₂']] }),
      balance({ eq: 'N₂O₄ ⇌ 2 NO₂', f: 'N₂O₄', n: 1, start: 2, known: 2, make: [[2, 'NO₂']] }),
      balance({ eq: 'PCl₅ ⇌ Cl₂ + PCl₃', f: 'PCl₅', n: 1, start: 0.5, known: 0.1, make: [[1, 'Cl₂'], [1, 'PCl₃']] }),
      balance({ eq: '2 SO₃ ⇌ O₂ + 2 SO₂', f: 'SO₃', n: 2, start: 1, known: 0.25, make: [[1, 'O₂'], [2, 'SO₂']] }),
      balance({ eq: '2 HI ⇌ H₂ + I₂', f: 'HI', n: 2, start: 1, known: 0.1, make: [[1, 'H₂'], [1, 'I₂']] }),
    ],
  },
]
