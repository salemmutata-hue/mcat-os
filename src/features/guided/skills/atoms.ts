import { n3, sci, signed } from '../format'
import type { Problem, Skill, Step } from '../types'

/** 4E.1 and 4E.2: nuclei, light and electrons. Original problems; numbers picked to work without a calculator. */

const FRACTION: Record<number, string> = { 1: '1/2', 2: '1/4', 3: '1/8', 4: '1/16', 5: '1/32' }

function left(p: { text: string; half: number; time: number; tu: string; start: number; unit: string; gone?: boolean }): Problem {
  const n = Math.round(p.time / p.half)
  const part = 1 / 2 ** n
  const stays = p.start * part
  const value = p.gone ? p.start - stays : stays
  const steps: Step[] = [
    { title: 'Count the half-lives', op: `÷ ${n3(p.half)} ${p.tu}`, gives: `${n} half-lives`, work: `${n3(p.time)} ${p.tu} ÷ ${n3(p.half)} ${p.tu} = **${n} half-lives**`, why: 'The amount only halves once per half-life, so first turn the time into a number of halvings.', ask: { kind: 'number', q: 'How many half-lives have passed?', value: n, show: String(n) } },
    { title: 'Halve that many times', op: `halve × ${n}`, gives: `${FRACTION[n]} left`, work: `(½)${'⁰¹²³⁴⁵'[n]} = **${FRACTION[n]}** of the start is left`, why: 'Each half-life takes half of what is left, not half of the start. Walk down: 1/2, 1/4, 1/8, 1/16.', ask: { kind: 'number', q: 'What fraction is left? (like 1/2)', value: part, show: FRACTION[n], tol: 0.02, slips: n > 2 ? [{ value: 1 / (2 * n), say: `That is 1 ÷ (2 × ${n}). Halve ${n} times in a row instead: 1/2, 1/4, 1/8…` }] : [] } },
    { title: 'Take that share of the start', op: `× ${n3(p.start)} ${p.unit}`, gives: `${n3(stays)} ${p.unit} left`, work: `${FRACTION[n]} × ${n3(p.start)} ${p.unit} = **${n3(stays)} ${p.unit}** left`, why: 'The fraction applies to whatever you started with: grams, atoms or activity.', ask: p.gone ? { kind: 'number', q: 'How much is left?', value: stays, show: n3(stays), unit: p.unit } : undefined },
  ]
  if (p.gone) steps.push({ title: 'Answer the question asked', op: 'start − left', gives: `${n3(value)} ${p.unit} decayed`, work: `${n3(p.start)} − ${n3(stays)} = **${n3(value)} ${p.unit}** decayed`, why: 'It asks what decayed, not what is left. The two must add up to the start.' })
  return {
    text: p.text,
    have: `${n3(p.start)} ${p.unit}, ${n3(p.time)} ${p.tu}`,
    steps,
    answer: {
      kind: 'number', q: p.gone ? 'How much has decayed?' : 'How much is left?', value, show: `${n3(value)} ${p.unit}`, unit: p.unit,
      slips: [
        { value: p.start - value, say: p.gone ? 'That is what is left. The question asks what decayed.' : 'That is what decayed. The question asks what is left.' },
        ...(n > 2 ? [{ value: p.gone ? p.start - p.start / (2 * n) : p.start / (2 * n), say: `It looks like you divided by 2 × ${n}. Halve ${n} times in a row instead.` }] : []),
        { value: p.start / n, say: `You divided by the number of half-lives. Halve ${n} times instead.` },
      ].filter((s, i, all) => Math.abs(Number(s.value) / value - 1) > 0.05 && all.findIndex((x) => x.value === s.value) === i),
    },
    sense: p.gone ? `After ${n} half-lives most of it should be gone, and ${n3(value)} is most of ${n3(p.start)}.` : `Halve ${n3(p.start)} step by step: ${Array.from({ length: n }, (_, i) => n3(p.start / 2 ** (i + 1))).join(' → ')}.`,
  }
}

