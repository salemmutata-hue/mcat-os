import { n3, sci, signed } from '../format'
import type { Problem, Skill, Step } from '../types'

/** 4E.5: units, moles, formulas, recipes and oxidation numbers. Original problems with friendly numbers. */

const NA = 6e23

function dose(p: { who: string; lb: number; mgkg: number; conc: number }): Problem {
  const kg = p.lb / 2.2
  const mg = kg * p.mgkg
  const ml = mg / p.conc
  return {
    text: `${p.who} weighs ${p.lb} lb. A made-up medicine is given at ${p.mgkg} mg per kg of body mass, and the bottle holds ${p.conc} mg in every mL. How many mL is one dose? (1 kg = 2.2 lb.)`,
    have: `${p.lb} lb`,
    steps: [
      { title: 'Pounds to kilograms', op: '÷ 2.2 lb/kg', gives: `${n3(kg)} kg`, work: `$$${p.lb}\\ \\text{lb} \\times \\frac{1\\ \\text{kg}}{2.2\\ \\text{lb}} = ${n3(kg)}\\ \\text{kg}$$`, why: 'The dose is per kilogram, so pounds have to go. Put lb on the bottom so that it cancels.', ask: { kind: 'number', q: 'What is the mass in kg?', value: kg, show: `${n3(kg)} kg`, unit: 'kg', slips: [{ value: p.lb * 2.2, say: 'You multiplied by 2.2. A kilogram is heavier than a pound, so there must be fewer of them.' }] } },
      { title: 'Kilograms to milligrams of medicine', op: `× ${p.mgkg} mg/kg`, gives: `${n3(mg)} mg`, work: `$$${n3(kg)}\\ \\text{kg} \\times \\frac{${p.mgkg}\\ \\text{mg}}{1\\ \\text{kg}} = ${n3(mg)}\\ \\text{mg}$$`, why: '“mg per kg” is a conversion factor: kg cancels and mg are left.', ask: { kind: 'number', q: 'How many mg of medicine is that?', value: mg, show: `${n3(mg)} mg`, unit: 'mg' } },
      { title: 'Milligrams to milliliters', op: `÷ ${p.conc} mg/mL`, gives: `${n3(ml)} mL`, work: `$$${n3(mg)}\\ \\text{mg} \\times \\frac{1\\ \\text{mL}}{${p.conc}\\ \\text{mg}} = ${n3(ml)}\\ \\text{mL}$$`, why: 'Turn the concentration over so that mg cancels.' },
    ],
    answer: { kind: 'number', q: 'How many mL?', value: ml, show: `${n3(ml)} mL`, unit: 'mL', slips: [{ value: (p.lb * p.mgkg) / p.conc, say: 'You used pounds as if they were kilograms. Change the mass to kg first.' }, { value: ml * p.conc ** 2, say: 'You multiplied by the concentration. Then mg doesn’t cancel, so turn it over.' }, { value: ml * 2.2 ** 2, say: 'You multiplied by 2.2 instead of dividing. A mass in kg is a smaller number than in lb.' }] },
    sense: 'Write only the units and cancel them: lb → kg → mg → mL. If mL is what is left, the setup is right.',
  }
}

function count(p: { text: string; g: number; M: number; f: string; per: number; what: string }): Problem {
  const mol = p.g / p.M
  const units = mol * NA
  const value = units * p.per
  const steps: Step[] = [
    { title: 'Grams to moles', op: `÷ ${p.M} g/mol`, gives: `${n3(mol)} mol`, work: `$$\\frac{${p.g}\\ \\text{g}}{${p.M}\\ \\text{g/mol}} = ${n3(mol)}\\ \\text{mol}$$`, why: 'A scale gives grams, but particles are counted through moles. Always go to moles first.', ask: { kind: 'number', q: `How many moles of ${p.f}?`, value: mol, show: `${n3(mol)} mol`, unit: 'mol', slips: [{ value: p.M / p.g, say: 'It is upside down. Grams go on top, so that grams cancel.' }, { value: p.g * p.M, say: 'Divide by the molar mass. Multiplying gives g²/mol, which means nothing.' }] } },
    { title: 'Moles to molecules', op: '× 6.0 × 10²³', gives: `${sci(units)} molecules`, work: `${n3(mol)} × 6.0 × 10²³ = **${sci(units)} molecules**`, why: 'One mole is always 6.0 × 10²³ things.', ask: p.per > 1 ? { kind: 'number', q: 'How many molecules?', value: units, show: sci(units) } : undefined },
  ]
  if (p.per > 1) steps.push({ title: `Molecules to ${p.what}`, op: `× ${p.per} per molecule`, gives: `${sci(value)} atoms`, work: `Each ${p.f} has ${p.per}, so ${p.per} × ${sci(units)} = **${sci(value)} ${p.what}**`, why: `The question asks for atoms, not molecules. Read the subscripts in ${p.f}.` })
  return {
    text: `${p.text} (Use 6.0 × 10²³ per mole.)`,
    have: `${p.g} g ${p.f}`,
    steps,
    answer: { kind: 'number', q: `How many ${p.what}?`, value, show: sci(value), slips: [...(p.per > 1 ? [{ value: units, say: `That is the number of molecules. Each one has ${p.per} of the atoms you want.` }] : []), { value: mol, say: 'That is the number of moles. Multiply by 6.0 × 10²³.' }, { value: p.g * NA, say: 'You skipped the molar mass. Change grams to moles first.' }] },
    sense: 'A count of particles in something you can weigh is always enormous: near 10²³.',
  }
}

