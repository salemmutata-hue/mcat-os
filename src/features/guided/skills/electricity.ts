import { n3, sci } from '../format'
import type { Problem, Skill } from '../types'
import { ask, first, nice, paren } from './build'

/** 4C: charges, circuits, magnets, batteries and nerve cells. Original problems; numbers picked to work without a calculator. */

const E0 = 1.6e-19

function coulomb(p: { text: string; q1: number; q2: number; cm: number }): Problem {
  const r = p.cm / 100
  const top = (9e9 * p.q1 * p.q2) / 1e12
  const F = top / r ** 2
  return {
    text: `${p.text} (k = 9 × 10⁹ N·m²/C².)`,
    have: `${p.q1} µC, ${p.q2} µC, ${p.cm} cm`,
    steps: [
      { title: 'Into coulombs and meters', op: 'µ = 10⁻⁶, c = 10⁻²', gives: `r = ${n3(r)} m`, work: `${p.q1} µC = ${p.q1} × 10⁻⁶ C and ${p.q2} µC = ${p.q2} × 10⁻⁶ C. ${p.cm} cm = **${n3(r)} m**`, why: 'k is built from newtons, meters and coulombs. Any other unit breaks the formula.', ask: ask('What is the distance in meters?', r, 'm') },
      { title: 'Work out the top', op: 'k × q₁ × q₂', gives: `${n3(top)} N·m²`, work: `9 × 10⁹ × ${p.q1} × 10⁻⁶ × ${p.q2} × 10⁻⁶ = ${n3(9 * p.q1 * p.q2)} × 10⁻³ = **${n3(top)}**`, why: 'Multiply the front numbers, then add the exponents: 9 − 6 − 6 = −3. Leave minus signs out. They only tell you the direction.', ask: ask('What is k × q₁ × q₂?', top) },
      { title: 'Square the distance', op: 'r²', gives: `r² = ${n3(r * r)} m²`, work: `${n3(r)}² = **${n3(r * r)} m²**`, why: 'The force falls with the square of the distance: twice as far, a quarter of the force.', ask: ask('What is r², in m²?', r * r, 'm²', [{ value: 2 * r, say: 'That is 2 × r. Squaring means r × r.' }]) },
      { title: 'Divide', op: 'top ÷ r²', gives: `${n3(F)} N`, work: `$$F = \\frac{${n3(top)}}{${n3(r * r)}} = ${n3(F)}\\ \\text{N}$$`, why: 'Dividing by a number smaller than 1 makes the result bigger.' },
    ],
    answer: ask('How strong is the force, in newtons?', F, 'N', [{ value: top / r, say: 'You divided by r. Coulomb’s law needs r².' }, { value: top, say: 'You still have to divide by r².' }, { value: top * r * r, say: 'You multiplied by r². It belongs on the bottom.' }]),
    sense: 'Microcoulombs a hand’s width apart push with something like 0.1 to 10 N. Millions of newtons means a lost 10⁻⁶.',
  }
}

function plates(p: { text: string; V: number; d: number; dw: string; q: number; qw: string }): Problem {
  const E = p.V / p.d
  const F = p.q * E
  return {
    text: p.text,
    have: `${n3(p.V)} V, ${p.dw}, ${p.qw}`,
    steps: [
      { title: 'Put the gap in meters', op: 'to meters', gives: `d = ${nice(p.d)} m`, work: `${p.dw} = **${nice(p.d)} m**`, why: 'The field is in volts per meter.', ask: ask('How wide is the gap, in meters?', p.d, 'm') },
      { title: 'Find the field', op: 'V ÷ d', gives: `${nice(E)} V/m`, work: `$$E = \\frac{V}{d}$$ ${n3(p.V)} ÷ ${paren(nice(p.d))} = **${nice(E)} V/m**`, why: 'Between two plates the field is the same everywhere: the voltage spread evenly over the gap.', ask: ask('What is the field, in V/m?', E, 'V/m', [{ value: p.V * p.d, say: 'You multiplied. “Volts per meter” tells you to divide.' }]) },
      { title: 'Find the force', op: '× q', gives: `${nice(F)} N`, work: `F = qE = ${nice(p.q)} C × ${nice(E)} V/m = **${nice(F)} N**`, why: 'The field says how many newtons each coulomb feels. Multiply by the charge you have.' },
    ],
    answer: ask('What is the force on the charge, in newtons?', F, 'N', [{ value: E, say: 'That is the field. Multiply it by the charge.' }, { value: p.q * p.V, say: 'That is q × V, an energy in joules. For a force, use the field V ÷ d.' }, { value: p.q * p.V * p.d, say: 'You multiplied by the gap. The field is V ÷ d.' }]),
    sense: 'A smaller gap at the same voltage must give a bigger force.',
  }
}