function age(p: { text: string; half: number; tu: string; from: number; to: number; unit: string }): Problem {
  const times = Math.round(p.from / p.to)
  const n = Math.round(Math.log2(times))
  const value = n * p.half
  return {
    text: p.text,
    have: `${n3(p.from)} → ${n3(p.to)} ${p.unit}`,
    steps: [
      { title: 'Find the fraction left', op: `÷ ${n3(p.from)}`, gives: `1/${times} left`, work: `${n3(p.to)} ÷ ${n3(p.from)} = **1/${times}**`, why: 'Compare now with the start. The units cancel, so any unit works.', ask: { kind: 'number', q: 'What fraction is left?', value: 1 / times, show: `1/${times}`, tol: 0.03 } },
      { title: 'Count the halvings', op: 'as powers of ½', gives: `${n} half-lives`, work: `1/${times} = (½)${'⁰¹²³⁴⁵'[n]}, so **${n} half-lives**`, why: `Start at 1 and halve until you reach 1/${times}. Count the steps, not the bottom number.`, ask: { kind: 'number', q: `How many halvings give 1/${times}?`, value: n, show: String(n), slips: [{ value: times, say: `${times} is the bottom of the fraction. Count how many times you halve to get there.` }] } },
      { title: 'Turn halvings into time', op: `× ${n3(p.half)} ${p.tu}`, gives: `${n3(value)} ${p.tu}`, work: `${n} × ${n3(p.half)} ${p.tu} = **${n3(value)} ${p.tu}**`, why: 'Every halving takes exactly one half-life.' },
    ],
    answer: {
      kind: 'number', q: 'How much time has passed?', value, show: `${n3(value)} ${p.tu}`, unit: p.tu,
      slips: [
        { value: times * p.half, say: `You used ${times} half-lives. 1/${times} is only ${n} halvings.` },
        { value: p.half / n, say: 'You divided. Each halving takes one more half-life, so multiply.' },
      ],
    },
    sense: `It has halved ${n} times, so the answer must be ${n} half-lives, which is longer than ${n3(p.half)} ${p.tu}.`,
  }
}

type Decay = 'α' | 'β⁻' | 'β⁺'
const CHANGE: Record<Decay, [a: number, z: number, say: string]> = { α: [-4, -2, 'α: A − 4, Z − 2'], 'β⁻': [0, 1, 'β⁻: A same, Z + 1'], 'β⁺': [0, -1, 'β⁺: A same, Z − 1'] }

function product(p: { text: string; sym: string; a: number; z: number; decays: Decay[]; to: string; name: string; near: Record<number, string> }): Problem {
  const A = p.a + p.decays.reduce((s, d) => s + CHANGE[d][0], 0)
  const Z = p.z + p.decays.reduce((s, d) => s + CHANGE[d][1], 0)
  const dz = Z - p.z
  const kinds = [...new Set(p.decays)]
  const wrong = p.near[p.z - dz]
  return {
    text: `${p.text} (${Object.entries(p.near).map(([z, s]) => `${s} = ${z}`).join(', ')})`,
    have: `${p.sym}-${p.a}, Z = ${p.z}`,
    steps: [
      { title: 'Write what each decay does', op: p.decays.join(', then '), gives: `A ${signed(A - p.a)}, Z ${signed(dz)}`, work: `${kinds.map((d) => CHANGE[d][2]).join('. ')}. Together: A ${A === p.a ? 'does not change' : `changes by ${signed(A - p.a)}`} and Z ${dz ? `changes by **${signed(dz)}**` : '**ends where it began**'}.`, why: 'Only α changes A. β⁻ makes one more proton and β⁺ one fewer.', ask: { kind: 'number', q: 'By how much does Z change in total?', value: dz, show: signed(dz) } },
      { title: 'Balance the top', op: A === p.a ? 'no change' : `${p.a} − ${p.a - A}`, gives: `A = ${A}`, work: A === p.a ? `Nothing changes A, so A = **${A}**` : `A = ${p.a} − ${p.a - A} = **${A}**`, why: 'The mass numbers must add up to the same total on both sides.', ask: { kind: 'number', q: 'What is the new mass number, A?', value: A, show: String(A), tol: 0.001 } },
      { title: 'Balance the bottom and name it', op: `${p.z} ${dz < 0 ? '−' : '+'} ${Math.abs(dz)}`, gives: `${p.to}-${A}`, work: `Z = ${p.z} ${dz < 0 ? '−' : '+'} ${Math.abs(dz)} = **${Z}**, which is ${p.name}: **${p.to}-${A}**`, why: 'The number of protons decides which element it is. Find Z first, then read the name.' },
    ],
    answer: { kind: 'text', q: 'Which nuclide is left?', accept: [`${p.to}-${A}`, `${A}${p.to}`, `${p.name}-${A}`], show: `${p.to}-${A}`, example: 'C-14', slips: [...(wrong && dz ? [{ value: `${wrong}-${A}`, say: 'Z moved the wrong way. Losing a negative β⁻ leaves one more proton; β⁺ and α leave fewer.' }] : []), ...(A !== p.a ? [{ value: `${p.to}-${p.a}`, say: 'The element is right. α also takes 4 away from the mass number.' }] : [])] },
    sense: `Check both rows: the top adds up to ${p.a} and the bottom to ${p.z}, with every particle counted.`,
  }
}