function solution(p: { text: string; ml: number; M: number; f: string; mm: number; ion?: { name: string; per: number } }): Problem {
  const L = p.ml / 1000
  const mol = L * p.M
  const salt = mol / (p.ion?.per ?? 1)
  const g = salt * p.mm
  const steps: Step[] = [
    { title: 'Milliliters to liters', op: '÷ 1,000', gives: `${n3(L)} L`, work: `${n3(p.ml)} mL = **${n3(L)} L**`, why: 'Molarity is moles per liter, so the volume must be in liters.', ask: { kind: 'number', q: 'What is the volume in liters?', value: L, show: `${n3(L)} L`, unit: 'L' } },
    { title: 'Liters to moles', op: `× ${p.M} mol/L`, gives: `${n3(mol)} mol${p.ion ? ` ${p.ion.name}` : ''}`, work: `$$${n3(L)}\\ \\text{L} \\times ${p.M}\\ \\tfrac{\\text{mol}}{\\text{L}} = ${n3(mol)}\\ \\text{mol}$$`, why: 'Liters cancel, and moles are left.', ask: { kind: 'number', q: `How many moles${p.ion ? ` of ${p.ion.name}` : ''} are needed?`, value: mol, show: `${n3(mol)} mol`, unit: 'mol' } },
  ]
  if (p.ion) steps.push({ title: 'Ions to formula units', op: `÷ ${p.ion.per}`, gives: `${n3(salt)} mol ${p.f}`, work: `Each ${p.f} gives ${p.ion.per} ${p.ion.name}, so ${n3(mol)} ÷ ${p.ion.per} = **${n3(salt)} mol**`, why: 'You weigh the salt, not the ion. One unit of the salt brings several ions.' })
  steps.push({ title: 'Moles to grams', op: `× ${p.mm} g/mol`, gives: `${n3(g)} g`, work: `${n3(salt)} mol × ${p.mm} g/mol = **${n3(g)} g**`, why: 'A balance reads grams, so finish with the molar mass.' })
  return {
    text: p.text,
    have: `${n3(p.ml)} mL at ${p.M} M`,
    steps,
    answer: { kind: 'number', q: `How many grams of ${p.f}?`, value: g, show: `${n3(g)} g`, unit: 'g', slips: [{ value: p.M * p.mm, say: 'That is for a whole liter. Use the volume you were given.' }, ...(p.ion ? [{ value: mol * p.mm, say: `Each ${p.f} gives ${p.ion.per} ions, so you need fewer moles of the salt.` }] : []), { value: (p.M / L) * p.mm, say: 'You divided by the volume. Moles = molarity × liters.' }] },
    sense: `A full liter at ${p.M} M would need ${n3((p.M * p.mm) / (p.ion?.per ?? 1))} g. You are making ${n3(L)} of a liter.`,
  }
}