function gun(p: { text: string; q: number; m: number; V: number }): Problem {
  const U = p.q * p.V
  const v2 = (2 * U) / p.m
  const v = Math.sqrt(v2)
  return {
    text: `${p.text} (Use a charge of ${nice(p.q)} C and a mass of ${nice(p.m)} kg.)`,
    have: `${n3(p.V)} V, q and m`,
    steps: [
      { title: 'Find the energy it gains', op: '× q', gives: `${nice(U)} J`, work: `qV = ${nice(p.q)} × ${n3(p.V)} = **${nice(U)} J**`, why: 'A volt is a joule for each coulomb. So charge × voltage is energy.', ask: ask('How much energy does it gain, in joules?', U, 'J') },
      { title: 'Turn it into v²', op: '× 2 ÷ m', gives: `v² = ${nice(v2)}`, work: `$$qV = \\tfrac{1}{2}mv^2 \\;\\Rightarrow\\; v^2 = \\frac{2qV}{m}$$ which is **${nice(v2)} m²/s²**`, why: 'All of the electrical energy becomes energy of motion, because it started at rest.', ask: ask('What is v², in m²/s²?', v2, 'm²/s²', [{ value: U / p.m, say: 'The ½ got lost. Multiply by 2 when you solve for v².' }]) },
      { title: 'Take the root', op: '√', gives: `${nice(v)} m/s`, work: `√(${nice(v2)}) = **${nice(v)} m/s**`, why: 'For a root of a power of ten, halve the exponent. Make it even first.' },
    ],
    answer: ask('How fast does it get, in m/s?', v, 'm/s', [{ value: v2, say: 'That is v². Take the square root.' }, { value: Math.sqrt(U / p.m), say: 'The ½ of ½mv² got lost.' }]),
    sense: 'Four times the voltage gives only twice the speed. Anything above 3 × 10⁸ m/s would beat light, so it must be wrong.',
  }
}

function peel(p: { text: string; a: number; b: number; c: number; V: number; pair?: boolean }): Problem {
  const pair = (p.a * p.b) / (p.a + p.b)
  const R = pair + p.c
  const I = p.V / R
  const steps: Problem['steps'] = [
    { title: 'Squeeze the parallel pair', op: 'product ÷ sum', gives: `pair = ${n3(pair)} Ω`, work: `$$\\frac{${p.a} \\times ${p.b}}{${p.a} + ${p.b}} = ${n3(pair)}\\ \\Omega$$`, why: 'Two in parallel act like one resistor that is smaller than either of them.', ask: ask('What is the pair worth, in Ω?', pair, 'Ω', [{ value: p.a + p.b, say: 'That is for resistors in a row. Side by side, use product ÷ sum.' }, { value: 1 / pair, say: 'That is 1/R. Turn it over.' }]) },
    { title: 'Add what is in series', op: `+ ${p.c} Ω`, gives: `total ${n3(R)} Ω`, work: `${n3(pair)} + ${p.c} = **${n3(R)} Ω**`, why: 'All of the current must go through this one as well, so it adds on.', ask: ask('What is the total resistance, in Ω?', R, 'Ω') },
    { title: 'Find the current', op: `${p.V} V ÷ R`, gives: `${n3(I)} A`, work: `I = V ÷ R = ${p.V} ÷ ${n3(R)} = **${n3(I)} A**`, why: 'The battery only sees the total.', ask: p.pair ? ask('What current does the battery deliver, in A?', I, 'A') : undefined },
  ]
  if (p.pair) steps.push({ title: 'Go back to the pair', op: `× ${n3(pair)} Ω`, gives: `${n3(I * pair)} V`, work: `V = I × R = ${n3(I)} × ${n3(pair)} = **${n3(I * pair)} V** over the pair`, why: 'The whole current flows through the pair, and the pair is worth its own small resistance.' })
  return {
    text: `A ${p.a} Ω and a ${p.b} Ω resistor sit side by side (parallel). ${p.c} Ω is in a row (series) with that pair, on a ${p.V} V battery. ${p.text}`,
    have: `${p.a} Ω beside ${p.b} Ω, then ${p.c} Ω, ${p.V} V`,
    steps,
    answer: p.pair
      ? ask('What is the voltage across the pair, in V?', I * pair, 'V', [{ value: p.V, say: 'The battery’s voltage is shared with the resistor in series.' }, { value: I * p.c, say: `That is over the ${p.c} Ω resistor. The pair has the rest.` }])
      : ask('What current does the battery deliver, in A?', I, 'A', [{ value: p.V / (p.a + p.b + p.c), say: 'You added all three. The parallel pair must be squeezed first.' }, { value: p.V / pair, say: `You forgot the ${p.c} Ω in series.` }, { value: R / p.V, say: 'It is upside down. I = V ÷ R.' }, { value: p.V * R, say: 'You multiplied. I = V ÷ R.' }]),
    sense: p.pair ? `The pair and the ${p.c} Ω resistor must share exactly ${p.V} V.` : `The pair must come out below ${Math.min(p.a, p.b)} Ω, its smallest resistor. If not, look again.`,
  }
}

function heat(p: { text: string; V: number; R: number; t: number; tw: string }): Problem {
  const I = p.V / p.R
  const P = I * p.V
  const value = P * p.t
  const min = p.tw.includes('min')
  return {
    text: p.text,
    have: `${p.V} V, ${p.R} Ω, ${p.tw}`,
    steps: [
      { title: 'Find the current', op: `÷ ${p.R} Ω`, gives: `${n3(I)} A`, work: `I = V ÷ R = ${p.V} ÷ ${p.R} = **${n3(I)} A**`, why: 'Voltage and resistance together fix the current.', ask: ask('What is the current, in A?', I, 'A', [{ value: p.R / p.V, say: 'It is upside down. I = V ÷ R.' }, { value: p.V * p.R, say: 'You multiplied. I = V ÷ R.' }]) },
      { title: 'Find the power', op: '× V', gives: `${n3(P)} W`, work: `P = I × V = ${n3(I)} × ${p.V} = **${n3(P)} W**`, why: 'Each second I coulombs pass, and each one drops off V joules. V² ÷ R gives the same in one step.', ask: ask('What is the power, in watts?', P, 'W', [{ value: I * p.R * p.R, say: 'Use I × V, or I² × R.' }]) },
      { title: 'Multiply by the time', op: `× ${n3(p.t)} s`, gives: `${n3(value)} J`, work: `${min ? `${p.tw} = ${n3(p.t)} s. ` : ''}${n3(P)} W × ${n3(p.t)} s = **${n3(value)} J**`, why: 'A watt is a joule per second. So the time must be in seconds.' },
    ],
    answer: ask('How much heat is that, in joules?', value, 'J', [...(min ? [{ value: (P * p.t) / 60, say: 'You used minutes. A watt is a joule per second.' }] : []), { value: P, say: 'That is the power, the heat of one second. Multiply by the time.' }, { value: I * p.t, say: 'That is the charge, in coulombs. Multiply by the voltage too.' }], { show: n3(value) }),
    sense: 'Check the units: V × A = J/s, and J/s × s = J.',
  }
}