function binding(p: { name: string; nucleons: number; parts: number; nucleus: number; lead: string }): Problem {
  const d = Number((p.parts - p.nucleus).toFixed(4))
  const total = d * 930
  const each = total / p.nucleons
  return {
    text: `${p.lead} Its ${p.nucleons} separate protons and neutrons add up to ${p.parts.toFixed(4)} u, but the ${p.name} nucleus is only ${p.nucleus.toFixed(4)} u. What is the binding energy per nucleon, in MeV? (1 u is worth about 930 MeV.)`,
    have: `${p.parts.toFixed(4)} u and ${p.nucleus.toFixed(4)} u`,
    steps: [
      { title: 'Find the missing mass', op: 'parts − nucleus', gives: `${d} u missing`, work: `${p.parts.toFixed(4)} − ${p.nucleus.toFixed(4)} = **${d} u**`, why: 'The mass defect is the mass that left as energy when the nucleus formed.', ask: { kind: 'number', q: 'What is the mass defect, in u?', value: d, show: `${d} u`, unit: 'u' } },
      { title: 'Turn mass into energy', op: '× 930 MeV/u', gives: `${n3(total)} MeV`, work: `${d} × 930 ≈ **${n3(total)} MeV**`, why: 'This is E = mc² with the units already worked out for you.', ask: { kind: 'number', q: 'What is the total binding energy, in MeV?', value: total, show: `${n3(total)} MeV`, unit: 'MeV' } },
      { title: 'Share it out', op: `÷ ${p.nucleons} nucleons`, gives: `${n3(each)} MeV each`, work: `${n3(total)} ÷ ${p.nucleons} ≈ **${n3(each)} MeV per nucleon**`, why: '“Per nucleon” means divide by A, all the protons and neutrons. That lets you compare big and small nuclei.' },
    ],
    answer: { kind: 'number', q: 'Binding energy per nucleon?', value: each, show: `${n3(each)} MeV`, unit: 'MeV', slips: [{ value: total, say: `That is for the whole nucleus. Divide by its ${p.nucleons} nucleons.` }, { value: p.nucleus * 930 / p.nucleons, say: 'You used the whole mass. Only the missing mass became energy.' }] },
    sense: 'Most nuclei come out between about 7 and 9 MeV per nucleon. Very light ones are lower, and iron is near the top.',
  }
}

function average(p: { text: string; iso: [mass: number, percent: number][]; name: string }): Problem {
  const value = p.iso.reduce((s, [m, x]) => s + (m * x) / 100, 0)
  const plain = p.iso.reduce((s, [m]) => s + m, 0) / p.iso.length
  const [m0] = p.iso[0]
  const extra = p.iso.slice(1).map(([m, x]) => `${m - m0} × ${n3(x / 100)}`).join(' + ')
  const big = p.iso.reduce((a, b) => (b[1] > a[1] ? b : a))
  return {
    text: p.text,
    have: p.iso.map(([m, x]) => `${m} u: ${x}%`).join(', '),
    steps: [
      { title: 'Start from the lightest', op: 'pick a base', gives: `${m0} + a bit`, work: `Every atom has at least **${m0} u**. Now add what the heavier ones bring extra.`, why: 'You could multiply every mass by its share. Counting only the extra above the lightest gives the same answer with small numbers.', ask: undefined },
      { title: 'Weigh the extra by its share', op: 'extra × share', gives: `+ ${n3(value - m0)}`, work: `${extra} = **${n3(value - m0)}**`, why: 'A common isotope pulls the average harder than a rare one. That is why the shares matter.', ask: { kind: 'number', q: `How much is the extra above ${m0}, on average?`, value: value - m0, show: n3(value - m0) } },
      { title: 'Add it to the base', op: `${m0} +`, gives: `${n3(value, 4)} u`, work: `${m0} + ${n3(value - m0)} = **${n3(value, 4)} u**`, why: 'Base plus average extra is the average mass.' },
    ],
    answer: { kind: 'number', q: 'What is the average atomic mass?', value, show: `${n3(value, 4)} u`, unit: 'u', tol: 0.002, slips: [{ value: plain, say: 'That is the plain average. Each isotope counts by its percentage.' }] },
    sense: `The average must lie between the isotopes and closest to the common one, ${big[0]}.`,
  }
}