type El = [sym: string, percent: number, aw: number]
function formula(p: { lead: string; els: El[]; ratio: number[]; M?: number }): Problem {
  const moles = p.els.map(([, x, aw]) => x / aw)
  const small = Math.min(...moles)
  const rough = moles.map((m) => m / small)
  const write = (r: number[]) => p.els.map(([s], i) => `${s}${r[i] > 1 ? [...String(r[i])].map((d) => '₀₁₂₃₄₅₆₇₈₉'[Number(d)]).join('') : ''}`).join('')
  const times = Math.round(p.ratio[0] / rough[0])
  const unit = p.els.reduce((s, [, , aw], i) => s + aw * p.ratio[i], 0)
  const k = p.M ? Math.round(p.M / unit) : 1
  const empirical = write(p.ratio)
  const final = write(p.ratio.map((r) => r * k))
  const [s0, x0, a0] = p.els[0]
  const list = (r: number[]) => r.join(' : ')
  const names = p.els.map(([s]) => s).join(' : ')
  const flip = [...p.ratio].reverse()
  const byMass = p.els.map(([, x]) => Math.round(x / Math.min(...p.els.map((e) => e[1]))))
  const others = [flip, byMass, p.ratio.map(() => 1), p.ratio.map((r, i) => (i ? r : r + 1)), p.ratio.map((r, i) => (i ? r + 1 : r))]
  // 2 : 2 is 1 : 1 again, so compare them scaled to the first number.
  const scaled = (r: number[]) => list(r.map((x) => Number((x / r[0]).toFixed(3))))
  const wrong = others.filter((r, i) => scaled(r) !== scaled(p.ratio) && others.findIndex((x) => scaled(x) === scaled(r)) === i).slice(0, 3).map(list)
  const steps: Step[] = [
    { title: 'Pretend you have 100 g', op: '% → g', gives: p.els.map(([s, x]) => `${n3(x)} g ${s}`).join(', '), work: `In 100 g there are ${p.els.map(([s, x]) => `**${n3(x)} g ${s}**`).join(', ')}.`, why: 'Any amount works, because the recipe is the same. 100 g turns percent straight into grams.' },
    { title: 'Grams to moles', op: '÷ atomic weight', gives: p.els.map(([s], i) => `${n3(moles[i])} mol ${s}`).join(', '), work: p.els.map(([s, x, aw], i) => `${s}: ${n3(x)} ÷ ${aw} = **${n3(moles[i])}**`).join('. '), why: 'A formula counts atoms, not grams. Divide each by its own atomic weight.', ask: { kind: 'number', q: `How many moles of ${s0}? (${n3(x0)} g, ${a0} g/mol)`, value: moles[0], show: `${n3(moles[0])} mol`, unit: 'mol' } },
    { title: 'Divide by the smallest', op: `÷ ${n3(small)}${times > 1 ? `, then × ${times}` : ''}`, gives: `${names} = ${list(p.ratio)}`, work: `${moles.map((m) => `${n3(m)} ÷ ${n3(small)}`).join(', ')} gives ${times > 1 ? `${rough.map((r) => n3(r, 2)).join(' : ')}. That isn’t whole, so multiply by ${times}: ` : ''}**${list(p.ratio)}**, which is ${empirical}`, why: times > 1 ? 'Never round a half. Multiply everything until all the numbers are whole.' : 'The smallest becomes 1, and the others fall in line.', ask: { kind: 'pick', q: `What is the whole-number ratio ${names}?`, options: [list(p.ratio), ...wrong], why: ['Moles divided by the smallest, and made whole.', ...wrong.map((w) => (w === list(byMass) ? 'That is the ratio of grams. Use moles.' : 'Divide each number of moles by the smallest one and look again.'))] } },
  ]
  if (p.M) steps.push({ title: 'Scale up to the real molecule', op: `× ${k}`, gives: final, work: `${empirical} weighs ${n3(unit)}. ${p.M} ÷ ${n3(unit)} = ${k}, so multiply by ${k}: **${final}**`, why: 'The empirical formula is only the ratio. The molar mass tells you how many copies are in one molecule.' })
  return {
    text: `${p.lead} It is ${p.els.map(([s, x]) => `${n3(x)}% ${s}`).join(', ').replace(/, ([^,]*)$/, ' and $1')} by mass${p.M ? `, and its molar mass is ${p.M} g/mol. What is its **molecular** formula?` : '. What is its **empirical** formula?'} (${p.els.map(([s, , aw]) => `${s} ${aw}`).join(', ')} g/mol.)`,
    have: p.els.map(([s, x]) => `${n3(x)}% ${s}`).join(', '),
    steps,
    answer: { kind: 'text', q: p.M ? 'What is the molecular formula?' : 'What is the empirical formula?', accept: [final], show: final, example: 'H2O', slips: [...(k > 1 ? [{ value: empirical, say: `That is the empirical formula. Its mass is ${n3(unit)}, but the molecule weighs ${p.M}.` }] : []), ...(times > 1 ? [{ value: write(rough.map((r) => Math.round(r))), say: 'You rounded a half. Multiply everything by 2 instead.' }, { value: write(rough.map((r) => Math.floor(r))), say: 'You rounded a half. Multiply everything by 2 instead.' }] : []), { value: write([...p.ratio].reverse()), say: 'The numbers are swapped between the elements.' }].filter((s, i, all) => s.value !== final && all.findIndex((x) => x.value === s.value) === i) },
    sense: p.M ? `Add up the atomic weights in ${final}: you get about ${p.M}.` : `Work backwards: in ${final}, ${p.els[0][0]} is about ${n3(p.els[0][1])}% of the mass.`,
  }
}