function flash(p: { text: string; uF: number; V: number }): Problem {
  const C = p.uF * 1e-6
  const Q = C * p.V
  const U = (Q * p.V) / 2
  return {
    text: p.text,
    have: `${p.uF} µF, ${n3(p.V)} V`,
    steps: [
      { title: 'Put the capacitance in farads', op: '× 10⁻⁶', gives: `${nice(C)} F`, work: `${p.uF} µF = **${nice(C)} F**`, why: 'Farads, volts and joules belong together.', ask: ask('What is C in farads?', C, 'F') },
      { title: 'Find the charge', op: '× V', gives: `Q = ${nice(Q)} C`, work: `Q = C × V = ${nice(C)} × ${n3(p.V)} = **${nice(Q)} C**`, why: 'Capacitance says how many coulombs fit per volt.', ask: ask('How much charge does it hold, in coulombs?', Q, 'C') },
      { title: 'Find the energy', op: '× ½V', gives: `${nice(U)} J`, work: `U = ½QV = ½ × ${nice(Q)} × ${n3(p.V)} = **${nice(U)} J**`, why: 'The first charge moves on for free, and only the last one meets the full voltage. On average it is half. ½CV² is the same thing.' },
    ],
    answer: ask('How much energy is stored, in joules?', U, 'J', [{ value: 2 * U, say: 'The ½ is missing: U = ½QV.' }, { value: Q / 2, say: 'V is squared in ½CV². You used it once.' }, { value: Q, say: 'That is the charge. The energy is ½ × Q × V.' }]),
    sense: 'Twice the voltage must give four times the energy.',
  }
}

function circle(p: { text: string; m: number; q: number; v: number; B: number }): Problem {
  const mv = p.m * p.v
  const qB = p.q * p.B
  const r = mv / qB
  return {
    text: `${p.text} How large is the radius of its circle? (Use a mass of ${nice(p.m)} kg and a charge of ${nice(p.q)} C.)`,
    have: `v = ${sci(p.v)} m/s, B = ${p.B} T`,
    steps: [
      { title: 'Set the forces equal', op: 'qvB = mv²/r', gives: 'r = mv ÷ qB', work: '$$qvB = \\frac{mv^2}{r} \\;\\Rightarrow\\; r = \\frac{mv}{qB}$$', why: 'The magnetic force is the only one, and it always points to the center. So it is the force that holds the circle.', ask: { kind: 'pick', q: 'Which formula do you get for r?', options: ['r = mv ÷ (qB)', 'r = qB ÷ (mv)', 'r = mvB ÷ q'], why: ['Momentum on top, charge and field below.', 'Then a faster particle would turn tighter. It is the other way round.', 'A stronger magnet must bend it more, so B belongs on the bottom.'] } },
      { title: 'Work out the top', op: 'm × v', gives: `mv = ${sci(mv)}`, work: `${sci(p.m)} × ${sci(p.v)} = **${sci(mv)} kg·m/s**`, why: 'The momentum: heavy and fast things are hard to turn.', ask: ask('What is m × v, in kg·m/s?', mv, 'kg·m/s') },
      { title: 'Work out the bottom', op: 'q × B', gives: `qB = ${sci(qB)}`, work: `${sci(p.q)} × ${p.B} = **${sci(qB)}**`, why: 'How firmly the magnet can grip it.', ask: ask('What is q × B?', qB) },
      { title: 'Divide', op: 'top ÷ bottom', gives: `${n3(r)} m`, work: `(${sci(mv)}) ÷ (${sci(qB)}) = **${n3(r)} m**`, why: 'Divide the front numbers and subtract the exponents.' },
    ],
    answer: ask('What is the radius, in meters?', r, 'm', [{ value: qB / mv, say: 'It is upside down. Momentum goes on top.' }, { value: (mv * p.B) / p.q, say: 'You multiplied by B. A stronger field makes a tighter circle.' }]),
    sense: 'Faster or heavier means a wider circle. A stronger field means a tighter one.',
  }
}