const level = (n: number) => -13.6 / n ** 2
function jump(p: { text: string; from: number; to: number; free?: boolean }): Problem {
  const a = level(p.from)
  const b = p.free ? 0 : level(p.to)
  const value = Math.abs(b - a)
  const show = (v: number) => n3(Number(v.toFixed(2)), 4)
  return {
    text: `${p.text} (Hydrogen: Eₙ = −13.6 eV / n².)`,
    have: `n = ${p.from} → ${p.free ? 'free' : `n = ${p.to}`}`,
    steps: [
      { title: 'Find the starting rung', op: `−13.6 ÷ ${p.from}²`, gives: `E = ${show(a)} eV`, work: `E${'₀₁₂₃₄₅₆'[p.from]} = −13.6 ÷ ${p.from ** 2} = **${show(a)} eV**`, why: 'Square n first, then divide. Trapped electrons have negative energy.', ask: { kind: 'number', q: `What is the energy of level ${p.from}, in eV?`, value: a, show: `${show(a)} eV`, unit: 'eV', slips: p.from > 1 ? [{ value: -13.6 / p.from, say: 'You divided by n. Divide by n².' }] : [] } },
      { title: 'Find the ending rung', op: p.free ? 'free = 0' : `−13.6 ÷ ${p.to}²`, gives: `E = ${show(b)} eV`, work: p.free ? 'A free electron has **0 eV**. That is the top of the ladder.' : `E${'₀₁₂₃₄₅₆'[p.to]} = −13.6 ÷ ${p.to ** 2} = **${show(b)} eV**`, why: p.free ? 'Zero is the energy far away from the nucleus.' : 'Same formula, other rung.', ask: { kind: 'number', q: p.free ? 'What is the energy of a free electron, in eV?' : `What is the energy of level ${p.to}, in eV?`, value: b, show: `${show(b)} eV`, unit: 'eV' } },
      { title: 'Take the gap', op: 'difference', gives: `${show(value)} eV`, work: `${show(Math.max(a, b))} − (${show(Math.min(a, b))}) = **${show(value)} eV** ${b > a ? 'absorbed' : 'given off'}`, why: 'The photon pays for, or carries away, exactly the gap between the rungs.' },
    ],
    answer: { kind: 'number', q: `How much energy, in eV?`, value, show: `${show(value)} eV`, unit: 'eV', tol: 0.03, slips: [{ value: Math.abs(a + b), say: 'You added the two energies. Take the difference between the rungs.' }, ...(p.free ? [] : [{ value: 13.6 / (p.to - p.from) ** 2, say: 'You subtracted the n’s first. Work out each level on its own, then subtract the energies.' }, { value: Math.abs(13.6 / p.from - 13.6 / p.to), say: 'You divided by n. Divide by n².' }])].filter((s, i, all) => s.value !== 0 && Math.abs(Number(s.value) / value - 1) > 0.04 && all.findIndex((x) => x.value === s.value) === i) },
    sense: p.from === 1 || p.to === 1 ? 'Any jump that touches n = 1 costs at least 10.2 eV, because the bottom gap is by far the biggest.' : 'Jumps that stay at n = 2 or above are small: never more than 3.4 eV.',
  }
}

function photon(p: { text: string; nm: number; written: string; joules?: boolean }): Problem {
  const m = p.nm * 1e-9
  const f = 3e8 / m
  const e = 6.6e-34 * f
  return {
    text: `${p.text} (c = 3.0 × 10⁸ m/s, h = 6.6 × 10⁻³⁴ J·s.)`,
    have: `λ = ${p.written}`,
    steps: [
      { title: 'Put the wavelength in meters', op: 'to meters', gives: `${sci(m)} m`, work: `λ = ${p.written} = **${sci(m)} m**`, why: 'c is in meters per second, so λ must be in meters too. This is where most of these go wrong.', ask: { kind: 'number', q: 'What is λ in meters?', value: m, show: `${sci(m)} m`, unit: 'm' } },
      { title: 'Get the frequency', op: 'c ÷ λ', gives: `${sci(f)} Hz`, work: `$$f = \\frac{c}{\\lambda} = \\frac{3.0 \\times 10^{8}}{${sciTex(m)}}$$ which is **${sci(f)} Hz**`, why: 'Divide the front numbers, then subtract the exponents.', ask: { kind: 'number', q: 'What is the frequency, in Hz?', value: f, show: `${sci(f)} Hz`, unit: 'Hz' } },
      { title: 'Get the energy', op: '× h', gives: `${sci(e)} J`, work: `E = hf = 6.6 × 10⁻³⁴ × ${sci(f)} ≈ **${sci(e)} J**`, why: 'Multiply the front numbers, then add the exponents.' },
    ],
    answer: { kind: 'number', q: 'What is the energy of one photon, in joules?', value: e, show: `${sci(e)} J`, unit: 'J', slips: [{ value: f, say: 'That is the frequency. One more step: multiply by h.' }, { value: 6.6e-34 * 3e8 * m, say: 'You multiplied by λ. Energy is hc divided by λ.' }] },
    sense: 'Visible and ultraviolet photons carry a few times 10⁻¹⁹ J. Shorter wavelengths carry more, longer ones less.',
  }
}
const sciTex = (v: number) => {
  const [c, e] = v.toExponential(1).split('e')
  return `${c} \\times 10^{${Number(e)}}`
}