interface Sub { f: string; M: number; c: number }
function grams(p: { text: string; eq: string; a: Sub; g: number; b: Sub }): Problem {
  const { a, b } = p
  const mol = p.g / a.M
  const out = (mol * b.c) / a.c
  const value = out * b.M
  return {
    text: `${p.text} The balanced equation is ${p.eq}. (${a.f} is ${a.M} g/mol and ${b.f} is ${b.M} g/mol.)`,
    have: `${p.g} g ${a.f}`,
    steps: [
      { title: 'Grams to moles', op: `÷ ${a.M} g/mol`, gives: `${n3(mol)} mol ${a.f}`, work: `${p.g} ÷ ${a.M} = **${n3(mol)} mol ${a.f}**`, why: 'Coefficients count moles, never grams. So nothing can start before you are in moles.', ask: { kind: 'number', q: `How many moles of ${a.f}?`, value: mol, show: `${n3(mol)} mol`, unit: 'mol' } },
      { title: 'Use the recipe', op: `× ${b.c}/${a.c}`, gives: `${n3(out)} mol ${b.f}`, work: `$$${n3(mol)} \\times \\frac{${b.c}\\ \\text{mol wanted}}{${a.c}\\ \\text{mol given}} = ${n3(out)}\\ \\text{mol}$$`, why: `The equation turns ${a.c} ${a.f} into ${b.c} ${b.f}. What you want goes on top.`, ask: { kind: 'number', q: `How many moles of ${b.f}?`, value: out, show: `${n3(out)} mol`, unit: 'mol', slips: a.c === b.c ? [] : [{ value: (mol * a.c) / b.c, say: 'The ratio is upside down. What you want goes on top.' }, { value: mol, say: `Look at the coefficients: ${a.c} ${a.f} gives ${b.c} ${b.f}.` }] } },
      { title: 'Moles back to grams', op: `× ${b.M} g/mol`, gives: `${n3(value)} g ${b.f}`, work: `${n3(out)} × ${b.M} = **${n3(value)} g ${b.f}**`, why: 'Now use the molar mass of the substance you want, not of the one you started with.' },
    ],
    answer: { kind: 'number', q: `How many grams of ${b.f}?`, value, show: `${n3(value)} g`, unit: 'g', slips: [...(a.c === b.c ? [] : [{ value: mol * b.M, say: `You skipped the ratio: ${a.c} ${a.f} gives ${b.c} ${b.f}.` }, { value: ((mol * a.c) / b.c) * b.M, say: 'The mole ratio is upside down. What you want goes on top.' }]), { value: (p.g * b.c) / a.c, say: `You used the coefficients on grams, or the molar mass of ${a.f} twice. Go to moles, use the ratio, then use the molar mass of ${b.f}.` }].filter((s) => Math.abs(Number(s.value) / value - 1) > 0.05) },
    sense: 'Read the route out loud: grams → moles → moles → grams. Three moves, whatever the reaction.',
  }
}