interface Half { ion: string; metal: string; E: number; z: number }
const VOLTS = (v: number) => `${v > 0 ? '+' : v < 0 ? '−' : ''}${Math.abs(v).toFixed(2)}`
function cell(p: { hi: Half; lo: Half; n: number }): Problem {
  const { hi, lo, n } = p
  const E = Number((hi.E - lo.E).toFixed(2))
  const G = -n * 96.5 * E
  const each = `${hi.ion} takes ${hi.z} and ${lo.metal} gives ${lo.z}`
  return {
    text: `A battery is built from ${lo.metal} and ${hi.metal}. The reduction potentials are ${VOLTS(lo.E)} V for ${lo.ion} and ${VOLTS(hi.E)} V for ${hi.ion}. What is ΔG° for the balanced reaction, in kJ/mol? (F = 96,500 C/mol.)`,
    have: `${VOLTS(lo.E)} V and ${VOLTS(hi.E)} V`,
    steps: [
      { title: 'Who gets the electrons?', op: 'higher E° wins', gives: `${hi.ion} is reduced`, work: `${VOLTS(hi.E)} V is higher, so **${hi.ion} is reduced** (cathode) and **${lo.metal} is oxidized** (anode).`, why: 'The reduction potential says how strongly something wants electrons.', ask: { kind: 'pick', q: 'Which one is reduced?', options: [hi.ion, lo.ion, 'Both, half each'], why: ['It has the higher reduction potential.', `${VOLTS(lo.E)} V is the lower one. ${lo.metal} gives its electrons away.`, 'One must give electrons and the other take them.'] } },
      { title: 'Find the cell voltage', op: 'cathode − anode', gives: `E° = ${E.toFixed(2)} V`, work: `${VOLTS(hi.E)} − (${VOLTS(lo.E)}) = **${E.toFixed(2)} V**`, why: 'Take the gap between the two rungs. Never multiply E° by a coefficient: a volt is a price per charge.', ask: ask('What is E° of the cell, in volts?', E, 'V', [{ value: hi.E + lo.E, say: 'You added the two table values. Subtract: cathode − anode.' }, { value: (n / hi.z) * hi.E - (n / lo.z) * lo.E, say: 'You multiplied the potentials by the coefficients. Volts are never multiplied.' }], { show: E.toFixed(2), tol: 0.01 }) },
      { title: 'Count the electrons', op: 'make them match', gives: `n = ${n}`, work: `${each}. The smallest number that fits both is **${n}**.`, why: 'Every electron given must be taken. n is how many move in the balanced reaction.', ask: ask('How many electrons move in the balanced reaction?', n, '', hi.z === lo.z ? [] : [{ value: hi.z, say: `${each}. Find a number that fits both.` }, { value: lo.z, say: `${each}. Find a number that fits both.` }, { value: hi.z + lo.z, say: 'Don’t add them. Find the smallest number both divide into.' }]) },
      { title: 'Turn volts into energy', op: '× −nF', gives: `${n3(G)} kJ/mol`, work: `ΔG° = −nFE° = −${n} × 96.5 kJ × ${E.toFixed(2)} ≈ **${n3(G)} kJ/mol**`, why: 'n × F is the charge that moves, and charge × volts is energy. The minus says that the battery gives it away.' },
    ],
    answer: ask('What is ΔG°, in kJ/mol?', G, 'kJ/mol', [{ value: -96.5 * E, say: `You left out n. ${n} electrons move.` }, ...(hi.z === lo.z ? [] : [{ value: -Math.max(hi.z, lo.z) * 96.5 * E, say: `The electrons must match on both sides: n = ${n}.` }]), { value: -n * 96.5 * (hi.E + lo.E), say: 'You added the potentials. The cell voltage is cathode − anode.' }]),
    sense: 'A battery that runs by itself has a positive E° and a negative ΔG°. The signs are always opposite.',
  }
}

function nernst(p: { cell: string; E: number; up: [ion: string, M: number]; down: [ion: string, M: number] }): Problem {
  const log = Math.round(Math.log10(p.up[1] / p.down[1]))
  const shift = 0.03 * log
  const E = p.E - shift
  const Q = 10 ** log
  const s = (v: number) => v.toFixed(2).replace('-', '−')
  return {
    text: `The battery ${p.cell} has E° = ${p.E.toFixed(2)} V, and 2 electrons move. Now ${p.up[0]} is ${n3(p.up[1])} M and ${p.down[0]} is ${n3(p.down[1])} M. What voltage does it give? (Use E = E° − (0.06 ÷ n) × log Q.)`,
    have: `E° = ${p.E.toFixed(2)} V, two concentrations`,
    steps: [
      { title: 'Write Q', op: 'products ÷ reactants', gives: `Q = ${n3(Q)}`, work: `Q = [${p.up[0]}] ÷ [${p.down[0]}] = ${n3(p.up[1])} ÷ ${n3(p.down[1])} = **${n3(Q)}**`, why: `${p.up[0]} is made and ${p.down[0]} is used up. Solid metals don’t count.`, ask: ask('What is Q?', Q, '', [{ value: 1 / Q, say: `It is upside down. ${p.up[0]} is the product, so it goes on top.` }], { show: n3(Q) }) },
      { title: 'Take the log', op: 'log Q', gives: `log Q = ${s(log).replace('.00', '')}`, work: `log ${n3(Q)} = **${s(log).replace('.00', '')}**`, why: 'For a power of ten, the log is just the exponent.', ask: ask('What is log Q?', log, '', [], { show: s(log).replace('.00', '') }) },
      { title: 'Find the change', op: '× 0.06 ÷ 2', gives: `${s(shift)} V`, work: `(0.06 ÷ 2) × ${paren(s(log).replace('.00', ''))} = **${s(shift)} V**`, why: 'A factor of ten changes the voltage by 0.06 V, shared by the electrons that move.', ask: ask('What is (0.06 ÷ n) × log Q, in volts?', shift, 'V', [{ value: 2 * shift, say: 'Divide by n: 2 electrons move.' }], { show: s(shift) }) },
      { title: 'Take it off E°', op: `${p.E.toFixed(2)} − (…)`, gives: `${s(E)} V`, work: `${p.E.toFixed(2)} − ${paren(s(shift))} = **${s(E)} V**`, why: log > 0 ? 'Lots of product pushes back, so the voltage drops.' : 'Lots of reactant pushes forward, so the voltage rises.' },
    ],
    answer: ask('What voltage does it give, in volts?', E, 'V', [{ value: p.E + shift, say: 'It moved the wrong way. Check Q, then subtract.' }, { value: p.E - 2 * shift, say: 'You forgot to divide 0.06 by the 2 electrons.' }, { value: p.E, say: 'That is E°, for 1 M everywhere. These concentrations change it.' }], { show: s(E), tol: 0.005 }),
    sense: log > 0 ? 'More product than reactant: the answer must be below E°.' : 'More reactant than product: the answer must be above E°.',
  }
}