function kick(p: { text: string; nm: number; phi: number }): Problem {
  const e = 1240 / p.nm
  const out = e > p.phi
  const value = out ? Number((e - p.phi).toFixed(2)) : 0
  const E = n3(e, 2)
  return {
    text: `${p.text} (Photon energy in eV ≈ 1240 ÷ λ in nm.)`,
    have: `λ = ${p.nm} nm, Φ = ${p.phi} eV`,
    steps: [
      { title: 'Get the photon’s energy', op: `1240 ÷ ${p.nm}`, gives: `photon: ${E} eV`, work: `1240 ÷ ${p.nm} ≈ **${E} eV**`, why: 'You can only compare light with the exit fee when both are in eV.', ask: { kind: 'number', q: 'How much energy does one photon carry, in eV?', value: e, show: `${E} eV`, unit: 'eV' } },
      { title: 'Can it pay the exit fee?', op: 'compare with Φ', gives: out ? 'electron leaves' : 'nothing leaves', work: `${E} eV ${out ? 'is more than' : 'is less than'} ${p.phi} eV, so an electron **${out ? 'gets out' : 'can’t get out'}**.`, why: 'One photon pays for one electron. Many small photons can’t add up.', ask: { kind: 'pick', q: 'Does an electron get out?', options: out ? ['Yes, the photon beats the work function', 'No, the photon is too weak', 'Only if the light is bright enough'] : ['No, the photon is too weak', 'Yes, the photon beats the work function', 'Yes, if the light is bright enough'], why: [`${E} eV against ${p.phi} eV.`, `Compare ${E} eV with ${p.phi} eV again.`, 'Brightness changes how many electrons leave, never whether they can.'] } },
      { title: 'Keep the change', op: out ? `− ${p.phi} eV` : 'no electron', gives: `KE = ${n3(value)} eV`, work: out ? `KE = ${E} − ${p.phi} = **${n3(value)} eV**` : 'No electron leaves, so there is no kinetic energy: **0 eV**.', why: 'Whatever the photon has left after paying Φ becomes the electron’s motion.' },
    ],
    answer: { kind: 'number', q: 'Greatest kinetic energy of an electron, in eV? (0 if none leaves)', value, show: out ? `${n3(value)} eV` : '0 eV: no electron leaves', unit: 'eV', tol: 0.06, slips: out ? [{ value: e, say: 'That is all of the photon’s energy. Subtract the work function.' }, { value: e + p.phi, say: 'You added the work function. It is a fee, so subtract it.' }] : [{ value: p.phi - e, say: 'The photon has less than the fee. Then no electron leaves at all.' }, { value: e - p.phi, say: 'Kinetic energy can’t be negative. A negative answer means no electron leaves.' }] },
    sense: out ? 'The kinetic energy must be smaller than the photon’s energy.' : 'If the photon has less than Φ, the answer is always zero, however bright the light.',
  }
}