function limiting(p: { eq: string; a: Sub & { g: number }; b: Sub & { g: number }; out: Sub; got: number }): Problem {
  const { a, b, out } = p
  const ma = a.g / a.M
  const mb = b.g / b.M
  const ra = ma / a.c
  const rb = mb / b.c
  const [lim, other, r, r2] = ra < rb ? [a, b, ra, rb] : [b, a, rb, ra]
  const mol = r * out.c
  const max = mol * out.M
  const value = (p.got / max) * 100
  return {
    text: `You mix ${a.g} g of ${a.f} (${a.M} g/mol) with ${b.g} g of ${b.f} (${b.M} g/mol): ${p.eq}. You collect ${p.got} g of ${out.f} (${out.M} g/mol). What is the percent yield?`,
    have: `${a.g} g ${a.f}, ${b.g} g ${b.f}`,
    steps: [
      { title: 'Both to moles', op: '÷ molar masses', gives: `${n3(ma)} mol and ${n3(mb)} mol`, work: `${a.f}: ${a.g} ÷ ${a.M} = **${n3(ma)} mol**. ${b.f}: ${b.g} ÷ ${b.M} = **${n3(mb)} mol**`, why: 'You can’t compare grams of two different things. Go to moles.', ask: { kind: 'number', q: `How many moles of ${b.f}?`, value: mb, show: `${n3(mb)} mol`, unit: 'mol' } },
      { title: 'Who runs out first?', op: '÷ coefficients', gives: `${lim.f} limits`, work: `${a.f}: ${n3(ma)} ÷ ${a.c} = ${n3(ra)}. ${b.f}: ${n3(mb)} ÷ ${b.c} = ${n3(rb)}. The smaller one, **${lim.f}**, runs out first.`, why: 'Dividing by the coefficient says how many batches each can make. The smallest number of batches wins.', ask: { kind: 'pick', q: 'Which one runs out first?', options: [lim.f, other.f, 'Neither: they match'], why: [`Moles ÷ coefficient is ${n3(r)}, the smaller of the two.`, `Its moles ÷ coefficient is ${n3(r2)}, which is more. The other runs out first.`, 'Divide each number of moles by its coefficient and compare.'] } },
      { title: 'The most you could make', op: `× ${out.c}, × ${out.M} g/mol`, gives: `${n3(max)} g at most`, work: `Take the number from ${lim.f}: ${n3(r)} × ${out.c} = ${n3(mol)} mol ${out.f}. Times ${out.M} g/mol = **${n3(max)} g**`, why: 'Only the limiting reactant counts from here on. This is the theoretical yield.', ask: { kind: 'number', q: `What is the theoretical yield, in g of ${out.f}?`, value: max, show: `${n3(max)} g`, unit: 'g', slips: [{ value: r2 * out.c * out.M, say: `You used ${other.f}. The one that runs out first sets the limit.` }] } },
      { title: 'Compare with what you got', op: `${p.got} ÷ max`, gives: `${n3(value)}%`, work: `${p.got} ÷ ${n3(max)} × 100 = **${n3(value)}%**`, why: 'Percent yield is what you got out of what was possible.' },
    ],
    answer: { kind: 'number', q: 'What is the percent yield?', value, show: `${n3(value)}%`, unit: '%', slips: [{ value: (p.got / (r2 * out.c * out.M)) * 100, say: `You based it on ${other.f}, which is in excess. ${lim.f} runs out first.` }, { value: 10000 / value, say: 'It is upside down. What you collected goes on top.' }] },
    sense: 'A yield above 100% would mean a mistake in the setup, or water left in the product.',
  }
}

function oxidation(p: { f: string; name: string; charge: number; el: string; n: number; known: [sym: string, count: number, ox: number][]; extra?: string }): Problem {
  const sum = p.known.reduce((s, [, c, o]) => s + c * o, 0)
  const rest = p.charge - sum
  const value = rest / p.n
  const each = p.known.map(([s, c, o]) => `${c} ${s} × ${signed(o)} = ${signed(c * o)}`).join(', ')
  return {
    text: `What is the oxidation number of ${p.el} in ${p.name}, ${p.f}?${p.extra ? ` ${p.extra}` : ''}`,
    have: p.f,
    steps: [
      { title: 'Fill in what the rules give you', op: 'known atoms', gives: `${p.known.map(([s]) => s).join(' and ')}: ${signed(sum)}`, work: `${each}${p.known.length > 1 ? `. Together: **${signed(sum)}**` : ''}`, why: 'Oxygen is −2 and hydrogen +1 almost always. Multiply by how many there are.', ask: { kind: 'number', q: `What do the ${p.known.map(([s]) => s).join(' and ')} atoms add up to?`, value: sum, show: signed(sum) } },
      { title: 'Make the total match the charge', op: `total = ${signed(p.charge)}`, gives: `${p.el}: ${signed(rest)}`, work: `${p.n > 1 ? `${p.n} ` : ''}${p.el} + (${signed(sum)}) = ${signed(p.charge)}, so ${p.n > 1 ? `the ${p.n} ${p.el} atoms together are` : `${p.el} is`} **${signed(rest)}**`, why: 'All the oxidation numbers add up to the charge: zero for a neutral molecule, the charge for an ion.', ask: { kind: 'number', q: `What must ${p.n > 1 ? `the ${p.n} ${p.el} atoms together` : p.el} be?`, value: rest, show: signed(rest), slips: p.charge ? [{ value: -sum, say: 'That makes the total zero, but this is an ion. The total must be its charge.' }] : [] } },
      ...(p.n > 1 ? [{ title: 'Share it out', op: `÷ ${p.n} atoms`, gives: `${p.el} = ${signed(value)}`, work: `${signed(rest)} ÷ ${p.n} = **${signed(value)}** each`, why: 'An oxidation number is for one atom.' }] : []),
    ],
    answer: { kind: 'number', q: `Oxidation number of ${p.el}? (with its sign)`, value, show: signed(value), tol: 0.01, slips: [...(p.charge ? [{ value: -sum / p.n, say: 'You made the total zero. For an ion, it must add up to the charge.' }] : []), ...(p.n > 1 ? [{ value: rest, say: `That is for all ${p.n} atoms together. Divide by ${p.n}.` }] : [])] },
    sense: `Put it back: ${p.n > 1 ? `${p.n} × ` : ''}${signed(value)} and ${signed(sum)} add up to ${signed(p.charge)}.`,
  }
}