function plating(p: { text: string; A: number; s: number; ion: string; n: number; M: number; metal: string }): Problem {
  const C = p.A * p.s
  const e = C / 1e5
  const mol = e / p.n
  const g = mol * p.M
  return {
    text: `${p.text} (Use 100,000 C for a mole of electrons. ${p.metal} is ${p.M} g/mol.)`,
    have: `${p.A} A, ${n3(p.s)} s`,
    steps: [
      { title: 'Current to charge', op: `× ${n3(p.s)} s`, gives: `${n3(C)} C`, work: `${p.A} A × ${n3(p.s)} s = **${n3(C)} C**`, why: 'An ampere is a coulomb per second.', ask: ask('How much charge flows, in coulombs?', C, 'C', [], { show: n3(C) }) },
      { title: 'Charge to electrons', op: '÷ 100,000 C/mol', gives: `${n3(e)} mol e⁻`, work: `${n3(C)} ÷ 100,000 = **${n3(e)} mol e⁻**`, why: 'F tells you how many coulombs one mole of electrons carries.', ask: ask('How many moles of electrons?', e, 'mol') },
      { title: 'Electrons to metal', op: `÷ ${p.n}`, gives: `${n3(mol)} mol`, work: `${p.ion} + ${p.n > 1 ? p.n : ''}e⁻ → ${p.metal}, so ${n3(e)} ÷ ${p.n} = **${n3(mol)} mol**`, why: `Each ${p.ion} needs ${p.n} electron${p.n > 1 ? 's' : ''} to become metal.`, ask: ask('How many moles of metal?', mol, 'mol', [{ value: e * p.n, say: `You multiplied. ${p.n} electrons make only one atom, so divide.` }]) },
      { title: 'Moles to grams', op: `× ${p.M} g/mol`, gives: `${n3(g)} g`, work: `${n3(mol)} × ${p.M} = **${n3(g)} g**`, why: 'The usual last step: molar mass.' },
    ],
    answer: ask(`How many grams of ${p.metal} form?`, g, 'g', [{ value: e * p.M, say: `You skipped the electrons per atom: each ${p.ion} takes ${p.n}.` }, { value: e * p.n * p.M, say: `Divide by ${p.n}, don’t multiply. It takes several electrons to make one atom.` }]),
    sense: 'A few amperes for less than two hours give only grams of metal, never kilograms.',
  }
}

function membrane(p: { text: string; ion: string; z: number; out: number; in: number; hint?: string }): Problem {
  const ratio = p.out / p.in
  const log = Number(Math.log10(ratio).toFixed(1))
  const per = 60 / p.z
  const E = per * log
  const L = n3(log)
  return {
    text: `${p.text} At what voltage is ${p.ion} in balance? (Use E = (60 mV ÷ z) × log(out ÷ in).${p.hint ? ` ${p.hint}` : ''})`,
    have: `out ${n3(p.out)} mM, in ${n3(p.in)} mM`,
    steps: [
      { title: 'Divide outside by inside', op: 'out ÷ in', gives: `ratio ${n3(ratio)}`, work: `${n3(p.out)} ÷ ${n3(p.in)} = **${n3(ratio)}**`, why: 'The formula asks how much more there is outside. Below 1 means more inside.', ask: ask('What is out ÷ in?', ratio, '', [{ value: 1 / ratio, say: 'It is upside down. The outside goes on top.' }], { show: n3(ratio) }) },
      { title: 'Take the log', op: 'log', gives: `log = ${L}`, work: `log ${n3(ratio)} = **${L}**`, why: 'Numbers below 1 have a negative log. That is where the minus of a nerve cell comes from.', ask: ask('What is the log of that?', log, '', [], { show: L }) },
      { title: 'Mind the charge of the ion', op: '60 ÷ z', gives: `${n3(per)} mV per factor 10`, work: `${p.ion} has z = ${p.z > 0 ? '+' : '−'}${Math.abs(p.z)}, so 60 ÷ ${paren(n3(p.z))} = **${n3(per)} mV**`, why: 'A double charge feels the voltage twice as much. A minus ion turns the sign around.', ask: ask('What is 60 ÷ z, in mV?', per, 'mV', [], { show: n3(per) }) },
      { title: 'Multiply', op: '× log', gives: `${n3(E)} mV`, work: `${n3(per)} × ${paren(L)} = **${n3(E)} mV**`, why: 'This is the voltage at which pull and push on the ion cancel.' },
    ],
    answer: ask('What is the balance voltage, in mV?', E, 'mV', Math.abs(p.z) === 1 ? [] : [{ value: 60 * log, say: `You left out the charge. ${p.ion} has z = ${p.z}, so divide by it.` }, { value: 60 * p.z * log, say: 'Divide by z, don’t multiply.' }]),
    sense: 'Ask what the cell’s inside must be to hold the ion back. A plus ion crowded inside needs a negative inside.',
  }
}