export const ATOMS: Skill[] = [
  {
    id: 'half-life-left', code: '4E.1', lesson: '4E.1-4', title: 'Half-life: how much is left?', emoji: '⏳',
    spot: 'You get a half-life, a start amount and a time.',
    first: { kind: 'pick', q: 'What is the first move?', options: ['Divide the time by the half-life', 'Divide the start amount by the time', 'Multiply the start amount by the half-life', 'Subtract the half-life from the time'], why: ['That tells you how many times it halves. Everything follows from it.', 'Decay isn’t a fixed amount per hour. It slows down as less is left.', 'Grams × hours means nothing. Look at the units.', 'You need how many half-lives fit in the time, so divide.'] },
    problems: [
      left({ text: 'A patient gets 80 mg of a technetium-99m tracer, which has a half-life of 6 hours. Ignore what the body clears. How much is left after 18 hours?', half: 6, time: 18, tu: 'h', start: 80, unit: 'mg' }),
      left({ text: 'Iodine-131 has a half-life of 8 days. A hospital stores a sample with an activity of 96 MBq. What is its activity after 32 days?', half: 8, time: 32, tu: 'days', start: 96, unit: 'MBq' }),
      left({ text: 'Fluorine-18, used in PET scans, has a half-life of 110 minutes. A scanner site receives 400 MBq. What activity is left after 330 minutes?', half: 110, time: 330, tu: 'min', start: 400, unit: 'MBq' }),
      left({ text: 'Phosphorus-32 has a half-life of 14 days. A lab starts with 40 µg. How much of it has **decayed** after 28 days?', half: 14, time: 28, tu: 'days', start: 40, unit: 'µg', gone: true }),
      left({ text: 'Cobalt-60 has a half-life of 5.3 years. A radiotherapy source holds 160 g of it. How much is left after 21.2 years?', half: 5.3, time: 21.2, tu: 'years', start: 160, unit: 'g' }),
      left({ text: 'Radon-222 has a half-life of 3.8 days. A sealed jar holds 64 ng. How much has **decayed** after 11.4 days?', half: 3.8, time: 11.4, tu: 'days', start: 64, unit: 'ng', gone: true }),
    ],
  },
  {
    id: 'half-life-age', code: '4E.1', lesson: '4E.1-4', title: 'Half-life: how old is it?', emoji: '🦴',
    spot: 'You get the amount before and after, and must find the time.',
    first: { kind: 'pick', q: 'What is the first move?', options: ['Find what fraction is left', 'Multiply the half-life by the amount left', 'Subtract the amount now from the start', 'Divide the half-life by 2'], why: ['The fraction tells you the number of halvings, and that gives the time.', 'Time comes from counting halvings, not from the amount itself.', 'What matters is the ratio of now to then, not the difference.', 'The half-life itself never changes.'] },
    problems: [
      age({ text: 'Living wood gives 16 counts per minute per gram from carbon-14. A wooden tool gives 4. The half-life is 5,700 years. How old is the tool?', half: 5700, tu: 'years', from: 16, to: 4, unit: 'counts' }),
      age({ text: 'A tracer’s activity falls from 200 MBq to 25 MBq. Its half-life is 6 hours. How much time has passed?', half: 6, tu: 'h', from: 200, to: 25, unit: 'MBq' }),
      age({ text: 'A spill of iodine-131 must sit until its activity drops from 640 to 40 kBq. The half-life is 8 days. How long does that take?', half: 8, tu: 'days', from: 640, to: 40, unit: 'kBq' }),
      age({ text: 'A bone has 1.7 units of carbon-14 per gram. Fresh bone has 13.6. With a half-life of 5,700 years, how old is it?', half: 5700, tu: 'years', from: 13.6, to: 1.7, unit: 'units' }),
      age({ text: 'A sample goes from 96 mg to 3 mg of a nuclide with a half-life of 12 minutes. How many minutes did it take?', half: 12, tu: 'min', from: 96, to: 3, unit: 'mg' }),
    ],
  },
  {
    id: 'decay-product', code: '4E.1', lesson: '4E.1-3', title: 'What does it decay into?', emoji: '💥',
    spot: 'You get a nuclide and one or more decays, and must name the product.',
    first: { kind: 'pick', q: 'What is the first move?', options: ['Write how each decay changes A and Z', 'Look up the half-life', 'Subtract the electrons from the protons', 'Find the nearest noble gas'], why: ['Then you only add up two small columns.', 'The half-life says how fast, not into what.', 'Decay happens in the nucleus. The electrons don’t matter here.', 'Nuclei don’t aim for noble gases. That is chemistry.'] },
    problems: [
      product({ text: 'Radium-226 gives off one α particle. What is left?', sym: 'Ra', a: 226, z: 88, decays: ['α'], to: 'Rn', name: 'radon', near: { 86: 'Rn', 87: 'Fr', 88: 'Ra', 89: 'Ac', 90: 'Th' } }),
      product({ text: 'Bismuth-212 can decay by β⁻ and then by α. What is left at the end?', sym: 'Bi', a: 212, z: 83, decays: ['β⁻', 'α'], to: 'Pb', name: 'lead', near: { 81: 'Tl', 82: 'Pb', 83: 'Bi', 84: 'Po', 85: 'At' } }),
      product({ text: 'Fluorine-18 decays by β⁺ in a PET scan. What is left?', sym: 'F', a: 18, z: 9, decays: ['β⁺'], to: 'O', name: 'oxygen', near: { 7: 'N', 8: 'O', 9: 'F', 10: 'Ne' } }),
      product({ text: 'Thorium-232 decays by α, then β⁻, then β⁻ again. What is left?', sym: 'Th', a: 232, z: 90, decays: ['α', 'β⁻', 'β⁻'], to: 'Th', name: 'thorium', near: { 88: 'Ra', 89: 'Ac', 90: 'Th', 91: 'Pa', 92: 'U' } }),
      product({ text: 'Lead-214 decays by β⁻, β⁻ and then α. What is left?', sym: 'Pb', a: 214, z: 82, decays: ['β⁻', 'β⁻', 'α'], to: 'Pb', name: 'lead', near: { 80: 'Hg', 81: 'Tl', 82: 'Pb', 83: 'Bi', 84: 'Po' } }),
      product({ text: 'Uranium-238 decays by α and then β⁻. What is left?', sym: 'U', a: 238, z: 92, decays: ['α', 'β⁻'], to: 'Pa', name: 'protactinium', near: { 90: 'Th', 91: 'Pa', 92: 'U', 93: 'Np' } }),
    ],
  },
  {
    id: 'binding-energy', code: '4E.1', lesson: '4E.1-2', title: 'Mass defect to binding energy', emoji: '🧲',
    spot: 'You get the mass of a nucleus and the mass of its separate parts.',
    first: { kind: 'pick', q: 'What is the first move?', options: ['Subtract the nucleus from its parts', 'Multiply the nucleus’s mass by 930', 'Divide the nucleus’s mass by A', 'Add the two masses'], why: ['Only the missing mass became energy.', 'That is the energy of all its mass, not of the part that went missing.', 'Sharing out comes last.', 'You want what is missing, so take the difference.'] },
    problems: [
      binding({ name: 'helium-4', nucleons: 4, parts: 4.0319, nucleus: 4.0015, lead: 'Helium-4 is what an α particle is made of.' }),
      binding({ name: 'carbon-12', nucleons: 12, parts: 12.0957, nucleus: 11.9967, lead: 'Carbon-12 sets the scale for atomic mass.' }),
      binding({ name: 'lithium-7', nucleons: 7, parts: 7.0565, nucleus: 7.0144, lead: 'Lithium-7 is the common isotope of lithium.' }),
      binding({ name: 'deuterium', nucleons: 2, parts: 2.016, nucleus: 2.0136, lead: 'Deuterium is hydrogen with one extra neutron.' }),
      binding({ name: 'iron-56', nucleons: 56, parts: 56.4494, nucleus: 55.9207, lead: 'Iron-56 sits near the top of the stability hill.' }),
    ],
  },
  {
    id: 'average-mass', code: '4E.1', lesson: '4E.1-5', title: 'Average atomic mass', emoji: '⚖️',
    spot: 'You get isotopes with percentages, often as peaks in a mass spectrum.',
    first: { kind: 'pick', q: 'What is the first move?', options: ['Turn each percentage into a share of 1', 'Add the masses and divide by how many there are', 'Use only the most common isotope', 'Subtract the lightest from the heaviest'], why: ['75% becomes 0.75. Each mass then counts by its share.', 'That treats a rare isotope like a common one.', 'The others pull the average a little too.', 'The gap helps later, but it says nothing about how common each one is.'] },
    problems: [
      average({ name: 'chlorine', text: 'Chlorine is 75% Cl-35 and 25% Cl-37. Using the mass numbers as masses, what is its average atomic mass?', iso: [[35, 75], [37, 25]] }),
      average({ name: 'boron', text: 'Boron is 20% B-10 and 80% B-11. Using the mass numbers as masses, what is its average atomic mass?', iso: [[10, 20], [11, 80]] }),
      average({ name: 'copper', text: 'A mass spectrum of copper has two peaks: 63 (69% of the ions) and 65 (31%). What is the average atomic mass?', iso: [[63, 69], [65, 31]] }),
      average({ name: 'magnesium', text: 'Magnesium shows three peaks: 24 (79%), 25 (10%) and 26 (11%). What is its average atomic mass?', iso: [[24, 79], [25, 10], [26, 11]] }),
      average({ name: 'gallium', text: 'Gallium is 60% Ga-69 and 40% Ga-71. Using the mass numbers as masses, what is its average atomic mass?', iso: [[69, 60], [71, 40]] }),
    ],
  },
  {
    id: 'level-jump', code: '4E.2', lesson: '4E.2-1', title: 'Energy of an electron jump', emoji: '🪜',
    spot: 'You get two energy levels, n, in hydrogen.',
    first: { kind: 'pick', q: 'What is the first move?', options: ['Find the energy of each level on its own', 'Subtract the two n values', 'Multiply 13.6 by the higher n', 'Look for the color of the light'], why: ['The rungs aren’t evenly spaced, so each needs its own number.', 'That only works if the rungs are evenly spaced, and they aren’t.', 'The energy goes as 1/n², so higher levels are closer to zero.', 'The color comes after the energy.'] },
    problems: [
      jump({ text: 'An electron in hydrogen climbs from n = 1 to n = 2. How much energy does the photon need?', from: 1, to: 2 }),
      jump({ text: 'An electron in hydrogen falls from n = 4 to n = 2. How much energy does the photon carry away?', from: 4, to: 2 }),
      jump({ text: 'An electron in hydrogen falls from n = 3 to n = 2 and gives off red light. How much energy does the photon have?', from: 3, to: 2 }),
      jump({ text: 'A hydrogen atom is already excited to n = 2. How much energy does it take to pull the electron off completely?', from: 2, to: 0, free: true }),
      jump({ text: 'An electron in hydrogen falls from n = 4 all the way to n = 1. How much energy is given off?', from: 4, to: 1 }),
    ],
  },
  {
    id: 'photon-energy', code: '4E.2', lesson: '4E.2-1', title: 'From wavelength to photon energy', emoji: '🌈',
    spot: 'You get a wavelength and must find an energy in joules.',
    first: { kind: 'pick', q: 'What is the first move?', options: ['Write the wavelength in meters', 'Multiply the wavelength by h', 'Multiply the wavelength by c', 'Divide the wavelength by h'], why: ['nm is 10⁻⁹ m. With the units right, the formula does the rest.', 'h goes with frequency, not with wavelength.', 'Frequency is c divided by λ.', 'Look at the formula: E = hc/λ. The wavelength is on the bottom.'] },
    problems: [
      photon({ text: 'An orange lamp glows at 600 nm. What is the energy of one of its photons?', nm: 600, written: '600 nm' }),
      photon({ text: 'A lab lamp gives ultraviolet light at 300 nm. What is the energy of one photon?', nm: 300, written: '300 nm' }),
      photon({ text: 'A green laser pointer shines at 500 nm. What is the energy of one photon?', nm: 500, written: '500 nm' }),
      photon({ text: 'An X-ray has a wavelength of 0.10 nm. What is the energy of one photon?', nm: 0.1, written: '0.10 nm' }),
      photon({ text: 'An infrared remote uses light at 1.0 µm. What is the energy of one photon?', nm: 1000, written: '1.0 µm' }),
    ],
  },
  {
    id: 'photoelectric', code: '4E.2', lesson: '4E.2-6', title: 'Light that kicks out electrons', emoji: '⚡',
    spot: 'You get light, a metal and its work function Φ.',
    first: { kind: 'pick', q: 'What is the first move?', options: ['Find the energy of one photon', 'Multiply the brightness by Φ', 'Add the wavelength and Φ', 'Set the kinetic energy equal to Φ'], why: ['Then compare it with the exit fee.', 'Brightness only changes how many electrons leave.', 'One is a length and the other an energy, so they can’t be added.', 'Φ is what the electron pays, not what it keeps.'] },
    problems: [
      kick({ text: 'Violet light of 400 nm hits sodium, whose work function is 2.3 eV. What is the greatest kinetic energy of the electrons that leave?', nm: 400, phi: 2.3 }),
      kick({ text: 'Ultraviolet light of 200 nm hits aluminum, whose work function is 4.1 eV. What is the greatest kinetic energy of the electrons?', nm: 200, phi: 4.1 }),
      kick({ text: 'Light of 310 nm hits cesium, whose work function is 2.1 eV. What is the greatest kinetic energy of the electrons?', nm: 310, phi: 2.1 }),
      kick({ text: 'A very bright red lamp of 620 nm shines on potassium, whose work function is 2.3 eV. What is the greatest kinetic energy of the electrons?', nm: 620, phi: 2.3 }),
      kick({ text: 'Light of 248 nm hits calcium, whose work function is 2.9 eV. What is the greatest kinetic energy of the electrons?', nm: 248, phi: 2.9 }),
    ],
  },
]