export const STOICHIOMETRY: Skill[] = [
  {
    id: 'unit-chain', code: '4E.5', lesson: '4E.5-1', title: 'A chain of units', emoji: '📏',
    spot: 'You get one number and several “per” facts: mg per kg, mg per mL.',
    first: { kind: 'pick', q: 'What is the first move?', options: ['Write the number you have, with its unit', 'Multiply all the numbers together', 'Look for the right formula', 'Guess which number to divide by'], why: ['Then multiply by fractions that cancel that unit, one after another.', 'Some have to be turned over. The units tell you which.', 'No formula needed. The units are the instructions.', 'No guessing: the unit you want to lose goes on the opposite side.'] },
    problems: [
      dose({ who: 'A child', lb: 44, mgkg: 15, conc: 30 }),
      dose({ who: 'A dog', lb: 66, mgkg: 10, conc: 20 }),
      dose({ who: 'An adult', lb: 154, mgkg: 2, conc: 20 }),
      dose({ who: 'A toddler', lb: 22, mgkg: 15, conc: 50 }),
      dose({ who: 'A teenager', lb: 110, mgkg: 4, conc: 25 }),
    ],
  },
  {
    id: 'grams-to-particles', code: '4E.5', lesson: '4E.5-2', title: 'Grams to molecules and atoms', emoji: '🥚',
    spot: 'You get a mass and must count molecules or atoms.',
    first: { kind: 'pick', q: 'What is the first move?', options: ['Divide the grams by the molar mass', 'Multiply the grams by 6.0 × 10²³', 'Multiply the grams by the molar mass', 'Count the atoms in the formula'], why: ['Moles are the bridge between a scale and a count.', '6.0 × 10²³ is per mole, not per gram.', 'Grams would not cancel.', 'You need that at the end, once you know how many molecules there are.'] },
    problems: [
      count({ text: 'How many molecules are in 36 g of water (18 g/mol)?', g: 36, M: 18, f: 'H₂O', per: 1, what: 'molecules' }),
      count({ text: 'How many **oxygen atoms** are in 11 g of CO₂ (44 g/mol)?', g: 11, M: 44, f: 'CO₂', per: 2, what: 'oxygen atoms' }),
      count({ text: 'How many **carbon atoms** are in 90 g of glucose, C₆H₁₂O₆ (180 g/mol)?', g: 90, M: 180, f: 'C₆H₁₂O₆', per: 6, what: 'carbon atoms' }),
      count({ text: 'How many **hydrogen atoms** are in 3.4 g of ammonia, NH₃ (17 g/mol)?', g: 3.4, M: 17, f: 'NH₃', per: 3, what: 'hydrogen atoms' }),
      count({ text: 'How many molecules are in 8.0 g of oxygen gas, O₂ (32 g/mol)?', g: 8, M: 32, f: 'O₂', per: 1, what: 'molecules' }),
    ],
  },
  {
    id: 'make-a-solution', code: '4E.5', lesson: '4E.5-2', title: 'How much do I weigh out?', emoji: '🧪',
    spot: 'You get a volume and a molarity, and must find grams.',
    first: { kind: 'pick', q: 'What is the first move?', options: ['Put the volume in liters', 'Multiply the mL by the molar mass', 'Divide the molar mass by the molarity', 'Use 22.4 L per mole'], why: ['Then liters × molarity gives moles, and moles give grams.', 'Molar mass goes with moles, and you don’t have moles yet.', 'Look at the units: g/mol ÷ mol/L leaves nothing useful.', '22.4 L is for a gas at 0 °C and 1 atm, not for a solution.'] },
    problems: [
      solution({ text: 'How many grams of NaCl (58.5 g/mol) do you need to make 500 mL of a 2.0 M solution?', ml: 500, M: 2, f: 'NaCl', mm: 58.5 }),
      solution({ text: 'How many grams of glucose (180 g/mol) do you need to make 250 mL of a 0.40 M solution?', ml: 250, M: 0.4, f: 'glucose', mm: 180 }),
      solution({ text: 'How many grams of NaOH (40 g/mol) do you need to make 200 mL of a 0.50 M solution?', ml: 200, M: 0.5, f: 'NaOH', mm: 40 }),
      solution({ text: 'You need 500 mL of a solution that is 0.20 M in **chloride ions**. How many grams of CaCl₂ (111 g/mol) do you weigh out?', ml: 500, M: 0.2, f: 'CaCl₂', mm: 111, ion: { name: 'Cl⁻', per: 2 } }),
      solution({ text: 'How many grams of NaHCO₃ (84 g/mol) do you need to make 100 mL of a 0.50 M solution?', ml: 100, M: 0.5, f: 'NaHCO₃', mm: 84 }),
    ],
  },
  {
    id: 'percent-to-formula', code: '4E.5', lesson: '4E.5-3', title: 'From percentages to a formula', emoji: '🔍',
    spot: 'You get the percent by mass of each element.',
    first: { kind: 'pick', q: 'What is the first move?', options: ['Pretend you have 100 g', 'Round the percentages to whole numbers', 'Divide all by the smallest percentage', 'Add up the atomic weights'], why: ['Percent becomes grams, and grams become moles.', 'They are masses, not counts of atoms.', 'Divide by the smallest number of moles, not of percent.', 'You need that only at the end, for the molecular formula.'] },
    problems: [
      formula({ lead: 'A liquid smells of vinegar.', els: [['C', 40, 12], ['H', 6.7, 1], ['O', 53.3, 16]], ratio: [1, 2, 1], M: 60 }),
      formula({ lead: 'A gas burns with a clean flame.', els: [['C', 80, 12], ['H', 20, 1]], ratio: [1, 3], M: 30 }),
      formula({ lead: 'A brown gas turns pale when it is cooled. This is the pale form.', els: [['N', 30.4, 14], ['O', 69.6, 16]], ratio: [1, 2], M: 92 }),
      formula({ lead: 'A red-brown powder flakes off an old gate.', els: [['Fe', 70, 56], ['O', 30, 16]], ratio: [2, 3] }),
      formula({ lead: 'A gas is used to make a common plastic.', els: [['C', 85.7, 12], ['H', 14.3, 1]], ratio: [1, 2], M: 28 }),
      formula({ lead: 'A white powder grabs water from the air.', els: [['P', 43.7, 31], ['O', 56.3, 16]], ratio: [2, 5] }),
    ],
  },
  {
    id: 'grams-to-grams', code: '4E.5', lesson: '4E.5-5', title: 'Grams of this to grams of that', emoji: '🍳',
    spot: 'You get grams of one substance, a balanced equation, and must find grams of another.',
    first: { kind: 'pick', q: 'What is the first move?', options: ['Change the grams you have to moles', 'Multiply the grams by the coefficients', 'Find the limiting reactant', 'Compare the two molar masses'], why: ['The equation speaks in moles, so you must too.', 'Coefficients count moles, never grams.', 'Only when you are given amounts of two reactants. Here there is one.', 'They matter, but one at a time: the first now, the second at the end.'] },
    problems: [
      grams({ text: 'Nitrogen gas is turned into ammonia for fertilizer. How many grams of NH₃ can 56 g of N₂ make, with plenty of H₂?', eq: 'N₂ + 3 H₂ → 2 NH₃', a: { f: 'N₂', M: 28, c: 1 }, g: 56, b: { f: 'NH₃', M: 17, c: 2 } }),
      grams({ text: 'Your cells burn glucose. How many grams of CO₂ come from 45 g of glucose, C₆H₁₂O₆?', eq: 'C₆H₁₂O₆ + 6 O₂ → 6 CO₂ + 6 H₂O', a: { f: 'C₆H₁₂O₆', M: 180, c: 1 }, g: 45, b: { f: 'CO₂', M: 44, c: 6 } }),
      grams({ text: 'A nail rusts completely. How many grams of Fe₂O₃ form from 22.4 g of Fe?', eq: '4 Fe + 3 O₂ → 2 Fe₂O₃', a: { f: 'Fe', M: 56, c: 4 }, g: 22.4, b: { f: 'Fe₂O₃', M: 160, c: 2 } }),
      grams({ text: 'A camping stove burns 32 g of methane. How many grams of water form?', eq: 'CH₄ + 2 O₂ → CO₂ + 2 H₂O', a: { f: 'CH₄', M: 16, c: 1 }, g: 32, b: { f: 'H₂O', M: 18, c: 2 } }),
      grams({ text: 'Heating KClO₃ gives off oxygen. How many grams of O₂ come from 24.5 g of KClO₃?', eq: '2 KClO₃ → 2 KCl + 3 O₂', a: { f: 'KClO₃', M: 122.5, c: 2 }, g: 24.5, b: { f: 'O₂', M: 32, c: 3 } }),
      grams({ text: 'Limestone is heated to make lime. How many grams of CO₂ escape from 25 g of CaCO₃?', eq: 'CaCO₃ → CaO + CO₂', a: { f: 'CaCO₃', M: 100, c: 1 }, g: 25, b: { f: 'CO₂', M: 44, c: 1 } }),
    ],
  },
  {
    id: 'limiting-yield', code: '4E.5', lesson: '4E.5-5', title: 'Limiting reactant and percent yield', emoji: '🥪',
    spot: 'You get amounts of two reactants, and often what was collected.',
    first: { kind: 'pick', q: 'What is the first move?', options: ['Change both reactants to moles', 'Pick the one with fewer grams', 'Divide what you collected by the total grams', 'Add the grams of the two reactants'], why: ['Then divide each by its coefficient and see which runs out.', 'Fewer grams doesn’t mean fewer batches.', 'You need the most you could have made, not the mass you put in.', 'Some of one reactant is left over, so the sum is no help.'] },
    problems: [
      limiting({ eq: 'N₂ + 3 H₂ → 2 NH₃', a: { f: 'N₂', M: 28, c: 1, g: 56 }, b: { f: 'H₂', M: 2, c: 3, g: 6 }, out: { f: 'NH₃', M: 17, c: 2 }, got: 17 }),
      limiting({ eq: '2 H₂ + O₂ → 2 H₂O', a: { f: 'H₂', M: 2, c: 2, g: 8 }, b: { f: 'O₂', M: 32, c: 1, g: 32 }, out: { f: 'H₂O', M: 18, c: 2 }, got: 27 }),
      limiting({ eq: 'CH₄ + 2 O₂ → CO₂ + 2 H₂O', a: { f: 'CH₄', M: 16, c: 1, g: 16 }, b: { f: 'O₂', M: 32, c: 2, g: 32 }, out: { f: 'CO₂', M: 44, c: 1 }, got: 17.6 }),
      limiting({ eq: 'CaCO₃ + 2 HCl → CaCl₂ + H₂O + CO₂', a: { f: 'CaCO₃', M: 100, c: 1, g: 50 }, b: { f: 'HCl', M: 36.5, c: 2, g: 29.2 }, out: { f: 'CaCl₂', M: 111, c: 1 }, got: 40 }),
      limiting({ eq: '2 Mg + O₂ → 2 MgO', a: { f: 'Mg', M: 24, c: 2, g: 12 }, b: { f: 'O₂', M: 32, c: 1, g: 16 }, out: { f: 'MgO', M: 40, c: 2 }, got: 16 }),
    ],
  },
  {
    id: 'oxidation-number', code: '4E.5', lesson: '4E.5-6', title: 'Find the oxidation number', emoji: '🔋',
    spot: 'You get a formula and one element whose number isn’t in the rules.',
    first: { kind: 'pick', q: 'What is the first move?', options: ['Fill in O, H and the other atoms you know', 'Divide the charge by the number of atoms', 'Look up the element’s group', 'Count the valence electrons'], why: ['The unknown is whatever makes the total right.', 'The atoms don’t share the charge equally.', 'Transition metals, S, N and P take many different values.', 'Oxidation numbers follow the rules, not a drawing.'] },
    problems: [
      oxidation({ f: 'MnO₄⁻', name: 'permanganate', charge: -1, el: 'Mn', n: 1, known: [['O', 4, -2]] }),
      oxidation({ f: 'Cr₂O₇²⁻', name: 'dichromate', charge: -2, el: 'Cr', n: 2, known: [['O', 7, -2]] }),
      oxidation({ f: 'SO₄²⁻', name: 'sulfate', charge: -2, el: 'S', n: 1, known: [['O', 4, -2]] }),
      oxidation({ f: 'H₃PO₄', name: 'phosphoric acid', charge: 0, el: 'P', n: 1, known: [['H', 3, 1], ['O', 4, -2]] }),
      oxidation({ f: 'C₂O₄²⁻', name: 'oxalate', charge: -2, el: 'C', n: 2, known: [['O', 4, -2]] }),
      oxidation({ f: 'NH₄⁺', name: 'ammonium', charge: 1, el: 'N', n: 1, known: [['H', 4, 1]] }),
    ],
  },
]