const Cu: Half = { ion: 'Cu²⁺', metal: 'Cu', E: 0.34, z: 2 }
const Zn: Half = { ion: 'Zn²⁺', metal: 'Zn', E: -0.76, z: 2 }
const Ag: Half = { ion: 'Ag⁺', metal: 'Ag', E: 0.8, z: 1 }
const Fe: Half = { ion: 'Fe²⁺', metal: 'Fe', E: -0.44, z: 2 }
const Al: Half = { ion: 'Al³⁺', metal: 'Al', E: -1.66, z: 3 }

export const ELECTRICITY: Skill[] = [
  {
    id: 'coulomb-force', code: '4C.1', lesson: '4C.1-3', title: 'Force between two charges', emoji: '🧲',
    spot: 'You get two charges and the distance between them.',
    first: first(['Put everything in coulombs and meters', 'Then k × q₁ × q₂ ÷ r² does the rest.'], ['Add the two charges', 'The force depends on their product, not their sum.'], ['Divide the charges by each other', 'Both make the force bigger, so they are multiplied.'], ['Find the voltage', 'There is no voltage here. Two charges and a distance mean Coulomb’s law.']),
    problems: [
      coulomb({ text: 'Two small balls carry +2 µC and +3 µC. They are 30 cm apart. How strongly do they repel each other?', q1: 2, q2: 3, cm: 30 }),
      coulomb({ text: 'A +4 µC ball hangs 60 cm from a −5 µC ball. How strongly do they attract each other?', q1: 4, q2: 5, cm: 60 }),
      coulomb({ text: 'Charges of +1 µC and +8 µC sit 20 cm apart. How large is the force on each?', q1: 1, q2: 8, cm: 20 }),
      coulomb({ text: 'Two balls each carry −5 µC and are 50 cm apart. How large is the force between them?', q1: 5, q2: 5, cm: 50 }),
      coulomb({ text: 'A −6 µC and a +2 µC charge are only 10 cm apart. How strong is the pull?', q1: 6, q2: 2, cm: 10 }),
    ],
  },
  {
    id: 'plate-force', code: '4C.1', lesson: '4C.1-5', title: 'Force between charged plates', emoji: '🥪',
    spot: 'You get a voltage across a gap, and a charge inside it.',
    first: first(['Find the field: voltage ÷ gap', 'With the field you get the force on any charge.'], ['Use Coulomb’s law, k × q₁ × q₂ ÷ r²', 'That is for two point charges. Between plates the field is even.'], ['Multiply the voltage by the gap', 'The field is in volts per meter, so divide.'], ['Find the resistance of the gap', 'No current flows here.']),
    problems: [
      plates({ text: 'Two plates 3 mm apart are on a 600 V supply. A speck of dust between them carries 2 nC. What force does it feel?', V: 600, d: 3e-3, dw: '3 mm', q: 2e-9, qw: '2 nC' }),
      plates({ text: 'In a cell sorter, two plates 4 mm apart have 120 V across them. A droplet carries 5 nC. What force pushes it sideways?', V: 120, d: 4e-3, dw: '4 mm', q: 5e-9, qw: '5 nC' }),
      plates({ text: 'An electron (1.6 × 10⁻¹⁹ C) is between two plates 5 cm apart with 1,000 V across them. How large is the force on it?', V: 1000, d: 0.05, dw: '5 cm', q: E0, qw: '1.6 × 10⁻¹⁹ C' }),
      plates({ text: 'A 90 V battery is joined to two plates 3 mm apart. A bead between them carries 4 µC. What force does it feel?', V: 90, d: 3e-3, dw: '3 mm', q: 4e-6, qw: '4 µC' }),
      plates({ text: 'A cell membrane is 7 nm thick with 0.07 V across it. What force does a Na⁺ ion (1.6 × 10⁻¹⁹ C) feel inside a channel?', V: 0.07, d: 7e-9, dw: '7 nm', q: E0, qw: '1.6 × 10⁻¹⁹ C' }),
    ],
  },
  {
    id: 'volts-to-speed', code: '4C.1', lesson: '4C.1-6', title: 'From voltage to speed', emoji: '🚀',
    spot: 'A charge starts at rest and is sped up by a voltage.',
    first: first(['Find the energy: charge × voltage', 'All of it turns into ½mv².'], ['Find the force on it', 'You don’t know the distance. Energy goes straight to the speed.'], ['Divide the voltage by the mass', 'A volt is energy per charge, so bring in the charge.'], ['Use v = distance ÷ time', 'It speeds up all the way, and you have neither distance nor time.']),
    problems: [
      gun({ text: 'A proton starts at rest and is sped up by 200 V. How fast does it get?', q: E0, m: 1.6e-27, V: 200 }),
      gun({ text: 'In a mass spectrometer, an H⁺ ion is sped up from rest by 5,000 V. How fast does it leave?', q: E0, m: 1.6e-27, V: 5000 }),
      gun({ text: 'An α particle starts at rest and is sped up by 900 V. How fast does it get?', q: 3.2e-19, m: 6.4e-27, V: 900 }),
      gun({ text: 'A charged bead starts at rest and crosses 100 V in a vacuum. How fast does it get?', q: 2e-6, m: 4e-6, V: 100 }),
      gun({ text: 'A tiny charged drop starts at rest and is sped up by 1,000 V. How fast does it get?', q: 8e-9, m: 4e-6, V: 1000 }),
    ],
  },
  {
    id: 'current-heat', code: '4C.2', lesson: '4C.2-2', title: 'Current, power and heat', emoji: '🔥',
    spot: 'You get a voltage, a resistance and a time.',
    first: first(['Find the current with V ÷ R', 'Then power is I × V, and heat is power × time.'], ['Multiply the voltage by the resistance', 'V × R has no meaning here. Ohm’s law gives I = V ÷ R.'], ['Multiply the resistance by the time', 'A resistance alone makes no heat. You need the current first.'], ['Divide the voltage by the time', 'Nothing in this problem is volts per second.']),
    problems: [
      heat({ text: 'A 6 Ω heating wire is on a 12 V battery for 10 seconds. How much heat does it give off?', V: 12, R: 6, t: 10, tw: '10 s' }),
      heat({ text: 'A 60 Ω heating pad is plugged into 120 V for 5 minutes. How much heat does it give off?', V: 120, R: 60, t: 300, tw: '5 min' }),
      heat({ text: 'An 18 Ω resistor is on a 9 V battery for 20 seconds. How much heat does it give off?', V: 9, R: 18, t: 20, tw: '20 s' }),
      heat({ text: 'A 40 Ω kettle runs on 240 V for 1 minute. How much heat goes into the water?', V: 240, R: 40, t: 60, tw: '1 min' }),
      heat({ text: 'A small lamp of 1.5 Ω runs on 3 V for 2 minutes. How much energy does it use?', V: 3, R: 1.5, t: 120, tw: '2 min' }),
    ],
  },
  {
    id: 'mixed-circuit', code: '4C.2', lesson: '4C.2-3', title: 'Peel a mixed circuit', emoji: '🧅',
    spot: 'Some resistors sit side by side, and another one is in a row with them.',
    first: first(['Turn the parallel pair into one resistor', 'Work from the inside out. After that it is a simple series circuit.'], ['Add all the resistors', 'Only resistors in a row are added.'], ['Divide the voltage by the first resistor', 'The current depends on the whole circuit.'], ['Split the voltage equally between them', 'Voltage is shared by size, and only in series.']),
    problems: [
      peel({ text: 'What current does the battery deliver?', a: 6, b: 3, c: 4, V: 12 }),
      peel({ text: 'What current does the battery deliver?', a: 12, b: 4, c: 6, V: 27 }),
      peel({ text: 'What is the voltage **across the pair**?', a: 10, b: 10, c: 10, V: 30, pair: true }),
      peel({ text: 'What current does the battery deliver?', a: 20, b: 5, c: 8, V: 6 }),
      peel({ text: 'What is the voltage **across the pair**?', a: 30, b: 15, c: 20, V: 9, pair: true }),
    ],
  },
  {
    id: 'capacitor-energy', code: '4C.2', lesson: '4C.2-5', title: 'Energy in a capacitor', emoji: '⚡',
    spot: 'You get a capacitance in µF and a voltage.',
    first: first(['Write the capacitance in farads', 'Then Q = CV and U = ½QV work.'], ['Divide the voltage by the capacitance', 'Capacitance is coulombs per volt, so multiply them.'], ['Use V = I × R', 'That is for resistors.'], ['Double the voltage', 'The factor in the energy is ½, and it comes at the end.']),
    problems: [
      flash({ text: 'A defibrillator charges a 32 µF capacitor to 5,000 V. How much energy is stored?', uF: 32, V: 5000 }),
      flash({ text: 'A camera flash charges a 100 µF capacitor to 200 V. How much energy is stored?', uF: 100, V: 200 }),
      flash({ text: 'A 6 µF capacitor is charged to 100 V. How much energy does it hold?', uF: 6, V: 100 }),
      flash({ text: 'A lab pulse source holds 20 µF at 3,000 V. How much energy is stored?', uF: 20, V: 3000 }),
      flash({ text: 'A 500 µF capacitor in a small sensor is charged to 20 V. How much energy does it hold?', uF: 500, V: 20 }),
    ],
  },
  {
    id: 'magnet-circle', code: '4C.3', lesson: '4C.3-3', title: 'A charge circling in a magnet', emoji: '🌀',
    spot: 'A charge flies straight across a magnetic field.',
    first: first(['Set the magnetic force equal to mv² ÷ r', 'The magnet is what holds the circle.'], ['Set the magnetic force equal to mg', 'It isn’t held up against gravity. It is being turned.'], ['Work out how much work the magnet does', 'A magnetic force does no work at all.'], ['Find the voltage of the magnet', 'A magnet has a field in tesla, not a voltage.']),
    problems: [
      circle({ text: 'A proton flies at 2.0 × 10⁶ m/s straight across a field of 0.5 T.', m: 1.6e-27, q: E0, v: 2e6, B: 0.5 }),
      circle({ text: 'A proton flies at 4.0 × 10⁶ m/s straight across a field of 2 T.', m: 1.6e-27, q: E0, v: 4e6, B: 2 }),
      circle({ text: 'An α particle flies at 1.0 × 10⁶ m/s straight across a field of 0.1 T.', m: 6.4e-27, q: 3.2e-19, v: 1e6, B: 0.1 }),
      circle({ text: 'An electron flies at 3.2 × 10⁷ m/s straight across a field of 0.01 T.', m: 9e-31, q: E0, v: 3.2e7, B: 0.01 }),
      circle({ text: 'A Na⁺ ion in a mass spectrometer flies at 2.0 × 10⁴ m/s straight across a field of 0.5 T.', m: 4e-26, q: E0, v: 2e4, B: 0.5 }),
    ],
  },
  {
    id: 'battery-energy', code: '4C.4', lesson: '4C.4-3', title: 'From two metals to ΔG°', emoji: '🔋',
    spot: 'You get two reduction potentials and must find the voltage or the energy.',
    first: first(['See which has the higher reduction potential', 'That one takes the electrons. It is the cathode.'], ['Add the two potentials', 'Both are written as reductions, but one runs backwards. So take the difference.'], ['Multiply each potential by its coefficient', 'Volts are per charge. They are never multiplied.'], ['Look for the heavier metal', 'Mass has nothing to do with it.']),
    problems: [cell({ hi: Cu, lo: Zn, n: 2 }), cell({ hi: Ag, lo: Cu, n: 2 }), cell({ hi: Ag, lo: Zn, n: 2 }), cell({ hi: Cu, lo: Fe, n: 2 }), cell({ hi: Cu, lo: Al, n: 6 })],
  },
  {
    id: 'nernst-battery', code: '4C.4', lesson: '4C.4-4', title: 'A battery that isn’t at 1 M', emoji: '🪫',
    spot: 'You get E° and concentrations that are not 1 M.',
    first: first(['Write Q: products over reactants', 'Its log tells you how far the voltage moves, and which way.'], ['Multiply E° by the concentrations', 'Concentration enters through a log, as a small correction.'], ['Look up a new E°', 'E° never changes. Only E does.'], ['Set the voltage to zero', 'That is only true once the battery is dead, at Q = K.']),
    problems: [
      nernst({ cell: 'Zn + Cu²⁺ → Zn²⁺ + Cu', E: 1.1, up: ['Zn²⁺', 1], down: ['Cu²⁺', 0.01] }),
      nernst({ cell: 'Zn + Cu²⁺ → Zn²⁺ + Cu', E: 1.1, up: ['Zn²⁺', 0.01], down: ['Cu²⁺', 1] }),
      nernst({ cell: 'Zn + Fe²⁺ → Zn²⁺ + Fe', E: 0.32, up: ['Zn²⁺', 1], down: ['Fe²⁺', 0.0001] }),
      nernst({ cell: 'Mg + Zn²⁺ → Mg²⁺ + Zn', E: 1.61, up: ['Mg²⁺', 0.001], down: ['Zn²⁺', 1] }),
      nernst({ cell: 'Fe + Cu²⁺ → Fe²⁺ + Cu', E: 0.78, up: ['Fe²⁺', 0.1], down: ['Cu²⁺', 0.001] }),
    ],
  },
  {
    id: 'electroplating', code: '4C.4', lesson: '4C.4-5', title: 'Plating metal with a current', emoji: '🥄',
    spot: 'You get amperes and a time, and must find grams of metal.',
    first: first(['Multiply the current by the time', 'That is the charge, and charge counts electrons.'], ['Multiply the current by the molar mass', 'Grams come last, after you know the moles of metal.'], ['Divide the time by the current', 'Coulombs are amperes × seconds.'], ['Find E° of the metal', 'The voltage doesn’t tell you how much metal forms. The charge does.']),
    problems: [
      plating({ text: 'A current of 5 A runs through a Cu²⁺ solution for 2,000 s. How much copper lands on the cathode?', A: 5, s: 2000, ion: 'Cu²⁺', n: 2, M: 64, metal: 'Cu' }),
      plating({ text: 'A spoon is plated in a Cr³⁺ bath at 6 A for 5,000 s. How much chromium does it gain?', A: 6, s: 5000, ion: 'Cr³⁺', n: 3, M: 52, metal: 'Cr' }),
      plating({ text: 'A ring is plated in an Ag⁺ bath at 2 A for 5,000 s. How much silver does it gain?', A: 2, s: 5000, ion: 'Ag⁺', n: 1, M: 108, metal: 'Ag' }),
      plating({ text: 'Molten Al³⁺ is reduced at 10 A for 3,000 s. How much aluminum forms?', A: 10, s: 3000, ion: 'Al³⁺', n: 3, M: 27, metal: 'Al' }),
      plating({ text: 'A nail is plated in a Zn²⁺ bath at 4 A for 1,000 s. How much zinc does it gain?', A: 4, s: 1000, ion: 'Zn²⁺', n: 2, M: 65, metal: 'Zn' }),
    ],
  },
  {
    id: 'membrane-voltage', code: '4C.5', lesson: '4C.5-1', title: 'Balance voltage of an ion', emoji: '🧠',
    spot: 'You get an ion’s concentration inside and outside a cell.',
    first: first(['Divide the outside by the inside', 'The log of that ratio sets the voltage and its sign.'], ['Subtract the inside from the outside', 'The voltage depends on the ratio, not on the difference.'], ['Add the two concentrations', 'It is about how unequal the two sides are.'], ['Multiply by the pump’s 3 Na⁺ and 2 K⁺', 'The pump builds the difference. The balance voltage of one ion comes from its ratio.']),
    problems: [
      membrane({ text: 'A cell has 140 mM K⁺ inside and 14 mM outside.', ion: 'K⁺', z: 1, out: 14, in: 140 }),
      membrane({ text: 'A cell has 12 mM Na⁺ inside and 120 mM outside.', ion: 'Na⁺', z: 1, out: 120, in: 12 }),
      membrane({ text: 'A cell has 10 mM Cl⁻ inside and 100 mM outside.', ion: 'Cl⁻', z: -1, out: 100, in: 10 }),
      membrane({ text: 'A cell has 0.0001 mM Ca²⁺ inside and 1 mM outside.', ion: 'Ca²⁺', z: 2, out: 1, in: 0.0001 }),
      membrane({ text: 'A cell has 100 mM K⁺ inside and 5 mM outside.', ion: 'K⁺', z: 1, out: 5, in: 100, hint: 'log 0.05 ≈ −1.3.' }),
    ],
  },
]
